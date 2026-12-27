import * as React from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';
import { getAddress, isAddress, zeroAddress, type Address } from 'viem';
import { normalize } from 'viem/ens';
import { useEnsAddress, useEnsAvatar, useEnsName } from 'wagmi';
import { cn } from '@/lib/utils';
import { Input } from './ui/input';

export type AddressInputResolveResult = {
  /** Validated checksummed address, or `null` when empty, invalid, or unresolved. */
  address: Address | null;
  /** Resolved ENS name, if available. */
  ensName: string | null;
  /** Resolved ENS avatar URL, if available. */
  ensAvatar: string | null;
  /** Trimmed raw input value. */
  input: string;
};

export type AddressInputProps = {
  /** Controlled raw input value. */
  value?: string;
  /** Initial raw input value for uncontrolled usage. */
  defaultValue?: string;
  /** Called with the validated checksummed address (or `null`) and the raw input value. */
  onChange?: (address: Address | null, rawValue: string) => void;
  /** Called when address/ENS/avatar resolution updates. */
  onResolve?: (result: AddressInputResolveResult) => void;
  /** Chain id used for ENS resolution (defaults to Ethereum mainnet, 1). */
  ensChainId?: number;
  /** Whether to resolve ENS names and reverse-resolve hex addresses. Defaults to `true`. */
  enableEns?: boolean;
  /** Reject mixed-case hex addresses with an invalid EIP-55 checksum. Defaults to `true`. */
  strictChecksum?: boolean;
  /** Reject the zero address (`0x0000...0000`). Defaults to `false`. */
  disallowZeroAddress?: boolean;
  /** Optional label displayed above the input. */
  label?: React.ReactNode;
  /** Input placeholder text. Defaults to `'0x… or name.eth'`. */
  placeholder?: string;
  /** Whether the input is disabled. */
  disabled?: boolean;
  /** Optional HTML id for the input element. */
  id?: string;
  /** Optional HTML name attribute for the input element. */
  name?: string;
  /** External error message (takes precedence over internal validation errors). */
  error?: string;
  /** Extra classes for the root container. */
  className?: string;
  /** Extra classes for the `<Input>` element. */
  inputClassName?: string;
};

function truncateAddress(address: string): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

function getIdenticonStyle(seed: string): React.CSSProperties {
  const hex = seed.replace(/^0x/i, '').padEnd(12, '0');
  const hue1 = parseInt(hex.slice(0, 4), 16) % 360;
  const hue2 = (hue1 + 60 + (parseInt(hex.slice(4, 8), 16) % 120)) % 360;
  return {
    background: `linear-gradient(135deg, hsl(${hue1} 70% 55%), hsl(${hue2} 70% 45%))`,
  };
}

function looksLikeEnsName(value: string): boolean {
  if (!value || value.startsWith('0x') || value.startsWith('0X')) return false;
  if (/\s/.test(value)) return false;
  const parts = value.split('.');
  return parts.length >= 2 && parts.every((part) => part.length > 0);
}

function tryNormalizeEns(value: string): { normalized?: string; invalid: boolean } {
  try {
    return { normalized: normalize(value), invalid: false };
  } catch {
    return { normalized: undefined, invalid: true };
  }
}

export function AddressInput({
  value,
  defaultValue = '',
  onChange,
  onResolve,
  ensChainId = 1,
  enableEns = true,
  strictChecksum = true,
  disallowZeroAddress = false,
  label,
  placeholder = '0x… or name.eth',
  disabled = false,
  id,
  name,
  error: externalError,
  className,
  inputClassName,
}: AddressInputProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const statusId = `${inputId}-status`;

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const [avatarFailed, setAvatarFailed] = React.useState(false);

  const rawValue = isControlled ? value : internalValue;
  const trimmed = rawValue.trim();

  // Classify and synchronously validate hex addresses or ENS syntax.
  let directAddress: Address | null = null;
  let syncError: string | null = null;
  let ensLookupName: string | undefined;

  if (trimmed) {
    if (trimmed.startsWith('0x') || trimmed.startsWith('0X')) {
      if (!isAddress(trimmed, { strict: false })) {
        syncError = 'Invalid Ethereum address.';
      } else if (strictChecksum && !isAddress(trimmed, { strict: true })) {
        syncError = 'Invalid address checksum.';
      } else {
        const checksummed = getAddress(trimmed);
        if (disallowZeroAddress && checksummed === zeroAddress) {
          syncError = 'Zero address is not allowed.';
        } else {
          directAddress = checksummed;
        }
      }
    } else if (looksLikeEnsName(trimmed)) {
      if (!enableEns) {
        syncError = 'Invalid Ethereum address.';
      } else {
        const { normalized, invalid } = tryNormalizeEns(trimmed);
        if (invalid || !normalized) {
          syncError = 'Invalid ENS name.';
        } else {
          ensLookupName = normalized;
        }
      }
    } else {
      syncError = 'Enter a valid Ethereum address or ENS name.';
    }
  }

  const ensAddressQuery = useEnsAddress({
    name: ensLookupName,
    chainId: ensChainId,
    query: { enabled: Boolean(enableEns && ensLookupName) },
  });

  const reverseEnsQuery = useEnsName({
    address: directAddress ?? undefined,
    chainId: ensChainId,
    query: { enabled: Boolean(enableEns && directAddress) },
  });

  let resolvedAddress: Address | null = directAddress;
  let asyncError: string | null = null;

  if (ensLookupName) {
    if (ensAddressQuery.isError) {
      asyncError = 'Could not resolve ENS name.';
    } else if (ensAddressQuery.isSuccess) {
      if (!ensAddressQuery.data) {
        asyncError = 'ENS name could not be resolved.';
      } else {
        const checksummed = getAddress(ensAddressQuery.data);
        if (disallowZeroAddress && checksummed === zeroAddress) {
          asyncError = 'Zero address is not allowed.';
        } else {
          resolvedAddress = checksummed;
        }
      }
    }
  }

  const resolvedEnsName = ensLookupName
    ? resolvedAddress
      ? ensLookupName
      : null
    : reverseEnsQuery.data ?? null;

  const avatarQueryName = React.useMemo(() => {
    if (!enableEns || !resolvedEnsName) return undefined;
    return tryNormalizeEns(resolvedEnsName).normalized;
  }, [enableEns, resolvedEnsName]);

  const ensAvatarQuery = useEnsAvatar({
    name: avatarQueryName,
    chainId: ensChainId,
    query: { enabled: Boolean(avatarQueryName) },
  });

  const resolvedAvatar = ensAvatarQuery.data ?? null;

  React.useEffect(() => {
    setAvatarFailed(false);
  }, [resolvedAvatar]);

  const isResolving = Boolean(
    ensLookupName &&
      (ensAddressQuery.isLoading || ensAddressQuery.isFetching) &&
      !resolvedAddress &&
      !asyncError
  );

  const displayError = externalError || syncError || asyncError;

  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;
  const onResolveRef = React.useRef(onResolve);
  onResolveRef.current = onResolve;

  const hasMountedRef = React.useRef(false);
  const lastEmittedChangeRef = React.useRef<string>('');
  const lastEmittedResolveRef = React.useRef<string>('');

  React.useEffect(() => {
    const changeKey = `${resolvedAddress ?? ''}|${rawValue}`;
    const resolveKey = `${resolvedAddress ?? ''}|${resolvedEnsName ?? ''}|${resolvedAvatar ?? ''}|${trimmed}`;

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      lastEmittedChangeRef.current = changeKey;
      if (resolvedAddress) {
        lastEmittedResolveRef.current = resolveKey;
        onResolveRef.current?.({
          address: resolvedAddress,
          ensName: resolvedEnsName,
          ensAvatar: resolvedAvatar,
          input: trimmed,
        });
      }
      return;
    }

    if (changeKey !== lastEmittedChangeRef.current) {
      lastEmittedChangeRef.current = changeKey;
      onChangeRef.current?.(resolvedAddress, rawValue);
    }

    if (resolveKey !== lastEmittedResolveRef.current) {
      lastEmittedResolveRef.current = resolveKey;
      onResolveRef.current?.({
        address: resolvedAddress,
        ensName: resolvedEnsName,
        ensAvatar: resolvedAvatar,
        input: trimmed,
      });
    }
  }, [resolvedAddress, resolvedEnsName, resolvedAvatar, rawValue, trimmed]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value;
    if (!isControlled) {
      setInternalValue(next);
    }
    // For controlled inputs, notify immediately so the parent can update `value`.
    if (isControlled) {
      const nextTrimmed = next.trim();
      let nextAddress: Address | null = null;
      if (
        nextTrimmed &&
        (nextTrimmed.startsWith('0x') || nextTrimmed.startsWith('0X')) &&
        isAddress(nextTrimmed, { strict: strictChecksum })
      ) {
        const checksummed = getAddress(nextTrimmed);
        if (!disallowZeroAddress || checksummed !== zeroAddress) {
          nextAddress = checksummed;
        }
      }
      lastEmittedChangeRef.current = `${nextAddress ?? ''}|${next}`;
      onChangeRef.current?.(nextAddress, next);
    }
  };

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {label && (
        <label htmlFor={inputId} className='text-sm font-medium'>
          {label}
        </label>
      )}
      <div className='relative flex items-center'>
        <Input
          id={inputId}
          name={name}
          value={rawValue}
          onChange={handleInputChange}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete='off'
          spellCheck={false}
          aria-invalid={Boolean(displayError)}
          aria-describedby={
            displayError || isResolving || resolvedAddress ? statusId : undefined
          }
          className={cn(
            'pr-9 font-mono',
            displayError && 'border-red-500 focus-visible:ring-red-500',
            inputClassName
          )}
        />
        <span className='pointer-events-none absolute right-3 flex items-center'>
          {isResolving ? (
            <Loader2
              className='h-4 w-4 animate-spin text-muted-foreground'
              aria-hidden
            />
          ) : displayError ? (
            <AlertCircle className='h-4 w-4 text-red-600' aria-hidden />
          ) : resolvedAddress ? (
            <Check className='h-4 w-4 text-emerald-600' aria-hidden />
          ) : null}
        </span>
      </div>
      <div id={statusId} className='text-sm empty:hidden' aria-live='polite'>
        {displayError ? (
          <p role='alert' className='text-red-600'>
            {displayError}
          </p>
        ) : isResolving ? (
          <p className='text-muted-foreground'>Resolving ENS name…</p>
        ) : resolvedAddress ? (
          <div className='flex items-center gap-2 rounded-md border border-input bg-muted/40 px-2.5 py-1.5 text-xs'>
            {resolvedAvatar && !avatarFailed ? (
              <img
                src={resolvedAvatar}
                alt={resolvedEnsName ?? resolvedAddress}
                onError={() => setAvatarFailed(true)}
                className='h-5 w-5 shrink-0 rounded-full object-cover'
              />
            ) : (
              <span
                aria-hidden='true'
                style={getIdenticonStyle(resolvedAddress)}
                className='h-5 w-5 shrink-0 rounded-full'
              />
            )}
            <div className='flex min-w-0 flex-col'>
              {resolvedEnsName && (
                <span className='truncate font-medium text-foreground'>
                  {resolvedEnsName}
                </span>
              )}
              <span
                className='truncate font-mono text-muted-foreground'
                title={resolvedAddress}
              >
                {truncateAddress(resolvedAddress)}
              </span>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
