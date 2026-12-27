import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useAccount, useChainId, useChains, usePublicClient } from 'wagmi';
import {
  decodeErrorResult,
  erc20Abi,
  isAddressEqual,
  maxUint256,
  parseAbi,
  parseEventLogs,
  zeroAddress,
  type Abi,
  type Address,
  type Hex,
  type Log,
} from 'viem';
import { cn } from '@/lib/utils';
import { formatAmount, shortenAddress } from '../format';
import { getWalletErrorMessage } from './TxStatus';

// `Transfer` and `Approval` have the same signature for ERC-20 and ERC-721, and
// only differ in whether the last argument is indexed.
const erc20Events = parseAbi([
  'event Approval(address indexed owner, address indexed spender, uint256 value)',
]);
const erc721Events = parseAbi([
  'event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)',
  'event Approval(address indexed owner, address indexed spender, uint256 indexed tokenId)',
  'event ApprovalForAll(address indexed owner, address indexed operator, bool approved)',
]);
const erc1155Events = parseAbi([
  'event TransferSingle(address indexed operator, address indexed from, address indexed to, uint256 id, uint256 value)',
  'event TransferBatch(address indexed operator, address indexed from, address indexed to, uint256[] ids, uint256[] values)',
]);

/** Many apps approve the maximum and some tokens count down from it. */
const unlimitedThreshold = maxUint256 / 2n;

// Defined here because older viem versions don't export it, which would break
// the whole package. The address viem uses for the chain's own currency.
const ethAddress = '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee';

export type TxPreviewCall = { to: Address; data?: Hex; value?: bigint };

export type TxPreviewChange = {
  type: 'native' | 'erc20' | 'nft';
  /** Contract of the token. Undefined for the native currency. */
  token?: Address;
  symbol: string;
  decimals: number;
  /** In base units. Negative when it leaves the wallet. */
  amount: bigint;
  /** NFTs only, when the token id is known. */
  tokenId?: bigint;
};

export type TxPreviewApproval = {
  /** `'nft'` is a single NFT, `'collection'` all NFTs of a contract. */
  type: 'erc20' | 'nft' | 'collection';
  token: Address;
  symbol: string;
  spender: Address;
  /** ERC-20 only, in base units. */
  amount?: bigint;
  decimals?: number;
  tokenId?: bigint;
  isUnlimited: boolean;
  /** Whether it takes away an existing approval instead of granting one. */
  isRevoked: boolean;
};

export type TxPreviewResult = {
  willSucceed: boolean;
  /** Why it would fail, if it would. */
  error?: string;
  changes: TxPreviewChange[];
  approvals: TxPreviewApproval[];
};

export type TxPreviewProps = {
  /** Contract or account the transaction is sent to. */
  to?: Address;
  /** Encoded calldata for contract calls. */
  data?: Hex;
  /** Native currency value in wei. */
  value?: bigint;
  /** Several calls that run in order, instead of `to`, `data` and `value`. */
  calls?: readonly TxPreviewCall[];
  /** Chain to simulate on. Defaults to the app's current chain. */
  chainId?: number;
  /** Sender to simulate as. Defaults to the connected account. */
  account?: Address;
  /** ABI of the called contract. Only used to name its custom errors. */
  abi?: Abi;
  enabled?: boolean;
  /** Milliseconds between simulations, or `false` to run once. Defaults to 30 seconds. */
  refreshInterval?: number | false;
  /**
   * Called with every new result, and with `undefined` while there is none, for
   * example to disable a button when `willSucceed` is false.
   */
  onResult?: (result: TxPreviewResult | undefined) => void;
  label?: React.ReactNode;
  className?: string;
};

function getFailureReason(
  { data, error }: { data?: Hex; error?: unknown },
  abi: Abi | undefined
): string {
  if (data && data !== '0x') {
    try {
      // Decodes `Error(string)` and `Panic(uint256)` even without an ABI.
      const { errorName, args } = decodeErrorResult({ abi: abi ?? [], data });
      if (errorName === 'Error') return String(args?.[0]);
      if (errorName !== 'Panic') return errorName;
    } catch {
      // A custom error that isn't in the ABI.
    }
  }
  const message = (error as { details?: string } | undefined)?.details;
  return message || 'The contract rejected it without giving a reason.';
}

function readLogs(logs: Log[], account: Address) {
  const isAccount = (address: Address) => isAddressEqual(address, account);
  const nfts: { token: Address; tokenId: bigint; amount: bigint }[] = [];
  const approvals: Omit<TxPreviewApproval, 'symbol'>[] = [];

  for (const { address, args } of parseEventLogs({
    abi: erc721Events,
    eventName: 'Transfer',
    logs,
  })) {
    const amount =
      (isAccount(args.to) ? 1n : 0n) - (isAccount(args.from) ? 1n : 0n);
    nfts.push({ token: address, tokenId: args.tokenId, amount });
  }
  for (const { address, args } of parseEventLogs({
    abi: erc1155Events,
    logs,
  })) {
    const direction =
      (isAccount(args.to) ? 1n : 0n) - (isAccount(args.from) ? 1n : 0n);
    const entries =
      'ids' in args
        ? args.ids.map((id, index) => [id, args.values[index]] as const)
        : [[args.id, args.value] as const];
    for (const [tokenId, value] of entries) {
      nfts.push({ token: address, tokenId, amount: direction * value });
    }
  }

  for (const { address, args } of parseEventLogs({ abi: erc20Events, logs })) {
    if (!isAccount(args.owner)) continue;
    approvals.push({
      type: 'erc20',
      token: address,
      spender: args.spender,
      amount: args.value,
      isUnlimited: args.value >= unlimitedThreshold,
      isRevoked: args.value === 0n,
    });
  }
  for (const log of parseEventLogs({ abi: erc721Events, logs })) {
    if (log.eventName === 'Transfer' || !isAccount(log.args.owner)) continue;
    if (log.eventName === 'Approval') {
      approvals.push({
        type: 'nft',
        token: log.address,
        spender: log.args.spender,
        tokenId: log.args.tokenId,
        isUnlimited: false,
        isRevoked: log.args.spender === zeroAddress,
      });
    } else {
      approvals.push({
        type: 'collection',
        token: log.address,
        spender: log.args.operator,
        isUnlimited: log.args.approved,
        isRevoked: !log.args.approved,
      });
    }
  }

  // The same NFT can pass through the wallet, and an approval can be set twice.
  // Only where they end up matters.
  const netNfts = new Map<string, (typeof nfts)[number]>();
  for (const nft of nfts) {
    const key = `${nft.token}:${nft.tokenId}`;
    const amount = (netNfts.get(key)?.amount ?? 0n) + nft.amount;
    netNfts.set(key, { ...nft, amount });
  }
  const finalApprovals = new Map<string, (typeof approvals)[number]>();
  for (const approval of approvals) {
    const { type, token, tokenId, spender } = approval;
    finalApprovals.set(
      type === 'nft' ? `${token}:${tokenId}` : `${token}:${type}:${spender}`,
      approval
    );
  }
  return {
    nfts: [...netNfts.values()].filter(({ amount }) => amount !== 0n),
    // Every NFT contract seen, including ones with no net change.
    nftContracts: new Set(nfts.map(({ token }) => token.toLowerCase())),
    approvals: [...finalApprovals.values()],
  };
}

type Client = NonNullable<ReturnType<typeof usePublicClient>>;

async function simulate(
  client: Client,
  account: Address,
  calls: readonly TxPreviewCall[],
  native: { symbol: string; decimals: number },
  abi: Abi | undefined
): Promise<TxPreviewResult> {
  if (!client.simulateCalls) {
    throw new Error('Transaction previews need viem 2.23 or later.');
  }
  let simulation;
  try {
    simulation = await client.simulateCalls({
      account,
      calls: calls as TxPreviewCall[],
      traceAssetChanges: true,
    });
  } catch (error) {
    // Sending more than the balance fails the request itself, not the call.
    if (/insufficient (funds|balance)/i.test(String(error))) {
      return {
        willSucceed: false,
        error: `Not enough ${native.symbol} to send this.`,
        changes: [],
        approvals: [],
      };
    }
    throw error;
  }

  const results = simulation.results as readonly {
    status: 'success' | 'failure';
    data?: Hex;
    error?: unknown;
    logs?: Log[];
  }[];
  const failure = results.find(({ status }) => status === 'failure');
  if (failure) {
    return {
      willSucceed: false,
      error: getFailureReason(failure, abi),
      changes: [],
      approvals: [],
    };
  }

  const { nfts, nftContracts, approvals } = readLogs(
    results.flatMap(({ logs }) => logs ?? []),
    account
  );

  const tokens = new Map(
    simulation.assetChanges.map(({ token }) => [
      token.address.toLowerCase(),
      token,
    ])
  );
  const getToken = async (address: Address) => {
    const known = tokens.get(address.toLowerCase());
    if (known) return known;
    const [symbol, decimals] = await Promise.all([
      client
        .readContract({ address, abi: erc20Abi, functionName: 'symbol' })
        .catch(() => undefined),
      client
        .readContract({ address, abi: erc20Abi, functionName: 'decimals' })
        .catch(() => undefined),
    ]);
    return { address, symbol, decimals };
  };

  const changes: TxPreviewChange[] = [];
  for (const { token, value } of simulation.assetChanges) {
    if (value.diff === 0n) continue;
    if (token.address.toLowerCase() === ethAddress) {
      // viem calls it ETH on every chain.
      changes.push({ type: 'native', ...native, amount: value.diff });
    } else if (!nftContracts.has(token.address.toLowerCase())) {
      changes.push({
        type: 'erc20',
        token: token.address,
        symbol: token.symbol ?? shortenAddress(token.address),
        decimals: token.decimals ?? 0,
        amount: value.diff,
      });
    }
  }
  for (const { token, tokenId, amount } of nfts) {
    const { symbol } = await getToken(token);
    changes.push({
      type: 'nft',
      token,
      symbol: symbol || shortenAddress(token),
      decimals: 0,
      amount,
      tokenId,
    });
  }

  return {
    willSucceed: true,
    changes: changes.sort((a, b) => Number(a.amount > 0n) - Number(b.amount > 0n)),
    approvals: await Promise.all(
      approvals.map(async (approval) => {
        const { symbol, decimals } = await getToken(approval.token);
        return {
          ...approval,
          symbol: symbol || shortenAddress(approval.token),
          ...(approval.type === 'erc20' && { decimals: decimals ?? 0 }),
        };
      })
    ),
  };
}

function describeApproval(approval: TxPreviewApproval): string {
  const { type, symbol, amount, decimals, tokenId, isUnlimited, isRevoked } =
    approval;
  const spender = shortenAddress(approval.spender);
  if (isRevoked) {
    return type === 'nft'
      ? `Removes the approval on ${symbol} #${tokenId}`
      : `Stops ${spender} from using your ${symbol}`;
  }
  if (type === 'collection') return `Lets ${spender} move all your ${symbol} NFTs`;
  if (type === 'nft') return `Lets ${spender} move ${symbol} #${tokenId}`;
  return isUnlimited
    ? `Lets ${spender} spend all your ${symbol}, with no limit`
    : `Lets ${spender} spend up to ${formatAmount(amount!, decimals!)} ${symbol}`;
}

export function TxPreview({
  to,
  data,
  value,
  calls: callsProp,
  chainId: chainIdProp,
  account: accountProp,
  abi,
  enabled = true,
  refreshInterval = 30_000,
  onResult,
  label = 'What this transaction does',
  className,
}: TxPreviewProps) {
  const { address: connectedAccount } = useAccount();
  const currentChainId = useChainId();
  const chains = useChains();
  const chainId = chainIdProp ?? currentChainId;
  const account = accountProp ?? connectedAccount;
  const client = usePublicClient({ chainId });
  const native = chains.find(({ id }) => id === chainId)?.nativeCurrency ?? {
    symbol: 'ETH',
    decimals: 18,
  };

  const calls = callsProp ?? (to ? [{ to, data, value }] : []);
  const hasRequest = enabled && calls.length > 0;

  const preview = useQuery({
    queryKey: [
      'hone-tx-preview',
      chainId,
      account,
      // Query keys can't hold a bigint.
      calls.map((call) => [call.to, call.data, call.value?.toString()]),
    ],
    queryFn: () =>
      simulate(
        client!,
        account!,
        calls,
        { symbol: native.symbol, decimals: native.decimals },
        abi
      ),
    enabled: hasRequest && !!account && !!client,
    refetchInterval: refreshInterval,
    retry: false,
  });
  // After a failed refresh the last result no longer says what will happen.
  const result = hasRequest && !preview.isError ? preview.data : undefined;

  const onResultRef = React.useRef(onResult);
  onResultRef.current = onResult;
  React.useEffect(() => {
    onResultRef.current?.(result);
  }, [result]);

  if (!hasRequest) return null;

  const isUnchanged =
    result?.willSucceed && !result.changes.length && !result.approvals.length;

  return (
    <div
      role={result && !result.willSucceed ? 'alert' : 'status'}
      aria-live='polite'
      className={cn(
        'flex flex-col gap-2 rounded-lg border bg-card px-3.5 py-3 text-sm text-card-foreground shadow-sm',
        className
      )}
    >
      <p className='text-muted-foreground'>{label}</p>

      {!account && (
        <p className='text-muted-foreground'>
          Connect your wallet to see a preview.
        </p>
      )}
      {account && preview.isLoading && (
        <p className='flex items-center gap-2 text-muted-foreground'>
          <Loader2 className='h-4 w-4 shrink-0 animate-spin' aria-hidden />
          Simulating…
        </p>
      )}
      {preview.isError && (
        <div className='flex items-start gap-2'>
          <AlertTriangle
            className='mt-0.5 h-4 w-4 shrink-0 text-amber-600'
            aria-hidden
          />
          <div className='min-w-0'>
            <p>
              Couldn&apos;t preview this transaction. Check the details in your
              wallet before you confirm.
            </p>
            <p className='break-words text-xs text-muted-foreground'>
              {getWalletErrorMessage(preview.error)}
            </p>
          </div>
        </div>
      )}

      {result && !result.willSucceed && (
        <div className='flex items-start gap-2'>
          <XCircle className='mt-0.5 h-4 w-4 shrink-0 text-red-600' aria-hidden />
          <div className='min-w-0'>
            <p className='font-medium'>This transaction would fail</p>
            <p className='break-words text-red-600'>{result.error}</p>
          </div>
        </div>
      )}

      {result && result.changes.length > 0 && (
        <ul className='flex flex-col gap-1.5'>
          {result.changes.map((change) => {
            const isIncoming = change.amount > 0n;
            const amount = isIncoming ? change.amount : -change.amount;
            const Icon = isIncoming ? ArrowDownLeft : ArrowUpRight;
            return (
              <li
                key={`${change.token ?? 'native'}:${change.tokenId ?? ''}`}
                className='flex items-center justify-between gap-3'
              >
                <span className='flex items-center gap-2'>
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0',
                      isIncoming ? 'text-emerald-600' : 'text-red-600'
                    )}
                    aria-hidden
                  />
                  {isIncoming ? 'You get' : 'You send'}
                </span>
                <span className='min-w-0 break-words text-right font-medium'>
                  {isIncoming ? '+' : '−'}
                  {formatAmount(amount, change.decimals)} {change.symbol}
                  {change.tokenId !== undefined && ` #${change.tokenId}`}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {result && result.approvals.length > 0 && (
        <ul className='flex flex-col gap-1.5'>
          {result.approvals.map((approval) => {
            const Icon = approval.isRevoked ? ShieldCheck : ShieldAlert;
            return (
              <li
                key={`${approval.token}:${approval.type}:${approval.spender}:${approval.tokenId ?? ''}`}
                className='flex items-start gap-2'
              >
                <Icon
                  className={cn(
                    'mt-0.5 h-4 w-4 shrink-0',
                    approval.isRevoked
                      ? 'text-emerald-600'
                      : approval.isUnlimited
                        ? 'text-red-600'
                        : 'text-amber-600'
                  )}
                  aria-hidden
                />
                <span className='min-w-0 break-words' title={approval.spender}>
                  {describeApproval(approval)}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {isUnchanged && <p>Your balances and approvals stay the same.</p>}
      {result?.willSucceed && (
        <p className='text-xs text-muted-foreground'>
          Simulated on the latest block, without the network fee. The outcome can
          change before it&apos;s confirmed.
        </p>
      )}
    </div>
  );
}
