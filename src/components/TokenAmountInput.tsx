import * as React from 'react';
import {
  useAccount,
  useBalance,
  useChainId,
  useChains,
  useReadContract,
} from 'wagmi';
import { erc20Abi, formatUnits } from 'viem';
import { Input } from './ui/input';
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

export type TokenAmountInputProps = {
  /** The amount as typed, such as `'1.5'`. */
  value: string;
  onValueChange: (value: string) => void;
  /** Called when the selected currency changes (and on its first resolution). */
  onCurrencyChange?: (currency: ChainCurrency | undefined) => void;
  /** Currencies to offer, in order. Defaults to native and every built-in token. */
  currencies?: readonly TipCurrency[];
  /** Chain to use. Defaults to the app's current chain. */
  chainId?: number;
  label?: React.ReactNode;
  disabled?: boolean;
  className?: string;
};

export function TokenAmountInput({
  value,
  onValueChange,
  onCurrencyChange,
  currencies: offeredCurrencies = defaultCurrencies,
  chainId: chainIdProp,
  label = 'Amount',
  disabled,
  className,
}: TokenAmountInputProps) {
  const amountId = React.useId();
  const [currencyId, setCurrencyId] = React.useState('');

  const { address: account } = useAccount();
  const currentChainId = useChainId();
  const configChains = useChains();
  const chainId = chainIdProp ?? currentChainId;
  const chain = configChains.find(({ id }) => id === chainId);

  const currencies = chain ? getChainCurrencies(chain, offeredCurrencies) : [];
  const currency =
    currencies.length === 1
      ? currencies[0]
      : currencies.find(({ id }) => id === currencyId);

  const nativeBalance = useBalance({
    address: account,
    chainId,
    query: { enabled: !!account && !!currency && !currency.address },
  });
  const tokenBalance = useReadContract({
    chainId,
    address: currency?.address,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: account ? [account] : undefined,
    query: { enabled: !!account && !!currency?.address },
  });
  const balance = currency?.address
    ? tokenBalance.data
    : nativeBalance.data?.value;

  const onCurrencyChangeRef = React.useRef(onCurrencyChange);
  onCurrencyChangeRef.current = onCurrencyChange;
  const selectedId = currency?.id;
  React.useEffect(() => {
    onCurrencyChangeRef.current?.(currency);
    // Only when the selection changes, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const parsed = currency && parseAmount(value, currency.decimals);

  let error = '';
  if (value && currency && !parsed) {
    error = `Enter an amount above 0 with at most ${currency.decimals} decimal places.`;
  } else if (parsed && balance !== undefined && parsed > balance) {
    error = 'Insufficient balance.';
  }

  const errorId = `${amountId}-error`;
  let hint = '';
  if (!chain) hint = 'Unsupported network.';
  else if (!currencies.length)
    hint = `No currencies available on ${chain.name}.`;
  else if (!account) hint = 'Connect your wallet to see your balance.';

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <Select
        value={currency?.id ?? ''}
        onValueChange={setCurrencyId}
        disabled={disabled}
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
      <div className='flex items-center justify-between'>
        <label htmlFor={amountId} className='text-sm font-medium'>
          {label}
        </label>
        {currency && balance !== undefined && (
          <span className='text-sm text-muted-foreground'>
            Balance: {formatUnits(balance, currency.decimals)} {currency.symbol}
          </span>
        )}
      </div>
      <div className='flex gap-2'>
        <Input
          id={amountId}
          placeholder='Enter amount'
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          disabled={disabled}
          inputMode='decimal'
          autoComplete='off'
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
        />
        <Button
          type='button'
          variant='outline'
          onClick={() =>
            currency &&
            balance !== undefined &&
            onValueChange(formatUnits(balance, currency.decimals))
          }
          disabled={disabled || !currency || balance === undefined}
        >
          Max
        </Button>
      </div>
      <div className='text-sm empty:hidden' aria-live='polite'>
        {hint && <p className='text-muted-foreground'>{hint}</p>}
        {error && (
          <p id={errorId} className='break-words text-red-600'>
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
