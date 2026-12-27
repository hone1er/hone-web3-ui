import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  custom,
  decodeFunctionData,
  erc20Abi,
  numberToHex,
  UserRejectedRequestError,
  type Address,
  type EIP1193Parameters,
  type Hash,
} from 'viem';
import { base, mainnet, polygon, sepolia } from 'viem/chains';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createConfig, WagmiProvider } from 'wagmi';
import { connect } from 'wagmi/actions';
import { injected } from 'wagmi/connectors';
import {
  getSplitBps,
  splitAmount,
  SplitPaymentDrawer,
  type SplitPaymentDrawerProps,
  type SplitRecipient,
} from './SplitPaymentDrawer';

const account = '0x1111111111111111111111111111111111111111';
const alice = '0x2222222222222222222222222222222222222222';
const bob = '0x3333333333333333333333333333333333333333';
const carol = '0x4444444444444444444444444444444444444444';
const USDT = '0xdAC17F958D2ee523a2206206994597C13D831ec7';
const hashOf = (n: number) => `0x${n.toString(16).padStart(64, '0')}` as Hash;

const recipients: SplitRecipient[] = [
  { address: alice, share: 50, label: 'Alice' },
  { address: bob, share: 30, label: 'Bob' },
  { address: carol, share: 20, label: 'Carol' },
];

type Transaction = { to?: Address; value?: string; data?: `0x${string}` };

beforeAll(() => {
  // Browser APIs used by Radix and vaul that jsdom doesn't implement.
  Object.assign(Element.prototype, {
    hasPointerCapture: () => false,
    setPointerCapture: () => {},
    releasePointerCapture: () => {},
    scrollIntoView: () => {},
  });
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  })) as unknown as typeof window.matchMedia;
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

afterEach(cleanup);

/**
 * Renders the drawer, opened, against a fake wallet that records what it's
 * asked to send. Each transaction gets its own hash: 0x…1, 0x…2 and so on.
 */
async function setup({
  walletChainId = mainnet.id as number,
  connected = true,
  isReverted = (_hash: Hash): boolean => false,
  onSend = async (_transaction: Transaction, n: number): Promise<string> =>
    hashOf(n),
  props = {} as Partial<SplitPaymentDrawerProps>,
} = {}) {
  const sent: { chainId: number; transaction: Transaction }[] = [];
  const listeners: Record<string, (value: string) => void> = {};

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
      case 'eth_sendTransaction':
        sent.push({ chainId: walletChainId, transaction: param });
        return onSend(param, sent.length);
      case 'eth_call':
        return '0x'; // What USDT's `transfer` returns on Ethereum.
      case 'eth_estimateGas':
        return '0x5208';
      case 'eth_blockNumber':
        return '0x2';
      case 'eth_getTransactionReceipt':
        return {
          transactionHash: param,
          blockNumber: '0x1',
          status: isReverted(param) ? '0x0' : '0x1',
          logs: [],
        };
      case 'eth_getTransactionByHash':
        return { hash: param, blockNumber: '0x1', from: account, input: '0x' };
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
    chains: [mainnet, polygon, base],
    connectors: [connector],
    multiInjectedProviderDiscovery: false,
    pollingInterval: 10,
    storage: null,
    transports: {
      [mainnet.id]: transport,
      [polygon.id]: transport,
      [base.id]: transport,
    },
  });
  if (connected) await connect(config, { connector: config.connectors[0] });

  const user = userEvent.setup({ pointerEventsCheck: 0 });
  render(
    <WagmiProvider config={config} reconnectOnMount={false}>
      <QueryClientProvider client={new QueryClient()}>
        <SplitPaymentDrawer recipients={recipients} {...props} />
      </QueryClientProvider>
    </WagmiProvider>
  );
  await user.click(screen.getByRole('button'));

  return {
    sent,
    user,
    sendButton: () =>
      screen.getByRole<HTMLButtonElement>('button', {
        name: /^(Send|Sent|Retry|Confirm|Waiting)/,
      }),
    row: (index: number) =>
      within(screen.getByRole('listitem', { name: `Recipient ${index + 1}` })),
    pickCurrency: async (name: string) => {
      await user.click(screen.getByRole('combobox', { name: 'Currency' }));
      await user.click(await screen.findByRole('option', { name }));
    },
    enterAmount: (amount: string) =>
      user.type(screen.getByLabelText('Total amount'), amount),
  };
}

const decodeTransfer = ({ data }: Transaction) =>
  decodeFunctionData({ abi: erc20Abi, data: data! });

it('splits the native currency by percentage and confirms each payment', async () => {
  const onSuccess = vi.fn();
  const drawer = await setup({ props: { onSuccess } });
  await drawer.pickCurrency('Ether (ETH)');
  await drawer.enterAmount('1');
  drawer.row(0).getByText('50%');
  drawer.row(0).getByText('0.5 ETH');
  drawer.row(1).getByText('0.3 ETH');
  drawer.row(2).getByText('0.2 ETH');
  expect(drawer.sendButton().textContent).toBe('Send 1 ETH');
  await drawer.user.click(drawer.sendButton());

  await screen.findByText(/Every payment is confirmed/);
  expect(
    drawer.sent.map(({ chainId, transaction }) => [
      chainId,
      transaction.to,
      BigInt(transaction.value!),
    ])
  ).toEqual([
    [mainnet.id, alice, 5n * 10n ** 17n],
    [mainnet.id, bob, 3n * 10n ** 17n],
    [mainnet.id, carol, 2n * 10n ** 17n],
  ]);
  for (const index of [0, 1, 2]) {
    drawer.row(index).getByText('Confirmed');
    expect(
      drawer.row(index).getByRole('link', { name: 'View' }).getAttribute('href')
    ).toBe(`https://etherscan.io/tx/${hashOf(index + 1)}`);
  }
  expect(drawer.sendButton().textContent).toBe('Sent');
  expect(drawer.sendButton().disabled).toBe(true);
  await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
  expect(onSuccess).toHaveBeenCalledWith({
    chainId: mainnet.id,
    currency: expect.objectContaining({ symbol: 'ETH' }),
    total: 10n ** 18n,
    transfers: [
      { address: alice, amount: 5n * 10n ** 17n, hash: hashOf(1) },
      { address: bob, amount: 3n * 10n ** 17n, hash: hashOf(2) },
      { address: carol, amount: 2n * 10n ** 17n, hash: hashOf(3) },
    ],
  });
});

it('splits USDT by basis points, giving rounding leftovers to the last recipient', async () => {
  const drawer = await setup({
    props: {
      shareUnit: 'bps',
      amount: '0.00001',
      currencies: ['USDT'],
      recipients: [
        { address: alice, share: 3333 },
        { address: bob, share: 3333 },
        { address: carol, share: 3334 },
      ],
    },
  });
  expect(screen.queryByLabelText('Total amount')).toBeNull();
  drawer.row(0).getByText('33.33%');
  drawer.row(0).getByText('0.000003 USDT');
  drawer.row(2).getByText('0.000004 USDT');
  await drawer.user.click(drawer.sendButton());

  await screen.findByText(/Every payment is confirmed/);
  expect(drawer.sent.map(({ transaction }) => transaction.to)).toEqual([
    USDT,
    USDT,
    USDT,
  ]);
  expect(drawer.sent.map(({ transaction }) => decodeTransfer(transaction).args)).toEqual([
    [alice, 3n],
    [bob, 3n],
    [carol, 4n],
  ]);
});

it('stops when a payment is rejected, then retries the rest', async () => {
  const onSend = vi.fn(async (_: Transaction, n: number) => {
    if (n === 2) throw new UserRejectedRequestError(new Error('User denied'));
    return hashOf(n);
  });
  const drawer = await setup({ onSend, props: { currencies: ['native'] } });
  await drawer.enterAmount('1');
  await drawer.user.click(drawer.sendButton());

  await screen.findByText(/User rejected the request/, { selector: 'div > p' });
  await waitFor(() => drawer.row(0).getByText('Confirmed'));
  drawer.row(1).getByText('Failed');
  expect(drawer.row(2).queryByText(/./, { selector: 'span.flex' })).toBeNull();
  expect(onSend).toHaveBeenCalledTimes(2);
  // The split is locked to what was already sent.
  expect(
    screen.getByLabelText<HTMLInputElement>('Total amount').disabled
  ).toBe(true);

  expect(drawer.sendButton().textContent).toBe('Retry 2 remaining payments');
  await drawer.user.click(drawer.sendButton());
  await screen.findByText(/Every payment is confirmed/);
  expect(drawer.sent.map(({ transaction }) => transaction.to)).toEqual([
    alice,
    bob,
    bob,
    carol,
  ]);
});

it('marks a reverted payment as failed', async () => {
  const drawer = await setup({
    isReverted: (hash) => hash === hashOf(2),
    props: { currencies: ['native'], amount: '1' },
  });
  await drawer.user.click(drawer.sendButton());

  await waitFor(() => drawer.row(1).getByText('Failed'), { timeout: 5000 });
  await waitFor(() => drawer.row(2).getByText('Confirmed'));
  drawer.row(0).getByText('Confirmed');
  screen.getByText(/Some payments failed/);
  expect(drawer.sendButton().textContent).toBe('Retry 1 remaining payment');
}, 10_000);

it('switches a wallet that is on an unsupported chain before sending', async () => {
  const drawer = await setup({
    walletChainId: sepolia.id,
    props: { currencies: ['native'], amount: '1' },
  });
  await drawer.user.click(drawer.sendButton());
  await screen.findByText(/Every payment is confirmed/);
  expect(drawer.sent.map(({ chainId }) => chainId)).toEqual([
    mainnet.id,
    mainnet.id,
    mainnet.id,
  ]);
});

it.each([
  [
    [
      { address: alice, share: 50 },
      { address: bob, share: 40 },
    ],
    'Shares have to add up to 100%, not 90%.',
  ],
  [
    [
      { address: '0x123' as Address, share: 50 },
      { address: bob, share: 50 },
    ],
    'Recipient 1 has an invalid address.',
  ],
])('refuses an invalid split', async (invalid, message) => {
  const drawer = await setup({
    props: {
      recipients: invalid as SplitRecipient[],
      currencies: ['native'],
      amount: '1',
    },
  });
  screen.getByText(`Split payments are unavailable: ${message}`);
  expect(drawer.sendButton().disabled).toBe(true);
  expect(screen.queryByText('Breakdown')).toBeNull();
});

it('refuses an amount too small to give everyone something', async () => {
  const drawer = await setup({
    props: { currencies: ['USDC'], amount: '0.000002' },
  });
  screen.getByText(/too small to split/);
  expect(drawer.sendButton().disabled).toBe(true);
});

it('asks for a wallet when none is connected', async () => {
  const drawer = await setup({
    connected: false,
    props: { currencies: ['native'], amount: '1' },
  });
  screen.getByText('Connect your wallet to send the payment.');
  expect(drawer.sendButton().disabled).toBe(true);
});

describe('getSplitBps', () => {
  const split = (shares: number[], unit?: 'percent' | 'bps') =>
    getSplitBps(
      shares.map((share) => ({ address: alice, share })),
      unit
    );

  it('converts percentages and basis points', () => {
    expect(split([33.33, 33.33, 33.34])).toEqual({ bps: [3333, 3333, 3334] });
    expect(split([0.1, 99.9])).toEqual({ bps: [10, 9990] });
    expect(split([2500, 7500], 'bps')).toEqual({ bps: [2500, 7500] });
  });

  it('explains what is wrong', () => {
    expect(split([]).error).toBe('Add at least one recipient.');
    expect(split([50, 50.001]).error).toMatch(/at most 2 decimal places/);
    expect(split([5000.5, 4999.5], 'bps').error).toMatch(/whole number/);
    expect(split([0, 100]).error).toMatch(/above 0/);
    expect(split([60, 60]).error).toMatch(/not 120%/);
    expect(
      getSplitBps([{ address: '0x0000000000000000000000000000000000000000', share: 100 }])
        .error
    ).toMatch(/invalid address/);
  });
});

describe('splitAmount', () => {
  it('always adds up to the total', () => {
    expect(splitAmount(100n, [5000, 3000, 2000])).toEqual([50n, 30n, 20n]);
    expect(splitAmount(10n, [3333, 3333, 3334])).toEqual([3n, 3n, 4n]);
    expect(splitAmount(1n, [5000, 5000])).toEqual([0n, 1n]);
  });
});
