import * as React from 'react';
import {
  useAccount,
  useChainId,
  useChains,
  useConfig,
  useSendTransaction,
  useSwitchChain,
  useWriteContract,
} from 'wagmi';
import { waitForTransactionReceipt } from 'wagmi/actions';
import {
  formatUnits,
  isAddress,
  parseAbi,
  zeroAddress,
  type Address,
  type Hash,
} from 'viem';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from './ui/drawer';
import { Input } from './ui/input';
import PolygonLogo from '../../public/logos/polygon_logo';
import OptimismLogo from '../../public/logos/optimism_logo';
import BaseLogo from '../../public/logos/base_logo';
import EthereumLogo from '../../public/logos/ethereum_logo';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import {
  defaultCurrencies,
  getChainCurrencies,
  parseAmount,
  type ChainCurrency,
  type TipCurrency,
} from '../currencies';

// USDT on Ethereum returns nothing from `transfer`, so an ABI that declares the
// standard `bool` return value (like viem's `erc20Abi`) fails to decode it.
const transferAbi = parseAbi(['function transfer(address to, uint256 amount)']);

const chainLogos: Record<
  number,
  React.ComponentType<React.SVGProps<SVGSVGElement>>
> = {
  1: EthereumLogo,
  10: OptimismLogo,
  137: PolygonLogo,
  8453: BaseLogo,
};

// Tailwind only generates classes it can find as complete strings.
const chainShadows: Record<number, string> = {
  1: 'shadow-gray-600',
  10: 'shadow-red-600',
  137: 'shadow-violet-600',
  8453: 'shadow-blue-600',
};

function getErrorMessage(error: unknown): string {
  const { shortMessage, message } = error as {
    shortMessage?: string;
    message?: string;
  };
  return shortMessage || message || 'Something went wrong. Please try again.';
}

const TOTAL_BPS = 10_000;

export type SplitRecipient = {
  address: Address;
  /** Share of the total, in `shareUnit`s. */
  share: number;
  /** Shown instead of the address in the breakdown. */
  label?: React.ReactNode;
};

/** How recipients' shares are expressed. */
export type SplitShareUnit = 'percent' | 'bps';

export type SplitTransferStatus =
  | 'idle'
  | 'signing'
  | 'pending'
  | 'confirmed'
  | 'failed';

/** A recipient's transfer once every split payment is confirmed. */
export type SplitTransfer = {
  address: Address;
  amount: bigint;
  hash: Hash;
};

export type SplitPaymentResult = {
  chainId: number;
  currency: ChainCurrency;
  /** Total sent, in the currency's base units. */
  total: bigint;
  transfers: SplitTransfer[];
};

/**
 * Converts shares to basis points, or explains why they can't be used: every
 * address has to be valid and every share positive, with at most 2 decimals
 * for percentages and none for basis points, adding up to 100%.
 */
export function getSplitBps(
  recipients: readonly SplitRecipient[],
  shareUnit: SplitShareUnit = 'percent'
): { bps: number[]; error?: undefined } | { bps?: undefined; error: string } {
  if (!recipients.length) return { error: 'Add at least one recipient.' };
  const bps: number[] = [];
  for (const [index, { address, share }] of recipients.entries()) {
    const name = `Recipient ${index + 1}`;
    if (!isAddress(address) || address === zeroAddress) {
      return { error: `${name} has an invalid address.` };
    }
    const value = shareUnit === 'percent' ? share * 100 : share;
    const rounded = Math.round(value);
    if (!Number.isFinite(value) || Math.abs(value - rounded) > 1e-6) {
      return {
        error:
          shareUnit === 'percent'
            ? `${name}'s share can have at most 2 decimal places.`
            : `${name}'s share has to be a whole number of basis points.`,
      };
    }
    if (rounded <= 0) return { error: `${name}'s share has to be above 0.` };
    bps.push(rounded);
  }
  const sum = bps.reduce((a, b) => a + b, 0);
  if (sum !== TOTAL_BPS) {
    return {
      error: `Shares have to add up to 100%, not ${formatBps(sum)}.`,
    };
  }
  return { bps };
}

/**
 * Splits `total` by basis points. Rounding leftovers go to the last
 * recipient, so the amounts always add up to `total`.
 */
export function splitAmount(total: bigint, bps: readonly number[]): bigint[] {
  const amounts = bps.map(
    (share) => (total * BigInt(share)) / BigInt(TOTAL_BPS)
  );
  const rest = total - amounts.reduce((a, b) => a + b, 0n);
  if (amounts.length) amounts[amounts.length - 1] += rest;
  return amounts;
}

function formatBps(bps: number) {
  return `${bps / 100}%`;
}

function shortenAddress(address: string) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

type TransferState = {
  status: SplitTransferStatus;
  hash?: Hash;
  error?: string;
};

/** What a send is locked to once its first transfer has gone out. */
type Run = {
  chainId: number;
  currency: ChainCurrency;
  total: bigint;
  amounts: bigint[];
};

const statusLabels: Record<SplitTransferStatus, string> = {
  idle: '',
  signing: 'Confirm in your wallet…',
  pending: 'Pending…',
  confirmed: 'Confirmed',
  failed: 'Failed',
};

const statusClasses: Record<SplitTransferStatus, string> = {
  idle: '',
  signing: 'text-muted-foreground',
  pending: 'text-muted-foreground',
  confirmed: 'text-green-600',
  failed: 'text-red-600',
};

export type SplitPaymentDrawerProps = {
  /** Who gets paid, and their share of the total. */
  recipients: readonly SplitRecipient[];
  /** Whether shares are percentages (default) or basis points. */
  shareUnit?: SplitShareUnit;
  /**
   * Total to split, as a decimal amount of the chosen currency. When left out,
   * the user enters it.
   */
  amount?: string;
  /** Heading of the drawer. */
  title?: React.ReactNode;
  /** Text under the title. */
  description?: React.ReactNode;
  /**
   * Ids of the chains to offer, in order. They also have to be in your wagmi
   * config; ones that aren't are left out. Defaults to every chain in the config.
   */
  chains?: readonly number[];
  /**
   * Currencies to offer, in order. Each is only shown on the chains it exists
   * on. Defaults to the native currency and every built-in token.
   */
  currencies?: readonly TipCurrency[];
  /** Called once every recipient's transfer is confirmed. */
  onSuccess?: (result: SplitPaymentResult) => void;
  /**
   * Element that opens the drawer, instead of the default button. It has to
   * accept a ref and button props, as a plain `<button>` does.
   */
  trigger?: React.ReactElement;
  /** Extra classes for the default button. */
  className?: string;
};

export function SplitPaymentDrawer({
  recipients,
  shareUnit = 'percent',
  amount: fixedAmount,
  title = 'Split payment',
  description = 'Send one payment, split between several recipients.',
  chains: chainIds,
  currencies: offeredCurrencies = defaultCurrencies,
  onSuccess,
  trigger,
  className,
}: SplitPaymentDrawerProps) {
  const amountId = React.useId();
  const [enteredAmount, setEnteredAmount] = React.useState('');
  const [currencyId, setCurrencyId] = React.useState('');
  const [isSending, setIsSending] = React.useState(false);
  const [error, setError] = React.useState('');
  const [run, setRun] = React.useState<Run>();
  const [transfers, setTransfers] = React.useState<TransferState[]>([]);

  const config = useConfig();
  const { address: account, chainId: walletChainId } = useAccount();
  const currentChainId = useChainId();
  const configChains = useChains();
  const { switchChainAsync } = useSwitchChain();
  const { sendTransactionAsync } = useSendTransaction();
  const { writeContractAsync } = useWriteContract();

  const amount = fixedAmount ?? enteredAmount;
  const split = getSplitBps(recipients, shareUnit);

  const chains = chainIds
    ? chainIds.flatMap((id) => configChains.find((c) => c.id === id) ?? [])
    : configChains;
  // The app can be on a chain that isn't offered here. Sending then switches to
  // the first one that is.
  const chain = chains.find(({ id }) => id === currentChainId) ?? chains[0];

  const currencies = chain ? getChainCurrencies(chain, offeredCurrencies) : [];
  const currency =
    currencies.length === 1
      ? currencies[0]
      : currencies.find(({ id }) => id === currencyId);
  const total = currency && parseAmount(amount, currency.decimals);
  const amounts =
    run?.amounts ?? (total && split.bps ? splitAmount(total, split.bps) : []);
  const isTooSmall = amounts.some((value) => value === 0n);

  const getStatus = (index: number) => transfers[index]?.status ?? 'idle';
  const toSend = recipients.flatMap((_, index) =>
    ['idle', 'failed'].includes(getStatus(index)) ? [index] : []
  );
  const isDone = Boolean(run) && !toSend.length;
  const allConfirmed =
    Boolean(run) &&
    recipients.every((_, index) => getStatus(index) === 'confirmed');
  const hasFailed = recipients.some((_, index) => getStatus(index) === 'failed');

  const shown = run ?? (currency && total ? { currency, total } : undefined);
  const explorerUrl = configChains.find(({ id }) => id === run?.chainId)
    ?.blockExplorers?.default.url;

  let hint = '';
  if (split.error) {
    hint = `Split payments are unavailable: ${split.error}`;
  } else if (!currencies.length) {
    hint = chain
      ? `There are no currencies to send on ${chain.name}.`
      : 'Split payments are unavailable: no supported chain is configured.';
  } else if (!account) {
    hint = 'Connect your wallet to send the payment.';
  } else if (amount && currency && !total) {
    hint = fixedAmount
      ? `${currency.symbol} can't represent the amount ${fixedAmount} exactly.`
      : `Enter an amount above 0 with at most ${currency.decimals} decimal places.`;
  } else if (!run && isTooSmall) {
    hint = 'The amount is too small to split between every recipient.';
  }

  // Report the completed split exactly once.
  const onSuccessRef = React.useRef(onSuccess);
  onSuccessRef.current = onSuccess;
  const reported = React.useRef<Run | undefined>(undefined);
  React.useEffect(() => {
    if (!run || !allConfirmed || reported.current === run) return;
    reported.current = run;
    onSuccessRef.current?.({
      chainId: run.chainId,
      currency: run.currency,
      total: run.total,
      transfers: recipients.map(({ address }, index) => ({
        address,
        amount: run.amounts[index],
        hash: transfers[index].hash!,
      })),
    });
  }, [run, allConfirmed, recipients, transfers]);

  const updateTransfer = (index: number, update: TransferState) =>
    setTransfers((current) => {
      const next = recipients.map((_, i) => current[i] ?? { status: 'idle' });
      next[index] = update;
      return next as TransferState[];
    });

  const handleSwitchChain = async (id: number) => {
    setError('');
    try {
      await switchChainAsync({ chainId: id });
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  const handleSend = async () => {
    const current =
      run ??
      (split.bps && chain && currency && total && !isTooSmall
        ? {
            chainId: chain.id,
            currency,
            total,
            amounts: splitAmount(total, split.bps),
          }
        : undefined);
    if (!current || !toSend.length) return;
    const { chainId, currency: sendCurrency } = current;
    setError('');
    setIsSending(true);
    try {
      // The wallet can also be on a chain that isn't in the wagmi config, which
      // only `walletChainId` tells us.
      if (walletChainId !== chainId) await switchChainAsync({ chainId });
    } catch (error) {
      setError(getErrorMessage(error));
      setIsSending(false);
      return;
    }
    for (const index of toSend) {
      const to = recipients[index].address;
      const value = current.amounts[index];
      updateTransfer(index, { status: 'signing' });
      let hash: Hash;
      try {
        hash = sendCurrency.address
          ? await writeContractAsync({
              chainId,
              address: sendCurrency.address,
              abi: transferAbi,
              functionName: 'transfer',
              args: [to, value],
            })
          : await sendTransactionAsync({ chainId, to, value });
      } catch (error) {
        const message = getErrorMessage(error);
        updateTransfer(index, { status: 'failed', error: message });
        setError(message);
        // Don't keep asking the wallet after the user stopped.
        break;
      }
      // From now on the split is locked to what was sent.
      setRun(current);
      updateTransfer(index, { status: 'pending', hash });
      waitForTransactionReceipt(config, { hash, chainId }).then(
        ({ status }) =>
          updateTransfer(
            index,
            status === 'success'
              ? { status: 'confirmed', hash }
              : { status: 'failed', hash, error: 'Transaction reverted.' }
          ),
        (error) =>
          updateTransfer(index, {
            status: 'failed',
            hash,
            error: getErrorMessage(error),
          })
      );
    }
    setIsSending(false);
  };

  const isLocked = isSending || Boolean(run);
  const pendingCount = recipients.filter((_, index) =>
    ['signing', 'pending'].includes(getStatus(index))
  ).length;

  return (
    <Drawer>
      <DrawerTrigger asChild>
        {trigger ?? (
          <Button
            type='button'
            size='sm'
            variant='outline'
            className={cn('flex items-center gap-2', className)}
          >
            <span>Split Payment</span>
          </Button>
        )}
      </DrawerTrigger>
      <DrawerContent className='max-h-[90dvh]'>
        <div className='mx-auto w-full max-w-sm overflow-y-auto'>
          <DrawerHeader className='space-y-4'>
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerDescription asChild>
              <div>{description}</div>
            </DrawerDescription>
          </DrawerHeader>
          <div className='flex flex-col gap-6 p-4'>
            <h3 className='text-lg font-semibold'>Select Chain</h3>
            <div className='flex flex-wrap gap-2'>
              {chains.map(({ id, name }) => {
                const Logo = chainLogos[id];
                const isSelected = id === (run?.chainId ?? chain?.id);
                return (
                  <Button
                    key={id}
                    type='button'
                    onClick={() => handleSwitchChain(id)}
                    disabled={isLocked}
                    size='sm'
                    aria-pressed={isSelected}
                    className={cn(
                      'h-8 gap-2 border',
                      isSelected && 'border-primary bg-accent shadow-md',
                      isSelected && chainShadows[id]
                    )}
                    variant={isSelected ? 'outline' : 'secondary'}
                  >
                    {Logo && <Logo className='h-5 w-5' aria-hidden />}
                    {name}
                  </Button>
                );
              })}
            </div>
            <Select
              value={(run?.currency ?? currency)?.id ?? ''}
              onValueChange={setCurrencyId}
              disabled={isLocked}
            >
              <SelectTrigger className='w-full' aria-label='Currency'>
                <SelectValue placeholder='Currency' />
              </SelectTrigger>
              <SelectContent>
                {(run ? [run.currency] : currencies).map(
                  ({ id, name, symbol }) => (
                    <SelectItem key={id} value={id}>
                      {name} ({symbol})
                    </SelectItem>
                  )
                )}
              </SelectContent>
            </Select>
            {fixedAmount === undefined && (
              <div className='flex flex-col gap-2'>
                <label htmlFor={amountId} className='text-sm font-medium'>
                  Total amount
                </label>
                <Input
                  id={amountId}
                  placeholder='Enter amount'
                  value={enteredAmount}
                  onChange={(event) => setEnteredAmount(event.target.value)}
                  disabled={isLocked}
                  inputMode='decimal'
                  autoComplete='off'
                />
              </div>
            )}
            {split.bps && (
              <div className='flex flex-col gap-2'>
                <h3 className='text-sm font-medium'>Breakdown</h3>
                <ul className='flex flex-col divide-y rounded-md border'>
                  {recipients.map(({ address, label }, index) => {
                    const transfer = transfers[index];
                    const status = getStatus(index);
                    const value = amounts[index];
                    return (
                      <li
                        key={index}
                        className='flex flex-col gap-1 p-3 text-sm'
                        aria-label={`Recipient ${index + 1}`}
                      >
                        <div className='flex items-center justify-between gap-2'>
                          <span className='truncate font-medium' title={address}>
                            {label ?? shortenAddress(address)}
                          </span>
                          <span className='shrink-0 text-muted-foreground'>
                            {formatBps(split.bps[index])}
                          </span>
                        </div>
                        <div className='flex items-center justify-between gap-2'>
                          <span>
                            {shown && value !== undefined
                              ? `${formatUnits(value, shown.currency.decimals)} ${shown.currency.symbol}`
                              : '—'}
                          </span>
                          <span
                            className={cn(
                              'flex shrink-0 items-center gap-2',
                              statusClasses[status]
                            )}
                          >
                            {statusLabels[status]}
                            {transfer?.hash && explorerUrl && (
                              <a
                                href={`${explorerUrl}/tx/${transfer.hash}`}
                                target='_blank'
                                rel='noopener noreferrer'
                                className='text-blue-500 underline'
                              >
                                View
                              </a>
                            )}
                          </span>
                        </div>
                        {transfer?.error && (
                          <p className='break-words text-xs text-red-600'>
                            {transfer.error}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            <div className='text-sm empty:hidden' aria-live='polite'>
              {hint && <p className='text-muted-foreground'>{hint}</p>}
              {error && <p className='break-words text-red-600'>{error}</p>}
              {run && (
                <p>
                  {allConfirmed
                    ? 'Every payment is confirmed. Thank you! 🚀'
                    : pendingCount
                      ? 'Waiting for confirmations…'
                      : hasFailed
                        ? 'Some payments failed. You can retry them.'
                        : null}
                </p>
              )}
            </div>
          </div>
          <DrawerFooter>
            <Button
              type='button'
              onClick={handleSend}
              disabled={
                Boolean(split.error) ||
                !account ||
                isSending ||
                isDone ||
                (!run && (!total || isTooSmall))
              }
            >
              {isSending
                ? 'Confirm in your wallet…'
                : allConfirmed
                  ? 'Sent'
                  : run && toSend.length
                    ? `Retry ${toSend.length} remaining payment${toSend.length === 1 ? '' : 's'}`
                    : isDone
                      ? 'Waiting for confirmations…'
                      : shown
                        ? `Send ${formatUnits(shown.total, shown.currency.decimals)} ${shown.currency.symbol}`
                        : 'Send'}
            </Button>
            <DrawerClose asChild>
              <Button type='button' variant='outline'>
                {run ? 'Close' : 'Cancel'}
              </Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
