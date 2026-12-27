import * as React from 'react';
import {
  useAccount,
  useChainId,
  useChains,
  useReadContract,
  useReadContracts,
} from 'wagmi';
import { erc20Abi, isAddressEqual, type Address, type Hash } from 'viem';
import { cn } from '@/lib/utils';
import { formatAmount, formatDate } from '../format';
import {
  RecurringPaymentsUnsupportedError,
  delegationManagerAbi,
  getNextChargeTime,
  getSubscriptionDelegation,
  requestSubscription,
  type Subscription,
} from '../subscriptions';
import {
  getActionLabel,
  useContractAction,
  useRefreshReads,
} from '../useContractAction';
import { getWalletErrorMessage } from './TxStatus';
import { Button } from './ui/button';

const day = 86_400;
const intervals = {
  day: { seconds: day, label: 'per day' },
  week: { seconds: 7 * day, label: 'per week' },
  // The contracts count seconds and don't know about calendar months.
  month: { seconds: 30 * day, label: 'every 30 days' },
} as const;

export type SubscribeButtonProps = {
  /** Address of the ERC-20 token to pay with. */
  token: Address;
  /** Price per period, in base units. This is also the most that can be collected. */
  amount: bigint;
  /** A month is 30 days. Defaults to `'month'`. */
  interval?: keyof typeof intervals;
  /** The account your server collects with. */
  collector: Address;
  /** Who gets paid. Only enforced by wallets that support it. */
  recipient: Address;
  /** Chain of the token. Defaults to the app's current chain. */
  chainId?: number;
  /** When the permission ends, in unix seconds. Defaults to a year from now. */
  expiresAt?: number;
  /** What the subscription is for, shown by the wallet. */
  description: string;
  /**
   * The user's subscription from your server, or `null` if they have none.
   * Leave it out to only remember it until the page is closed.
   */
  subscription?: Subscription | null;
  /** Save the subscription on your server here: collecting is impossible without it. */
  onSubscribe: (subscription: Subscription) => Promise<void> | void;
  /** Called once the cancellation is confirmed. */
  onCancel?: (result: { subscription: Subscription; hash: Hash }) => void;
  className?: string;
};

export function SubscribeButton({
  token,
  amount,
  interval = 'month',
  collector,
  recipient,
  chainId: chainIdProp,
  expiresAt,
  description,
  subscription: subscriptionProp,
  onSubscribe,
  onCancel,
  className,
}: SubscribeButtonProps) {
  const { address: account, connector } = useAccount();
  const currentChainId = useChainId();
  const chains = useChains();
  const [granted, setGranted] = React.useState<Subscription | null>(null);
  const [isUnsaved, setIsUnsaved] = React.useState(false);
  const [busy, setBusy] = React.useState<'signing' | 'saving'>();
  const [error, setError] = React.useState('');

  // After resubscribing, the server's copy can still be the canceled one.
  const subscription =
    granted && granted.startTime >= (subscriptionProp?.startTime ?? 0)
      ? granted
      : subscriptionProp;
  // Cancel where the subscription lives, even if new ones use another chain.
  const chainId = subscription?.chainId ?? chainIdProp ?? currentChainId;
  const paymentToken = subscription?.token ?? token;
  const action = useContractAction(chainId);
  const refreshReads = useRefreshReads();

  const tokenReads = useReadContracts({
    contracts: [
      { chainId, address: paymentToken, abi: erc20Abi, functionName: 'symbol' },
      {
        chainId,
        address: paymentToken,
        abi: erc20Abi,
        functionName: 'decimals',
      },
    ],
  });
  const symbol = tokenReads.data?.[0].result;
  const decimals = tokenReads.data?.[1].result;

  const delegation = React.useMemo(
    () => subscription && getSubscriptionDelegation(subscription),
    [subscription]
  );
  const manager = {
    chainId,
    address: subscription?.delegationManager,
    abi: delegationManagerAbi,
  } as const;
  const delegationHash = useReadContract({
    ...manager,
    functionName: 'getDelegationHash',
    args: delegation ? [delegation] : undefined,
    query: { enabled: !!delegation },
  }).data;
  const isCanceled =
    useReadContract({
      ...manager,
      functionName: 'disabledDelegations',
      args: delegationHash ? [delegationHash] : undefined,
      query: { enabled: !!delegationHash },
    }).data === true;

  const now = Date.now() / 1000;
  const isActive =
    !!subscription && !isCanceled && subscription.expiresAt > now;
  const nextCharge = subscription && getNextChargeTime(subscription, now);
  const isSubscriber =
    !!subscription &&
    !!account &&
    isAddressEqual(subscription.subscriber, account);

  const getPrice = (value: bigint, periodSeconds: number) => {
    if (decimals === undefined || !symbol) return '';
    const period = Object.values(intervals).find(
      ({ seconds }) => seconds === periodSeconds
    );
    return `${formatAmount(value, decimals)} ${symbol} ${
      period?.label ?? `every ${Math.round(periodSeconds / day)} days`
    }`;
  };

  const save = async (toSave: Subscription) => {
    setBusy('saving');
    setError('');
    try {
      await onSubscribe(toSave);
      setIsUnsaved(false);
    } catch {
      setIsUnsaved(true);
    } finally {
      setBusy(undefined);
    }
  };

  const handleSubscribe = async () => {
    if (!account || !connector || busy) return;
    setBusy('signing');
    setError('');
    try {
      const startTime = Math.floor(Date.now() / 1000);
      const result = await requestSubscription(
        (await connector.getProvider()) as Parameters<
          typeof requestSubscription
        >[0],
        {
          chainId,
          subscriber: account,
          collector,
          recipient,
          token,
          amount: amount.toString(),
          periodSeconds: intervals[interval].seconds,
          startTime,
          expiresAt: Math.floor(expiresAt ?? startTime + 365 * day),
          justification: description,
        }
      );
      setGranted(result);
      await save(result);
    } catch (error) {
      setError(
        error instanceof RecurringPaymentsUnsupportedError
          ? `Your wallet can't approve recurring payments on ${
              chains.find(({ id }) => id === chainId)?.name ?? 'this network'
            }. MetaMask can on many networks.`
          : getWalletErrorMessage(error)
      );
    } finally {
      setBusy(undefined);
    }
  };

  const handleCancel = async () => {
    if (!subscription || !delegation) return;
    const hash = await action.run({
      address: subscription.delegationManager,
      abi: delegationManagerAbi,
      functionName: 'disableDelegation',
      args: [delegation],
    });
    if (!hash) return;
    setIsUnsaved(false);
    await refreshReads();
    onCancel?.({ subscription, hash });
  };

  const price = getPrice(amount, intervals[interval].seconds);

  return (
    <div className={cn('flex w-full max-w-sm flex-col gap-2 text-sm', className)}>
      {isActive ? (
        <div className='flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground'>
          <div className='space-y-1'>
            <p className='font-medium'>
              {isUnsaved
                ? 'Approved, but not started yet'
                : `Subscribed: ${getPrice(BigInt(subscription.amount), subscription.periodSeconds)}`}
            </p>
            {isUnsaved ? (
              <p className='text-red-600'>
                Your approval couldn&apos;t be saved. Try again, or cancel it.
              </p>
            ) : (
              <p className='text-muted-foreground'>
                {nextCharge
                  ? `Next charge from ${formatDate(nextCharge)}`
                  : `No more charges. Ends ${formatDate(subscription.expiresAt)}`}
              </p>
            )}
          </div>
          {isUnsaved && (
            <Button
              type='button'
              onClick={() => save(subscription)}
              disabled={!!busy || action.isBusy}
            >
              {busy === 'saving' ? 'Saving…' : 'Try again'}
            </Button>
          )}
          {!delegation ? (
            <p className='text-muted-foreground'>
              To cancel, remove this permission in your wallet.
            </p>
          ) : isSubscriber ? (
            <>
              <Button
                type='button'
                variant='outline'
                onClick={handleCancel}
                disabled={!!busy || action.isBusy}
              >
                {getActionLabel(action.step, 'Cancel subscription')}
              </Button>
              <p className='text-xs text-muted-foreground'>
                Canceling is a transaction, so it costs a network fee.
              </p>
            </>
          ) : (
            <p className='text-muted-foreground'>
              Connect the wallet you subscribed with to cancel.
            </p>
          )}
        </div>
      ) : (
        <>
          <Button
            type='button'
            onClick={handleSubscribe}
            disabled={!account || !price || !!busy}
          >
            {!account
              ? 'Connect wallet to subscribe'
              : busy === 'signing'
                ? 'Confirm in your wallet…'
                : busy === 'saving'
                  ? 'Saving…'
                  : price
                    ? `Subscribe for ${price}`
                    : 'Subscribe'}
          </Button>
          <p className='text-muted-foreground'>
            {isCanceled
              ? 'Your subscription is canceled. Nothing more can be collected.'
              : 'Approve once. No more than this can be collected, and you can cancel anytime.'}
          </p>
        </>
      )}
      <div className='empty:hidden' aria-live='polite'>
        {(error || action.error) && (
          <p className='break-words text-red-600'>{error || action.error}</p>
        )}
      </div>
    </div>
  );
}
