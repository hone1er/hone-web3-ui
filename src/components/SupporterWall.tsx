import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useChains } from 'wagmi';
import { cn } from '@/lib/utils';
import { formatAmount, formatDateTime } from '../format';
import { rankSupporters, type SupporterTip } from '../tips';
import { AddressBadge } from './AddressBadge';
import { Button } from './ui/button';

export type SupporterWallProps = {
  /** The tips to show, if you already have them. */
  tips?: readonly SupporterTip[];
  /** Loads the tips, for example from your API or an indexer. */
  loadTips?: () => Promise<readonly SupporterTip[]>;
  /** Milliseconds between loads, or `false` to load once. Defaults to a minute. */
  refreshInterval?: number | false;
  /**
   * USD price of one whole token, keyed by symbol (e.g. `{ ETH: 3000, USDC: 1 }`).
   * Needed to rank top supporters; currencies without a price don't count.
   */
  tokenPrices?: Record<string, number>;
  /** Most entries to show in each list. Defaults to 10. */
  limit?: number;
  title?: React.ReactNode;
  /** Shown when there are no tips yet. */
  emptyMessage?: React.ReactNode;
  className?: string;
};

const usdFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

function formatTimeAgo(timestamp: number): string {
  const seconds = Math.min(0, timestamp - Date.now() / 1000);
  const format = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
  for (const [unit, size] of [
    ['year', 31_536_000],
    ['month', 2_592_000],
    ['day', 86_400],
    ['hour', 3_600],
    ['minute', 60],
  ] as const) {
    if (-seconds >= size) return format.format(Math.ceil(seconds / size), unit);
  }
  return format.format(0, 'minute');
}

export function SupporterWall({
  tips: tipsProp,
  loadTips,
  refreshInterval = 60_000,
  tokenPrices,
  limit = 10,
  title = 'Supporters',
  emptyMessage = 'No tips yet. Be the first!',
  className,
}: SupporterWallProps) {
  const id = React.useId();
  const chains = useChains();
  const [view, setView] = React.useState<'recent' | 'top'>('recent');

  const loaded = useQuery({
    queryKey: ['hone-supporter-wall', id],
    queryFn: () => loadTips!(),
    enabled: !tipsProp && !!loadTips,
    refetchInterval: refreshInterval,
  });
  const tips = tipsProp ?? loaded.data;

  const recent = [...(tips ?? [])]
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, limit);
  const top = rankSupporters(tips ?? [], tokenPrices ?? {}).slice(0, limit);
  const isTop = view === 'top' && top.length > 0;

  return (
    <section
      className={cn(
        'flex w-full max-w-md flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground shadow-sm',
        className
      )}
    >
      <div className='flex min-h-9 items-center justify-between gap-3'>
        <h3 className='font-semibold leading-tight'>{title}</h3>
        {top.length > 0 && (
          <div className='flex gap-1'>
            {(['recent', 'top'] as const).map((option) => (
              <Button
                key={option}
                type='button'
                size='sm'
                variant={(option === 'top') === isTop ? 'secondary' : 'ghost'}
                aria-pressed={(option === 'top') === isTop}
                onClick={() => setView(option)}
              >
                {option === 'recent' ? 'Recent' : 'Top'}
              </Button>
            ))}
          </div>
        )}
      </div>

      {!tips ? (
        loaded.isError ? (
          <div role='alert' className='flex items-center justify-between gap-3 text-sm'>
            <p className='text-red-600'>Couldn&apos;t load the tips.</p>
            <Button
              type='button'
              size='sm'
              variant='outline'
              onClick={() => loaded.refetch()}
            >
              Try again
            </Button>
          </div>
        ) : (
          <p role='status' className='text-sm text-muted-foreground'>
            Loading tips…
          </p>
        )
      ) : !tips.length ? (
        <p className='text-sm text-muted-foreground'>{emptyMessage}</p>
      ) : isTop ? (
        <ol className='flex flex-col divide-y text-sm'>
          {top.map(({ address, totalUsd, tipCount }, index) => (
            <li key={address} className='flex items-center gap-3 py-2'>
              <span className='w-5 shrink-0 text-right tabular-nums text-muted-foreground'>
                {index + 1}
              </span>
              <Name address={address} />
              <span className='ml-auto shrink-0 text-right'>
                <span className='block font-medium'>
                  {usdFormat.format(totalUsd)}
                </span>
                <span className='block text-xs text-muted-foreground'>
                  {tipCount} {tipCount === 1 ? 'tip' : 'tips'}
                </span>
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <ul className='flex flex-col divide-y text-sm'>
          {recent.map((tip) => {
            const explorer = chains.find(({ id }) => id === tip.chainId)
              ?.blockExplorers?.default.url;
            const time = (
              <time
                dateTime={new Date(tip.timestamp * 1000).toISOString()}
                title={formatDateTime(tip.timestamp)}
              >
                {formatTimeAgo(tip.timestamp)}
              </time>
            );
            return (
              <li
                key={`${tip.chainId}:${tip.hash}:${tip.logIndex ?? ''}`}
                className='flex items-center gap-3 py-2'
              >
                <Name address={tip.from} />
                <span className='ml-auto shrink-0 text-right'>
                  <span className='block font-medium'>
                    {formatAmount(BigInt(tip.amount), tip.decimals, 4)}{' '}
                    {tip.symbol}
                  </span>
                  <span className='block text-xs text-muted-foreground'>
                    {explorer ? (
                      <a
                        href={`${explorer}/tx/${tip.hash}`}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='underline underline-offset-2'
                      >
                        {time}
                      </a>
                    ) : (
                      time
                    )}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function Name({ address }: { address: `0x${string}` }) {
  return (
    <AddressBadge
      address={address}
      copyable={false}
      showExplorerLink={false}
      className='min-w-0 border-0 bg-transparent px-0'
    />
  );
}
