import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  custom,
  numberToHex,
  type Address,
  type EIP1193Parameters,
} from 'viem';
import { mainnet, polygon } from 'viem/chains';
import { afterEach, expect, it } from 'vitest';
import { createConfig, WagmiProvider } from 'wagmi';
import { GasFeePreview, type GasFeePreviewProps } from './GasFeePreview';

const sender = '0x1111111111111111111111111111111111111111' as Address;
const recipient = '0x2222222222222222222222222222222222222222' as Address;

afterEach(cleanup);

function setup({
  gasUnits = 21_000n,
  baseFeePerGas = 10_000_000_000n as bigint | null, // 10 gwei -> viem computes maxFee = baseFee*1.2 + priority
  maxPriorityFeePerGas = 2_000_000_000n, // 2 gwei -> total maxFeePerGas = 14 gwei
  gasPrice = 20_000_000_000n, // 20 gwei (legacy fallback)
  estimateError,
  delayGas,
  props = {} as Partial<GasFeePreviewProps>,
}: {
  gasUnits?: bigint | (() => bigint);
  baseFeePerGas?: bigint | null;
  maxPriorityFeePerGas?: bigint;
  gasPrice?: bigint;
  estimateError?: Error;
  delayGas?: Promise<void>;
  props?: Partial<GasFeePreviewProps>;
} = {}) {
  let estimateCalls = 0;

  const request = async ({ method }: EIP1193Parameters) => {
    switch (method as string) {
      case 'eth_estimateGas': {
        estimateCalls += 1;
        if (delayGas) await delayGas;
        if (estimateError) throw estimateError;
        const units = typeof gasUnits === 'function' ? gasUnits() : gasUnits;
        return numberToHex(units);
      }
      case 'eth_getBlockByNumber':
        return {
          number: '0x1',
          hash: `0x${'11'.repeat(32)}`,
          parentHash: `0x${'00'.repeat(32)}`,
          timestamp: '0x65000000',
          gasLimit: '0x1c9c380',
          gasUsed: '0x5208',
          ...(baseFeePerGas !== null
            ? { baseFeePerGas: numberToHex(baseFeePerGas) }
            : {}),
          transactions: [],
        };
      case 'eth_maxPriorityFeePerGas':
        return numberToHex(maxPriorityFeePerGas);
      case 'eth_gasPrice':
        return numberToHex(gasPrice);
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

  const user = userEvent.setup();
  const result = render(
    <WagmiProvider config={config} reconnectOnMount={false}>
      <QueryClientProvider client={new QueryClient()}>
        <GasFeePreview
          account={sender}
          to={recipient}
          value={1_000_000_000_000_000n}
          {...props}
        />
      </QueryClientProvider>
    </WagmiProvider>
  );

  return { ...result, user, getEstimateCalls: () => estimateCalls };
}

it('renders nothing when disabled or when neither to nor data is provided', () => {
  const disabled = setup({ props: { enabled: false } });
  expect(disabled.container.innerHTML).toBe('');
  cleanup();

  const noTarget = setup({ props: { to: undefined, data: undefined } });
  expect(noTarget.container.innerHTML).toBe('');
});

it('prompts to connect wallet when no account is available', () => {
  setup({ props: { account: undefined } });
  screen.getByText('Connect wallet to estimate');
});

it('displays loading state then live estimated fee in native currency and USD', async () => {
  let resolveDelay!: () => void;
  const delayGas = new Promise<void>((resolve) => (resolveDelay = resolve));

  // 21,000 gas * (10 gwei * 1.2 + 2 gwei = 14 gwei) = 294,000 gwei = 0.000294 ETH
  // At $3,000 / ETH => $0.882 => ~$0.88
  setup({
    delayGas,
    props: {
      chainId: mainnet.id,
      nativeTokenUsdPrice: 3000,
      showGasUnits: true,
    },
  });

  screen.getByText('Estimating…');
  resolveDelay();

  await screen.findByText('0.000294 ETH');
  screen.getByText('(~$0.88)');
  screen.getByText('21,000');
});

it('formats tiny USD values as < $0.01 and uses target chain native symbol', async () => {
  // On Polygon: 21,000 * 14 gwei = 0.000294 POL; at $0.50 => $0.000147 => < $0.01
  setup({
    props: {
      chainId: polygon.id,
      nativeTokenUsdPrice: 0.5,
    },
  });

  await screen.findByText(`0.000294 ${polygon.nativeCurrency.symbol}`);
  screen.getByText('(~< $0.01)');
});

it('falls back to legacy gasPrice when block has no baseFeePerGas', async () => {
  // viem applies 1.2x multiplier to legacy gasPrice: 20 gwei * 1.2 = 24 gwei
  // 21,000 * 24 gwei = 0.000504 ETH
  setup({
    baseFeePerGas: null,
    gasPrice: 20_000_000_000n,
    props: { chainId: mainnet.id },
  });

  await screen.findByText('0.000504 ETH');
});

it('refreshes the estimate when clicking the refresh button', async () => {
  let currentGas = 21_000n;
  const { user, getEstimateCalls } = setup({
    gasUnits: () => currentGas,
    baseFeePerGas: null,
    gasPrice: 20_000_000_000n,
    props: { chainId: mainnet.id },
  });

  await screen.findByText('0.000504 ETH');
  expect(getEstimateCalls()).toBe(1);

  currentGas = 42_000n;
  await user.click(screen.getByRole('button', { name: 'Refresh gas estimate' }));

  await screen.findByText('0.001008 ETH');
  await waitFor(() => expect(getEstimateCalls()).toBeGreaterThanOrEqual(2));
});

it('displays a human-readable error when gas estimation fails', async () => {
  setup({
    estimateError: new Error('insufficient funds for gas * price + value'),
    props: { chainId: mainnet.id },
  });

  await screen.findByText(
    /Insufficient funds for this transaction and gas fees\./
  );
  expect(screen.getByRole('alert')).toBeTruthy();
});
