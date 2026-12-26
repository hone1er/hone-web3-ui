import * as React from 'react';
import { Loader2, LogOut, ShieldCheck } from 'lucide-react';
import { getAddress, isAddress, type Address, type Hex } from 'viem';
import { useAccount, useChainId, useSignMessage } from 'wagmi';
import { cn } from '@/lib/utils';
import { Button, type ButtonProps } from './ui/button';

export type SiweMessageParams = {
  /** Optional RFC 3986 URI scheme (e.g. `'https'`). */
  scheme?: string;
  /** RFC 3986 authority requesting the signing (e.g. `'example.com'`). */
  domain: string;
  /** Ethereum address performing the signing. */
  address: Address;
  /** Human-readable ASCII assertion the user will sign (must not contain newlines). */
  statement?: string;
  /** RFC 3986 URI referring to the resource that is the subject of the signing. */
  uri: string;
  /** Current version of the SIWE message. Defaults to `'1'`. */
  version?: '1';
  /** EIP-155 Chain ID to which the session is bound. */
  chainId: number;
  /** Randomized token used to prevent replay attacks (at least 8 alphanumeric characters). */
  nonce: string;
  /** ISO 8601 datetime string or Date of issuance. Defaults to `new Date().toISOString()`. */
  issuedAt?: string | Date;
  /** ISO 8601 datetime string or Date when the message expires. */
  expirationTime?: string | Date;
  /** ISO 8601 datetime string or Date before which the message is invalid. */
  notBefore?: string | Date;
  /** System-specific identifier used to uniquely refer to the sign-in request. */
  requestId?: string;
  /** List of information or references the user wishes to have resolved. */
  resources?: readonly string[];
};

export type SiweVerifyParams = {
  message: string;
  signature: Hex;
  address: Address;
};

export type SiweButtonProps = {
  /** Async or sync callback returning a fresh nonce. Takes precedence over static `nonce`. */
  getNonce?: () => Promise<string> | string;
  /** Static nonce string (at least 8 alphanumeric characters). Used when `getNonce` is omitted. */
  nonce?: string;
  /** Verification callback called with `{ message, signature, address }`. Return `false` or throw to fail sign-in. */
  verify: (
    params: SiweVerifyParams
  ) => Promise<boolean | void> | boolean | void;
  /** Domain requesting sign-in. Defaults to `window.location.host`. */
  domain?: string;
  /** URI for the SIWE message. Defaults to `window.location.origin`. */
  uri?: string;
  /** Optional RFC 3986 URI scheme (e.g. `'https'`). */
  scheme?: string;
  /** Optional human-readable statement presented in the wallet prompt. */
  statement?: string;
  /** Chain ID to embed in the SIWE message (defaults to connected wallet chain or current wagmi chain). */
  chainId?: number;
  /** Optional expiration timestamp. */
  expirationTime?: string | Date;
  /** Optional not-before timestamp. */
  notBefore?: string | Date;
  /** Optional request ID. */
  requestId?: string;
  /** Optional resource URIs. */
  resources?: readonly string[];
  /** Controlled signed-in state. When omitted, managed internally. */
  signedIn?: boolean;
  /** Callback fired after sign-in and verification succeed. */
  onSignIn?: (params: SiweVerifyParams) => void;
  /** Callback fired when the user clicks Sign Out. */
  onSignOut?: () => Promise<void> | void;
  /** Callback fired when an error occurs during sign-in or sign-out. */
  onError?: (error: Error) => void;
  /** Label for the sign-in button. Defaults to `'Sign in with Ethereum'`. */
  signInLabel?: React.ReactNode;
  /** Label for the sign-out button. Defaults to `'Sign out'`. */
  signOutLabel?: React.ReactNode;
  /** Label shown when no wallet is connected. Defaults to `'Connect wallet to sign in'`. */
  disconnectedLabel?: React.ReactNode;
  /** Visual variant passed to `<Button>`. */
  variant?: ButtonProps['variant'];
  /** Size passed to `<Button>`. */
  size?: ButtonProps['size'];
  /** Disable the button. */
  disabled?: boolean;
  /** Extra classes for the root container. */
  className?: string;
  /** Extra classes for the action button. */
  buttonClassName?: string;
};

function toIsoTimestamp(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : value;
}

function getErrorMessage(error: unknown): string {
  if (error && typeof error === 'object') {
    const { shortMessage, message } = error as {
      shortMessage?: string;
      message?: string;
    };
    if (shortMessage) return shortMessage;
    if (message) return message;
  }
  return 'Something went wrong. Please try again.';
}

function truncateAddress(address: string): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

/**
 * Formats an EIP-4361 Sign-In with Ethereum message string.
 */
export function formatSiweMessage(params: SiweMessageParams): string {
  const {
    scheme,
    domain,
    address,
    statement,
    uri,
    version = '1',
    chainId,
    nonce,
    issuedAt = new Date(),
    expirationTime,
    notBefore,
    requestId,
    resources,
  } = params;

  if (!domain || !domain.trim()) {
    throw new Error('SIWE domain is required.');
  }
  if (!isAddress(address, { strict: false })) {
    throw new Error('SIWE address must be a valid Ethereum address.');
  }
  if (!uri || !uri.trim()) {
    throw new Error('SIWE uri is required.');
  }
  if (!Number.isInteger(chainId) || chainId <= 0) {
    throw new Error('SIWE chainId must be a positive integer.');
  }
  if (!/^[a-zA-Z0-9]{8,}$/.test(nonce)) {
    throw new Error(
      'SIWE nonce must be at least 8 alphanumeric characters.'
    );
  }
  if (statement !== undefined && /[\r\n]/.test(statement)) {
    throw new Error('SIWE statement must not contain newlines.');
  }

  const checksummedAddress = getAddress(address);
  const headerPrefix = scheme ? `${scheme}://${domain}` : domain;
  const header = `${headerPrefix} wants you to sign in with your Ethereum account:\n${checksummedAddress}`;

  const bodyLines = [
    `URI: ${uri}`,
    `Version: ${version}`,
    `Chain ID: ${chainId}`,
    `Nonce: ${nonce}`,
    `Issued At: ${toIsoTimestamp(issuedAt)}`,
  ];

  if (expirationTime !== undefined) {
    bodyLines.push(`Expiration Time: ${toIsoTimestamp(expirationTime)}`);
  }
  if (notBefore !== undefined) {
    bodyLines.push(`Not Before: ${toIsoTimestamp(notBefore)}`);
  }
  if (requestId !== undefined) {
    bodyLines.push(`Request ID: ${requestId}`);
  }
  if (resources && resources.length > 0) {
    bodyLines.push('Resources:');
    for (const resource of resources) {
      bodyLines.push(`- ${resource}`);
    }
  }

  const statementSection = statement ? `\n\n${statement}\n\n` : '\n\n\n';
  return `${header}${statementSection}${bodyLines.join('\n')}`;
}

export function SiweButton({
  getNonce,
  nonce,
  verify,
  domain,
  uri,
  scheme,
  statement,
  chainId,
  expirationTime,
  notBefore,
  requestId,
  resources,
  signedIn: controlledSignedIn,
  onSignIn,
  onSignOut,
  onError,
  signInLabel = 'Sign in with Ethereum',
  signOutLabel = 'Sign out',
  disconnectedLabel = 'Connect wallet to sign in',
  variant = 'default',
  size = 'default',
  disabled = false,
  className,
  buttonClassName,
}: SiweButtonProps) {
  const { address, isConnected, chainId: walletChainId } = useAccount();
  const currentChainId = useChainId();
  const { signMessageAsync } = useSignMessage();

  const [internalSignedIn, setInternalSignedIn] = React.useState(false);
  const [signedInAddress, setSignedInAddress] = React.useState<Address | null>(
    null
  );
  const [isBusy, setIsBusy] = React.useState(false);
  const [error, setError] = React.useState('');

  const isControlled = controlledSignedIn !== undefined;
  const isSignedIn = isControlled ? controlledSignedIn : internalSignedIn;

  // Reset uncontrolled session if wallet disconnects or switches accounts.
  React.useEffect(() => {
    if (isControlled) return;
    if (
      !isConnected ||
      !address ||
      (signedInAddress && address.toLowerCase() !== signedInAddress.toLowerCase())
    ) {
      setInternalSignedIn(false);
      setSignedInAddress(null);
    }
  }, [address, isConnected, isControlled, signedInAddress]);

  const handleSignIn = async () => {
    if (!address || !isConnected || isBusy) return;
    setError('');
    setIsBusy(true);
    try {
      const resolvedNonce = getNonce ? await getNonce() : nonce;
      if (!resolvedNonce) {
        throw new Error('A nonce or getNonce callback is required.');
      }

      const resolvedDomain =
        domain ??
        (typeof window !== 'undefined' && window.location.host
          ? window.location.host
          : 'localhost');
      const resolvedUri =
        uri ??
        (typeof window !== 'undefined' && window.location.origin
          ? window.location.origin
          : 'https://localhost');
      const resolvedChainId = chainId ?? walletChainId ?? currentChainId ?? 1;
      const checksummedAddress = getAddress(address);

      const message = formatSiweMessage({
        scheme,
        domain: resolvedDomain,
        address: checksummedAddress,
        statement,
        uri: resolvedUri,
        chainId: resolvedChainId,
        nonce: resolvedNonce,
        expirationTime,
        notBefore,
        requestId,
        resources,
      });

      const signature = await signMessageAsync({ message });
      const result: SiweVerifyParams = {
        message,
        signature,
        address: checksummedAddress,
      };

      const verified = await verify(result);
      if (verified === false) {
        throw new Error('Signature verification failed.');
      }

      if (!isControlled) {
        setInternalSignedIn(true);
        setSignedInAddress(checksummedAddress);
      }
      onSignIn?.(result);
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      onError?.(err instanceof Error ? err : new Error(message));
    } finally {
      setIsBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (isBusy) return;
    setError('');
    setIsBusy(true);
    try {
      await onSignOut?.();
      if (!isControlled) {
        setInternalSignedIn(false);
        setSignedInAddress(null);
      }
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      onError?.(err instanceof Error ? err : new Error(message));
    } finally {
      setIsBusy(false);
    }
  };

  if (!isConnected || !address) {
    return (
      <div className={cn('inline-flex flex-col gap-1.5', className)}>
        <Button
          type='button'
          variant={variant}
          size={size}
          disabled
          className={buttonClassName}
        >
          {disconnectedLabel}
        </Button>
      </div>
    );
  }

  return (
    <div className={cn('inline-flex flex-col gap-1.5', className)}>
      {isSignedIn ? (
        <div className='inline-flex items-center gap-2'>
          <span className='inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400'>
            <ShieldCheck className='h-4 w-4' aria-hidden />
            <span className='font-mono' title={getAddress(address)}>
              {truncateAddress(getAddress(address))}
            </span>
          </span>
          <Button
            type='button'
            variant='outline'
            size={size}
            onClick={handleSignOut}
            disabled={disabled || isBusy}
            className={cn('gap-1.5', buttonClassName)}
          >
            {isBusy ? (
              <Loader2 className='h-4 w-4 animate-spin' aria-hidden />
            ) : (
              <LogOut className='h-4 w-4' aria-hidden />
            )}
            <span>{signOutLabel}</span>
          </Button>
        </div>
      ) : (
        <Button
          type='button'
          variant={variant}
          size={size}
          onClick={handleSignIn}
          disabled={disabled || isBusy}
          className={cn('gap-2', buttonClassName)}
        >
          {isBusy && <Loader2 className='h-4 w-4 animate-spin' aria-hidden />}
          <span>{isBusy ? 'Signing in…' : signInLabel}</span>
        </Button>
      )}
      <div className='text-sm empty:hidden' aria-live='polite'>
        {error && (
          <p role='alert' className='break-words text-red-600'>
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
