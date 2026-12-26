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
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createConfig, WagmiProvider } from 'wagmi';
import { connect } from 'wagmi/actions';
import { injected } from 'wagmi/connectors';
import {
  CryptoCheckout,
  getPaymentUri,
  usdToTokenAmount,
  type CryptoCheckoutProps,
} from './CryptoCheckout';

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
  props = {} as Partial<CryptoCheckoutProps>,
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
        <CryptoCheckout recipient={recipient} amount='1.5' {...props} />
      </QueryClientProvider>
    </WagmiProvider>
  );
  await user.click(screen.getByRole('button'));

  return {
    sent,
    user,
    payButton: () =>
      screen.getByRole<HTMLButtonElement>('button', {
        name: /^(Pay|Paid|Confirm)/,
      }),
    uri: () => screen.getByLabelText<HTMLInputElement>('Payment link').value,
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
  };
}

const decodeTransfer = ({ data }: Transaction) =>
  decodeFunctionData({ abi: erc20Abi, data: data! });

it('pays the fixed amount in the native currency and reports it', async () => {
  const onSuccess = vi.fn();
  const drawer = await setup({ props: { amount: '0.5', onSuccess } });
  await drawer.pickCurrency('Ether (ETH)');
  expect(drawer.payButton().textContent).toBe('Pay 0.5 ETH');
  await drawer.user.click(drawer.payButton());

  await screen.findByText(/Payment confirmed/);
  expect(drawer.sent).toHaveLength(1);
  expect(drawer.sent[0].chainId).toBe(mainnet.id);
  expect(drawer.sent[0].transaction.to).toBe(recipient);
  expect(BigInt(drawer.sent[0].transaction.value!)).toBe(5n * 10n ** 17n);
  expect(
    screen.getByRole('link', { name: 'View transaction' }).getAttribute('href')
  ).toBe(`https://etherscan.io/tx/${hash}`);
  await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
  expect(onSuccess).toHaveBeenCalledWith({
    hash,
    chainId: mainnet.id,
    currency: expect.objectContaining({ symbol: 'ETH', decimals: 18 }),
    amount: 5n * 10n ** 17n,
  });
  // A confirmed payment can't be sent twice.
  expect(drawer.payButton().textContent).toBe('Paid');
  expect(drawer.payButton().disabled).toBe(true);
});

it.each([
  ['USD Coin (USDC)', USDC],
  ['Tether USD (USDT)', USDT],
])('pays with %s using its 6 decimals', async (name, address) => {
  const drawer = await setup();
  await drawer.pickCurrency(name);
  await drawer.user.click(drawer.payButton());

  await screen.findByText(/Payment confirmed/);
  const [{ transaction }] = drawer.sent;
  expect(transaction.to).toBe(address);
  expect(decodeTransfer(transaction)).toEqual({
    functionName: 'transfer',
    args: [recipient, 1_500_000n],
  });
});

it('shows an EIP-681 payment link and copies it', async () => {
  const drawer = await setup();
  await drawer.pickCurrency('Ether (ETH)');
  expect(drawer.uri()).toBe(
    `ethereum:${recipient}@1?value=1500000000000000000`
  );
  await drawer.pickCurrency('USD Coin (USDC)');
  const uri = `ethereum:${USDC}@1/transfer?address=${recipient}&uint256=1500000`;
  expect(drawer.uri()).toBe(uri);

  await drawer.user.click(screen.getByRole('button', { name: 'Copy' }));
  screen.getByRole('button', { name: 'Copied!' });
  expect(await navigator.clipboard.readText()).toBe(uri);
});

it('says so when the link cannot be copied', async () => {
  const drawer = await setup({ props: { currencies: ['USDC'] } });
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(
    new Error('denied')
  );
  await drawer.user.click(screen.getByRole('button', { name: 'Copy' }));
  await screen.findByText(/Could not copy the payment link/);
});

it("uses the new chain's token after switching chains", async () => {
  const drawer = await setup();
  await drawer.pickCurrency('USD Coin (USDC)');
  await drawer.pickChain('Polygon');
  expect(drawer.uri()).toBe(
    `ethereum:${USDC_POLYGON}@137/transfer?address=${recipient}&uint256=1500000`
  );
  await drawer.user.click(drawer.payButton());

  await screen.findByText(/Payment confirmed/);
  expect(drawer.sent[0].chainId).toBe(polygon.id);
  expect(drawer.sent[0].transaction.to).toBe(USDC_POLYGON);
  expect(
    screen.getByRole('link', { name: 'View transaction' }).getAttribute('href')
  ).toBe(`https://polygonscan.com/tx/${hash}`);
});

it('switches a wallet that is on an unsupported chain before paying', async () => {
  const drawer = await setup({ walletChainId: sepolia.id });
  await drawer.pickCurrency('Ether (ETH)');
  await drawer.user.click(drawer.payButton());

  await screen.findByText(/Payment confirmed/);
  expect(drawer.sent.map(({ chainId }) => chainId)).toEqual([mainnet.id]);
});

it('converts a USD price with the given token prices, rounding up', async () => {
  const drawer = await setup({
    props: {
      amount: '10',
      denomination: 'usd',
      tokenPrices: { ETH: 4000, USDC: 3 },
    },
  });
  // Only currencies with a price are offered.
  await drawer.user.click(drawer.currency());
  expect(
    (await screen.findAllByRole('option')).map((o) => o.textContent)
  ).toEqual(['Ether (ETH)', 'USD Coin (USDC)']);
  await drawer.user.click(screen.getByRole('option', { name: 'Ether (ETH)' }));
  expect(screen.getByTestId('checkout-amount').textContent).toBe('0.0025 ETH');
  screen.getByText('≈ $10 USD');

  await drawer.pickCurrency('USD Coin (USDC)');
  expect(drawer.payButton().textContent).toBe('Pay 3.333334 USDC');
  await drawer.user.click(drawer.payButton());
  await screen.findByText(/Payment confirmed/);
  expect(decodeTransfer(drawer.sent[0].transaction).args).toEqual([
    recipient,
    3_333_334n,
  ]);
});

it("doesn't report success for a payment that reverted", async () => {
  const onSuccess = vi.fn();
  const onError = vi.fn();
  const drawer = await setup({
    reverted: true,
    props: { currencies: ['native'], onSuccess, onError },
  });
  await drawer.user.click(drawer.payButton());

  await screen.findByText(/failed or could not be confirmed/, undefined, {
    timeout: 5000,
  });
  await waitFor(() => expect(onError).toHaveBeenCalledTimes(1));
  expect(onSuccess).not.toHaveBeenCalled();
  // The payment can be retried.
  expect(drawer.payButton().disabled).toBe(false);
}, 10_000);

it('blocks a second payment while the wallet is open, then shows a rejection', async () => {
  let reject = (_error: Error) => {};
  const onSend = vi.fn(
    () => new Promise<string>((_, rejectSend) => (reject = rejectSend))
  );
  const onError = vi.fn();
  const drawer = await setup({
    onSend,
    props: { currencies: ['native'], onError },
  });
  await drawer.user.click(drawer.payButton());
  await waitFor(() => expect(onSend).toHaveBeenCalled());
  expect(drawer.payButton().disabled).toBe(true);
  await drawer.user.click(drawer.payButton());

  reject(new UserRejectedRequestError(new Error('User denied')));
  await screen.findByText(/User rejected the request/);
  expect(onSend).toHaveBeenCalledTimes(1);
  expect(onError).toHaveBeenCalledTimes(1);
  expect(drawer.payButton().disabled).toBe(false);
});

it('asks for a wallet when none is connected', async () => {
  const drawer = await setup({
    connected: false,
    props: { currencies: ['native'] },
  });
  screen.getByText('Connect your wallet to pay.');
  expect(drawer.payButton().disabled).toBe(true);
});

it.each([
  [{ recipient: '0x123' as Address }, /recipient address is not valid/],
  [{ amount: 'abc' }, /payment amount is not valid/],
  [{ amount: '0' }, /payment amount is not valid/],
])('refuses invalid props %o', async (props, message) => {
  const drawer = await setup({ props: { currencies: ['native'], ...props } });
  screen.getByText(message);
  expect(drawer.payButton().disabled).toBe(true);
  expect(screen.queryByLabelText('Payment link')).toBeNull();
});

it("explains when a currency can't represent the amount", async () => {
  const drawer = await setup({
    props: { amount: '0.0000001', currencies: ['USDC'] },
  });
  screen.getByText("USDC can't represent this amount exactly.");
  expect(drawer.payButton().disabled).toBe(true);
});

it('shows a custom trigger, title and description', async () => {
  await setup({
    props: {
      trigger: <button>Buy now</button>,
      title: 'Order #42',
      description: <em>One sticker pack.</em>,
    },
  });
  screen.getByRole('dialog', { name: 'Order #42' });
  expect(screen.getByText('One sticker pack.').tagName).toBe('EM');
});

describe('usdToTokenAmount', () => {
  it('rounds up to the next base unit', () => {
    expect(usdToTokenAmount('1', 3, 6)).toBe(333_334n);
    expect(usdToTokenAmount('25.5', 1, 6)).toBe(25_500_000n);
    expect(usdToTokenAmount('1', 0.0000001, 18)).toBe(10_000_000n * 10n ** 18n);
  });

  it('refuses missing or unusable prices and amounts', () => {
    expect(usdToTokenAmount('1', undefined, 6)).toBeUndefined();
    expect(usdToTokenAmount('1', 0, 6)).toBeUndefined();
    expect(usdToTokenAmount('1', Number.NaN, 6)).toBeUndefined();
    expect(usdToTokenAmount('-1', 1, 6)).toBeUndefined();
  });
});

describe('getPaymentUri', () => {
  it('builds EIP-681 URIs for native and token payments', () => {
    expect(
      getPaymentUri({ recipient, chainId: 8453, currency: {}, amount: 1n })
    ).toBe(`ethereum:${recipient}@8453?value=1`);
    expect(
      getPaymentUri({
        recipient,
        chainId: 1,
        currency: { address: USDT },
        amount: 5n,
      })
    ).toBe(`ethereum:${USDT}@1/transfer?address=${recipient}&uint256=5`);
  });
});
