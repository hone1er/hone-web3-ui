import * as React from 'react';
import {
  useAccount,
  useChains,
  useReadContracts,
  useSwitchChain,
} from 'wagmi';
import {
  formatUnits,
  isAddressEqual,
  parseAbi,
  type Address,
  type ContractFunctionParameters,
} from 'viem';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';

const erc20Abi = parseAbi([
  'function balanceOf(address owner) view returns (uint256)',
]);
const erc721Abi = parseAbi([
  'function balanceOf(address owner) view returns (uint256)',
  'function ownerOf(uint256 tokenId) view returns (address)',
]);
const erc1155Abi = parseAbi([
  'function balanceOf(address account, uint256 id) view returns (uint256)',
]);

type BaseRequirement = {
  /** Contract address of the token. */
  address: Address;
  /**
   * Chain the token lives on. Defaults to the gate's `chainId`, or else the
   * chain the wallet is on.
   */
  chainId?: number;
  /** Human-readable description, shown in the default locked message. */
  label?: React.ReactNode;
};

/** Holds at least `minBalance` (in base units) of an ERC-20 token. */
export type Erc20Requirement = BaseRequirement & {
  type: 'erc20';
  /** Minimum balance in base units. Defaults to `1n`. */
  minBalance?: bigint;
  /** Used with `symbol` to describe the requirement when there's no `label`. */
  decimals?: number;
  symbol?: string;
};

/**
 * Owns a specific NFT of an ERC-721 collection (`tokenId`), or at least
 * `minBalance` of them (any token id).
 */
export type Erc721Requirement = BaseRequirement & {
  type: 'erc721';
  /** When set, the wallet must be the `ownerOf` this token. */
  tokenId?: bigint;
  /** Minimum number of tokens held when no `tokenId` is set. Defaults to `1n`. */
  minBalance?: bigint;
};

/** Holds at least `minBalance` of the ERC-1155 token `tokenId`. */
export type Erc1155Requirement = BaseRequirement & {
  type: 'erc1155';
  tokenId: bigint;
  /** Defaults to `1n`. */
  minBalance?: bigint;
};

export type TokenGateRequirement =
  | Erc20Requirement
  | Erc721Requirement
  | Erc1155Requirement;

/** What the wallet was found to hold for one requirement. */
export type TokenGateResult = {
  requirement: TokenGateRequirement;
  /**
   * Balance in base units. For an ERC-721 `tokenId` requirement, `1n` when the
   * wallet owns the token and `0n` otherwise. Undefined if it couldn't be read.
   */
  balance?: bigint;
  met: boolean;
};

export type TokenGateStatus =
  | 'disconnected'
  | 'wrongChain'
  | 'loading'
  | 'locked'
  | 'unlocked';

export type TokenGateState = {
  status: TokenGateStatus;
  address?: Address;
  /** Chain the wallet is on. */
  chainId?: number;
  /** Chain the gate requires, if any. */
  requiredChainId?: number;
  results: TokenGateResult[];
  /** Why access couldn't be checked, if a read or the custom check failed. */
  error?: string;
  /** Switches the wallet to `requiredChainId`. */
  switchChain: () => Promise<void>;
  /** Reads the balances again, e.g. after the user acquired the token. */
  refetch: () => void;
};

export type TokenGateCheckContext = {
  address: Address;
  chainId?: number;
  results: TokenGateResult[];
};

type FallbackContent =
  | React.ReactNode
  | ((state: TokenGateState) => React.ReactNode);

export type TokenGateProps = {
  /** Content shown once the wallet meets the requirements. */
  children?: React.ReactNode;
  /** Token(s) the wallet has to hold. */
  requirements?: TokenGateRequirement | readonly TokenGateRequirement[];
  /** Whether every requirement (`'all'`, default) or just one has to be met. */
  mode?: 'all' | 'any';
  /**
   * Extra condition, checked after the token requirements pass (or on its own
   * when there are none). May be async.
   */
  check?: (context: TokenGateCheckContext) => boolean | Promise<boolean>;
  /**
   * Chain the wallet has to be on. When set, other chains show the wrong-chain
   * fallback with a switch button, and requirements default to this chain.
   */
  chainId?: number;
  /**
   * Replacements for the default fallback UI. Each can be a node or a function
   * that receives the gate's state.
   */
  fallback?: {
    disconnected?: FallbackContent;
    wrongChain?: FallbackContent;
    loading?: FallbackContent;
    locked?: FallbackContent;
  };
  /** Called whenever the gate's status changes. */
  onStatusChange?: (status: TokenGateStatus) => void;
  /** Extra classes for the default fallback UI. */
  className?: string;
};

function getErrorMessage(error: unknown): string {
  const { shortMessage, message } = error as {
    shortMessage?: string;
    message?: string;
  };
  return shortMessage || message || 'Something went wrong. Please try again.';
}

function describeRequirement(requirement: TokenGateRequirement) {
  if (requirement.label) return requirement.label;
  const minBalance = requirement.minBalance ?? 1n;
  switch (requirement.type) {
    case 'erc20':
      return requirement.decimals !== undefined && requirement.symbol
        ? `${formatUnits(minBalance, requirement.decimals)} ${requirement.symbol}`
        : `${minBalance} of token ${requirement.address}`;
    case 'erc721':
      return requirement.tokenId !== undefined
        ? `NFT #${requirement.tokenId} of ${requirement.address}`
        : `${minBalance} NFT${minBalance === 1n ? '' : 's'} of ${requirement.address}`;
    case 'erc1155':
      return `${minBalance} of token #${requirement.tokenId} of ${requirement.address}`;
  }
}

export function TokenGate({
  children,
  requirements: requirementsProp,
  mode = 'all',
  check,
  chainId: requiredChainId,
  fallback = {},
  onStatusChange,
  className,
}: TokenGateProps) {
  const { address, chainId: walletChainId, isConnected } = useAccount();
  const configChains = useChains();
  const { switchChainAsync } = useSwitchChain();
  const [switchError, setSwitchError] = React.useState('');

  const requirements = React.useMemo(
    () =>
      requirementsProp === undefined
        ? []
        : Array.isArray(requirementsProp)
          ? (requirementsProp as readonly TokenGateRequirement[])
          : [requirementsProp as TokenGateRequirement],
    [requirementsProp]
  );

  const isWrongChain =
    requiredChainId !== undefined && walletChainId !== requiredChainId;
  const canRead = Boolean(address) && !isWrongChain;

  // One read per requirement, so results line up with requirements.
  const contracts = requirements.map((requirement) => {
    const chainId = requirement.chainId ?? requiredChainId ?? walletChainId;
    const owner = address ?? '0x0000000000000000000000000000000000000000';
    switch (requirement.type) {
      case 'erc20':
        return {
          chainId,
          address: requirement.address,
          abi: erc20Abi,
          functionName: 'balanceOf',
          args: [owner],
        };
      case 'erc721':
        return requirement.tokenId !== undefined
          ? {
              chainId,
              address: requirement.address,
              abi: erc721Abi,
              functionName: 'ownerOf',
              args: [requirement.tokenId],
            }
          : {
              chainId,
              address: requirement.address,
              abi: erc721Abi,
              functionName: 'balanceOf',
              args: [owner],
            };
      case 'erc1155':
        return {
          chainId,
          address: requirement.address,
          abi: erc1155Abi,
          functionName: 'balanceOf',
          args: [owner, requirement.tokenId],
        };
    }
  }) as unknown as readonly (ContractFunctionParameters & {
    chainId?: number;
  })[];

  const reads = useReadContracts({
    contracts,
    query: { enabled: canRead && requirements.length > 0 },
  });

  const results: TokenGateResult[] = requirements.map((requirement, index) => {
    const read = reads.data?.[index];
    let balance: bigint | undefined;
    if (read?.status === 'success') {
      balance =
        requirement.type === 'erc721' && requirement.tokenId !== undefined
          ? address && isAddressEqual(read.result as Address, address)
            ? 1n
            : 0n
          : (read.result as bigint);
    } else if (
      read?.status === 'failure' &&
      requirement.type === 'erc721' &&
      requirement.tokenId !== undefined
    ) {
      // `ownerOf` reverts for tokens that don't exist (yet), which nobody owns.
      balance = 0n;
    }
    const minBalance =
      requirement.type === 'erc721' && requirement.tokenId !== undefined
        ? 1n
        : (requirement.minBalance ?? 1n);
    return {
      requirement,
      balance,
      met: balance !== undefined && balance >= minBalance,
    };
  });

  const readsPending =
    canRead && requirements.length > 0 && (reads.isPending || !reads.data);
  const readError =
    reads.error ??
    reads.data?.find(
      (read, index) =>
        read.status === 'failure' && results[index]?.balance === undefined
    )?.error;
  const requirementsMet =
    !requirements.length ||
    (mode === 'all'
      ? results.every(({ met }) => met)
      : results.some(({ met }) => met));

  // The custom check runs once the token requirements are known to pass. Keyed
  // on what it receives, so an inline `check` prop doesn't rerun it every render.
  const checkRef = React.useRef(check);
  checkRef.current = check;
  const hasCheck = Boolean(check);
  const checkKey =
    hasCheck && canRead && !readsPending && requirementsMet && address
      ? JSON.stringify([
          address,
          walletChainId,
          results.map(({ balance }) => balance?.toString()),
        ])
      : undefined;
  const [checkResult, setCheckResult] = React.useState<{
    key: string;
    passed: boolean;
    error?: string;
  }>();
  React.useEffect(() => {
    if (!checkKey || !address || !checkRef.current) return;
    let cancelled = false;
    const context = { address, chainId: walletChainId, results };
    Promise.resolve()
      .then(() => checkRef.current!(context))
      .then(
        (passed) => {
          if (!cancelled) setCheckResult({ key: checkKey, passed: !!passed });
        },
        (error) => {
          if (!cancelled)
            setCheckResult({
              key: checkKey,
              passed: false,
              error: getErrorMessage(error),
            });
        }
      );
    return () => {
      cancelled = true;
    };
    // `results` is captured through `checkKey`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkKey]);
  const currentCheck =
    checkResult && checkResult.key === checkKey ? checkResult : undefined;

  let status: TokenGateStatus;
  if (!isConnected || !address) status = 'disconnected';
  else if (isWrongChain) status = 'wrongChain';
  else if (readsPending || (checkKey && !currentCheck)) status = 'loading';
  else if (requirementsMet && (!hasCheck || currentCheck?.passed))
    status = 'unlocked';
  else status = 'locked';

  const onStatusChangeRef = React.useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;
  React.useEffect(() => {
    onStatusChangeRef.current?.(status);
  }, [status]);

  const requiredChain = configChains.find(({ id }) => id === requiredChainId);
  const requiredChainName = requiredChain?.name ?? `chain ${requiredChainId}`;

  const switchChain = async () => {
    if (requiredChainId === undefined) return;
    setSwitchError('');
    try {
      await switchChainAsync({ chainId: requiredChainId });
    } catch (error) {
      setSwitchError(getErrorMessage(error));
    }
  };

  const error =
    status === 'locked'
      ? currentCheck?.error ?? (readError ? getErrorMessage(readError) : undefined)
      : status === 'wrongChain'
        ? switchError || undefined
        : undefined;

  if (status === 'unlocked') return <>{children}</>;

  const state: TokenGateState = {
    status,
    address,
    chainId: walletChainId,
    requiredChainId,
    results,
    error,
    switchChain,
    refetch: () => void reads.refetch(),
  };

  const custom = fallback[status];
  if (custom !== undefined) {
    return <>{typeof custom === 'function' ? custom(state) : custom}</>;
  }

  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-lg border bg-background p-4 text-sm',
        className
      )}
      role={status === 'loading' ? 'status' : undefined}
      aria-live='polite'
    >
      {status === 'disconnected' && (
        <p className='text-muted-foreground'>
          Connect your wallet to unlock this content.
        </p>
      )}
      {status === 'wrongChain' && (
        <>
          <p className='text-muted-foreground'>
            Switch to {requiredChainName} to unlock this content.
          </p>
          <Button type='button' size='sm' onClick={switchChain}>
            Switch to {requiredChainName}
          </Button>
        </>
      )}
      {status === 'loading' && (
        <p className='text-muted-foreground'>Checking access…</p>
      )}
      {status === 'locked' && (
        <>
          <p className='font-medium'>This content is locked.</p>
          {requirements.length > 0 && !requirementsMet ? (
            <div className='flex flex-col gap-1'>
              <p className='text-muted-foreground'>
                {requirements.length === 1
                  ? 'To unlock it, hold:'
                  : mode === 'all'
                    ? 'To unlock it, hold all of:'
                    : 'To unlock it, hold any of:'}
              </p>
              <ul className='list-disc pl-5'>
                {results.map(({ requirement, met }, index) => (
                  <li
                    key={index}
                    className={cn('break-words', met && 'text-muted-foreground')}
                  >
                    {describeRequirement(requirement)}
                    {met && ' ✓'}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className='text-muted-foreground'>
              Your wallet doesn't meet the requirements to access it.
            </p>
          )}
        </>
      )}
      {error && <p className='break-words text-red-600'>{error}</p>}
    </div>
  );
}
