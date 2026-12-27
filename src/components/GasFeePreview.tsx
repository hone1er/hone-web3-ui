import * as React from 'react';
import { AlertCircle, Fuel, Loader2, RefreshCw } from 'lucide-react';
import {
  useAccount,
  useChainId,
  useChains,
  useEstimateFeesPerGas,
  useEstimateGas,
} from 'wagmi';
import { formatUnits, type Address, type Hex } from 'viem';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import { getWalletErrorMessage } from './TxStatus';

function formatNativeFee(wei: bigint, decimals: number, symbol: string): string {
  if (wei === 0n) return `0 ${symbol}`;
  const raw = formatUnits(wei, decimals);
  const numeric = Number(raw);
  if (!Number.isFinite(numeric)) return `${raw} ${symbol}`;
  if (numeric > 0 && numeric < 0.000001) {
    return `< 0.000001 ${symbol}`;
  }
  const fixed = numeric.toFixed(6).replace(/\.?0+$/, '');
  return `${fixed} ${symbol}`;
}

function formatUsdFee(wei: bigint, decimals: number, usdPrice: number): string {
  const nativeAmount = Number(formatUnits(wei, decimals));
  const usd = nativeAmount * usdPrice;
  if (!Number.isFinite(usd) || usd < 0) return '';
  if (usd > 0 && usd < 0.01) return '< $0.01';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(usd);
}

export type GasFeePreviewProps = {
  /** Transaction recipient address. */
  to?: Address;
  /** Encoded calldata for contract calls. */
  data?: Hex;
  /** Native currency value in wei. */
  value?: bigint;
  /** Chain ID to estimate gas on. Defaults to the current wagmi chain. */
  chainId?: number;
  /** Sender address override for gas estimation. Defaults to the connected wallet account. */
  account?: Address;
  /** Optional USD price of 1 unit of the chain's native token (e.g. 3200 for ETH). */
  nativeTokenUsdPrice?: number;
  /** Whether estimation queries are enabled. Defaults to `true` when `to` or `data` is set. */
  enabled?: boolean;
  /** Label shown on the left side of the preview row. */
  label?: React.ReactNode;
  /** When true, also shows the raw estimated gas units (e.g. `21,000 gas`). */
  showGasUnits?: boolean;
  /** Whether to show the manual refresh button. Defaults to `true`. */
  showRefresh?: boolean;
  /** Extra classes for the container. */
  className?: string;
};

export function GasFeePreview({
  to,
  data,
  value,
  chainId,
  account: accountOverride,
  nativeTokenUsdPrice,
  enabled = true,
  label = 'Estimated network fee',
  showGasUnits = false,
  showRefresh = true,
  className,
}: GasFeePreviewProps) {
  const { address: connectedAccount } = useAccount();
  const currentChainId = useChainId();
  const chains = useChains();

  const resolvedChainId = chainId ?? currentChainId;
  const resolvedAccount = accountOverride ?? connectedAccount;
  const hasRequest = enabled && Boolean(to || data);
  const isQueryEnabled = hasRequest && Boolean(resolvedAccount);

  const gasEstimate = useEstimateGas({
    to,
    data,
    value,
    chainId: resolvedChainId,
    account: resolvedAccount,
    query: {
      enabled: isQueryEnabled,
      retry: false,
    },
  });

  const feeEstimate = useEstimateFeesPerGas({
    chainId: resolvedChainId,
    query: {
      enabled: isQueryEnabled,
      retry: false,
    },
  });

  const isEip1559Unsupported =
    feeEstimate.isError &&
    ((feeEstimate.error as { name?: string } | null)?.name ===
      'Eip1559FeesNotSupportedError' ||
      /eip-1559/i.test(feeEstimate.error?.message ?? ''));

  const legacyFeeEstimate = useEstimateFeesPerGas({
    chainId: resolvedChainId,
    type: 'legacy',
    query: {
      enabled: isQueryEnabled && isEip1559Unsupported,
      retry: false,
    },
  });

  if (!hasRequest) {
    return null;
  }

  const chain = chains.find((c) => c.id === resolvedChainId);
  const symbol = chain?.nativeCurrency.symbol ?? 'ETH';
  const decimals = chain?.nativeCurrency.decimals ?? 18;

  const gasUnits = gasEstimate.data;
  const feePerGas =
    feeEstimate.data?.maxFeePerGas ??
    feeEstimate.data?.gasPrice ??
    legacyFeeEstimate.data?.gasPrice;
  const totalFeeWei =
    gasUnits !== undefined && feePerGas !== undefined
      ? gasUnits * feePerGas
      : undefined;

  const isLoading =
    totalFeeWei === undefined &&
    (gasEstimate.isLoading ||
      feeEstimate.isLoading ||
      (isEip1559Unsupported && legacyFeeEstimate.isLoading));
  const isRefreshing =
    gasEstimate.isFetching ||
    feeEstimate.isFetching ||
    legacyFeeEstimate.isFetching;
  const activeError =
    gasEstimate.error ??
    (isEip1559Unsupported ? legacyFeeEstimate.error : feeEstimate.error);
  const isError = !isLoading && Boolean(activeError);

  const showUsd =
    totalFeeWei !== undefined &&
    nativeTokenUsdPrice !== undefined &&
    Number.isFinite(nativeTokenUsdPrice) &&
    nativeTokenUsdPrice > 0;

  const handleRefresh = () => {
    void gasEstimate.refetch();
    void feeEstimate.refetch();
    if (isEip1559Unsupported) {
      void legacyFeeEstimate.refetch();
    }
  };

  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live='polite'
      className={cn(
        'flex flex-col gap-1.5 rounded-lg border bg-card px-3.5 py-2.5 text-sm text-card-foreground shadow-sm',
        className
      )}
    >
      <div className='flex items-center justify-between gap-2'>
        <div className='flex items-center gap-1.5 text-muted-foreground'>
          <Fuel className='h-4 w-4 shrink-0' aria-hidden />
          <span>{label}</span>
        </div>

        <div className='flex items-center gap-1.5'>
          {!resolvedAccount && (
            <span className='text-xs text-muted-foreground'>
              Connect wallet to estimate
            </span>
          )}

          {resolvedAccount && isLoading && (
            <span className='inline-flex items-center gap-1.5 text-xs text-muted-foreground'>
              <Loader2 className='h-3.5 w-3.5 animate-spin' aria-hidden />
              <span>Estimating…</span>
            </span>
          )}

          {resolvedAccount && !isLoading && !isError && totalFeeWei !== undefined && (
            <div className='flex items-baseline gap-1.5 font-medium'>
              <span className='font-mono'>
                {formatNativeFee(totalFeeWei, decimals, symbol)}
              </span>
              {showUsd && (
                <span className='text-xs font-normal text-muted-foreground'>
                  (~{formatUsdFee(totalFeeWei, decimals, nativeTokenUsdPrice!)})
                </span>
              )}
            </div>
          )}

          {showRefresh && resolvedAccount && (
            <Button
              type='button'
              variant='ghost'
              size='icon'
              onClick={handleRefresh}
              disabled={isRefreshing}
              aria-label='Refresh gas estimate'
              className='h-7 w-7'
            >
              <RefreshCw
                className={cn('h-3.5 w-3.5', isRefreshing && 'animate-spin')}
                aria-hidden
              />
            </Button>
          )}
        </div>
      </div>

      {!isLoading && !isError && showGasUnits && gasUnits !== undefined && (
        <p className='text-xs text-muted-foreground'>
          Gas limit: <span className='font-mono'>{gasUnits.toLocaleString('en-US')}</span> gas
        </p>
      )}

      {isError && activeError && (
        <div className='flex items-start gap-1.5 text-xs text-red-600'>
          <AlertCircle className='mt-0.5 h-3.5 w-3.5 shrink-0' aria-hidden />
          <p className='break-words'>
            Unable to estimate fee: {getWalletErrorMessage(activeError)}
          </p>
        </div>
      )}
    </div>
  );
}
