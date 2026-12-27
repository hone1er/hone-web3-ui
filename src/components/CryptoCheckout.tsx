import * as React from 'react';
import {
  useAccount,
  useChainId,
  useChains,
  useSendTransaction,
  useSwitchChain,
  useWaitForTransactionReceipt,
  useWriteContract,
} from 'wagmi';
import {
  formatUnits,
  isAddress,
  parseAbi,
  parseUnits,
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

/** A price as a plain decimal string, or undefined if it isn't a usable one. */
function formatPrice(price: number | undefined): string | undefined {
  if (price === undefined || !Number.isFinite(price) || price <= 0) return;
  const fixed = price.toFixed(18);
  return /^\d+\.\d+$/.test(fixed) ? fixed : undefined;
}

/**
 * Converts a USD amount into base units of a currency at the given USD price,
 * rounding up so the payment never falls short.
 */
export function usdToTokenAmount(
  usd: string,
  price: number | undefined,
  decimals: number
): bigint | undefined {
  const usdValue = parseAmount(usd, 18);
  const priceString = formatPrice(price);
  if (!usdValue || !priceString) return undefined;
  const priceValue = parseUnits(priceString, 18);
  if (priceValue <= 0n) return undefined;
  const numerator = usdValue * 10n ** BigInt(decimals);
  const value = (numerator + priceValue - 1n) / priceValue;
  return value > 0n ? value : undefined;
}

/**
 * An EIP-681 URI that asks a wallet to make the payment: a plain transfer for
 * the native currency, a `transfer` call for an ERC-20 token.
 */
export function getPaymentUri({
  recipient,
  chainId,
  currency,
  amount,
}: {
  recipient: Address;
  chainId: number;
  currency: Pick<ChainCurrency, 'address'>;
  amount: bigint;
}): string {
  return currency.address
    ? `ethereum:${currency.address}@${chainId}/transfer?address=${recipient}&uint256=${amount}`
    : `ethereum:${recipient}@${chainId}?value=${amount}`;
}

/** A completed payment, as passed to `onSuccess`. */
export type CryptoCheckoutPayment = {
  hash: Hash;
  chainId: number;
  /** The currency paid with, on the chain it was paid on. */
  currency: ChainCurrency;
  /** Amount paid, in the currency's base units. */
  amount: bigint;
};

export type CryptoCheckoutProps = {
  /** Address that receives the payment, on every chain that's offered. */
  recipient: Address;
  /**
   * Price to pay, as a decimal string: an amount of the chosen currency, or
   * of US dollars when `denomination` is `'usd'`.
   */
  amount: string;
  /** What `amount` is in. Defaults to `'token'`. */
  denomination?: 'token' | 'usd';
  /**
   * USD price of one whole token, keyed by symbol (e.g. `{ ETH: 3000, USDC: 1 }`).
   * Needed for `'usd'` amounts; currencies without a price aren't offered.
   */
  tokenPrices?: Record<string, number>;
  /** Heading of the drawer. */
  title?: React.ReactNode;
  /** Text under the title. Defaults to the price. */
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
  /** Called once the payment is confirmed on-chain. */
  onSuccess?: (payment: CryptoCheckoutPayment) => void;
  /** Called when sending fails, or the payment reverts. */
  onError?: (error: unknown) => void;
  /**
   * Element that opens the drawer, instead of the default button. It has to
   * accept a ref and button props, as a plain `<button>` does.
   */
  trigger?: React.ReactElement;
  /** Extra classes for the default button. */
  className?: string;
};

export function CryptoCheckout({
  recipient,
  amount,
  denomination = 'token',
  tokenPrices,
  title = 'Checkout',
  description,
  chains: chainIds,
  currencies: offeredCurrencies = defaultCurrencies,
  onSuccess,
  onError,
  trigger,
  className,
}: CryptoCheckoutProps) {
  const uriId = React.useId();
  const [currencyId, setCurrencyId] = React.useState('');
  const [isSending, setIsSending] = React.useState(false);
  const [error, setError] = React.useState('');
  const [copied, setCopied] = React.useState(false);
  const [payment, setPayment] = React.useState<CryptoCheckoutPayment>();

  const { address: account, chainId: walletChainId } = useAccount();
  const currentChainId = useChainId();
  const configChains = useChains();
  const { switchChainAsync } = useSwitchChain();
  const { sendTransactionAsync } = useSendTransaction();
  const { writeContractAsync } = useWriteContract();
  const receipt = useWaitForTransactionReceipt({
    hash: payment?.hash,
    chainId: payment?.chainId,
    // A reverted transaction is an error here, and retrying won't change that.
    // Failed RPC requests are already retried by viem.
    query: { retry: false },
  });

  const isUsd = denomination === 'usd';
  const chains = chainIds
    ? chainIds.flatMap((id) => configChains.find((c) => c.id === id) ?? [])
    : configChains;
  // The app can be on a chain that isn't offered here. Paying then switches to
  // the first one that is.
  const chain = chains.find(({ id }) => id === currentChainId) ?? chains[0];

  const getValue = (currency: ChainCurrency) =>
    isUsd
      ? usdToTokenAmount(amount, tokenPrices?.[currency.symbol], currency.decimals)
      : parseAmount(amount, currency.decimals);

  const currencies = (
    chain ? getChainCurrencies(chain, offeredCurrencies) : []
  ).filter((currency) => !isUsd || getValue(currency) !== undefined);
  const currency =
    currencies.length === 1
      ? currencies[0]
      : currencies.find(({ id }) => id === currencyId);
  const value = currency && getValue(currency);

  const isRecipientValid = isAddress(recipient) && recipient !== zeroAddress;
  const isAmountValid = isUsd
    ? parseAmount(amount, 18) !== undefined
    : parseAmount(amount, 255) !== undefined;

  const paymentUri =
    isRecipientValid && chain && currency && value
      ? getPaymentUri({ recipient, chainId: chain.id, currency, amount: value })
      : undefined;

  const explorerUrl = configChains.find(({ id }) => id === payment?.chainId)
    ?.blockExplorers?.default.url;

  const isPaid = Boolean(payment) && !receipt.isError;

  const priceLabel = isUsd
    ? `$${amount}`
    : currency
      ? `${amount} ${currency.symbol}`
      : amount;

  let hint = '';
  if (!isRecipientValid) {
    hint = 'Checkout is unavailable: the recipient address is not valid.';
  } else if (!isAmountValid) {
    hint = 'Checkout is unavailable: the payment amount is not valid.';
  } else if (!currencies.length) {
    hint = chain
      ? `There are no currencies to pay with on ${chain.name}.`
      : 'Checkout is unavailable: no supported chain is configured.';
  } else if (currency && !value) {
    hint = `${currency.symbol} can't represent this amount exactly.`;
  } else if (!account) {
    hint = 'Connect your wallet to pay.';
  }

  // Report each confirmed payment exactly once.
  const onSuccessRef = React.useRef(onSuccess);
  onSuccessRef.current = onSuccess;
  const onErrorRef = React.useRef(onError);
  onErrorRef.current = onError;
  const reportedHash = React.useRef<Hash | undefined>(undefined);
  React.useEffect(() => {
    if (!payment || reportedHash.current === payment.hash) return;
    if (receipt.isSuccess) {
      reportedHash.current = payment.hash;
      onSuccessRef.current?.(payment);
    } else if (receipt.isError) {
      reportedHash.current = payment.hash;
      onErrorRef.current?.(receipt.error);
    }
  }, [payment, receipt.isSuccess, receipt.isError, receipt.error]);

  React.useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [copied]);

  const handleCopy = async () => {
    if (!paymentUri) return;
    setError('');
    try {
      await navigator.clipboard.writeText(paymentUri);
      setCopied(true);
    } catch {
      setError('Could not copy the payment link. Copy it manually instead.');
    }
  };

  const handleSwitchChain = async (id: number) => {
    setError('');
    try {
      await switchChainAsync({ chainId: id });
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  const handlePay = async () => {
    if (!isRecipientValid || !chain || !currency || !value || isPaid) return;
    const chainId = chain.id;
    setError('');
    setPayment(undefined);
    setIsSending(true);
    try {
      // The wallet can also be on a chain that isn't in the wagmi config, which
      // only `walletChainId` tells us.
      if (walletChainId !== chainId) await switchChainAsync({ chainId });
      const hash = currency.address
        ? await writeContractAsync({
            chainId,
            address: currency.address,
            abi: transferAbi,
            functionName: 'transfer',
            args: [recipient, value],
          })
        : await sendTransactionAsync({ chainId, to: recipient, value });
      setPayment({ hash, chainId, currency, amount: value });
    } catch (error) {
      setError(getErrorMessage(error));
      onErrorRef.current?.(error);
    } finally {
      setIsSending(false);
    }
  };

  const isBusy = isSending || isPaid;

  return (
    <Drawer>
      <DrawerTrigger asChild>
        {trigger ?? (
          <Button
            type='button'
            size='sm'
            className={cn('flex items-center gap-2', className)}
          >
            <span>Pay with crypto</span>
          </Button>
        )}
      </DrawerTrigger>
      <DrawerContent className='max-h-[90dvh]'>
        <div className='mx-auto w-full max-w-sm overflow-y-auto'>
          <DrawerHeader className='space-y-4'>
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerDescription asChild>
              <div>
                {description ??
                  (isUsd ? `Total: ${priceLabel}` : `Amount due: ${priceLabel}`)}
              </div>
            </DrawerDescription>
          </DrawerHeader>
          <div className='flex flex-col gap-6 p-4'>
            <h3 className='text-lg font-semibold'>Select Chain</h3>
            <div className='flex flex-wrap gap-2'>
              {chains.map(({ id, name }) => {
                const Logo = chainLogos[id];
                const isSelected = id === chain?.id;
                return (
                  <Button
                    key={id}
                    type='button'
                    onClick={() => handleSwitchChain(id)}
                    disabled={isBusy}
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
              value={currency?.id ?? ''}
              onValueChange={setCurrencyId}
              disabled={isBusy}
            >
              <SelectTrigger className='w-full' aria-label='Currency'>
                <SelectValue placeholder='Currency' />
              </SelectTrigger>
              <SelectContent>
                {currencies.map(({ id, name, symbol }) => (
                  <SelectItem key={id} value={id}>
                    {name} ({symbol})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {currency && value && (
              <div className='flex flex-col gap-1 rounded-md border p-3'>
                <span className='text-sm text-muted-foreground'>You pay</span>
                <span
                  className='text-2xl font-semibold'
                  data-testid='checkout-amount'
                >
                  {formatUnits(value, currency.decimals)} {currency.symbol}
                </span>
                {isUsd && (
                  <span className='text-sm text-muted-foreground'>
                    ≈ {priceLabel} USD
                  </span>
                )}
              </div>
            )}
            {paymentUri && (
              <div className='flex flex-col gap-2'>
                <label htmlFor={uriId} className='text-sm font-medium'>
                  Payment link
                </label>
                <div className='flex gap-2'>
                  <input
                    id={uriId}
                    readOnly
                    value={paymentUri}
                    onFocus={(event) => event.target.select()}
                    className='flex h-10 w-full min-w-0 rounded-md border border-input bg-muted px-3 py-2 font-mono text-xs ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
                  />
                  <Button
                    type='button'
                    variant='outline'
                    onClick={handleCopy}
                    className='shrink-0'
                  >
                    {copied ? 'Copied!' : 'Copy'}
                  </Button>
                </div>
                <p className='text-xs text-muted-foreground'>
                  Open it in a wallet app to pay from another device.
                </p>
              </div>
            )}
            <div className='text-sm empty:hidden' aria-live='polite'>
              {hint && <p className='text-muted-foreground'>{hint}</p>}
              {error && <p className='break-words text-red-600'>{error}</p>}
              {payment && (
                <p>
                  {receipt.isSuccess
                    ? 'Payment confirmed. Thank you!'
                    : receipt.isError
                      ? 'Your payment failed or could not be confirmed.'
                      : 'Payment sent. Waiting for confirmation…'}{' '}
                  {explorerUrl && (
                    <a
                      href={`${explorerUrl}/tx/${payment.hash}`}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='text-blue-500 underline'
                    >
                      View transaction
                    </a>
                  )}
                </p>
              )}
            </div>
          </div>
          <DrawerFooter>
            <Button
              type='button'
              onClick={handlePay}
              disabled={!isRecipientValid || !account || !value || isBusy}
            >
              {isSending
                ? 'Confirm in your wallet…'
                : receipt.isSuccess
                  ? 'Paid'
                  : isPaid
                    ? 'Confirming…'
                    : currency && value
                      ? `Pay ${formatUnits(value, currency.decimals)} ${currency.symbol}`
                      : 'Pay'}
            </Button>
            <DrawerClose asChild>
              <Button type='button' variant='outline'>
                {payment ? 'Close' : 'Cancel'}
              </Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
