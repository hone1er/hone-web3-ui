import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { BadgeCheck, Loader2, TriangleAlert } from 'lucide-react';
import { useAccount, useChainId, usePublicClient, useSignMessage } from 'wagmi';
import type { Address, Hex } from 'viem';
import { cn } from '@/lib/utils';
import { formatDate } from '../format';
import { isSignedBy } from '../signatures';
import { formatSignedContentMessage } from '../signedContent';
import { AddressBadge } from './AddressBadge';
import { getWalletErrorMessage } from './TxStatus';
import { Button, type ButtonProps } from './ui/button';

export type SignedContentStatus =
  | 'verifying'
  | 'verified'
  /** The content was changed, or someone else signed it. */
  | 'invalid'
  /** The network couldn't be reached, which only contract wallets need. */
  | 'error';

export type SignedContentProps = {
  /** The text that was signed. */
  content: string;
  /** The title that was signed, if any. */
  title?: string;
  /** The date that was signed: an ISO 8601 string, or a `Date`. */
  signedAt: string | Date;
  /** Address of the author you expect. Don't take it from the same place as the content if that place could be tampered with. */
  author: Address;
  signature: Hex;
  /** Chain of the author's wallet, if it's a contract. Defaults to the app's current chain. */
  chainId?: number;
  onStatusChange?: (status: SignedContentStatus) => void;
  /** Renders the content, for example as Markdown. Defaults to plain text. */
  children?: (content: string) => React.ReactNode;
  className?: string;
};

export function SignedContent({
  content,
  title,
  signedAt,
  author,
  signature,
  chainId: chainIdProp,
  onStatusChange,
  children,
  className,
}: SignedContentProps) {
  const currentChainId = useChainId();
  const chainId = chainIdProp ?? currentChainId;
  const client = usePublicClient({ chainId });

  const date = new Date(signedAt);
  const isDateValid = !Number.isNaN(date.getTime());
  const message = isDateValid
    ? formatSignedContentMessage({ content, title, signedAt: date })
    : '';

  const check = useQuery({
    queryKey: ['hone-signed-content', chainId, author, signature, message],
    queryFn: () => isSignedBy(client, { address: author, message, signature }),
    enabled: isDateValid,
    staleTime: Infinity,
    retry: 1,
  });
  const status: SignedContentStatus = !isDateValid
    ? 'invalid'
    : check.data === true
      ? 'verified'
      : check.data === false
        ? 'invalid'
        : check.isError
          ? 'error'
          : 'verifying';

  const onStatusChangeRef = React.useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;
  React.useEffect(() => {
    onStatusChangeRef.current?.(status);
  }, [status]);

  return (
    <article className={cn('flex w-full flex-col gap-4', className)}>
      {status === 'invalid' && (
        <div
          role='alert'
          className='flex gap-2 rounded-md border border-red-600/40 bg-red-600/5 px-3 py-2 text-sm'
        >
          <TriangleAlert
            className='mt-0.5 h-4 w-4 shrink-0 text-red-600'
            aria-hidden
          />
          <p>
            This doesn&apos;t match the author&apos;s signature. It may have been
            edited, or written by someone else.
          </p>
        </div>
      )}
      {title && <h2 className='text-xl font-semibold leading-tight'>{title}</h2>}
      {children ? (
        children(content)
      ) : (
        <div className='whitespace-pre-wrap break-words'>{content}</div>
      )}
      <footer
        className='flex flex-wrap items-center gap-x-2 gap-y-1 border-t pt-3 text-sm text-muted-foreground'
        aria-live='polite'
      >
        {status === 'verified' ? (
          <>
            <BadgeCheck className='h-4 w-4 text-emerald-600' aria-hidden />
            <span>Signed by</span>
            <AddressBadge address={author} chainId={chainIdProp} size='sm' />
            <span>
              and unchanged since. Dated{' '}
              <time dateTime={date.toISOString()}>
                {formatDate(date.getTime() / 1000)}
              </time>
              .
            </span>
          </>
        ) : status === 'verifying' ? (
          <>
            <Loader2 className='h-4 w-4 animate-spin' aria-hidden />
            <span>Checking the signature…</span>
          </>
        ) : status === 'error' ? (
          <>
            <span>Couldn&apos;t check the signature.</span>
            <Button
              type='button'
              size='sm'
              variant='outline'
              onClick={() => check.refetch()}
            >
              Try again
            </Button>
          </>
        ) : (
          <>
            <span>Not signed by</span>
            <AddressBadge address={author} chainId={chainIdProp} size='sm' />
          </>
        )}
      </footer>
    </article>
  );
}

export type SignedContentResult = {
  author: Address;
  signature: Hex;
  /** ISO 8601. Save it with the signature: both are needed to check the content. */
  signedAt: string;
};

export type SignContentButtonProps = {
  content: string;
  title?: string;
  /** Called with everything `SignedContent` needs. Save it with the content. */
  onSigned: (result: SignedContentResult) => Promise<void> | void;
  children?: React.ReactNode;
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
  disabled?: boolean;
  className?: string;
};

export function SignContentButton({
  content,
  title,
  onSigned,
  children = 'Sign and publish',
  variant,
  size,
  disabled,
  className,
}: SignContentButtonProps) {
  const { address } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const [isBusy, setIsBusy] = React.useState(false);
  const [error, setError] = React.useState('');

  const handleClick = async () => {
    if (!address || isBusy) return;
    setError('');
    setIsBusy(true);
    try {
      const signedAt = new Date().toISOString();
      const signature = await signMessageAsync({
        account: address,
        message: formatSignedContentMessage({ content, title, signedAt }),
      });
      await onSigned({ author: address, signature, signedAt });
    } catch (error) {
      setError(getWalletErrorMessage(error));
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className={cn('inline-flex flex-col gap-1.5', className)}>
      <Button
        type='button'
        variant={variant}
        size={size}
        disabled={disabled || !address || !content.trim() || isBusy}
        onClick={handleClick}
      >
        {!address
          ? 'Connect wallet to sign'
          : isBusy
            ? 'Confirm in your wallet…'
            : children}
      </Button>
      <div className='text-sm empty:hidden' aria-live='polite'>
        {error && <p className='break-words text-red-600'>{error}</p>}
      </div>
    </div>
  );
}
