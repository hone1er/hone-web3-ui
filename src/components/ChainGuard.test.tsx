import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  custom,
  numberToHex,
  UserRejectedRequestError,
  type EIP1193Parameters,
} from 'viem';
import { base, mainnet, polygon, sepolia } from 'viem/chains';
import { afterEach, expect, it, vi } from 'vitest';
import { createConfig, WagmiProvider } from 'wagmi';
import { connect } from 'wagmi/actions';
import { injected } from 'wagmi/connectors';
import { ChainGuard, type ChainGuardProps } from './ChainGuard';

const account = '0x1111111111111111111111111111111111111111';

afterEach(cleanup);

async function setup({
  walletChainId = mainnet.id as number,
  connected = true,
  onSwitch,
  props = {} as Partial<ChainGuardProps>,
}: {
  walletChainId?: number;
  connected?: boolean;
  onSwitch?: (targetChainId: number) => Promise<void>;
  props?: Partial<ChainGuardProps>;
} = {}) {
  const listeners: Record<string, (value: string) => void> = {};

  const request = async ({ method, params }: EIP1193Parameters) => {
    const [param] = (params ?? []) as any[];
    switch (method as string) {
      case 'eth_requestAccounts':
      case 'eth_accounts':
        return [account];
      case 'eth_chainId':
        return numberToHex(walletChainId);
      case 'wallet_switchEthereumChain': {
        const nextId = Number(param.chainId);
        if (onSwitch) await onSwitch(nextId);
        walletChainId = nextId;
        listeners.chainChanged?.(param.chainId);
        return null;
      }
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

  const user = userEvent.setup();
  render(
    <WagmiProvider config={config} reconnectOnMount={false}>
      <QueryClientProvider client={new QueryClient()}>
        <ChainGuard {...props}>
          <div>Protected content</div>
        </ChainGuard>
      </QueryClientProvider>
    </WagmiProvider>
  );

  return { user };
}

it('renders children when connected on the allowed chainId', async () => {
  await setup({ walletChainId: mainnet.id, props: { chainId: mainnet.id } });
  screen.getByText('Protected content');
});

it('renders children when connected on one of allowedChainIds', async () => {
  await setup({
    walletChainId: base.id,
    props: { allowedChainIds: [polygon.id, base.id] },
  });
  screen.getByText('Protected content');
});

it('shows a connect wallet prompt when disconnected', async () => {
  await setup({ connected: false, props: { chainId: mainnet.id } });
  expect(screen.queryByText('Protected content')).toBeNull();
  screen.getByText('Connect your wallet');
  screen.getByText('Connect your wallet to continue.');
});

it('renders custom disconnectedFallback when disconnected', async () => {
  await setup({
    connected: false,
    props: {
      chainId: mainnet.id,
      disconnectedFallback: <button type='button'>Custom Connect</button>,
    },
  });
  expect(screen.queryByText('Protected content')).toBeNull();
  screen.getByRole('button', { name: 'Custom Connect' });
});

it('renders children when disconnected if requireConnection is false', async () => {
  await setup({
    connected: false,
    props: { chainId: mainnet.id, requireConnection: false },
  });
  screen.getByText('Protected content');
});

it('prompts to switch network and renders children after one-click switch', async () => {
  const onSwitchSuccess = vi.fn();
  const { user } = await setup({
    walletChainId: mainnet.id,
    props: { chainId: base.id, onSwitchSuccess },
  });

  expect(screen.queryByText('Protected content')).toBeNull();
  screen.getByText('Wrong network');
  screen.getByText('Switch to Base to continue.');

  await user.click(screen.getByRole('button', { name: 'Switch to Base' }));

  await screen.findByText('Protected content');
  expect(onSwitchSuccess).toHaveBeenCalledWith(base.id);
});

it('offers buttons for each allowed chain when multiple are configured', async () => {
  const { user } = await setup({
    walletChainId: mainnet.id,
    props: { allowedChainIds: [polygon.id, base.id] },
  });

  screen.getByText('Switch to a supported network to continue.');
  screen.getByRole('button', { name: 'Switch to Polygon' });
  await user.click(screen.getByRole('button', { name: 'Switch to Base' }));

  await screen.findByText('Protected content');
});

it('shows loading state while switching and error message if rejected', async () => {
  let rejectSwitch!: (err: Error) => void;
  const onSwitch = vi.fn(
    () => new Promise<void>((_, reject) => (rejectSwitch = reject))
  );
  const onSwitchError = vi.fn();

  const { user } = await setup({
    walletChainId: mainnet.id,
    onSwitch,
    props: { chainId: polygon.id, onSwitchError },
  });

  await user.click(screen.getByRole('button', { name: 'Switch to Polygon' }));

  const loadingButton = await screen.findByRole<HTMLButtonElement>('button', {
    name: /Switching to Polygon/,
  });
  expect(loadingButton.disabled).toBe(true);

  rejectSwitch(new UserRejectedRequestError(new Error('User denied')));

  await screen.findByText('Request was rejected in your wallet.');
  expect(onSwitchError).toHaveBeenCalledTimes(1);
  await waitFor(() =>
    expect(
      screen.getByRole<HTMLButtonElement>('button', {
        name: 'Switch to Polygon',
      }).disabled
    ).toBe(false)
  );
});

it('supports render-function fallback with switchChain helper', async () => {
  const { user } = await setup({
    walletChainId: mainnet.id,
    props: {
      chainId: base.id,
      fallback: ({ targetChains, switchChain }) => (
        <button type='button' onClick={() => switchChain(targetChains[0].id)}>
          Go to {targetChains[0].name}
        </button>
      ),
    },
  });

  await user.click(screen.getByRole('button', { name: 'Go to Base' }));
  await screen.findByText('Protected content');
});

it('prompts when wallet is on an unconfigured chain and no explicit chainId is passed', async () => {
  const { user } = await setup({ walletChainId: sepolia.id });
  expect(screen.queryByText('Protected content')).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Switch to Ethereum' }));
  await screen.findByText('Protected content');
});
