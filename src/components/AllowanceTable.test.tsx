import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  custom,
  decodeFunctionData,
  encodeFunctionResult,
  multicall3Abi,
  numberToHex,
  UserRejectedRequestError,
  parseAbi,
  type EIP1193Parameters,
  type Hex,
} from 'viem';
import { base, mainnet } from 'viem/chains';
import { afterEach, beforeAll, expect, it } from 'vitest';
import { createConfig, WagmiProvider } from 'wagmi';
import { connect } from 'wagmi/actions';
import { injected } from 'wagmi/connectors';

import { AllowanceTable } from './AllowanceTable';

const account = '0x1111111111111111111111111111111111111111';
const spender = '0x2222222222222222222222222222222222222222';
const USDC = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';
const hash = `0x${'ab'.repeat(32)}`;

const readAbi = parseAbi([
  'function allowance(address owner, address spender) view returns (uint256)',
  'function balanceOf(address owner) view returns (uint256)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
]);

type Sent = { chainId: number; to?: string; data?: Hex };

afterEach(cleanup);

/** Fake wallet + RPC. `allowance` and `balance` are mutable; approvals update the allowance. */
async function setup(
  ui: React.ReactElement,
  {
    walletChainId = mainnet.id as number,
    allowance = 0n,
    balance = 5_000_000n,
    nativeBalance = 10n ** 18n,
    rejectSend = false,
    connected = true,
    reverted = false,
  } = {},
) {
  const state = { allowance, balance, nativeBalance };
  const sent: Sent[] = [];
  const listeners: Record<string, (value: string) => void> = {};

  const read = (data: Hex) => {
    const { functionName } = decodeFunctionData({ abi: readAbi, data });
    const result =
      functionName === 'allowance'
        ? state.allowance
        : functionName === 'balanceOf'
          ? state.balance
          : functionName === 'symbol'
            ? 'USDC'
            : 6;
    return encodeFunctionResult({
      abi: readAbi,
      functionName,
      result,
    } as never);
  };

  const request = async ({ method, params }: EIP1193Parameters) => {
    const [param] = (params ?? []) as any[];
    switch (method as string) {
      case 'eth_requestAccounts':
      case 'eth_accounts':
        return [account];
      case 'eth_chainId':
        return numberToHex(walletChainId);
      case 'wallet_switchEthereumChain':
        walletChainId = Number(param.chainId);
        listeners.chainChanged?.(param.chainId);
        return null;
      case 'eth_getBalance':
        return numberToHex(state.nativeBalance);
      case 'eth_call': {
        const { data } = param as { data: Hex };
        if (data.startsWith('0x82ad56cb')) {
          const { args } = decodeFunctionData({ abi: multicall3Abi, data });
          const calls = args![0] as readonly { callData: Hex }[];
          return encodeFunctionResult({
            abi: multicall3Abi,
            functionName: 'aggregate3',
            result: calls.map(({ callData }) => ({
              success: true,
              returnData: read(callData),
            })),
          });
        }
        return read(data);
      }
      case 'eth_sendTransaction': {
        if (rejectSend) throw new UserRejectedRequestError(new Error('no'));
        sent.push({ chainId: walletChainId, to: param.to, data: param.data });
        const { data } = param as { data: Hex };
        if (data.startsWith('0x095ea7b3')) {
          state.allowance = BigInt(`0x${data.slice(-64)}`);
        }
        return hash;
      }
      case 'eth_estimateGas':
        return '0x5208';
      case 'eth_blockNumber':
        return '0x2';
      case 'eth_getTransactionReceipt':
        return {
          transactionHash: hash,
          blockNumber: '0x1',
          status: reverted ? '0x0' : '0x1',
          logs: [],
        };
      case 'eth_getTransactionByHash':
        return { hash, blockNumber: '0x1', from: account, input: '0x' };
      default:
        throw new Error(`Unexpected request: ${method}`);
    }
  };
  const provider = {
    request,
    on: (event: string, listener: (value: string) => void) => {
      listeners[event] = listener;
    },
    removeListener: () => {},
  };

  const transport = custom({ request }, { retryCount: 0 });
  const connector = injected({
    target: { id: 'fake', name: 'Fake', provider: provider as any },
  });
  const config = createConfig({
    chains: [mainnet, base],
    connectors: [connector],
    multiInjectedProviderDiscovery: false,
    pollingInterval: 10,
    storage: null,
    transports: { [mainnet.id]: transport, [base.id]: transport },
  });
  if (connected) await connect(config, { connector: config.connectors[0] });

  const user = userEvent.setup({ pointerEventsCheck: 0 });
  render(
    <WagmiProvider config={config} reconnectOnMount={false}>
      <QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>
    </WagmiProvider>,
  );
  return { sent, state, user };
}

const approvedValue = (data?: Hex) => BigInt(`0x${data!.slice(-64)}`);

it('lists live allowances with symbol and decimals read from the token', async () => {
  await setup(
    <AllowanceTable
      items={[{ token: USDC, spender, spenderName: 'Router' }]}
    />,
    { allowance: 2_500_000n },
  );
  await screen.findByText('2.5');
  screen.getByText('Router');
  screen.getByText('USDC');
});

it('detects unlimited allowances', async () => {
  await setup(
    <AllowanceTable
      items={[{ token: USDC, spender, symbol: 'USDC', decimals: 6 }]}
    />,
    { allowance: 2n ** 256n - 1n },
  );
  await screen.findByText('Unlimited');
});

it('revokes an allowance and refreshes it', async () => {
  const { sent, user } = await setup(
    <AllowanceTable
      items={[{ token: USDC, spender, spenderName: 'Router' }]}
    />,
    { allowance: 2_500_000n },
  );
  await screen.findByText('2.5');
  await user.click(screen.getByRole('button', { name: 'Revoke Router' }));
  await screen.findByText('Confirmed.');
  expect(sent).toHaveLength(1);
  expect(approvedValue(sent[0].data)).toBe(0n);
  await screen.findByText('0');
});

it('caps an allowance', async () => {
  const { sent, user } = await setup(
    <AllowanceTable
      items={[{ token: USDC, spender, spenderName: 'Router' }]}
    />,
    { allowance: 2n ** 256n - 1n },
  );
  await screen.findByText('Unlimited');
  await user.click(screen.getByRole('button', { name: 'Cap Router' }));
  await user.type(screen.getByLabelText('New cap'), '3.5');
  await user.click(screen.getByRole('button', { name: 'Set cap' }));
  await screen.findByText('Confirmed.');
  expect(approvedValue(sent[0].data)).toBe(3_500_000n);
  await screen.findByText('3.5');
});

it('shows a per-row error when the transaction is rejected', async () => {
  const { user } = await setup(
    <AllowanceTable
      items={[{ token: USDC, spender, spenderName: 'Router' }]}
    />,
    { allowance: 1_000_000n, rejectSend: true },
  );
  await screen.findByText('1');
  await user.click(screen.getByRole('button', { name: 'Revoke Router' }));
  await screen.findByText(/rejected/i);
});

it('asks to connect when disconnected', async () => {
  await setup(<AllowanceTable items={[{ token: USDC, spender }]} />, {
    connected: false,
  });
  await screen.findByText(/Connect your wallet/);
});

it('shows an error when the revoke reverts', async () => {
  const { user } = await setup(
    <AllowanceTable
      items={[{ token: USDC, spender, spenderName: 'Router' }]}
    />,
    { allowance: 1_000_000n, reverted: true },
  );
  await screen.findByText('1');
  await user.click(screen.getByRole('button', { name: 'Revoke Router' }));
  await waitFor(() =>
    expect(document.querySelector('.text-red-600')).not.toBeNull(),
  );
});
