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

import { encodeFunctionData } from 'viem';
import { ApproveAndCallButton } from './ApproveAndCallButton';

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

const targetAbi = parseAbi(['function deposit(uint256 amount)']);
const selector = (data?: Hex) => data?.slice(0, 10);

it('approves, waits, then calls the contract', async () => {
  const { sent, user } = await setup(
    <ApproveAndCallButton
      token={USDC}
      spender={spender}
      amount={1_000_000n}
      call={{
        address: spender,
        abi: targetAbi,
        functionName: 'deposit',
        args: [1_000_000n],
      }}
    >
      Deposit
    </ApproveAndCallButton>,
  );
  const button = await screen.findByRole('button', { name: 'Approve' });
  await waitFor(() => expect(button.hasAttribute('disabled')).toBe(false));
  await user.click(button);

  await waitFor(() => expect(sent).toHaveLength(2));
  expect(sent[0].to).toBe(USDC);
  expect(selector(sent[0].data)).toBe('0x095ea7b3');
  // Approves exactly the amount by default.
  expect(BigInt(`0x${sent[0].data!.slice(-64)}`)).toBe(1_000_000n);
  expect(sent[1].to).toBe(spender);
  expect(sent[1].data).toBe(
    encodeFunctionData({
      abi: targetAbi,
      functionName: 'deposit',
      args: [1_000_000n],
    }),
  );
});

it('approves a custom amount', async () => {
  const { sent, user } = await setup(
    <ApproveAndCallButton
      token={USDC}
      spender={spender}
      amount={1_000_000n}
      approvalAmount={5_000_000n}
      onExecute={async () => {}}
    />,
  );
  const button = await screen.findByRole('button', { name: 'Approve' });
  await waitFor(() => expect(button.hasAttribute('disabled')).toBe(false));
  await user.click(button);
  await waitFor(() => expect(sent).toHaveLength(1));
  expect(BigInt(`0x${sent[0].data!.slice(-64)}`)).toBe(5_000_000n);
});

it('skips the approval and runs onExecute when the allowance is enough', async () => {
  let executed = 0;
  let succeeded = 0;
  const { sent, user } = await setup(
    <ApproveAndCallButton
      token={USDC}
      spender={spender}
      amount={1_000_000n}
      onExecute={async () => {
        executed++;
      }}
      onSuccess={() => succeeded++}
    >
      Deposit
    </ApproveAndCallButton>,
    { allowance: 2_000_000n },
  );
  await user.click(await screen.findByRole('button', { name: 'Deposit' }));
  await waitFor(() => expect(succeeded).toBe(1));
  expect(executed).toBe(1);
  expect(sent).toHaveLength(0);
});

it('switches chain before approving', async () => {
  const { sent, user } = await setup(
    <ApproveAndCallButton
      token={USDC}
      spender={spender}
      amount={1n}
      chainId={base.id}
      onExecute={async () => {}}
    />,
    { walletChainId: mainnet.id },
  );
  const button = await screen.findByRole('button', { name: 'Approve' });
  await waitFor(() => expect(button.hasAttribute('disabled')).toBe(false));
  await user.click(button);
  await waitFor(() => expect(sent).toHaveLength(1));
  expect(sent[0].chainId).toBe(base.id);
});

it('shows an error and does not execute when the approval is rejected', async () => {
  let executed = false;
  const { user } = await setup(
    <ApproveAndCallButton
      token={USDC}
      spender={spender}
      amount={1n}
      onExecute={async () => {
        executed = true;
      }}
    />,
    { rejectSend: true },
  );
  const button = await screen.findByRole('button', { name: 'Approve' });
  await waitFor(() => expect(button.hasAttribute('disabled')).toBe(false));
  await user.click(button);
  await screen.findByText(/rejected/i);
  expect(executed).toBe(false);
  expect(button.hasAttribute('disabled')).toBe(false);
});

it('explains why it is disabled when disconnected', async () => {
  await setup(
    <ApproveAndCallButton
      token={USDC}
      spender={spender}
      amount={1n}
      onExecute={async () => {}}
    />,
    { connected: false },
  );
  await screen.findByText('Connect your wallet to continue.');
  expect(
    screen.getByRole('button', { name: 'Approve' }).hasAttribute('disabled'),
  ).toBe(true);
});

it('shows an error when there is nothing to run', async () => {
  const { sent, user } = await setup(
    <ApproveAndCallButton token={USDC} spender={spender} amount={1n} />,
    { allowance: 5n },
  );
  await user.click(await screen.findByRole('button', { name: 'Confirm' }));
  await screen.findByText(/provide either call or onExecute/);
  expect(sent).toHaveLength(0);
});

it('does not execute when the approval reverts', async () => {
  let executed = false;
  const { user } = await setup(
    <ApproveAndCallButton
      token={USDC}
      spender={spender}
      amount={1n}
      onExecute={async () => {
        executed = true;
      }}
    />,
    { reverted: true },
  );
  const button = await screen.findByRole('button', { name: 'Approve' });
  await waitFor(() => expect(button.hasAttribute('disabled')).toBe(false));
  await user.click(button);
  await waitFor(() =>
    expect(document.querySelector('.text-red-600')).not.toBeNull(),
  );
  expect(executed).toBe(false);
});
