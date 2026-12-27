import * as React from 'react';
import { useAccount, useChainId, useReadContracts } from 'wagmi';
import {
  erc20Abi,
  isAddressEqual,
  parseAbi,
  zeroAddress,
  type Address,
  type Hash,
} from 'viem';
import { cn } from '@/lib/utils';
import { formatAmount } from '../format';
import {
  getActionLabel,
  useContractAction,
  useRefreshReads,
} from '../useContractAction';
import { AddressBadge } from './AddressBadge';
import { AddressInput } from './AddressInput';
import { Button } from './ui/button';

const votesAbi = parseAbi([
  'function delegates(address account) view returns (address)',
  'function getVotes(address account) view returns (uint256)',
  // What UNI, COMP and other tokens from before the standard call it.
  'function getCurrentVotes(address account) view returns (uint96)',
  'function delegate(address delegatee)',
]);

export type DelegateOption = {
  address: Address;
  name: string;
  description?: React.ReactNode;
};

export type DelegateVotesProps = {
  /** Address of the governance token (`ERC20Votes` or compatible). */
  token: Address;
  /** Chain of the token. Defaults to the app's current chain. */
  chainId?: number;
  /** Delegates to suggest. */
  delegates?: readonly DelegateOption[];
  title?: React.ReactNode;
  /** Called once the delegation is confirmed. */
  onDelegated?: (result: { delegate: Address; hash: Hash }) => void;
  className?: string;
};

export function DelegateVotes({
  token,
  chainId: chainIdProp,
  delegates,
  title = 'Your voting power',
  onDelegated,
  className,
}: DelegateVotesProps) {
  const { address: account } = useAccount();
  const currentChainId = useChainId();
  const chainId = chainIdProp ?? currentChainId;
  const action = useContractAction(chainId);
  const refreshReads = useRefreshReads();
  const [isChoosing, setIsChoosing] = React.useState(false);
  const [chosen, setChosen] = React.useState<Address | null>(null);
  const [target, setTarget] = React.useState<Address>();

  const base = { chainId, address: token } as const;
  const reads = useReadContracts({
    contracts: [
      { ...base, abi: erc20Abi, functionName: 'symbol' },
      { ...base, abi: erc20Abi, functionName: 'decimals' },
      { ...base, abi: erc20Abi, functionName: 'balanceOf', args: [account!] },
      { ...base, abi: votesAbi, functionName: 'delegates', args: [account!] },
      { ...base, abi: votesAbi, functionName: 'getVotes', args: [account!] },
      {
        ...base,
        abi: votesAbi,
        functionName: 'getCurrentVotes',
        args: [account!],
      },
    ],
    query: { enabled: !!account },
  });
  const symbol = reads.data?.[0].result ?? 'tokens';
  const decimals = reads.data?.[1].result ?? 18;
  const balance = reads.data?.[2].result;
  const delegate = reads.data?.[3].result;
  const votes = reads.data?.[4].result ?? reads.data?.[5].result;

  const isReady =
    balance !== undefined && delegate !== undefined && votes !== undefined;
  const isDelegated = !!delegate && delegate !== zeroAddress;
  const isSelf = isDelegated && !!account && isAddressEqual(delegate, account);

  const handleDelegate = async (delegatee: Address) => {
    setTarget(delegatee);
    const hash = await action.run({
      ...base,
      abi: votesAbi,
      functionName: 'delegate',
      args: [delegatee],
    });
    setTarget(undefined);
    if (!hash) return;
    setIsChoosing(false);
    setChosen(null);
    await refreshReads();
    onDelegated?.({ delegate: delegatee, hash });
  };

  const getLabel = (delegatee: Address | null | undefined, label: string) =>
    delegatee && target === delegatee
      ? getActionLabel(action.step, label)
      : label;
  const isCurrent = (address: Address | null) =>
    !!address && !!delegate && isAddressEqual(address, delegate);

  return (
    <section
      className={cn(
        'flex w-full max-w-sm flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm',
        className
      )}
    >
      <h3 className='font-semibold leading-tight'>{title}</h3>

      {!account ? (
        <p className='text-sm text-muted-foreground'>
          Connect your wallet to see your voting power.
        </p>
      ) : !isReady ? (
        reads.data || reads.isError ? (
          <p role='alert' className='text-sm text-red-600'>
            Couldn&apos;t read votes from this token on this chain.
          </p>
        ) : (
          <p role='status' className='text-sm text-muted-foreground'>
            Loading your votes…
          </p>
        )
      ) : (
        <>
          <div className='space-y-1'>
            <p className='break-words text-3xl font-semibold leading-none'>
              {formatAmount(votes, decimals, 2)}{' '}
              <span className='text-base font-medium text-muted-foreground'>
                votes
              </span>
            </p>
            <p className='text-sm text-muted-foreground'>
              You hold {formatAmount(balance, decimals, 2)} {symbol}
            </p>
          </div>

          {!isDelegated ? (
            <p className='rounded-md border border-amber-500/40 bg-amber-500/5 px-3 py-2 text-sm'>
              {balance > 0n
                ? `Your ${symbol} doesn't count in votes yet. Delegate to yourself to vote, or to someone who votes for you. You keep your tokens either way.`
                : `Votes only count once they're delegated. You can set this up before you hold any ${symbol}.`}
            </p>
          ) : (
            <div className='flex flex-wrap items-center gap-2 text-sm'>
              <span className='text-muted-foreground'>Delegated to</span>
              {isSelf ? (
                <span className='font-medium'>yourself</span>
              ) : (
                <AddressBadge address={delegate} chainId={chainId} size='sm' />
              )}
            </div>
          )}

          <div className='flex flex-col gap-2'>
            {!isSelf && (
              <Button
                type='button'
                onClick={() => handleDelegate(account)}
                disabled={action.isBusy}
              >
                {getLabel(account, 'Delegate to myself')}
              </Button>
            )}
            <Button
              type='button'
              variant='outline'
              aria-expanded={isChoosing}
              onClick={() => setIsChoosing(!isChoosing)}
              disabled={action.isBusy}
            >
              Choose someone else
            </Button>
          </div>

          {isChoosing && (
            <div className='flex flex-col gap-3 border-t pt-4'>
              {!!delegates?.length && (
                <ul className='flex flex-col gap-2 text-sm'>
                  {delegates.map(({ address, name, description }) => (
                    <li key={address} className='flex items-center gap-3'>
                      <div className='min-w-0 flex-1'>
                        <p className='truncate font-medium' title={address}>
                          {name}
                        </p>
                        {description && (
                          <div className='text-xs text-muted-foreground'>
                            {description}
                          </div>
                        )}
                      </div>
                      <Button
                        type='button'
                        size='sm'
                        variant='secondary'
                        aria-label={`Delegate to ${name}`}
                        disabled={action.isBusy || isCurrent(address)}
                        onClick={() => handleDelegate(address)}
                      >
                        {isCurrent(address)
                          ? 'Current'
                          : getLabel(address, 'Delegate')}
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
              <AddressInput
                label='Address or ENS name'
                disallowZeroAddress
                disabled={action.isBusy}
                onChange={setChosen}
              />
              <Button
                type='button'
                disabled={!chosen || isCurrent(chosen) || action.isBusy}
                onClick={() => chosen && handleDelegate(chosen)}
              >
                {isCurrent(chosen)
                  ? 'Already your delegate'
                  : getLabel(chosen, 'Delegate')}
              </Button>
            </div>
          )}
        </>
      )}
      <div className='text-sm empty:hidden' aria-live='polite'>
        {action.error && (
          <p className='break-words text-red-600'>{action.error}</p>
        )}
        {action.hash && !action.isBusy && !action.error && (
          <p>Delegation confirmed.</p>
        )}
      </div>
    </section>
  );
}
