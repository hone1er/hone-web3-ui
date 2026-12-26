import * as React from 'react';
import { AlertTriangle, Loader2, Wallet } from 'lucide-react';
import { useAccount, useChains, useSwitchChain } from 'wagmi';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import { getWalletErrorMessage } from './TxStatus';

export type ChainGuardTarget = {
  id: number;
  name: string;
};

export type ChainGuardFallbackState = {
  isConnected: boolean;
  currentChainId: number | undefined;
  targetChains: readonly ChainGuardTarget[];
  switchChain: (chainId: number) => Promise<void>;
  isPending: boolean;
  switchingChainId: number | null;
  error: string;
};

export type ChainGuardProps = {
  /** Content rendered once the wallet is connected and on an allowed chain. */
  children: React.ReactNode;
  /** Single allowed chain ID. Can be combined with `allowedChainIds`. */
  chainId?: number;
  /** List of allowed chain IDs. When omitted alongside `chainId`, any chain in the wagmi config is allowed. */
  allowedChainIds?: readonly number[];
  /** Whether a connected wallet is required to render `children`. Defaults to `true`. */
  requireConnection?: boolean;
  /** Heading for the default fallback prompt. */
  title?: React.ReactNode;
  /** Description for the default fallback prompt. */
  description?: React.ReactNode;
  /** Custom fallback rendered when the wallet is disconnected. */
  disconnectedFallback?: React.ReactNode;
  /**
   * Custom fallback rendered when the wallet is disconnected (if `disconnectedFallback`
   * is not set) or on a disallowed chain. May be a React node or a render function.
   */
  fallback?:
    | React.ReactNode
    | ((state: ChainGuardFallbackState) => React.ReactNode);
  /** Called after a network switch succeeds. */
  onSwitchSuccess?: (chainId: number) => void;
  /** Called if switching networks fails. */
  onSwitchError?: (error: Error) => void;
  /** Extra classes for the default fallback card. */
  className?: string;
};

export function ChainGuard({
  children,
  chainId,
  allowedChainIds,
  requireConnection = true,
  title,
  description,
  disconnectedFallback,
  fallback,
  onSwitchSuccess,
  onSwitchError,
  className,
}: ChainGuardProps) {
  const { address, isConnected, status, chainId: walletChainId } = useAccount();
  const configChains = useChains();
  const { switchChainAsync, isPending: isSwitchPending } = useSwitchChain();

  const [switchingChainId, setSwitchingChainId] = React.useState<number | null>(
    null
  );
  const [error, setError] = React.useState('');

  const walletConnected = Boolean(isConnected || address);

  const effectiveAllowedIds = React.useMemo(() => {
    const explicit: number[] = [];
    if (chainId !== undefined) explicit.push(chainId);
    if (allowedChainIds) {
      for (const id of allowedChainIds) {
        if (!explicit.includes(id)) explicit.push(id);
      }
    }
    if (explicit.length > 0) return explicit;
    return configChains.map((c) => c.id);
  }, [chainId, allowedChainIds, configChains]);

  const targetChains: ChainGuardTarget[] = React.useMemo(
    () =>
      effectiveAllowedIds.map((id) => {
        const match = configChains.find((c) => c.id === id);
        return { id, name: match?.name ?? `Chain ${id}` };
      }),
    [effectiveAllowedIds, configChains]
  );

  const isOnAllowedChain =
    walletChainId !== undefined && effectiveAllowedIds.includes(walletChainId);

  const isPending = isSwitchPending || switchingChainId !== null;

  const handleSwitchChain = React.useCallback(
    async (targetId: number) => {
      setError('');
      setSwitchingChainId(targetId);
      try {
        await switchChainAsync({ chainId: targetId });
        onSwitchSuccess?.(targetId);
      } catch (err) {
        const message = getWalletErrorMessage(err);
        setError(message);
        onSwitchError?.(err instanceof Error ? err : new Error(message));
      } finally {
        setSwitchingChainId(null);
      }
    },
    [switchChainAsync, onSwitchSuccess, onSwitchError]
  );

  React.useEffect(() => {
    if (isOnAllowedChain) {
      setError('');
    }
  }, [isOnAllowedChain]);

  if (walletConnected && isOnAllowedChain) {
    return <>{children}</>;
  }

  if (!walletConnected && !requireConnection) {
    return <>{children}</>;
  }

  if (status === 'reconnecting') {
    return (
      <div
        role='status'
        aria-live='polite'
        className={cn(
          'flex items-center gap-2 rounded-lg border bg-card p-4 text-sm text-muted-foreground shadow-sm',
          className
        )}
      >
        <Loader2 className='h-4 w-4 shrink-0 animate-spin' aria-hidden />
        <span>Reconnecting wallet…</span>
      </div>
    );
  }

  if (!walletConnected && disconnectedFallback !== undefined) {
    return <>{disconnectedFallback}</>;
  }

  const fallbackState: ChainGuardFallbackState = {
    isConnected: walletConnected,
    currentChainId: walletChainId,
    targetChains,
    switchChain: handleSwitchChain,
    isPending,
    switchingChainId,
    error,
  };

  if (fallback !== undefined) {
    return (
      <>{typeof fallback === 'function' ? fallback(fallbackState) : fallback}</>
    );
  }

  const defaultTitle = !walletConnected
    ? 'Connect your wallet'
    : 'Wrong network';

  const defaultDescription = !walletConnected
    ? 'Connect your wallet to continue.'
    : targetChains.length === 1
      ? `Switch to ${targetChains[0].name} to continue.`
      : targetChains.length > 1
        ? 'Switch to a supported network to continue.'
        : 'No supported network is configured.';

  return (
    <div
      role='status'
      aria-live='polite'
      className={cn(
        'flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground shadow-sm',
        className
      )}
    >
      <div className='flex items-start gap-2.5'>
        {!walletConnected ? (
          <Wallet
            className='mt-0.5 h-5 w-5 shrink-0 text-muted-foreground'
            aria-hidden
          />
        ) : (
          <AlertTriangle
            className='mt-0.5 h-5 w-5 shrink-0 text-amber-500'
            aria-hidden
          />
        )}
        <div className='space-y-1'>
          <h3 className='text-sm font-semibold leading-none'>
            {title ?? defaultTitle}
          </h3>
          <p className='text-sm text-muted-foreground'>
            {description ?? defaultDescription}
          </p>
        </div>
      </div>

      {walletConnected && targetChains.length > 0 && (
        <div className='flex flex-wrap gap-2'>
          {targetChains.map((target) => {
            const isTargetSwitching = switchingChainId === target.id;
            return (
              <Button
                key={target.id}
                type='button'
                size='sm'
                onClick={() => handleSwitchChain(target.id)}
                disabled={isPending}
                className='gap-2'
              >
                {isTargetSwitching && (
                  <Loader2 className='h-4 w-4 animate-spin' aria-hidden />
                )}
                {isTargetSwitching
                  ? `Switching to ${target.name}…`
                  : `Switch to ${target.name}`}
              </Button>
            );
          })}
        </div>
      )}

      {error && (
        <p role='alert' className='break-words text-sm text-red-600'>
          {error}
        </p>
      )}
    </div>
  );
}
