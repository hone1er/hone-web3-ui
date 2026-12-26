import * as React from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  XCircle,
} from 'lucide-react';
import { useChainId, useChains, useWaitForTransactionReceipt } from 'wagmi';
import type { Hash } from 'viem';
import { cn } from '@/lib/utils';

type WalletErrorLike = {
  name?: string;
  code?: number | string;
  shortMessage?: string;
  message?: string;
  cause?: unknown;
};

/**
 * Extracts a concise, human-readable message from wagmi, viem, or EIP-1193
 * wallet errors.
 */
export function getWalletErrorMessage(error: unknown): string {
  if (!error) return 'Something went wrong. Please try again.';
  if (typeof error === 'string') {
    return error.trim() || 'Something went wrong. Please try again.';
  }

  const err = error as WalletErrorLike;
  const cause =
    err.cause && typeof err.cause === 'object'
      ? (err.cause as WalletErrorLike)
      : undefined;

  const code = err.code ?? cause?.code;
  const name = err.name ?? cause?.name ?? '';
  const combinedMessage = [
    err.shortMessage,
    err.message,
    cause?.shortMessage,
    cause?.message,
  ]
    .filter(Boolean)
    .join(' ');

  if (
    code === 4001 ||
    code === 'ACTION_REJECTED' ||
    name === 'UserRejectedRequestError' ||
    /user rejected|user denied|rejected the request/i.test(combinedMessage)
  ) {
    return 'Request was rejected in your wallet.';
  }

  if (
    name === 'InsufficientFundsError' ||
    /insufficient funds/i.test(combinedMessage)
  ) {
    return 'Insufficient funds for this transaction and gas fees.';
  }

  if (
    code === 4902 ||
    name === 'SwitchChainError' ||
    /unrecognized chain|chain .* not added/i.test(combinedMessage)
  ) {
    return 'The requested network is not available in your wallet.';
  }

  if (/nonce too low/i.test(combinedMessage)) {
    return 'Transaction nonce is too low. Please try again.';
  }

  if (/replacement transaction underpriced/i.test(combinedMessage)) {
    return 'Replacement transaction fee is too low.';
  }

  if (err.shortMessage) return err.shortMessage;
  if (err.message) return err.message;

  return 'Something went wrong. Please try again.';
}

function formatShortHash(hash: Hash): string {
  if (hash.length <= 14) return hash;
  return `${hash.slice(0, 8)}…${hash.slice(-6)}`;
}

export type TxStatusProps = {
  /** Transaction hash to track. When omitted (and no `error` is passed), nothing is rendered. */
  hash?: Hash;
  /** Chain ID the transaction was submitted on. Used for receipt lookup and block explorer links. */
  chainId?: number;
  /** Number of block confirmations to wait for before marking the transaction confirmed. */
  confirmations?: number;
  /** Custom block explorer base URL (overrides the URL from wagmi chain config). */
  explorerUrl?: string;
  /** Optional external error (for example, when sending failed before a hash was returned). */
  error?: unknown;
  /** Custom message displayed while waiting for confirmation. */
  pendingMessage?: React.ReactNode;
  /** Custom message displayed once the transaction is confirmed. */
  confirmedMessage?: React.ReactNode;
  /** Custom message displayed when the transaction reverts or fails to confirm. */
  revertedMessage?: React.ReactNode;
  /** Called once when the transaction receipt confirms with status `"success"`. */
  onConfirmed?: (receipt: {
    blockNumber: bigint;
    gasUsed: bigint;
    transactionHash: Hash;
    status: 'success' | 'reverted';
  }) => void;
  /** Called when the transaction reverts or receipt lookup fails. */
  onError?: (error: Error) => void;
  /** Extra classes for the status banner/card. */
  className?: string;
};

export function TxStatus({
  hash,
  chainId,
  confirmations,
  explorerUrl: customExplorerUrl,
  error: externalError,
  pendingMessage = 'Transaction pending. Waiting for confirmation…',
  confirmedMessage = 'Transaction confirmed',
  revertedMessage = 'Transaction reverted',
  onConfirmed,
  onError,
  className,
}: TxStatusProps) {
  const currentChainId = useChainId();
  const chains = useChains();
  const resolvedChainId = chainId ?? currentChainId;
  const receipt = useWaitForTransactionReceipt({
    hash,
    chainId,
    confirmations,
    // A reverted transaction is an error here, and retrying won't change that.
    // Failed RPC requests are already retried by viem.
    query: { retry: false },
  });

  const confirmedNotifiedRef = React.useRef<Hash | undefined>(undefined);
  const errorNotifiedRef = React.useRef<unknown>(undefined);

  const isRevertedReceipt = receipt.data?.status === 'reverted';
  const isConfirmed =
    Boolean(hash) && receipt.isSuccess && !isRevertedReceipt && Boolean(receipt.data);
  const isFailed =
    Boolean(externalError) ||
    isRevertedReceipt ||
    (Boolean(hash) && receipt.isError);
  const isPending = Boolean(hash) && !isConfirmed && !isFailed;

  React.useEffect(() => {
    if (
      isConfirmed &&
      receipt.data &&
      confirmedNotifiedRef.current !== receipt.data.transactionHash
    ) {
      confirmedNotifiedRef.current = receipt.data.transactionHash;
      onConfirmed?.({
        blockNumber: receipt.data.blockNumber,
        gasUsed: receipt.data.gasUsed,
        transactionHash: receipt.data.transactionHash,
        status: receipt.data.status,
      });
    }
  }, [isConfirmed, receipt.data, onConfirmed]);

  React.useEffect(() => {
    const activeError =
      receipt.error ??
      (isRevertedReceipt ? new Error('Transaction reverted') : undefined);
    if (activeError && errorNotifiedRef.current !== activeError) {
      errorNotifiedRef.current = activeError;
      onError?.(
        activeError instanceof Error
          ? activeError
          : new Error(getWalletErrorMessage(activeError))
      );
    }
  }, [receipt.error, isRevertedReceipt, onError]);

  if (!hash && !externalError) {
    return null;
  }

  const resolvedExplorerBase =
    customExplorerUrl ??
    chains.find((c) => c.id === resolvedChainId)?.blockExplorers?.default.url;
  const txExplorerHref =
    hash && resolvedExplorerBase
      ? `${resolvedExplorerBase.replace(/\/+$/, '')}/tx/${hash}`
      : undefined;

  const errorDetail = externalError
    ? getWalletErrorMessage(externalError)
    : receipt.error
      ? getWalletErrorMessage(receipt.error)
      : undefined;

  const variantClasses = isConfirmed
    ? 'border-emerald-500/40 bg-emerald-500/5 text-foreground'
    : isFailed
      ? 'border-red-500/40 bg-red-500/5 text-foreground'
      : 'border-border bg-card text-card-foreground';

  return (
    <div
      role={isFailed ? 'alert' : 'status'}
      aria-live='polite'
      className={cn(
        'flex flex-col gap-2 rounded-lg border p-4 text-sm shadow-sm',
        variantClasses,
        className
      )}
    >
      <div className='flex items-start gap-2.5'>
        {isPending && (
          <Loader2
            className='mt-0.5 h-4 w-4 shrink-0 animate-spin text-muted-foreground'
            aria-hidden
          />
        )}
        {isConfirmed && (
          <CheckCircle2
            className='mt-0.5 h-4 w-4 shrink-0 text-emerald-600'
            aria-hidden
          />
        )}
        {isFailed && (
          <XCircle
            className='mt-0.5 h-4 w-4 shrink-0 text-red-600'
            aria-hidden
          />
        )}
        <div className='min-w-0 flex-1 space-y-1'>
          <p className='font-medium leading-snug'>
            {isConfirmed
              ? confirmedMessage
              : isFailed
                ? externalError
                  ? 'Transaction failed'
                  : revertedMessage
                : pendingMessage}
          </p>

          {isFailed && errorDetail && (
            <p className='break-words text-xs text-red-600'>{errorDetail}</p>
          )}

          {isConfirmed && receipt.data && (
            <dl className='flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground'>
              <div className='flex items-center gap-1'>
                <dt>Block:</dt>
                <dd className='font-mono text-foreground'>
                  #{receipt.data.blockNumber.toString()}
                </dd>
              </div>
              <div className='flex items-center gap-1'>
                <dt>Gas used:</dt>
                <dd className='font-mono text-foreground'>
                  {receipt.data.gasUsed.toLocaleString('en-US')}
                </dd>
              </div>
            </dl>
          )}

          {hash && (
            <div className='flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs text-muted-foreground'>
              <span className='font-mono' title={hash}>
                {formatShortHash(hash)}
              </span>
              {txExplorerHref && (
                <a
                  href={txExplorerHref}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='inline-flex items-center gap-1 text-blue-500 underline underline-offset-2 hover:text-blue-600'
                >
                  <span>View on explorer</span>
                  <ExternalLink className='h-3 w-3' aria-hidden />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
