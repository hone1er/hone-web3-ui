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

import { TokenAmountInput } from './TokenAmountInput';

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
              returnData: callData.startsWith('0x4d2301cc')
                ? numberToHex(state.nativeBalance, { size: 32 })
                : read(callData),
            })),
          });
        }
        if (data.startsWith('0x4d2301cc')) {
          // Multicall3's getEthBalance, which viem uses for native balances.
          return numberToHex(state.nativeBalance, { size: 32 });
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

import * as React from 'react';

function Harness({ initial = '' }: { initial?: string }) {
  const [value, setValue] = React.useState(initial);
  return (
    <TokenAmountInput
      value={value}
      onValueChange={setValue}
      currencies={['native', 'USDC']}
    />
  );
}

const pick = async (user: ReturnType<typeof userEvent.setup>, name: string) => {
  await user.click(screen.getByRole('combobox', { name: 'Currency' }));
  await user.click(await screen.findByRole('option', { name }));
};

beforeAll(() => {
  Object.assign(Element.prototype, {
    hasPointerCapture: () => false,
    setPointerCapture: () => {},
    releasePointerCapture: () => {},
    scrollIntoView: () => {},
  });
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

it('shows the native balance and fills it in with Max', async () => {
  const { user } = await setup(<Harness />);
  await pick(user, 'Ether (ETH)');
  await screen.findByText('Balance: 1 ETH');
  await user.click(screen.getByRole('button', { name: 'Max' }));
  expect((screen.getByLabelText('Amount') as HTMLInputElement).value).toBe('1');
});

it('shows the token balance and fills it in with Max', async () => {
  const { user } = await setup(<Harness />, { balance: 5_250_000n });
  await pick(user, 'USD Coin (USDC)');
  await screen.findByText('Balance: 5.25 USDC');
  await user.click(screen.getByRole('button', { name: 'Max' }));
  expect((screen.getByLabelText('Amount') as HTMLInputElement).value).toBe(
    '5.25',
  );
});

it('flags too many decimals', async () => {
  const { user } = await setup(<Harness />);
  await pick(user, 'USD Coin (USDC)');
  await user.type(screen.getByLabelText('Amount'), '1.1234567');
  await screen.findByText(/at most 6 decimal places/);
});

it('flags an amount above the balance', async () => {
  const { user } = await setup(<Harness />, { balance: 1_000_000n });
  await pick(user, 'USD Coin (USDC)');
  await screen.findByText('Balance: 1 USDC');
  await user.type(screen.getByLabelText('Amount'), '1.5');
  await screen.findByText('Insufficient balance.');
  await user.clear(screen.getByLabelText('Amount'));
  await user.type(screen.getByLabelText('Amount'), '1');
  expect(screen.queryByText('Insufficient balance.')).toBeNull();
});

it('says so when the chain is not supported', async () => {
  await setup(
    <TokenAmountInput value='' onValueChange={() => {}} chainId={999} />,
  );
  await screen.findByText('Unsupported network.');
});

it('asks to connect when disconnected', async () => {
  await setup(<Harness />, { connected: false });
  await screen.findByText('Connect your wallet to see your balance.');
});

it('links the error to the input', async () => {
  const { user } = await setup(<Harness />);
  await pick(user, 'USD Coin (USDC)');
  await user.type(screen.getByLabelText('Amount'), '1.1234567');
  const message = await screen.findByText(/at most 6 decimal places/);
  expect(screen.getByLabelText('Amount').getAttribute('aria-describedby')).toBe(
    message.id,
  );
});
