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

export type TipDrawerProps = {
  /** Address that receives the tips, on every chain that's offered. */
  tipJarAddress: Address;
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
  /**
   * Element that opens the drawer, instead of the default button. It has to
   * accept a ref and button props, as a plain `<button>` does.
   */
  trigger?: React.ReactElement;
  /** Extra classes for the default button. */
  className?: string;
};

export function TipDrawer({
  tipJarAddress,
  title = 'Send a tip!',
  description = 'Show your appreciation with a tip.',
  chains: chainIds,
  currencies: offeredCurrencies = defaultCurrencies,
  trigger,
  className,
}: TipDrawerProps) {
  const amountId = React.useId();
  const [amount, setAmount] = React.useState('');
  const [currencyId, setCurrencyId] = React.useState('');
  const [isSending, setIsSending] = React.useState(false);
  const [error, setError] = React.useState('');
  const [tip, setTip] = React.useState<{ hash: Hash; chainId: number }>();

  const { address: account, chainId: walletChainId } = useAccount();
  const currentChainId = useChainId();
  const configChains = useChains();
  const { switchChainAsync } = useSwitchChain();
  const { sendTransactionAsync } = useSendTransaction();
  const { writeContractAsync } = useWriteContract();
  const receipt = useWaitForTransactionReceipt({
    hash: tip?.hash,
    chainId: tip?.chainId,
    // A reverted transaction is an error here, and retrying won't change that.
    // Failed RPC requests are already retried by viem.
    query: { retry: false },
  });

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
  const value = currency && parseAmount(amount, currency.decimals);

  const isRecipientValid =
    isAddress(tipJarAddress) && tipJarAddress !== zeroAddress;

  const explorerUrl = configChains.find(({ id }) => id === tip?.chainId)
    ?.blockExplorers?.default.url;

  let hint = '';
  if (!isRecipientValid) {
    hint = 'Tips are unavailable: the recipient address is not valid.';
  } else if (!currencies.length) {
    hint = chain
      ? `There are no currencies to tip with on ${chain.name}.`
      : 'Tips are unavailable: no supported chain is configured.';
  } else if (!account) {
    hint = 'Connect your wallet to send a tip.';
  } else if (amount && currency && !value) {
    hint = `Enter an amount above 0 with at most ${currency.decimals} decimal places.`;
  }

  const handleSwitchChain = async (id: number) => {
    setError('');
    try {
      await switchChainAsync({ chainId: id });
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  const handleSend = async () => {
    if (!isRecipientValid || !chain || !currency || !value) return;
    const chainId = chain.id;
    setError('');
    setTip(undefined);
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
            args: [tipJarAddress, value],
          })
        : await sendTransactionAsync({ chainId, to: tipJarAddress, value });
      setTip({ hash, chainId });
      setAmount('');
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setIsSending(false);
    }
  };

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
            <PointerIcon className='h-5 w-5' aria-hidden />
            <span>Send Tip</span>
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
                const isSelected = id === chain?.id;
                return (
                  <Button
                    key={id}
                    type='button'
                    onClick={() => handleSwitchChain(id)}
                    disabled={isSending}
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
              disabled={isSending}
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
            <div className='flex flex-col gap-2'>
              <label htmlFor={amountId} className='text-sm font-medium'>
                Amount
              </label>
              <Input
                id={amountId}
                placeholder='Enter amount'
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                disabled={isSending}
                inputMode='decimal'
                autoComplete='off'
              />
            </div>
            <div className='text-sm empty:hidden' aria-live='polite'>
              {hint && <p className='text-muted-foreground'>{hint}</p>}
              {error && <p className='break-words text-red-600'>{error}</p>}
              {tip && (
                <p>
                  {receipt.isSuccess
                    ? 'Thanks for the tip! 🚀'
                    : receipt.isError
                      ? 'Your tip failed or could not be confirmed.'
                      : 'Tip sent. Waiting for confirmation…'}{' '}
                  {explorerUrl && (
                    <a
                      href={`${explorerUrl}/tx/${tip.hash}`}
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
              onClick={handleSend}
              disabled={!isRecipientValid || !account || !value || isSending}
            >
              {isSending
                ? 'Confirm in your wallet…'
                : currency && value
                  ? `Send ${formatUnits(value, currency.decimals)} ${currency.symbol}`
                  : 'Send'}
            </Button>
            <DrawerClose asChild>
              <Button type='button' variant='outline'>
                {tip ? 'Close' : 'Cancel'}
              </Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

function PointerIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns='http://www.w3.org/2000/svg'
      width='24'
      height='24'
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
    >
      <path d='M22 14a8 8 0 0 1-8 8' />
      <path d='M18 11v-1a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0' />
      <path d='M14 10V9a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v1' />
      <path d='M10 9.5V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v10' />
      <path d='M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15' />
    </svg>
  );
}
