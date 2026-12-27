import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  useAccount,
  useChainId,
  useChains,
  usePublicClient,
  useReadContracts,
} from 'wagmi';
import { erc20Abi, parseAbi, type Address, type Hash } from 'viem';
import { cn } from '@/lib/utils';
import { formatAmount, formatDate, formatDateTime, formatDuration } from '../format';
import {
  getActionLabel,
  useContractAction,
  useRefreshReads,
} from '../useContractAction';
import { Button } from './ui/button';
import { Input } from './ui/input';

const governorAbi = parseAbi([
  'function state(uint256 proposalId) view returns (uint8)',
  'function proposalSnapshot(uint256 proposalId) view returns (uint256)',
  'function proposalDeadline(uint256 proposalId) view returns (uint256)',
  'function proposalVotes(uint256 proposalId) view returns (uint256 againstVotes, uint256 forVotes, uint256 abstainVotes)',
  'function quorum(uint256 timepoint) view returns (uint256)',
  'function hasVoted(uint256 proposalId, address account) view returns (bool)',
  'function getVotes(address account, uint256 timepoint) view returns (uint256)',
  'function token() view returns (address)',
  'function COUNTING_MODE() view returns (string)',
  'function CLOCK_MODE() view returns (string)',
  'function castVote(uint256 proposalId, uint8 support) returns (uint256)',
  'function castVoteWithReason(uint256 proposalId, uint8 support, string reason) returns (uint256)',
]);
const blockNumberAbi = parseAbi([
  'function getBlockNumber() view returns (uint256)',
]);

const states = [
  'Pending',
  'Active',
  'Canceled',
  'Defeated',
  'Succeeded',
  'Queued',
  'Expired',
  'Executed',
] as const;

/** The numbers the contract uses for each kind of vote. */
const supportValues = { for: 1, against: 0, abstain: 2 } as const;
export type ProposalVote = keyof typeof supportValues;

const options = [
  { vote: 'for', label: 'For', color: 'bg-[#257de0] dark:bg-[#338ced]' },
  { vote: 'against', label: 'Against', color: 'bg-[#ec4647] dark:bg-[#eb6263]' },
  { vote: 'abstain', label: 'Abstain', color: 'bg-[#9c9c9c] dark:bg-[#666666]' },
] as const;

export type ProposalCardProps = {
  /** Address of the OpenZeppelin Governor contract. */
  governor: Address;
  proposalId: bigint;
  /** Chain of the governor. Defaults to the app's current chain. */
  chainId?: number;
  /** The contract doesn't store these, so pass them along from your own data. */
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Called once the vote is confirmed. */
  onVoted?: (result: { vote: ProposalVote; hash: Hash }) => void;
  className?: string;
};

type Client = NonNullable<ReturnType<typeof usePublicClient>>;

/**
 * Turns the governor's timepoints into unix times. They're either timestamps
 * already, or block numbers, whose times can only be estimated.
 */
async function getTimes(
  client: Client,
  governor: Address,
  timepoints: readonly bigint[]
): Promise<{ times: number[]; isEstimate: boolean }> {
  const clockMode = await client
    .readContract({
      address: governor,
      abi: governorAbi,
      functionName: 'CLOCK_MODE',
    })
    // Governors from before this function all use block numbers.
    .catch(() => 'mode=blocknumber');
  if (clockMode.includes('mode=timestamp')) {
    return { times: timepoints.map(Number), isEstimate: false };
  }

  const latest = await client.getBlock();
  const multicall3 = client.chain?.contracts?.multicall3 as
    | { address: Address }
    | undefined;
  // Some rollups, such as Arbitrum, give contracts the block number of Ethereum
  // instead of their own, so ask a contract rather than the RPC.
  const contractBlock = multicall3
    ? await client.readContract({
        address: multicall3.address,
        abi: blockNumberAbi,
        functionName: 'getBlockNumber',
      })
    : latest.number;
  const difference = Number(latest.number - contractBlock);

  let secondsPerBlock = 12;
  if (Math.abs(difference) < 1000 && latest.number > 0n) {
    const span = latest.number > 5000n ? 5000n : latest.number;
    const earlier = await client.getBlock({ blockNumber: latest.number - span });
    secondsPerBlock = Number(latest.timestamp - earlier.timestamp) / Number(span);
  }
  return {
    times: timepoints.map((timepoint) =>
      Math.round(
        Number(latest.timestamp) +
          Number(timepoint - contractBlock) * secondsPerBlock
      )
    ),
    isEstimate: true,
  };
}

export function ProposalCard({
  governor,
  proposalId,
  chainId: chainIdProp,
  title,
  description,
  onVoted,
  className,
}: ProposalCardProps) {
  const reasonId = React.useId();
  const [reason, setReason] = React.useState('');
  const [pendingVote, setPendingVote] = React.useState<ProposalVote>();
  const [castVote, setCastVote] = React.useState<ProposalVote>();

  const { address: account } = useAccount();
  const currentChainId = useChainId();
  const chains = useChains();
  const chainId = chainIdProp ?? currentChainId;
  const chainName = chains.find(({ id }) => id === chainId)?.name;
  const client = usePublicClient({ chainId });
  const action = useContractAction(chainId);
  const refreshReads = useRefreshReads();

  const contract = { chainId, address: governor, abi: governorAbi } as const;
  const reads = useReadContracts({
    contracts: [
      { ...contract, functionName: 'state', args: [proposalId] },
      { ...contract, functionName: 'proposalSnapshot', args: [proposalId] },
      { ...contract, functionName: 'proposalDeadline', args: [proposalId] },
      { ...contract, functionName: 'proposalVotes', args: [proposalId] },
      { ...contract, functionName: 'token' },
      { ...contract, functionName: 'COUNTING_MODE' },
    ],
    query: { refetchInterval: 30_000 },
  });
  const state =
    reads.data?.[0].result === undefined
      ? undefined
      : states[reads.data[0].result];
  const snapshot = reads.data?.[1].result;
  const deadline = reads.data?.[2].result;
  const votes = reads.data?.[3].result;
  const token = reads.data?.[4].result;
  // For example `support=bravo&quorum=for,abstain`.
  const countingMode = new URLSearchParams(reads.data?.[5].result ?? '');

  const decimals =
    useReadContracts({
      contracts: [
        { chainId, address: token!, abi: erc20Abi, functionName: 'decimals' },
      ],
      query: { enabled: !!token },
    }).data?.[0].result ?? 18;

  // These depend on the balances at the snapshot, so they fail until it's there.
  const atSnapshot = useReadContracts({
    contracts: [
      { ...contract, functionName: 'quorum', args: [snapshot ?? 0n] },
      {
        ...contract,
        functionName: 'getVotes',
        args: [account!, snapshot ?? 0n],
      },
      { ...contract, functionName: 'hasVoted', args: [proposalId, account!] },
    ],
    query: { enabled: snapshot !== undefined && !!state && state !== 'Pending' },
  });
  const quorum = atSnapshot.data?.[0].result;
  const votingPower = account ? atSnapshot.data?.[1].result : undefined;
  const hasVoted = account ? atSnapshot.data?.[2].result : undefined;

  const timing = useQuery({
    queryKey: [
      'hone-proposal-times',
      chainId,
      governor,
      snapshot?.toString(),
      deadline?.toString(),
    ],
    queryFn: () => getTimes(client!, governor, [snapshot!, deadline!]),
    enabled: !!client && snapshot !== undefined && deadline !== undefined,
    refetchInterval: 60_000,
  });

  const counts = votes && {
    against: votes[0],
    for: votes[1],
    abstain: votes[2],
  };
  const total = counts ? counts.for + counts.against + counts.abstain : 0n;
  const getShare = (count: bigint) =>
    total ? Math.round(Number((count * 10_000n) / total) / 10) / 10 : 0;

  const quorumParts = (countingMode.get('quorum') ?? 'for,abstain').split(',');
  const quorumVotes = counts
    ? options
        .filter(({ vote }) => quorumParts.includes(vote))
        .reduce((sum, { vote }) => sum + counts[vote], 0n)
    : 0n;
  const isQuorumReached = quorum !== undefined && quorumVotes >= quorum;
  const quorumShare =
    quorum === undefined
      ? 0
      : quorum === 0n || isQuorumReached
        ? 100
        : Number((quorumVotes * 1000n) / quorum) / 10;

  const now = Date.now() / 1000;
  const [startTime, endTime] = timing.data?.times ?? [];
  const about = timing.data?.isEstimate ? 'about ' : '';
  let when = '';
  if (state === 'Pending' && startTime) {
    when =
      startTime > now
        ? `Voting starts in ${about}${formatDuration(startTime - now)}`
        : 'Voting starts soon';
  } else if (state === 'Active' && endTime) {
    when =
      endTime > now
        ? `Voting ends in ${about}${formatDuration(endTime - now)}`
        : 'Voting ends soon';
  } else if (state && endTime && endTime < now) {
    when = about
      ? `Voting ended around ${formatDate(endTime)}`
      : `Voting ended ${formatDateTime(endTime)}`;
  }

  // Other counting modes use different numbers for the choices.
  const canUseVotes = (countingMode.get('support') ?? 'bravo') === 'bravo';
  const canVote =
    state === 'Active' && hasVoted === false && !!votingPower && canUseVotes;

  const handleVote = async (vote: ProposalVote) => {
    setPendingVote(vote);
    const support = supportValues[vote];
    const trimmed = reason.trim();
    const hash = await action.run(
      trimmed
        ? {
            ...contract,
            functionName: 'castVoteWithReason',
            args: [proposalId, support, trimmed],
          }
        : { ...contract, functionName: 'castVote', args: [proposalId, support] }
    );
    setPendingVote(undefined);
    if (!hash) return;
    setCastVote(vote);
    setReason('');
    await refreshReads();
    onVoted?.({ vote, hash });
  };

  let note = '';
  if (state === 'Active') {
    if (!account) note = 'Connect your wallet to vote.';
    else if (hasVoted)
      note = castVote
        ? `You voted ${options.find(({ vote }) => vote === castVote)?.label}.`
        : "You've voted on this proposal.";
    else if (!canUseVotes)
      note = "This proposal uses a voting system that isn't supported here.";
    else if (votingPower === 0n)
      note =
        "You have no votes on this proposal. Only votes that were delegated before voting started count.";
  }

  return (
    <article
      className={cn(
        'flex w-full max-w-md flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm',
        className
      )}
    >
      <div className='space-y-1.5'>
        <div className='flex items-start justify-between gap-3'>
          <h3 className='min-w-0 break-words font-semibold leading-tight'>
            {title}
          </h3>
          {state && (
            <span className='shrink-0 rounded-md border px-2 py-0.5 text-xs font-medium'>
              {state}
            </span>
          )}
        </div>
        {when && <p className='text-sm text-muted-foreground'>{when}</p>}
        {description && <div className='text-sm'>{description}</div>}
      </div>

      {!state || !counts ? (
        reads.data || reads.isError ? (
          <p role='alert' className='text-sm text-red-600'>
            Couldn&apos;t find this proposal{chainName && ` on ${chainName}`}.
          </p>
        ) : (
          <p role='status' className='text-sm text-muted-foreground'>
            Loading votes…
          </p>
        )
      ) : (
        <>
          <div className='flex flex-col gap-2'>
            <div className='flex h-2 gap-0.5' aria-hidden>
              {total === 0n ? (
                <div className='flex-1 rounded-full bg-muted' />
              ) : (
                options.map(
                  ({ vote, label, color }) =>
                    counts[vote] > 0n && (
                      <div
                        key={vote}
                        title={`${label}: ${getShare(counts[vote])}%`}
                        className={cn('min-w-1 rounded-full', color)}
                        style={{ flexGrow: getShare(counts[vote]), flexBasis: 0 }}
                      />
                    )
                )
              )}
            </div>
            <dl className='flex flex-col gap-1 text-sm'>
              {options.map(({ vote, label, color }) => (
                <div key={vote} className='flex items-center gap-2'>
                  <span
                    className={cn('h-2 w-2 shrink-0 rounded-full', color)}
                    aria-hidden
                  />
                  <dt>{label}</dt>
                  <dd className='ml-auto tabular-nums'>
                    <span className='text-muted-foreground'>
                      {formatAmount(counts[vote], decimals, 0)}
                    </span>
                    <span className='inline-block w-16 text-right font-medium'>
                      {getShare(counts[vote])}%
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {quorum !== undefined && (
            <div className='flex flex-col gap-1.5 text-sm'>
              <div className='flex justify-between gap-3'>
                <span className='text-muted-foreground'>Quorum</span>
                <span className='text-right tabular-nums'>
                  {isQuorumReached
                    ? 'Reached'
                    : `${formatAmount(quorumVotes, decimals, 0)} of ${formatAmount(quorum, decimals, 0)}`}
                </span>
              </div>
              <div
                role='progressbar'
                aria-label='Quorum'
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.floor(quorumShare)}
                className='h-1 overflow-hidden rounded-full bg-muted'
              >
                <div
                  className='h-full rounded-full bg-foreground'
                  style={{ width: `${quorumShare}%` }}
                />
              </div>
            </div>
          )}

          {canVote && (
            <div className='flex flex-col gap-3 border-t pt-4'>
              <div className='flex flex-col gap-2'>
                <label htmlFor={reasonId} className='text-sm font-medium'>
                  Reason (optional, public)
                </label>
                <Input
                  id={reasonId}
                  value={reason}
                  disabled={action.isBusy}
                  onChange={(event) => setReason(event.target.value)}
                />
              </div>
              <div className='grid grid-cols-3 gap-2'>
                {options.map(({ vote, label }) => (
                  <Button
                    key={vote}
                    type='button'
                    size='sm'
                    variant='outline'
                    disabled={action.isBusy}
                    onClick={() => handleVote(vote)}
                  >
                    {pendingVote === vote ? 'Voting…' : label}
                  </Button>
                ))}
              </div>
              <p className='text-sm text-muted-foreground'>
                {action.isBusy
                  ? getActionLabel(action.step, '')
                  : `You have ${formatAmount(votingPower, decimals, 2)} votes. You can't change your vote later.`}
              </p>
            </div>
          )}
          <div className='text-sm empty:hidden' aria-live='polite'>
            {note && <p className='text-muted-foreground'>{note}</p>}
            {action.error && (
              <p className='break-words text-red-600'>{action.error}</p>
            )}
          </div>
        </>
      )}
    </article>
  );
}
