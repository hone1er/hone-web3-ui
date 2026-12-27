import { formatUnits, type Address } from 'viem';

/**
 * Formats base units for display: grouped thousands, and at most `maxDecimals`
 * decimals. Rounds down, so a balance never looks larger than it is.
 */
export function formatAmount(
  value: bigint,
  decimals: number,
  maxDecimals = 6
): string {
  const isNegative = value < 0n;
  const [whole, fraction = ''] = formatUnits(
    isNegative ? -value : value,
    decimals
  ).split('.');
  const shown = fraction.slice(0, maxDecimals).replace(/0+$/, '');
  const sign = isNegative ? '-' : '';
  if (value !== 0n && whole === '0' && !shown) {
    return `${sign}<0.${'0'.repeat(maxDecimals - 1)}1`;
  }
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}${grouped}${shown ? `.${shown}` : ''}`;
}

export function shortenAddress(address: Address | string): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

/** Formats a duration with its two largest units, such as `4 days 3 hours`. */
export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds));
  if (seconds < 60) return 'less than a minute';
  const parts: string[] = [];
  let rest = seconds;
  for (const [unit, size] of [
    ['day', 86_400],
    ['hour', 3_600],
    ['minute', 60],
  ] as const) {
    const count = Math.floor(rest / size);
    rest -= count * size;
    if (count) parts.push(`${count} ${unit}${count === 1 ? '' : 's'}`);
    // Stop at two units, and don't pair days with minutes.
    if (parts.length === 2 || (parts.length === 1 && !count)) break;
  }
  return parts.join(' ');
}

/** Formats a unix timestamp in seconds as a local date and time. */
export function formatDateTime(seconds: number): string {
  return new Date(seconds * 1000).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

/** Formats a unix timestamp in seconds as a local date. */
export function formatDate(seconds: number): string {
  return new Date(seconds * 1000).toLocaleDateString(undefined, {
    dateStyle: 'medium',
  });
}
