import * as React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAccount, useConfig, useSwitchChain, useWriteContract } from 'wagmi';
import { waitForTransactionReceipt } from 'wagmi/actions';
import type { Abi, Address, Hash } from 'viem';
import { getWalletErrorMessage } from './components/TxStatus';

export type ContractActionStep = 'idle' | 'switching' | 'signing' | 'confirming';

type ContractRequest = {
  address: Address;
  abi: Abi | readonly unknown[];
  functionName: string;
  args?: readonly unknown[];
  value?: bigint;
};

/**
 * Runs a transaction from start to finish: switches chain if needed, asks the
 * wallet, and waits until it's confirmed. `run` resolves to the hash of the
 * confirmed transaction, or to `undefined` if anything went wrong.
 */
export function useContractAction(chainId: number) {
  const [step, setStep] = React.useState<ContractActionStep>('idle');
  const [error, setError] = React.useState('');
  const [hash, setHash] = React.useState<Hash>();
  const isRunning = React.useRef(false);

  const config = useConfig();
  const { chainId: walletChainId } = useAccount();
  const { switchChainAsync } = useSwitchChain();
  const { writeContractAsync } = useWriteContract();

  const run = async (
    request: ContractRequest | (() => Promise<Hash>)
  ): Promise<Hash | undefined> => {
    // State only updates on the next render, so a double click gets past it.
    if (isRunning.current) return undefined;
    isRunning.current = true;
    setError('');
    setHash(undefined);
    try {
      // The wallet can be on a chain that isn't in the wagmi config, which
      // only `walletChainId` tells us.
      if (walletChainId !== chainId) {
        setStep('switching');
        await switchChainAsync({ chainId });
      }
      setStep('signing');
      const sentHash =
        typeof request === 'function'
          ? await request()
          : await writeContractAsync({
              chainId,
              ...request,
            } as Parameters<typeof writeContractAsync>[0]);
      setHash(sentHash);
      setStep('confirming');

      let replacement: string | undefined;
      const receipt = await waitForTransactionReceipt(config, {
        chainId,
        hash: sentHash,
        // Speeding a transaction up is fine, but one that was canceled or
        // swapped for something else also ends in a successful receipt.
        onReplaced: ({ reason }) => {
          if (reason !== 'repriced') replacement = reason;
        },
      });
      if (replacement) {
        throw new Error('The transaction was canceled in your wallet.');
      }
      if (receipt.status !== 'success') {
        throw new Error('The transaction failed.');
      }
      setHash(receipt.transactionHash);
      return receipt.transactionHash;
    } catch (error) {
      setError(getWalletErrorMessage(error));
      return undefined;
    } finally {
      isRunning.current = false;
      setStep('idle');
    }
  };

  return { run, step, error, hash, isBusy: step !== 'idle' };
}

/**
 * Refreshes every balance and contract read on the page, since a transaction
 * also changes what other components show.
 */
export function useRefreshReads() {
  const queryClient = useQueryClient();
  return React.useCallback(
    () =>
      Promise.all(
        ['readContract', 'readContracts', 'balance', 'simulateContract'].map(
          (key) => queryClient.invalidateQueries({ queryKey: [key] })
        )
      ),
    [queryClient]
  );
}

/** What to show on a button while its action is running. */
export function getActionLabel(
  step: ContractActionStep,
  idleLabel: React.ReactNode
): React.ReactNode {
  switch (step) {
    case 'switching':
      return 'Switching network…';
    case 'signing':
      return 'Confirm in your wallet…';
    case 'confirming':
      return 'Waiting for confirmation…';
    default:
      return idleLabel;
  }
}
