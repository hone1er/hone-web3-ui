import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Check, Loader2 } from 'lucide-react';
import { useAccount, useChains, useConfig, usePublicClient } from 'wagmi';
import { getWalletClient } from 'wagmi/actions';
import {
  isAddressEqual,
  parseAbi,
  type Address,
  type Chain,
  type Hash,
  type PublicClient,
} from 'viem';
import {
  buildProveWithdrawal,
  finalizeWithdrawal,
  getGame,
  getTimeToFinalize,
  getTimeToProve,
  getWithdrawalStatus,
  getWithdrawals,
  proveWithdrawal,
  waitToProve,
  type GetWithdrawalStatusReturnType,
} from 'viem/op-stack';
import { cn } from '@/lib/utils';
import { formatDateTime, formatDuration } from '../format';
import {
  getActionLabel,
  useContractAction,
  useRefreshReads,
} from '../useContractAction';
import { Button } from './ui/button';

const portalAbi = parseAbi([
  'function numProofSubmitters(bytes32 withdrawalHash) view returns (uint256)',
  'function proofSubmitters(bytes32 withdrawalHash, uint256 index) view returns (address)',
]);

/** viem's own types only accept chains that are known while compiling. */
type OpStackChain = Chain & {
  contracts: {
    portal: Record<number, { address: Address }>;
    disputeGameFactory: Record<number, { address: Address }>;
    l2OutputOracle: Record<number, { address: Address }>;
  };
};

export type WithdrawalStatus = GetWithdrawalStatusReturnType;

export type WithdrawalTrackerProps = {
  /** Hash of the withdrawal on the L2. The only thing to save: the rest is read from the chains. */
  hash: Hash;
  /** The OP Stack chain that was withdrawn from, such as OP Mainnet or Base. */
  l2ChainId: number;
  /** The chain that's withdrawn to. Defaults to the chain the L2 settles on. */
  l1ChainId?: number;
  title?: React.ReactNode;
  onStatusChange?: (status: WithdrawalStatus) => void;
  className?: string;
};

class NoWithdrawalError extends Error {}
class FailedWithdrawalError extends Error {}

async function getWithdrawal(client: PublicClient, hash: Hash) {
  const receipt = await client.getTransactionReceipt({ hash });
  if (receipt.status !== 'success') throw new FailedWithdrawalError();
  const [withdrawal] = getWithdrawals(receipt);
  if (!withdrawal) throw new NoWithdrawalError();
  const { timestamp } = await client.getBlock({
    blockNumber: receipt.blockNumber,
  });
  return {
    withdrawal,
    timestamp: Number(timestamp),
    receipt: {
      ...receipt,
      // Some chains look withdrawals up by time, and not every RPC includes it.
      logs: receipt.logs.map((log) => ({ ...log, blockTimestamp: timestamp })),
    },
  };
}

type WithdrawalData = Awaited<ReturnType<typeof getWithdrawal>>;

async function getProgress(
  l1: PublicClient,
  l2Chain: OpStackChain,
  { receipt, withdrawal }: WithdrawalData
): Promise<{ status: WithdrawalStatus; readyAt?: number }> {
  const parameters = { receipt, targetChain: l2Chain } as never;
  const status = await getWithdrawalStatus(l1, parameters);
  // The waits are only extra information, so don't fail over them.
  let seconds: number | undefined;
  if (status === 'waiting-to-prove') {
    seconds = await getTimeToProve(l1, parameters).then(
      (time) => time.seconds,
      () => undefined
    );
  } else if (status === 'waiting-to-finalize') {
    seconds = await getTimeToFinalize(l1, {
      withdrawalHash: withdrawal.withdrawalHash,
      targetChain: l2Chain,
    } as never).then(
      (time) => time.seconds,
      () => undefined
    );
  }
  return {
    status,
    readyAt: seconds ? Date.now() / 1000 + seconds : undefined,
  };
}

/**
 * Finds the last block at or before a time. Checkpoints that cover several
 * chains have a time that can fall between two blocks, which viem refuses.
 */
async function getBlockNumberAt(
  client: PublicClient,
  timestamp: bigint
): Promise<bigint> {
  const latest = await client.getBlock();
  const parent = await client.getBlock({ blockNumber: latest.number - 1n });
  const blockTime = latest.timestamp - parent.timestamp;
  const difference = latest.timestamp - timestamp;
  if (difference <= 0n) return latest.number;
  return latest.number - (difference + blockTime - 1n) / blockTime;
}

/** Collects what the L1 needs to believe that the withdrawal happened. */
async function buildProof(
  l1: PublicClient,
  l2: PublicClient,
  l2Chain: OpStackChain,
  { receipt, withdrawal, timestamp }: WithdrawalData,
  account: Address
) {
  const found = await waitToProve(l1, {
    receipt,
    targetChain: l2Chain,
  } as never);
  let { output } = found;
  // viem picks any checkpoint after the withdrawal at random. Most RPCs only
  // give proofs for recent blocks, so use the newest one. Older portals have
  // no games to choose from.
  if (found.game.metadata !== '0x') {
    const { usesSuperRoots } = found.game;
    const game = await getGame(l1, {
      targetChain: l2Chain,
      l2BlockNumber: usesSuperRoots ? BigInt(timestamp) : receipt.blockNumber,
    } as never);
    output = {
      outputIndex: game.index,
      outputRoot: game.rootClaim,
      timestamp: game.timestamp,
      l2BlockNumber: usesSuperRoots
        ? await getBlockNumberAt(l2, game.l2BlockNumber)
        : game.l2BlockNumber,
    };
  }
  try {
    return await buildProveWithdrawal(l2, {
      account,
      withdrawal,
      output,
    } as never);
  } catch (cause) {
    throw new Error(
      `Couldn't get proof of the withdrawal from ${l2Chain.name}. This app's connection to it may not support that.`,
      { cause }
    );
  }
}

/** Finalizing uses someone's proof, and names them if it isn't the sender's own. */
async function getProofSubmitter(
  l1: PublicClient,
  portal: Address,
  withdrawalHash: Hash
): Promise<Address | undefined> {
  try {
    const contract = { address: portal, abi: portalAbi } as const;
    const count = await l1.readContract({
      ...contract,
      functionName: 'numProofSubmitters',
      args: [withdrawalHash],
    });
    return await l1.readContract({
      ...contract,
      functionName: 'proofSubmitters',
      args: [withdrawalHash, count - 1n],
    });
  } catch {
    // Older portals keep a single proof that anyone can use.
    return undefined;
  }
}

const statuses: readonly WithdrawalStatus[] = [
  'waiting-to-prove',
  'ready-to-prove',
  'waiting-to-finalize',
  'ready-to-finalize',
  'finalized',
];

export function WithdrawalTracker({
  hash,
  l2ChainId,
  l1ChainId: l1ChainIdProp,
  title = 'Withdrawal',
  onStatusChange,
  className,
}: WithdrawalTrackerProps) {
  const config = useConfig();
  const { address: account } = useAccount();
  const chains = useChains() as readonly Chain[];
  const l2Chain = chains.find(({ id }) => id === l2ChainId);
  const l1ChainId = l1ChainIdProp ?? l2Chain?.sourceId;
  const l1Chain = chains.find(({ id }) => id === l1ChainId);
  const portal = (l2Chain as OpStackChain | undefined)?.contracts?.portal?.[
    l1ChainId ?? 0
  ]?.address;
  const isSupported = !!l1Chain && !!portal;
  const l1 = usePublicClient({ chainId: l1ChainId }) as PublicClient | undefined;
  const l2 = usePublicClient({ chainId: l2ChainId }) as PublicClient | undefined;
  const action = useContractAction(l1ChainId ?? 0);
  const refreshReads = useRefreshReads();

  const source = useQuery({
    queryKey: ['hone-withdrawal', l2ChainId, hash],
    queryFn: () => getWithdrawal(l2!, hash),
    enabled: isSupported && !!l2,
    staleTime: Infinity,
    // Right after sending there's no receipt yet, so keep asking.
    retry: (count, error) =>
      count < 5 &&
      !(error instanceof NoWithdrawalError) &&
      !(error instanceof FailedWithdrawalError),
  });
  const progress = useQuery({
    queryKey: ['hone-withdrawal-progress', l1ChainId, l2ChainId, hash],
    queryFn: () => getProgress(l1!, l2Chain as OpStackChain, source.data!),
    enabled: isSupported && !!l1 && !!source.data,
    refetchInterval: ({ state }) =>
      state.data?.status === 'finalized' ? false : 60_000,
  });
  const status = progress.data?.status;
  const stage = status ? statuses.indexOf(status) : 0;

  const onStatusChangeRef = React.useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;
  React.useEffect(() => {
    if (status) onStatusChangeRef.current?.(status);
  }, [status]);

  const handleProve = async () => {
    const confirmed = await action.run(async () => {
      const request = await buildProof(
        l1!,
        l2!,
        l2Chain as OpStackChain,
        source.data!,
        account!
      );
      const wallet = await getWalletClient(config, { chainId: l1ChainId });
      return proveWithdrawal(wallet, request as never);
    });
    if (confirmed) await progress.refetch();
  };

  const handleFinalize = async () => {
    const confirmed = await action.run(async () => {
      const { withdrawal } = source.data!;
      const submitter = await getProofSubmitter(
        l1!,
        portal!,
        withdrawal.withdrawalHash
      );
      const wallet = await getWalletClient(config, { chainId: l1ChainId });
      return finalizeWithdrawal(wallet, {
        withdrawal,
        targetChain: l2Chain,
        proofSubmitter:
          submitter && account && !isAddressEqual(submitter, account)
            ? submitter
            : undefined,
      } as never);
    });
    if (confirmed) {
      await Promise.all([progress.refetch(), refreshReads()]);
    }
  };

  const readyAt = progress.data?.readyAt;
  const wait = readyAt
    ? `Ready in about ${formatDuration(readyAt - Date.now() / 1000)}, around ${formatDateTime(readyAt)}.`
    : 'This can take a while longer.';
  const l1Name = l1Chain?.name;
  const l2Name = l2Chain?.name;

  let error = '';
  if (!l2Chain || (l1ChainId && !l1Chain)) {
    error = "This app isn't connected to one of the networks.";
  } else if (!isSupported) {
    error = `Withdrawals from ${l2Name} can't be tracked here.`;
  } else if (source.error instanceof NoWithdrawalError) {
    error = "This transaction isn't a withdrawal.";
  } else if (source.error instanceof FailedWithdrawalError) {
    error = 'The withdrawal transaction failed, so nothing left your wallet.';
  }
  const failed = source.isError ? source : progress.isError ? progress : undefined;

  const steps = [
    {
      title: `Withdraw from ${l2Name}`,
      text: source.data && `Sent ${formatDateTime(source.data.timestamp)}.`,
      // The first step is done once its transaction is.
      doneAt: 0,
    },
    {
      title: `Prove on ${l1Name}`,
      text:
        status === 'waiting-to-prove'
          ? `${l1Name} first has to hear about the withdrawal. ${wait}`
          : status === 'ready-to-prove'
            ? 'Show that you made the withdrawal. This starts the safety wait.'
            : undefined,
      doneAt: 2,
      action: status === 'ready-to-prove' && {
        label: 'Prove withdrawal',
        onClick: handleProve,
      },
    },
    {
      title: 'Safety wait',
      text:
        status === 'waiting-to-finalize'
          ? `Gives time to catch fraud. ${wait} You can close this page.`
          : undefined,
      doneAt: 3,
    },
    {
      title: `Receive on ${l1Name}`,
      text:
        status === 'ready-to-finalize'
          ? 'One last transaction moves the funds to you.'
          : status === 'finalized'
            ? 'The withdrawal is complete.'
            : undefined,
      doneAt: 4,
      action: status === 'ready-to-finalize' && {
        label: 'Finish withdrawal',
        onClick: handleFinalize,
      },
    },
  ];
  const currentStep = status
    ? steps.findIndex(({ doneAt }) => stage < doneAt)
    : -1;

  return (
    <section
      className={cn(
        'flex w-full max-w-md flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm',
        className
      )}
    >
      <div className='space-y-1'>
        <h3 className='font-semibold leading-tight'>{title}</h3>
        {isSupported && (
          <p className='text-sm text-muted-foreground'>
            {l2Name} to {l1Name}
          </p>
        )}
      </div>

      {error ? (
        <p role='alert' className='text-sm text-red-600'>
          {error}
        </p>
      ) : !status ? (
        failed ? (
          <div className='flex flex-col items-start gap-2 text-sm' role='alert'>
            <p className='text-red-600'>Couldn&apos;t load this withdrawal.</p>
            <Button
              type='button'
              size='sm'
              variant='outline'
              onClick={() => failed.refetch()}
            >
              Try again
            </Button>
          </div>
        ) : (
          <p role='status' className='text-sm text-muted-foreground'>
            Loading your withdrawal…
          </p>
        )
      ) : (
        <ol className='flex flex-col'>
          {steps.map((step, index) => {
            const isDone = stage >= step.doneAt;
            const isCurrent = index === currentStep;
            const isLast = index === steps.length - 1;
            return (
              <li
                key={index}
                aria-current={isCurrent ? 'step' : undefined}
                className='flex gap-3'
              >
                <div className='flex flex-col items-center'>
                  <span
                    className={cn(
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium',
                      isDone && 'border-emerald-600 bg-emerald-600 text-white',
                      isCurrent && 'border-foreground',
                      !isDone && !isCurrent && 'text-muted-foreground'
                    )}
                  >
                    {isDone ? (
                      <Check className='h-3.5 w-3.5' aria-label='Done' />
                    ) : isCurrent && !step.action ? (
                      <Loader2 className='h-3.5 w-3.5 animate-spin' aria-hidden />
                    ) : (
                      index + 1
                    )}
                  </span>
                  {!isLast && (
                    <span
                      className={cn(
                        'my-1 w-px flex-1',
                        isDone ? 'bg-emerald-600' : 'bg-border'
                      )}
                    />
                  )}
                </div>
                <div
                  className={cn(
                    'flex min-w-0 flex-1 flex-col gap-2 text-sm',
                    !isLast && 'pb-4'
                  )}
                >
                  <p
                    className={cn(
                      'pt-0.5 font-medium',
                      !isDone && !isCurrent && 'text-muted-foreground'
                    )}
                  >
                    {step.title}
                  </p>
                  {step.text && (
                    <p className='text-muted-foreground'>{step.text}</p>
                  )}
                  {step.action && (
                    <Button
                      type='button'
                      size='sm'
                      className='self-start'
                      onClick={step.action.onClick}
                      disabled={!account || action.isBusy}
                    >
                      {account
                        ? getActionLabel(action.step, step.action.label)
                        : 'Connect wallet to continue'}
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      <div className='text-sm empty:hidden' aria-live='polite'>
        {action.error && (
          <p className='break-words text-red-600'>{action.error}</p>
        )}
      </div>
    </section>
  );
}
