import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  custom,
  decodeFunctionData,
  encodeFunctionResult,
  multicall3Abi,
  numberToHex,
  parseAbi,
  type Address,
  type EIP1193Parameters,
  type Hex,
} from 'viem';
import { base, mainnet } from 'viem/chains';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { createConfig, WagmiProvider } from 'wagmi';
import { connect } from 'wagmi/actions';
import { injected } from 'wagmi/connectors';
import {
  TokenGate,
  type TokenGateProps,
  type TokenGateRequirement,
} from './TokenGate';

const account = '0x1111111111111111111111111111111111111111';
const other = '0x9999999999999999999999999999999999999999';
const TOKEN = '0x3333333333333333333333333333333333333333';
const NFT = '0x4444444444444444444444444444444444444444';
const MULTI = '0x5555555555555555555555555555555555555555';

const readAbi = parseAbi([
  'function balanceOf(address owner) view returns (uint256)',
  'function balanceOf(address account, uint256 id) view returns (uint256)',
  'function ownerOf(uint256 tokenId) view returns (address)',
]);

/** A contract read the fake chain was asked for. */
type Read = {
  chainId: number;
  to: Address;
  functionName: string;
  args: readonly unknown[];
};

beforeAll(() => {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  })) as unknown as typeof window.matchMedia;
});

afterEach(cleanup);

/**
 * Renders the gate against a fake wallet and chain. `onRead` answers contract
 * reads; throwing makes the call revert.
 */
async function setup({
  walletChainId = mainnet.id as number,
  connected = true,
  onRead = (_read: Read): unknown => 0n,
  props = {} as Partial<TokenGateProps>,
} = {}) {
  const reads: Read[] = [];
  const listeners: Record<string, (value: string) => void> = {};

  const read = async (chainId: number, to: Address, data: Hex) => {
    const { functionName, args = [] } = decodeFunctionData({
      abi: readAbi,
      data,
    });
    const call = { chainId, to, functionName, args };
    reads.push(call);
    const result = await onRead(call);
    return encodeFunctionResult({
      abi: readAbi,
      functionName,
      result: result as never,
    });
  };

  const makeRequest =
    (chainId?: number) =>
    async ({ method, params }: EIP1193Parameters) => {
      const [param] = (params ?? []) as any[];
      switch (method as string) {
        case 'eth_requestAccounts':
        case 'eth_accounts':
          return [account];
        case 'eth_chainId':
          return numberToHex(chainId ?? walletChainId);
        case 'wallet_switchEthereumChain':
          walletChainId = Number(param.chainId);
          listeners.chainChanged?.(param.chainId);
          return null;
        case 'eth_call': {
          const id = chainId ?? walletChainId;
          const { to, data } = param as { to: Address; data: Hex };
          if (to.toLowerCase() !== mainnet.contracts.multicall3.address)
            return read(id, to, data);
          const {
            args: [calls],
          } = decodeFunctionData({ abi: multicall3Abi, data }) as unknown as {
            args: [readonly { target: Address; callData: Hex }[]];
          };
          const results = await Promise.all(
            calls.map(({ target, callData }) =>
              read(id, target, callData).then(
                (returnData) => ({ success: true, returnData }),
                () => ({ success: false, returnData: '0x' as Hex })
              )
            )
          );
          return encodeFunctionResult({
            abi: multicall3Abi,
            functionName: 'aggregate3',
            result: results,
          });
        }
        case 'eth_blockNumber':
          return '0x2';
        default:
          throw new Error(`Unexpected request: ${method}`);
      }
    };

  const provider = {
    request: makeRequest(),
    on: (event: string, listener: (value: string) => void) => {
      listeners[event] = listener;
    },
    removeListener: () => {},
  };
  const connector = injected({
    target: { id: 'fake', name: 'Fake', provider: provider as any },
  });
  const config = createConfig({
    chains: [mainnet, base],
    connectors: [connector],
    multiInjectedProviderDiscovery: false,
    pollingInterval: 10,
    storage: null,
    transports: {
      [mainnet.id]: custom({ request: makeRequest(mainnet.id) }, { retryCount: 0 }),
      [base.id]: custom({ request: makeRequest(base.id) }, { retryCount: 0 }),
    },
  });
  if (connected) await connect(config, { connector: config.connectors[0] });

  const user = userEvent.setup();
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const view = (extra: Partial<TokenGateProps> = {}) => (
    <WagmiProvider config={config} reconnectOnMount={false}>
      <QueryClientProvider client={queryClient}>
        <TokenGate {...props} {...extra}>
          <p>Secret content</p>
        </TokenGate>
      </QueryClientProvider>
    </WagmiProvider>
  );
  const { rerender } = render(view());

  return {
    reads,
    user,
    rerender: (extra: Partial<TokenGateProps>) => rerender(view(extra)),
  };
}

const erc20 = (minBalance: bigint): TokenGateRequirement => ({
  type: 'erc20',
  address: TOKEN,
  minBalance,
  decimals: 6,
  symbol: 'USDC',
});

it('asks for a wallet when none is connected', async () => {
  await setup({ connected: false, props: { requirements: erc20(1n) } });
  screen.getByText('Connect your wallet to unlock this content.');
  expect(screen.queryByText('Secret content')).toBeNull();
});

it('unlocks with enough of an ERC-20 token', async () => {
  const { reads } = await setup({
    props: { requirements: erc20(1_000_000n) },
    onRead: () => 1_000_000n,
  });
  await screen.findByText('Secret content');
  expect(reads).toEqual([
    {
      chainId: mainnet.id,
      to: TOKEN,
      functionName: 'balanceOf',
      args: [account],
    },
  ]);
});

it('stays locked with too little of an ERC-20 token, and says what is needed', async () => {
  await setup({
    props: { requirements: erc20(1_000_000n) },
    onRead: () => 999_999n,
  });
  await screen.findByText('This content is locked.');
  screen.getByText('1 USDC');
  expect(screen.queryByText('Secret content')).toBeNull();
});

it('shows a loading state while balances are read', async () => {
  let resolve = (_value: bigint) => {};
  const onRead = vi.fn(() => new Promise<bigint>((r) => (resolve = r)));
  await setup({ props: { requirements: erc20(1n) }, onRead });
  screen.getByRole('status');
  screen.getByText('Checking access…');
  await waitFor(() => expect(onRead).toHaveBeenCalled());
  await act(async () => resolve(5n));
  await screen.findByText('Secret content');
});

it('unlocks for the owner of a specific ERC-721 token', async () => {
  const { reads } = await setup({
    props: { requirements: { type: 'erc721', address: NFT, tokenId: 7n } },
    onRead: () => account,
  });
  await screen.findByText('Secret content');
  expect(reads[0]).toMatchObject({ functionName: 'ownerOf', args: [7n] });
});

it.each([
  ['someone else owns it', () => other],
  [
    'the token does not exist',
    () => {
      throw new Error('ERC721: invalid token ID');
    },
  ],
])('stays locked when %s', async (_, onRead) => {
  await setup({
    props: {
      requirements: {
        type: 'erc721',
        address: NFT,
        tokenId: 7n,
        label: 'A Hone pass',
      },
    },
    onRead,
  });
  await screen.findByText('A Hone pass');
  expect(screen.queryByText('Secret content')).toBeNull();
  // A missing token is not a read error worth showing.
  expect(document.querySelector('.text-red-600')).toBeNull();
});

it('checks an ERC-721 balance when no token id is given', async () => {
  await setup({
    props: {
      requirements: { type: 'erc721', address: NFT, minBalance: 2n },
    },
    onRead: () => 1n,
  });
  await screen.findByText(`2 NFTs of ${NFT}`);
});

it('reads an ERC-1155 balance for the token id', async () => {
  const { reads } = await setup({
    props: {
      requirements: {
        type: 'erc1155',
        address: MULTI,
        tokenId: 42n,
        minBalance: 3n,
      },
    },
    onRead: () => 3n,
  });
  await screen.findByText('Secret content');
  expect(reads[0]).toMatchObject({
    to: MULTI,
    functionName: 'balanceOf',
    args: [account, 42n],
  });
});

it('requires every requirement by default, and one with mode "any"', async () => {
  const onRead = ({ to }: Read) => (to === TOKEN ? 0n : 1n);
  const requirements: TokenGateRequirement[] = [
    erc20(1n),
    { type: 'erc1155', address: MULTI, tokenId: 1n },
  ];
  const gate = await setup({ props: { requirements }, onRead });
  await screen.findByText('To unlock it, hold all of:');

  gate.rerender({ mode: 'any' });
  await screen.findByText('Secret content');
});

it('reads requirements on their own chains', async () => {
  const { reads } = await setup({
    props: { requirements: { ...erc20(1n), chainId: base.id } },
    onRead: () => 1n,
  });
  await screen.findByText('Secret content');
  expect(reads[0].chainId).toBe(base.id);
});

it('asks to switch to the required chain, then unlocks', async () => {
  const gate = await setup({
    walletChainId: base.id,
    props: { chainId: mainnet.id, requirements: erc20(1n) },
    onRead: ({ chainId }) => (chainId === mainnet.id ? 1n : 0n),
  });
  screen.getByText('Switch to Ethereum to unlock this content.');
  expect(gate.reads).toHaveLength(0);

  await gate.user.click(
    screen.getByRole('button', { name: 'Switch to Ethereum' })
  );
  await screen.findByText('Secret content');
  expect(gate.reads.map(({ chainId }) => chainId)).toEqual([mainnet.id]);
});

it('runs an async custom check with the read results', async () => {
  const check = vi.fn(async () => true);
  await setup({
    props: { requirements: erc20(1n), check },
    onRead: () => 5n,
  });
  await screen.findByText('Secret content');
  expect(check).toHaveBeenCalledTimes(1);
  expect(check).toHaveBeenCalledWith({
    address: account,
    chainId: mainnet.id,
    results: [{ requirement: erc20(1n), balance: 5n, met: true }],
  });
});

it('stays locked when the custom check fails, and shows why it threw', async () => {
  const gate = await setup({ props: { check: () => false } });
  await screen.findByText(/doesn't meet the requirements/);
  expect(screen.queryByText('Secret content')).toBeNull();

  gate.rerender({
    check: () => {
      throw new Error('Not on the allowlist');
    },
  });
  // The check only reruns when what it receives changes.
  expect(screen.queryByText('Not on the allowlist')).toBeNull();
});

it('shows the error a custom check throws', async () => {
  await setup({
    props: {
      check: async () => {
        throw new Error('Not on the allowlist');
      },
    },
  });
  await screen.findByText('Not on the allowlist');
  expect(screen.queryByText('Secret content')).toBeNull();
});

it("doesn't run the custom check when the tokens are missing", async () => {
  const check = vi.fn(() => true);
  await setup({ props: { requirements: erc20(1n), check }, onRead: () => 0n });
  await screen.findByText('This content is locked.');
  expect(check).not.toHaveBeenCalled();
});

it('renders custom fallbacks, passing functions the state', async () => {
  const onStatusChange = vi.fn();
  await setup({
    connected: false,
    props: {
      requirements: erc20(10n),
      onStatusChange,
      fallback: { disconnected: <button>Connect</button> },
    },
  });
  screen.getByRole('button', { name: 'Connect' });
  expect(onStatusChange).toHaveBeenLastCalledWith('disconnected');

  cleanup();
  await setup({
    props: {
      requirements: erc20(10n),
      onStatusChange,
      fallback: {
        locked: ({ results }) => (
          <p>You have {results[0].balance?.toString()} of 10</p>
        ),
      },
    },
    onRead: () => 4n,
  });
  await screen.findByText('You have 4 of 10');
  expect(onStatusChange).toHaveBeenLastCalledWith('locked');
});

it('shows an error when a balance cannot be read', async () => {
  await setup({
    props: { requirements: erc20(1n) },
    onRead: () => {
      throw new Error('boom');
    },
  });
  await screen.findByText('This content is locked.');
  expect(document.querySelector('.text-red-600')).not.toBeNull();
});
