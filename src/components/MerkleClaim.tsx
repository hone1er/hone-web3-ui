import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAccount, useChainId, useReadContracts } from 'wagmi';
import { erc20Abi, parseAbi, type Address, type Hash } from 'viem';
import { cn } from '@/lib/utils';
import { formatAmount, formatDateTime } from '../format';
import {
  getMerkleShardName,
  verifyMerkleClaim,
  type MerkleClaimEntry,
  type MerkleClaimShard,
} from '../merkle';
import {
  getActionLabel,
  useContractAction,
  useRefreshReads,
} from '../useContractAction';
import { Button } from './ui/button';

// Uniswap's MerkleDistributor, and its variant with a deadline.
const distributorAbi = parseAbi([
  'function token() view returns (address)',
  'function merkleRoot() view returns (bytes32)',
  'function isClaimed(uint256 index) view returns (bool)',
  'function endTime() view returns (uint256)',
  'function claim(uint256 index, address account, uint256 amount, bytes32[] merkleProof)',
]);

export type MerkleClaimProps = {
  /** Address of the MerkleDistributor contract. */
  distributor: Address;
  /**
   * Where the claims are: the URL of the folder with the files made by
   * `buildMerkleClaims`, or a function that looks up one wallet's claim.
   */
  claims:
    | string
    | ((
        account: Address
      ) => Promise<MerkleClaimEntry | null> | MerkleClaimEntry | null);
  /** Length of the file names, if `buildMerkleClaims` was given another one. */
  shardLength?: number;
  /** Chain of the contract. Defaults to the app's current chain. */
  chainId?: number;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Called once the claim is confirmed. */
  onClaimed?: (claim: { hash: Hash; amount: bigint }) => void;
  className?: string;
};

async function fetchClaim(
  baseUrl: string,
  account: Address,
  shardLength: number
): Promise<MerkleClaimEntry | null> {
  const name = getMerkleShardName(account, shardLength);
  const response = await fetch(`${baseUrl.replace(/\/+$/, '')}/${name}.json`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const shard = (await response.json()) as MerkleClaimShard;
  return shard[account.toLowerCase()] ?? null;
}

export function MerkleClaim({
  distributor,
  claims,
  shardLength = 2,
  chainId: chainIdProp,
  title = 'Claim your tokens',
  description,
  onClaimed,
  className,
}: MerkleClaimProps) {
  const { address: account } = useAccount();
  const currentChainId = useChainId();
  const chainId = chainIdProp ?? currentChainId;
  const action = useContractAction(chainId);
  const refreshReads = useRefreshReads();

  const claim = useQuery({
    queryKey: [
      'hone-merkle-claim',
      typeof claims === 'string' ? claims : distributor,
      chainId,
      account,
    ],
    queryFn: async () =>
      typeof claims === 'string'
        ? fetchClaim(claims, account!, shardLength)
        : ((await claims(account!)) ?? null),
    enabled: !!account,
    staleTime: Infinity,
  });
  const entry = claim.data;

  const contract = { chainId, address: distributor, abi: distributorAbi } as const;
  const reads = useReadContracts({
    contracts: [
      { ...contract, functionName: 'token' },
      { ...contract, functionName: 'merkleRoot' },
      { ...contract, functionName: 'endTime' },
      {
        ...contract,
        functionName: 'isClaimed',
        args: [BigInt(entry?.index ?? 0)],
      },
    ],
    query: { enabled: !!account },
  });
  const token = reads.data?.[0].result;
  const merkleRoot = reads.data?.[1].result;
  // Only the variant with a deadline has this.
  const endTime = reads.data?.[2].result;
  const isClaimed = !!entry && reads.data?.[3].result;

  const tokenReads = useReadContracts({
    contracts: [
      { chainId, address: token!, abi: erc20Abi, functionName: 'symbol' },
      { chainId, address: token!, abi: erc20Abi, functionName: 'decimals' },
    ],
    query: { enabled: !!token },
  });
  const symbol = tokenReads.data?.[0].result ?? 'tokens';
  const decimals = tokenReads.data?.[1].result;

  const isListValid =
    !entry ||
    !merkleRoot ||
    !account ||
    verifyMerkleClaim(account, entry, merkleRoot);
  const isExpired = !!endTime && Date.now() / 1000 > Number(endTime);
  const hasReadError =
    reads.isError || (!!reads.data && (!token || !merkleRoot));
  const isLoading =
    !!account &&
    !claim.isError &&
    !hasReadError &&
    (claim.isLoading ||
      reads.isLoading ||
      (!!entry && (tokenReads.isLoading || isClaimed === undefined)));
  const canClaim =
    !!entry &&
    !isLoading &&
    !hasReadError &&
    isListValid &&
    !isExpired &&
    isClaimed === false;

  const handleClaim = async () => {
    if (!entry || !account) return;
    const amount = BigInt(entry.amount);
    const hash = await action.run({
      ...contract,
      functionName: 'claim',
      args: [BigInt(entry.index), account, amount, entry.proof],
    });
    if (!hash) return;
    await refreshReads();
    onClaimed?.({ hash, amount });
  };

  let message: React.ReactNode;
  let isProblem = false;
  if (!account) {
    message = 'Connect your wallet to see if you have something to claim.';
  } else if (claim.isError) {
    isProblem = true;
    message = "Couldn't load the list of claims.";
  } else if (hasReadError) {
    isProblem = true;
    message = "Couldn't read the claim contract on this chain.";
  } else if (isLoading) {
    message = 'Checking your wallet…';
  } else if (!entry) {
    message = 'This wallet has nothing to claim. If you expected something, try another wallet.';
  } else if (!isListValid) {
    isProblem = true;
    message = "This claim doesn't match the contract, so it would fail. The published list may be out of date.";
  } else if (isClaimed) {
    message = "You've claimed this.";
  } else if (isExpired) {
    message = `Claiming ended on ${formatDateTime(Number(endTime))}.`;
  } else if (endTime) {
    message = `Claim before ${formatDateTime(Number(endTime))}.`;
  }

  return (
    <section
      className={cn(
        'flex w-full max-w-sm flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm',
        className
      )}
    >
      <div className='space-y-1'>
        <h3 className='font-semibold leading-tight'>{title}</h3>
        {description && (
          <div className='text-sm text-muted-foreground'>{description}</div>
        )}
      </div>
      {entry && !isLoading && !hasReadError && isListValid && (
        <p className='break-words text-3xl font-semibold leading-none'>
          {decimals === undefined
            ? entry.amount
            : formatAmount(BigInt(entry.amount), decimals)}{' '}
          <span className='text-base font-medium text-muted-foreground'>
            {symbol}
          </span>
        </p>
      )}
      <div className='text-sm empty:hidden' aria-live='polite'>
        {message && (
          <p className={isProblem ? 'text-red-600' : 'text-muted-foreground'}>
            {message}
          </p>
        )}
        {action.error && (
          <p className='break-words text-red-600'>{action.error}</p>
        )}
      </div>
      {canClaim && (
        <Button type='button' onClick={handleClaim} disabled={action.isBusy}>
          {getActionLabel(action.step, 'Claim')}
        </Button>
      )}
    </section>
  );
}
