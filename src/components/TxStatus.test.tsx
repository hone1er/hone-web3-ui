import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen } from '@testing-library/react';
import {
  custom,
  UserRejectedRequestError,
  type EIP1193Parameters,
  type Hash,
} from 'viem';
import { mainnet, polygon } from 'viem/chains';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createConfig, WagmiProvider } from 'wagmi';
import {
  getWalletErrorMessage,
  TxStatus,
  type TxStatusProps,
} from './TxStatus';

const txHash = `0x${'ab'.repeat(32)}` as Hash;
const account = '0x1111111111111111111111111111111111111111';

afterEach(cleanup);

function renderTxStatus({
  receiptStatus = '0x1',
  pending = false,
  blockNumber = '0x7b', // 123
  gasUsed = '0x5208', // 21000
  props = {} as Partial<TxStatusProps>,
}: {
  receiptStatus?: '0x1' | '0x0';
  pending?: boolean;
  blockNumber?: `0x${string}`;
  gasUsed?: `0x${string}`;
  props?: Partial<TxStatusProps>;
} = {}) {
  const request = async ({ method }: EIP1193Parameters) => {
    switch (method as string) {
      case 'eth_blockNumber':
        return '0x7d';
      case 'eth_getTransactionReceipt':
        if (pending) return null;
        return {
          transactionHash: txHash,
          blockNumber,
          gasUsed,
          status: receiptStatus,
          logs: [],
        };
      case 'eth_getTransactionByHash':
        return { hash: txHash, blockNumber, from: account, input: '0x' };
      default:
        throw new Error(`Unexpected request: ${method}`);
    }
  };

  const transport = custom({ request }, { retryCount: 0 });
  const config = createConfig({
    chains: [mainnet, polygon],
    multiInjectedProviderDiscovery: false,
    pollingInterval: 10,
    storage: null,
    transports: {
      [mainnet.id]: transport,
      [polygon.id]: transport,
    },
  });

  return render(
    <WagmiProvider config={config} reconnectOnMount={false}>
      <QueryClientProvider client={new QueryClient()}>
        <TxStatus {...props} />
      </QueryClientProvider>
    </WagmiProvider>
  );
}

describe('getWalletErrorMessage', () => {
  it('formats user rejection errors', () => {
    expect(
      getWalletErrorMessage(new UserRejectedRequestError(new Error('denied')))
    ).toBe('Request was rejected in your wallet.');
    expect(getWalletErrorMessage({ code: 4001, message: 'MetaMask denied' })).toBe(
      'Request was rejected in your wallet.'
    );
  });

  it('formats insufficient funds and unrecognized chain errors', () => {
    expect(
      getWalletErrorMessage({ message: 'insufficient funds for gas * price + value' })
    ).toBe('Insufficient funds for this transaction and gas fees.');
    expect(getWalletErrorMessage({ code: 4902 })).toBe(
      'The requested network is not available in your wallet.'
    );
  });

  it('formats nonce and replacement errors', () => {
    expect(getWalletErrorMessage(new Error('nonce too low'))).toBe(
      'Transaction nonce is too low. Please try again.'
    );
    expect(
      getWalletErrorMessage(new Error('replacement transaction underpriced'))
    ).toBe('Replacement transaction fee is too low.');
  });

  it('falls back to shortMessage, message, string, or default', () => {
    expect(
      getWalletErrorMessage({
        shortMessage: 'Execution reverted.',
        message: 'Long technical stack trace...',
      })
    ).toBe('Execution reverted.');
    expect(getWalletErrorMessage(new Error('RPC timeout'))).toBe('RPC timeout');
    expect(getWalletErrorMessage('Custom failure')).toBe('Custom failure');
    expect(getWalletErrorMessage(null)).toBe(
      'Something went wrong. Please try again.'
    );
  });
});

describe('TxStatus', () => {
  it('renders nothing when neither hash nor error is provided', () => {
    const { container } = renderTxStatus();
    expect(container.innerHTML).toBe('');
  });

  it('shows pending state with block explorer link from wagmi chain', () => {
    renderTxStatus({
      pending: true,
      props: { hash: txHash, chainId: polygon.id },
    });

    screen.getByText('Transaction pending. Waiting for confirmation…');
    expect(
      screen.getByRole('link', { name: /View on explorer/ }).getAttribute('href')
    ).toBe(`https://polygonscan.com/tx/${txHash}`);
  });

  it('resolves block explorer link from current wagmi chain when chainId is omitted', () => {
    renderTxStatus({
      pending: true,
      props: { hash: txHash },
    });

    expect(
      screen.getByRole('link', { name: /View on explorer/ }).getAttribute('href')
    ).toBe(`https://etherscan.io/tx/${txHash}`);
  });

  it('shows confirmed state with block number, gas used, and calls onConfirmed', async () => {
    const onConfirmed = vi.fn();
    renderTxStatus({
      props: { hash: txHash, chainId: mainnet.id, onConfirmed },
    });

    await screen.findByText('Transaction confirmed');
    screen.getByText('#123');
    screen.getByText('21,000');
    expect(
      screen.getByRole('link', { name: /View on explorer/ }).getAttribute('href')
    ).toBe(`https://etherscan.io/tx/${txHash}`);
    expect(onConfirmed).toHaveBeenCalledTimes(1);
    expect(onConfirmed).toHaveBeenCalledWith(
      expect.objectContaining({
        blockNumber: 123n,
        gasUsed: 21000n,
        transactionHash: txHash,
        status: 'success',
      })
    );
  });

  it('uses custom explorerUrl and trims trailing slashes', async () => {
    renderTxStatus({
      props: {
        hash: txHash,
        chainId: mainnet.id,
        explorerUrl: 'https://custom.explorer.xyz///',
      },
    });

    await screen.findByText('Transaction confirmed');
    expect(
      screen.getByRole('link', { name: /View on explorer/ }).getAttribute('href')
    ).toBe(`https://custom.explorer.xyz/tx/${txHash}`);
  });

  it('shows reverted state when transaction receipt reverts', async () => {
    const onError = vi.fn();
    renderTxStatus({
      receiptStatus: '0x0',
      props: { hash: txHash, chainId: mainnet.id, onError },
    });

    await screen.findByText('Transaction reverted', undefined, {
      timeout: 5000,
    });
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(onError).toHaveBeenCalledTimes(1);
  }, 10_000);

  it('renders external error prop with human-readable message', () => {
    renderTxStatus({
      props: {
        error: new UserRejectedRequestError(new Error('User denied')),
      },
    });

    expect(screen.getByRole('alert')).toBeTruthy();
    screen.getByText('Transaction failed');
    screen.getByText('Request was rejected in your wallet.');
  });

  it('supports custom status messages', async () => {
    renderTxStatus({
      props: {
        hash: txHash,
        chainId: mainnet.id,
        confirmedMessage: 'All done!',
      },
    });

    await screen.findByText('All done!');
  });
});
