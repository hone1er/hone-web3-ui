import * as React from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { getAddress, isAddress, type Address } from 'viem';
import { normalize } from 'viem/ens';
import { useChainId, useChains, useEnsAvatar, useEnsName } from 'wagmi';
import { cn } from '@/lib/utils';

export type AddressBadgeProps = {
  /** Ethereum address to display. */
  address: Address;
  /** Chain id used to auto-resolve the block explorer URL (defaults to current wagmi chain). */
  chainId?: number;
  /** Chain id used for ENS name and avatar resolution (defaults to Ethereum mainnet, 1). */
  ensChainId?: number;
  /** Whether to resolve and display the ENS name. Defaults to `true`. */
  showEns?: boolean;
  /** Whether to display the ENS avatar or a deterministic fallback identicon. Defaults to `true`. */
  showAvatar?: boolean;
  /** Whether to show a copy-to-clipboard button. Defaults to `true`. */
  copyable?: boolean;
  /** Whether to show a block explorer link when an explorer URL is available. Defaults to `true`. */
  showExplorerLink?: boolean;
  /** Custom block explorer base URL (e.g. `https://etherscan.io`) or full address URL. Overrides wagmi chain lookup. */
  explorerUrl?: string;
  /** Number of leading characters to keep when truncating (including `0x`). Defaults to `6`. */
  prefixLength?: number;
  /** Number of trailing characters to keep when truncating. Defaults to `4`. */
  suffixLength?: number;
  /** Show the full checksummed address instead of truncating. Defaults to `false`. */
  full?: boolean;
  /** Visual size of the badge. Defaults to `'md'`. */
  size?: 'sm' | 'md' | 'lg';
  /** Duration in milliseconds to display copied feedback. Defaults to `2000`. */
  copiedDuration?: number;
  /** Callback fired after the address is copied to the clipboard. */
  onCopy?: (address: string) => void;
  /** Extra classes for the root container. */
  className?: string;
};

const sizeClasses: Record<
  NonNullable<AddressBadgeProps['size']>,
  { container: string; avatar: string; icon: string; action: string }
> = {
  sm: {
    container: 'gap-1.5 px-2 py-1 text-xs',
    avatar: 'h-4 w-4',
    icon: 'h-3 w-3',
    action: 'h-5 w-5',
  },
  md: {
    container: 'gap-2 px-2.5 py-1.5 text-sm',
    avatar: 'h-5 w-5',
    icon: 'h-3.5 w-3.5',
    action: 'h-6 w-6',
  },
  lg: {
    container: 'gap-2.5 px-3 py-2 text-base',
    avatar: 'h-6 w-6',
    icon: 'h-4 w-4',
    action: 'h-7 w-7',
  },
};

function truncateAddress(
  address: string,
  prefixLength: number,
  suffixLength: number
): string {
  if (address.length <= prefixLength + suffixLength + 1) return address;
  return `${address.slice(0, prefixLength)}…${address.slice(-suffixLength)}`;
}

function safeNormalizeEns(name: string | null | undefined): string | undefined {
  if (!name) return undefined;
  try {
    return normalize(name);
  } catch {
    return name;
  }
}

function getIdenticonStyle(seed: string): React.CSSProperties {
  const hex = seed.replace(/^0x/i, '').padEnd(12, '0');
  const hue1 = parseInt(hex.slice(0, 4), 16) % 360;
  const hue2 = (hue1 + 60 + (parseInt(hex.slice(4, 8), 16) % 120)) % 360;
  return {
    background: `linear-gradient(135deg, hsl(${hue1} 70% 55%), hsl(${hue2} 70% 45%))`,
  };
}

function buildExplorerAddressUrl(
  explorerUrl: string | undefined,
  address: string
): string | undefined {
  if (!explorerUrl) return undefined;
  const trimmed = explorerUrl.replace(/\/+$/, '');
  if (trimmed.includes('/address/')) return trimmed;
  return `${trimmed}/address/${address}`;
}

export function AddressBadge({
  address,
  chainId,
  ensChainId = 1,
  showEns = true,
  showAvatar = true,
  copyable = true,
  showExplorerLink = true,
  explorerUrl,
  prefixLength = 6,
  suffixLength = 4,
  full = false,
  size = 'md',
  copiedDuration = 2000,
  onCopy,
  className,
}: AddressBadgeProps) {
  const [copied, setCopied] = React.useState(false);
  const [avatarFailed, setAvatarFailed] = React.useState(false);
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const validAddress = isAddress(address, { strict: false })
    ? getAddress(address)
    : undefined;
  const displayAddress = validAddress ?? address;

  const currentChainId = useChainId();
  const chains = useChains();
  const targetChainId = chainId ?? currentChainId;

  const { data: ensName } = useEnsName({
    address: validAddress,
    chainId: ensChainId,
    query: { enabled: Boolean(showEns && validAddress) },
  });

  const normalizedEns = safeNormalizeEns(ensName);

  const { data: ensAvatar } = useEnsAvatar({
    name: normalizedEns,
    chainId: ensChainId,
    query: { enabled: Boolean(showAvatar && showEns && normalizedEns) },
  });

  React.useEffect(() => {
    setAvatarFailed(false);
  }, [ensAvatar]);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const chainExplorerBase = chains.find(({ id }) => id === targetChainId)
    ?.blockExplorers?.default?.url;
  const resolvedExplorerUrl = buildExplorerAddressUrl(
    explorerUrl ?? chainExplorerBase,
    displayAddress
  );

  const formattedAddress = full
    ? displayAddress
    : truncateAddress(displayAddress, prefixLength, suffixLength);

  const primaryLabel = showEns && ensName ? ensName : formattedAddress;
  const styles = sizeClasses[size];

  const handleCopy = async () => {
    if (!validAddress) return;
    try {
      let didCopy = false;
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(displayAddress);
        didCopy = true;
      } else if (typeof document !== 'undefined' && document.execCommand) {
        const textarea = document.createElement('textarea');
        textarea.value = displayAddress;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        try {
          didCopy = document.execCommand('copy');
        } finally {
          document.body.removeChild(textarea);
        }
      }
      if (!didCopy) {
        setCopied(false);
        return;
      }
      setCopied(true);
      onCopy?.(displayAddress);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopied(false);
      }, copiedDuration);
    } catch {
      setCopied(false);
    }
  };

  if (!validAddress) {
    return (
      <span
        role='status'
        className={cn(
          'inline-flex items-center rounded-md border border-red-300 bg-background font-medium text-red-600',
          styles.container,
          className
        )}
      >
        <span>Invalid address</span>
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border border-input bg-background font-medium text-foreground',
        styles.container,
        className
      )}
    >
      {showAvatar &&
        (ensAvatar && !avatarFailed ? (
          <img
            src={ensAvatar}
            alt={ensName ?? displayAddress}
            onError={() => setAvatarFailed(true)}
            className={cn('shrink-0 rounded-full object-cover', styles.avatar)}
          />
        ) : (
          <span
            aria-hidden='true'
            style={getIdenticonStyle(displayAddress)}
            className={cn('shrink-0 rounded-full', styles.avatar)}
          />
        ))}
      <span
        className={cn('truncate', !(showEns && ensName) && 'font-mono')}
        title={displayAddress}
      >
        {primaryLabel}
      </span>
      {copyable && (
        <>
          <button
            type='button'
            onClick={handleCopy}
            aria-label={copied ? 'Copied address' : 'Copy address'}
            title={copied ? 'Copied!' : 'Copy address'}
            className={cn(
              'inline-flex shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              styles.action
            )}
          >
            {copied ? (
              <Check
                className={cn(styles.icon, 'text-emerald-600')}
                aria-hidden
              />
            ) : (
              <Copy className={styles.icon} aria-hidden />
            )}
          </button>
          <span className='sr-only' aria-live='polite'>
            {copied ? 'Address copied' : ''}
          </span>
        </>
      )}
      {showExplorerLink && resolvedExplorerUrl && (
        <a
          href={resolvedExplorerUrl}
          target='_blank'
          rel='noopener noreferrer'
          aria-label='View on block explorer'
          title='View on block explorer'
          className={cn(
            'inline-flex shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            styles.action
          )}
        >
          <ExternalLink className={styles.icon} aria-hidden />
        </a>
      )}
    </span>
  );
}
