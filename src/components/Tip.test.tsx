import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  custom,
  decodeFunctionData,
  erc20Abi,
  numberToHex,
  UserRejectedRequestError,
  type Address,
  type EIP1193Parameters,
} from 'viem';
import { base, mainnet, polygon, sepolia } from 'viem/chains';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { createConfig, WagmiProvider } from 'wagmi';
import { connect } from 'wagmi/actions';
import { injected } from 'wagmi/connectors';
import { TipDrawer, type TipDrawerProps } from './Tip';

const account = '0x1111111111111111111111111111111111111111';
const recipient = '0x2222222222222222222222222222222222222222';
const hash = `0x${'ab'.repeat(32)}`;
const USDC = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';
const USDC_POLYGON = '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359';
const USDT = '0xdAC17F958D2ee523a2206206994597C13D831ec7';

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

/** Renders the drawer, opened, against a fake wallet that records what it's asked to send. */
async function setup({
  walletChainId = mainnet.id as number,
  connected = true,
  reverted = false,
  onSend = async (_transaction: Transaction): Promise<string> => hash,
  props = {} as Partial<TipDrawerProps>,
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
        return onSend(param);
      case 'eth_call':
        return '0x'; // What USDT's `transfer` returns on Ethereum.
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
        <TipDrawer tipJarAddress={recipient} {...props} />
      </QueryClientProvider>
    </WagmiProvider>
  );
  await user.click(screen.getByRole('button'));

  return {
    sent,
    user,
    sendButton: () =>
      screen.getByRole<HTMLButtonElement>('button', {
        name: /^(Send|Confirm in your wallet)/,
      }),
    currency: () => screen.getByRole('combobox', { name: 'Currency' }),
    pickCurrency: async (name: string) => {
      await user.click(screen.getByRole('combobox', { name: 'Currency' }));
      await user.click(await screen.findByRole('option', { name }));
    },
    pickChain: async (name: string) => {
      await user.click(screen.getByRole('button', { name }));
      await waitFor(() =>
        expect(
          screen.getByRole('button', { name }).getAttribute('aria-pressed')
        ).toBe('true')
      );
    },
    enterAmount: (amount: string) =>
      user.type(screen.getByLabelText('Amount'), amount),
  };
}

const decodeTransfer = ({ data }: Transaction) =>
  decodeFunctionData({ abi: erc20Abi, data: data! });

it('sends the native currency to the tip jar', async () => {
  const drawer = await setup();
  await drawer.pickCurrency('Ether (ETH)');
  await drawer.enterAmount('0.5');
  await drawer.user.click(drawer.sendButton());

  await screen.findByText(/Thanks for the tip/);
  expect(drawer.sent).toHaveLength(1);
  expect(drawer.sent[0].chainId).toBe(mainnet.id);
  expect(drawer.sent[0].transaction.to).toBe(recipient);
  expect(BigInt(drawer.sent[0].transaction.value!)).toBe(5n * 10n ** 17n);
  expect(
    screen.getByRole('link', { name: 'View transaction' }).getAttribute('href')
  ).toBe(`https://etherscan.io/tx/${hash}`);
});

it.each([
  ['USD Coin (USDC)', USDC],
  ['Tether USD (USDT)', USDT],
])('sends %s using its 6 decimals', async (name, address) => {
  const drawer = await setup();
  await drawer.pickCurrency(name);
  await drawer.enterAmount('1.5');
  await drawer.user.click(drawer.sendButton());

  await screen.findByText(/Thanks for the tip/);
  const [{ transaction }] = drawer.sent;
  expect(transaction.to).toBe(address);
  expect(decodeTransfer(transaction)).toEqual({
    functionName: 'transfer',
    args: [recipient, 1_500_000n],
  });
});

it("uses the new chain's token after switching chains", async () => {
  const drawer = await setup();
  await drawer.pickCurrency('USD Coin (USDC)');
  await drawer.enterAmount('2');
  await drawer.pickChain('Polygon');
  await drawer.user.click(drawer.sendButton());

  await screen.findByText(/Thanks for the tip/);
  expect(drawer.sent[0].chainId).toBe(polygon.id);
  expect(drawer.sent[0].transaction.to).toBe(USDC_POLYGON);
  expect(
    screen.getByRole('link', { name: 'View transaction' }).getAttribute('href')
  ).toBe(`https://polygonscan.com/tx/${hash}`);
});

it("clears a currency the new chain doesn't have", async () => {
  const drawer = await setup();
  await drawer.pickCurrency('Tether USD (USDT)');
  await drawer.enterAmount('2');
  expect(drawer.sendButton().disabled).toBe(false);
  await drawer.pickChain('Base');

  expect(drawer.currency().textContent).toBe('Currency');
  expect(drawer.sendButton().disabled).toBe(true);
});

it('switches a wallet that is on an unsupported chain before sending', async () => {
  const drawer = await setup({ walletChainId: sepolia.id });
  await drawer.pickCurrency('Ether (ETH)');
  await drawer.enterAmount('1');
  await drawer.user.click(drawer.sendButton());

  await screen.findByText(/Thanks for the tip/);
  expect(drawer.sent.map(({ chainId }) => chainId)).toEqual([mainnet.id]);
});

it('only allows sending a valid amount of a selected currency', async () => {
  const drawer = await setup();
  await drawer.enterAmount('1');
  expect(drawer.sendButton().disabled).toBe(true);
  await drawer.pickCurrency('USD Coin (USDC)');
  expect(drawer.sendButton().disabled).toBe(false);
  await drawer.enterAmount('.0000001');
  expect(drawer.sendButton().disabled).toBe(true);
  screen.getByText(/at most 6 decimal places/);
});

it('asks for a wallet when none is connected', async () => {
  const drawer = await setup({ connected: false });
  await drawer.pickCurrency('Ether (ETH)');
  await drawer.enterAmount('1');
  screen.getByText('Connect your wallet to send a tip.');
  expect(drawer.sendButton().disabled).toBe(true);
});

it('refuses an invalid recipient', async () => {
  const drawer = await setup({ props: { tipJarAddress: '0x123' } });
  await drawer.pickCurrency('Ether (ETH)');
  await drawer.enterAmount('1');
  screen.getByText(/recipient address is not valid/);
  expect(drawer.sendButton().disabled).toBe(true);
});

it('blocks a second send while the wallet is open, then shows a rejection', async () => {
  let reject = (_error: Error) => {};
  const onSend = vi.fn(
    () => new Promise<string>((_, rejectSend) => (reject = rejectSend))
  );
  const drawer = await setup({ onSend });
  await drawer.pickCurrency('Ether (ETH)');
  await drawer.enterAmount('1');
  await drawer.user.click(drawer.sendButton());
  await waitFor(() => expect(onSend).toHaveBeenCalled());
  expect(drawer.sendButton().disabled).toBe(true);
  await drawer.user.click(drawer.sendButton());

  reject(new UserRejectedRequestError(new Error('User denied')));
  await screen.findByText(/User rejected the request/);
  expect(onSend).toHaveBeenCalledTimes(1);
  expect(drawer.sendButton().disabled).toBe(false);
});

it("doesn't say thanks for a tip that reverted", async () => {
  const drawer = await setup({ reverted: true });
  await drawer.pickCurrency('Ether (ETH)');
  await drawer.enterAmount('1');
  await drawer.user.click(drawer.sendButton());

  await screen.findByText(/failed or could not be confirmed/, undefined, {
    timeout: 5000,
  });
  expect(screen.queryByText(/Thanks for the tip/)).toBeNull();
}, 10_000);

it('shows a custom trigger, title and description', async () => {
  await setup({
    props: {
      trigger: <button>Buy me a coffee</button>,
      title: 'Support the show',
      description: <em>Every bit helps.</em>,
    },
  });
  screen.getByRole('dialog', { name: 'Support the show' });
  expect(screen.getByText('Every bit helps.').tagName).toBe('EM');
  expect(screen.queryByText('Send Tip')).toBeNull();
});

it('offers the given chains and sends on them, whichever chain the app is on', async () => {
  const drawer = await setup({
    props: { chains: [base.id, polygon.id, 999_999] },
  });
  const chainButtons = screen
    .getAllByRole('button')
    .filter((button) => button.hasAttribute('aria-pressed'));
  expect(chainButtons.map((button) => button.textContent)).toEqual([
    'Base',
    'Polygon',
  ]);

  await drawer.pickCurrency('Ether (ETH)');
  await drawer.enterAmount('1');
  await drawer.user.click(drawer.sendButton());
  await screen.findByText(/Thanks for the tip/);
  expect(drawer.sent.map(({ chainId }) => chainId)).toEqual([base.id]);
});

it('explains when none of the given chains are configured', async () => {
  const drawer = await setup({ props: { chains: [999_999] } });
  screen.getByText(/no supported chain is configured/);
  expect(drawer.sendButton().disabled).toBe(true);
});

it('explains when a chain has none of the given currencies', async () => {
  const drawer = await setup({ props: { currencies: ['USDT'] } });
  await drawer.pickChain('Base');
  screen.getByText('There are no currencies to tip with on Base.');
  expect(drawer.sendButton().disabled).toBe(true);
});

it('preselects the only currency and says what will be sent', async () => {
  const drawer = await setup({ props: { currencies: ['USDC'] } });
  await drawer.enterAmount('5.50');
  expect(drawer.sendButton().textContent).toBe('Send 5.5 USDC');
  await drawer.user.click(drawer.sendButton());
  await screen.findByText(/Thanks for the tip/);
  expect(drawer.sent[0].transaction.to).toBe(USDC);
});

it('sends the chosen custom token when two share a symbol', async () => {
  const token = (name: string, digit: string) => ({
    name,
    symbol: 'TKN',
    decimals: 2,
    addresses: { [mainnet.id]: `0x${digit.repeat(40)}` as Address },
  });
  const drawer = await setup({
    props: { currencies: [token('First', '3'), token('Second', '4')] },
  });
  await drawer.pickCurrency('Second (TKN)');
  await drawer.enterAmount('1.25');
  await drawer.user.click(drawer.sendButton());

  await screen.findByText(/Thanks for the tip/);
  const [{ transaction }] = drawer.sent;
  expect(transaction.to).toBe(`0x${'4'.repeat(40)}`);
  expect(decodeTransfer(transaction).args).toEqual([recipient, 125n]);
});
