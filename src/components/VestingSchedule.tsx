import * as React from 'react';
import {
  useAccount,
  useBalance,
  useChainId,
  useChains,
  useReadContracts,
} from 'wagmi';
import { erc20Abi, isAddressEqual, parseAbi, type Address, type Hash } from 'viem';
import { cn } from '@/lib/utils';
import {
  formatAmount,
  formatDate,
  formatDuration,
  shortenAddress,
} from '../format';
import {
  getActionLabel,
  useContractAction,
  useRefreshReads,
} from '../useContractAction';
import { Button } from './ui/button';

const walletAbi = parseAbi([
  'function start() view returns (uint256)',
  'function end() view returns (uint256)',
  'function owner() view returns (address)',
  'function cliff() view returns (uint256)',
]);
// The contract overloads these for its native currency and for tokens.
const nativeAbi = parseAbi([
  'function released() view returns (uint256)',
  'function releasable() view returns (uint256)',
  'function vestedAmount(uint64 timestamp) view returns (uint256)',
  'function release()',
]);
const tokenAbi = parseAbi([
  'function released(address token) view returns (uint256)',
  'function releasable(address token) view returns (uint256)',
  'function vestedAmount(address token, uint64 timestamp) view returns (uint256)',
  'function release(address token)',
]);

const sampleCount = 24;

export type VestingScheduleProps = {
  /** Address of the OpenZeppelin `VestingWallet` contract. */
  vestingWallet: Address;
  /** The ERC-20 token that's vesting. Leave it out for the native currency. */
  token?: Address;
  /** Chain of the contract. Defaults to the app's current chain. */
  chainId?: number;
  title?: React.ReactNode;
  /** Called once a release is confirmed. */
  onReleased?: (hash: Hash) => void;
  className?: string;
};

export function VestingSchedule({
  vestingWallet,
  token,
  chainId: chainIdProp,
  title = 'Vesting schedule',
  onReleased,
  className,
}: VestingScheduleProps) {
  const { address: account } = useAccount();
  const currentChainId = useChainId();
  const chains = useChains();
  const chainId = chainIdProp ?? currentChainId;
  const native = chains.find(({ id }) => id === chainId)?.nativeCurrency;
  const action = useContractAction(chainId);
  const refreshReads = useRefreshReads();
  const [now, setNow] = React.useState(() => Math.floor(Date.now() / 1000));

  const base = { chainId, address: vestingWallet } as const;
  const wallet = useReadContracts({
    contracts: [
      { ...base, abi: walletAbi, functionName: 'start' },
      { ...base, abi: walletAbi, functionName: 'end' },
      { ...base, abi: walletAbi, functionName: 'owner' },
      // Only wallets with the cliff extension have this.
      { ...base, abi: walletAbi, functionName: 'cliff' },
    ],
  });
  const start = toNumber(wallet.data?.[0].result);
  const end = toNumber(wallet.data?.[1].result);
  const owner = wallet.data?.[2].result;
  const cliff = toNumber(wallet.data?.[3].result);

  const amounts = useReadContracts({
    contracts: token
      ? [
          { ...base, abi: tokenAbi, functionName: 'released', args: [token] },
          { ...base, abi: tokenAbi, functionName: 'releasable', args: [token] },
        ]
      : [
          { ...base, abi: nativeAbi, functionName: 'released' },
          { ...base, abi: nativeAbi, functionName: 'releasable' },
        ],
  });
  const released = amounts.data?.[0].result as bigint | undefined;
  const releasable = amounts.data?.[1].result as bigint | undefined;

  const nativeBalance = useBalance({
    address: vestingWallet,
    chainId,
    query: { enabled: !token },
  });
  const tokenReads = useReadContracts({
    contracts: [
      {
        chainId,
        address: token!,
        abi: erc20Abi,
        functionName: 'balanceOf',
        args: [vestingWallet],
      },
      { chainId, address: token!, abi: erc20Abi, functionName: 'symbol' },
      { chainId, address: token!, abi: erc20Abi, functionName: 'decimals' },
    ],
    query: { enabled: !!token },
  });
  const balance = token
    ? tokenReads.data?.[0].result
    : nativeBalance.data?.value;
  const symbol = (token ? tokenReads.data?.[1].result : native?.symbol) ?? '';
  const decimals =
    (token ? tokenReads.data?.[2].result : native?.decimals) ?? 18;

  // Asks the contract for the curve instead of assuming a straight line, so
  // cliffs and custom schedules are drawn as they are.
  const times = React.useMemo(() => {
    if (start === undefined || end === undefined || end <= start) return [];
    const samples = Array.from({ length: sampleCount + 1 }, (_, i) =>
      Math.round(start + ((end - start) * i) / sampleCount)
    );
    if (cliff && cliff > start && cliff <= end) samples.push(cliff - 1, cliff);
    return [...new Set(samples)].sort((a, b) => a - b);
  }, [start, end, cliff]);
  const curve = useReadContracts({
    contracts: times.map((time) =>
      token
        ? {
            ...base,
            abi: tokenAbi,
            functionName: 'vestedAmount' as const,
            args: [token, BigInt(time)] as const,
          }
        : {
            ...base,
            abi: nativeAbi,
            functionName: 'vestedAmount' as const,
            args: [BigInt(time)] as const,
          }
    ) as readonly unknown[] as [],
    query: { enabled: times.length > 0 },
  });
  const curveResults = (curve.data ?? []) as readonly { result?: bigint }[];
  const points = times.flatMap((time, index) => {
    const amount = curveResults[index]?.result;
    return amount === undefined ? [] : [{ time, amount }];
  });

  // More unlocks with every block, so keep the numbers from going stale.
  const refetchAmounts = amounts.refetch;
  React.useEffect(() => {
    const timer = setInterval(() => {
      setNow(Math.floor(Date.now() / 1000));
      void refetchAmounts();
    }, 30_000);
    return () => clearInterval(timer);
  }, [refetchAmounts]);

  const isReady =
    start !== undefined &&
    end !== undefined &&
    released !== undefined &&
    releasable !== undefined &&
    balance !== undefined;
  const isFailed =
    !isReady &&
    (wallet.isError ||
      amounts.isError ||
      wallet.data?.[0].status === 'failure' ||
      amounts.data?.[0].status === 'failure' ||
      tokenReads.data?.[0].status === 'failure');
  // What the contract vests is what it holds plus what it already paid out.
  const total = isReady ? balance + released : 0n;
  const locked = isReady ? balance - releasable : 0n;
  const format = (amount: bigint) =>
    `${formatAmount(amount, decimals, 4)} ${symbol}`;

  const handleRelease = async () => {
    const hash = await action.run(
      token
        ? { ...base, abi: tokenAbi, functionName: 'release', args: [token] }
        : { ...base, abi: nativeAbi, functionName: 'release' }
    );
    if (!hash) return;
    await refreshReads();
    onReleased?.(hash);
  };

  const isOwner = !!account && !!owner && isAddressEqual(account, owner);

  return (
    <section
      className={cn(
        'flex w-full max-w-md flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm',
        className
      )}
    >
      <div className='space-y-1'>
        <h3 className='font-semibold leading-tight'>{title}</h3>
        {isReady && (
          <p className='text-sm text-muted-foreground'>
            {now < start
              ? `Starts in ${formatDuration(start - now)}`
              : now >= end
                ? `Fully unlocked since ${formatDate(end)}`
                : cliff && now < cliff
                  ? `First unlock in ${formatDuration(cliff - now)}`
                  : `Fully unlocked in ${formatDuration(end - now)}`}
          </p>
        )}
      </div>

      {isFailed ? (
        <p role='alert' className='text-sm text-red-600'>
          Couldn&apos;t read a vesting schedule at this address.
        </p>
      ) : !isReady ? (
        <p role='status' className='text-sm text-muted-foreground'>
          Loading schedule…
        </p>
      ) : (
        <>
          <dl className='grid grid-cols-3 gap-3 text-sm'>
            <Stat label='Ready to release' value={format(releasable)} />
            <Stat label='Released' value={format(released)} />
            <Stat label='Still locked' value={format(locked)} />
          </dl>

          {points.length > 1 && total > 0n && (
            <VestingChart
              points={points}
              total={total}
              now={now}
              format={format}
            />
          )}

          <div className='flex flex-col gap-2'>
            <Button
              type='button'
              onClick={handleRelease}
              disabled={!account || releasable === 0n || action.isBusy}
            >
              {getActionLabel(
                action.step,
                releasable > 0n ? `Release ${format(releasable)}` : 'Nothing to release yet'
              )}
            </Button>
            <div className='text-sm empty:hidden' aria-live='polite'>
              {!account ? (
                <p className='text-muted-foreground'>
                  Connect a wallet to release what&apos;s unlocked.
                </p>
              ) : (
                owner &&
                !isOwner && (
                  <p className='text-muted-foreground'>
                    Anyone can release. The funds always go to{' '}
                    <span title={owner}>{shortenAddress(owner)}</span>.
                  </p>
                )
              )}
              {action.error && (
                <p className='break-words text-red-600'>{action.error}</p>
              )}
              {action.hash && !action.isBusy && !action.error && (
                <p>Released.</p>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function toNumber(value: bigint | undefined): number | undefined {
  return value === undefined ? undefined : Number(value);
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className='min-w-0'>
      <dt className='text-xs text-muted-foreground'>{label}</dt>
      <dd className='break-words font-semibold'>{value}</dd>
    </div>
  );
}

function VestingChart({
  points,
  total,
  now,
  format,
}: {
  points: { time: number; amount: bigint }[];
  total: bigint;
  now: number;
  format: (amount: bigint) => string;
}) {
  const [active, setActive] = React.useState<number>();
  const first = points[0].time;
  const last = points[points.length - 1].time;
  const getX = (time: number) => ((time - first) / (last - first)) * 100;
  const getY = (amount: bigint) =>
    100 - Number((amount * 10_000n) / total) / 100;

  const line = points
    .map(({ time, amount }) => `${getX(time)},${getY(amount)}`)
    .join(' ');
  const hovered = active === undefined ? undefined : points[active];
  const isRunning = now > first && now < last;

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const time = first + ((event.clientX - left) / width) * (last - first);
    let nearest = 0;
    points.forEach((point, index) => {
      if (
        Math.abs(point.time - time) < Math.abs(points[nearest].time - time)
      ) {
        nearest = index;
      }
    });
    setActive(nearest);
  };

  return (
    <figure className='flex flex-col gap-1.5 text-xs text-muted-foreground'>
      <div className='flex justify-between gap-3'>
        <span>Unlocked over time</span>
        <span className='text-foreground'>
          {hovered
            ? `${formatDate(hovered.time)}: ${format(hovered.amount)}`
            : `Total ${format(total)}`}
        </span>
      </div>
      <div
        className='relative h-28 touch-pan-y border-b'
        onPointerMove={handleMove}
        onPointerLeave={() => setActive(undefined)}
      >
        <svg
          viewBox='0 0 100 100'
          preserveAspectRatio='none'
          className='absolute inset-0 h-full w-full overflow-visible text-[#257de0] dark:text-[#338ced]'
          aria-hidden
        >
          <polygon
            points={`0,100 ${line} 100,100`}
            fill='currentColor'
            fillOpacity={0.1}
          />
          <polyline
            points={line}
            fill='none'
            stroke='currentColor'
            strokeWidth={2}
            strokeLinejoin='round'
            strokeLinecap='round'
            vectorEffect='non-scaling-stroke'
          />
        </svg>
        {isRunning && (
          <div
            className='absolute inset-y-0 border-l border-dashed border-muted-foreground'
            style={{ left: `${getX(now)}%` }}
          >
            <span
              className={cn(
                'absolute top-0 whitespace-nowrap px-1',
                getX(now) > 50 ? 'right-0' : 'left-0'
              )}
            >
              Today
            </span>
          </div>
        )}
        {hovered && (
          <>
            <div
              className='absolute inset-y-0 border-l'
              style={{ left: `${getX(hovered.time)}%` }}
            />
            <div
              className='absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-[#257de0] dark:bg-[#338ced]'
              style={{
                left: `${getX(hovered.time)}%`,
                top: `${getY(hovered.amount)}%`,
              }}
            />
          </>
        )}
      </div>
      <div className='flex justify-between'>
        <span>{formatDate(first)}</span>
        <span>{formatDate(last)}</span>
      </div>
      <details>
        <summary className='cursor-pointer'>Show as table</summary>
        <table className='mt-1.5 w-full tabular-nums'>
          <thead>
            <tr className='border-b text-left'>
              <th className='py-1 font-medium'>Date</th>
              <th className='py-1 text-right font-medium'>Unlocked</th>
            </tr>
          </thead>
          <tbody>
            {points.map(({ time, amount }) => (
              <tr key={time} className='border-b'>
                <td className='py-1'>{formatDate(time)}</td>
                <td className='py-1 text-right'>{format(amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
