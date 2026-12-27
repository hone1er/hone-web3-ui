import * as React from 'react';
import {
  useAccount,
  useChainId,
  useConfig,
  useReadContract,
  useSwitchChain,
  useWriteContract,
} from 'wagmi';
import { waitForTransactionReceipt } from 'wagmi/actions';
import { parseAbi, type Abi, type Address, type Hash } from 'viem';
import { Button } from './ui/button';

// USDT on Ethereum returns nothing from `approve`, so an ABI that declares the
// standard `bool` return value (like viem's `erc20Abi`) fails to decode it.
const approveAbi = parseAbi([
  'function approve(address spender, uint256 amount)',
]);
const allowanceAbi = parseAbi([
  'function allowance(address owner, address spender) view returns (uint256)',
]);

function getErrorMessage(error: unknown): string {
  const { shortMessage, message } = (error ?? {}) as {
    shortMessage?: string;
    message?: string;
  };
  return shortMessage || message || 'Something went wrong. Please try again.';
}

export type ApproveAndCallContractCall = {
  address: Address;
  abi: Abi;
  functionName: string;
  args?: readonly unknown[];
  /** Native currency to send along with the call. */
  value?: bigint;
};

export type ApproveAndCallButtonProps = {
  /** The ERC-20 token to approve. */
  token: Address;
  /** The contract that is allowed to spend the token. */
  spender: Address;
  /** The amount (in base units) the action needs. */
  amount: bigint;
  /**
   * How much to approve when the allowance is too low, in base units. Defaults
   * to exactly `amount`. Values below `amount` are raised to `amount`.
   */
  approvalAmount?: bigint;
  /** Chain to run on. Defaults to the app's current chain. */
  chainId?: number;
  /** The contract call to make once approved. */
  call?: ApproveAndCallContractCall;
  /** Alternative to `call`: any async action to run once approved. */
  onExecute?: () => Promise<unknown> | unknown;
  /** Called after the approval transaction is confirmed. */
  onApproved?: (hash: Hash) => void;
  /** Called after the action succeeded. Gets the hash of a contract call. */
  onSuccess?: (hash?: Hash) => void;
  onError?: (error: unknown) => void;
  /** Label of the button once approved (or when no approval is needed). */
  children?: React.ReactNode;
  approveLabel?: React.ReactNode;
  disabled?: boolean;
  className?: string;
};

type Step = 'idle' | 'switching' | 'approving' | 'confirming' | 'executing';

export function ApproveAndCallButton({
  token,
  spender,
  amount,
  approvalAmount,
  chainId: chainIdProp,
  call,
  onExecute,
  onApproved,
  onSuccess,
  onError,
  children = 'Confirm',
  approveLabel = 'Approve',
  disabled,
  className,
}: ApproveAndCallButtonProps) {
  const [step, setStep] = React.useState<Step>('idle');
  const [error, setError] = React.useState('');

  const config = useConfig();
  const { address: account, chainId: walletChainId } = useAccount();
  const currentChainId = useChainId();
  const chainId = chainIdProp ?? currentChainId;
  const { switchChainAsync } = useSwitchChain();
  const { writeContractAsync } = useWriteContract();

  const allowance = useReadContract({
    chainId,
    address: token,
    abi: allowanceAbi,
    functionName: 'allowance',
    args: account ? [account, spender] : undefined,
    query: { enabled: !!account },
  });

  const needsApproval = allowance.data === undefined || allowance.data < amount;
  const isBusy = step !== 'idle';

  const handleClick = async () => {
    if (!account) return;
    setError('');
    if (!call && !onExecute) {
      setError('Nothing to run: provide either call or onExecute.');
      return;
    }
    try {
      // The wallet can be on a chain that isn't in the wagmi config, which
      // only `walletChainId` tells us.
      if (walletChainId !== chainId) {
        setStep('switching');
        await switchChainAsync({ chainId });
      }

      // Read it fresh: it may have changed since it was last fetched.
      const fresh = await allowance.refetch();
      if (fresh.data === undefined || fresh.data < amount) {
        setStep('approving');
        const value =
          approvalAmount !== undefined && approvalAmount > amount
            ? approvalAmount
            : amount;
        const approvalHash = await writeContractAsync({
          chainId,
          address: token,
          abi: approveAbi,
          functionName: 'approve',
          args: [spender, value],
        });
        setStep('confirming');
        const receipt = await waitForTransactionReceipt(config, {
          chainId,
          hash: approvalHash,
        });
        if (receipt.status !== 'success') {
          throw new Error('The approval transaction failed.');
        }
        await allowance.refetch();
        onApproved?.(approvalHash);
      }

      setStep('executing');
      let hash: Hash | undefined;
      if (call) {
        hash = await writeContractAsync({
          chainId,
          ...call,
        } as Parameters<typeof writeContractAsync>[0]);
      } else {
        await onExecute?.();
      }
      onSuccess?.(hash);
    } catch (error) {
      setError(getErrorMessage(error));
      onError?.(error);
    } finally {
      setStep('idle');
    }
  };

  const label =
    step === 'switching'
      ? 'Switching network…'
      : step === 'approving'
        ? 'Approve in your wallet…'
        : step === 'confirming'
          ? 'Confirming approval…'
          : step === 'executing'
            ? 'Confirm in your wallet…'
            : needsApproval
              ? approveLabel
              : children;

  return (
    <div className='flex flex-col gap-2'>
      <Button
        type='button'
        onClick={handleClick}
        disabled={disabled || !account || isBusy || allowance.isLoading}
        className={className}
      >
        {label}
      </Button>
      <div className='text-sm empty:hidden' aria-live='polite'>
        {!account && (
          <p className='text-muted-foreground'>
            Connect your wallet to continue.
          </p>
        )}
        {error && <p className='break-words text-red-600'>{error}</p>}
      </div>
    </div>
  );
}
