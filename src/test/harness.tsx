import type * as React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  custom,
  decodeFunctionData,
  encodeFunctionResult,
  getAddress,
  multicall3Abi,
  numberToHex,
  type Abi,
  type Address,
  type Hash,
  type Hex,
} from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { base, mainnet, optimism } from 'viem/chains';
import { createConfig, WagmiProvider } from 'wagmi';
import { connect } from 'wagmi/actions';
import { injected } from 'wagmi/connectors';

export const wallet = privateKeyToAccount(`0x${'11'.repeat(32)}`);
export const stranger = privateKeyToAccount(`0x${'22'.repeat(32)}`);
export const account = wallet.address;
export const zeroHash: Hash = `0x${'0'.repeat(64)}`;

const multicall3 = mainnet.contracts.multicall3.address;

/** A contract on the fake chain. A missing or throwing function reverts. */
export type FakeContract = {
  abi: Abi;
  chainId?: number;
  reads?: Record<string, unknown | ((...args: any[]) => unknown)>;
  /** What a transaction does. Throwing makes it fail on chain. */
  writes?: Record<string, ((...args: any[]) => void) | undefined>;
};

type Sent = { to: Address; functionName: string; args: readonly unknown[] };

/** Handles a request itself, or returns `undefined` to leave it to the fake chain. */
type RequestHandler = (
  method: string,
  params: any[],
  chainId: number
) => unknown;

/**
 * Renders components with a fake wallet and fake chains, on which contracts are
 * plain functions. Every transaction is confirmed at once.
 */
export async function setup(
  ui: React.ReactNode,
  {
    contracts = {},
    walletChainId = mainnet.id as number,
    connected = true,
    onRequest = () => undefined,
  }: {
    contracts?: Record<string, FakeContract>;
    walletChainId?: number;
    connected?: boolean;
    onRequest?: RequestHandler;
  } = {}
) {
  window.matchMedia ??= ((media: string) => ({
    matches: false,
    media,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  })) as unknown as typeof window.matchMedia;

  const sent: Sent[] = [];
  const statuses: ('0x1' | '0x0')[] = [];
  const listeners: Record<string, (value: string) => void> = {};
  const find = (address: Address, chainId: number) =>
    Object.entries(contracts).find(
      ([key, contract]) =>
        getAddress(key as Address) === getAddress(address) &&
        (contract.chainId ?? mainnet.id) === chainId
    )?.[1];

  const read = async (chainId: number, to: Address, data: Hex) => {
    if (to.toLowerCase() === multicall3) {
      // Its own functions: `getBlockNumber`, or else `getEthBalance`.
      const value = data === '0x42cbb15c' ? 1000n : 10n ** 18n;
      return numberToHex(value, { size: 32 });
    }
    const contract = find(to, chainId);
    if (!contract) return '0x';
    const { functionName, args = [] } = decodeFunctionData({
      abi: contract.abi,
      data,
    });
    const answer = contract.reads?.[functionName];
    const isWrite = !!contract.writes?.[functionName];
    if (answer === undefined && !isWrite) throw new Error('reverted');
    if (answer === undefined) return '0x';
    const result = await (typeof answer === 'function'
      ? answer(...args)
      : answer);
    return encodeFunctionResult({
      abi: contract.abi,
      functionName,
      result: result as never,
    });
  };

  const makeRequest =
    (fixedChainId?: number) =>
    async ({ method, params = [] }: { method: string; params?: any }) => {
      const chainId = fixedChainId ?? walletChainId;
      const [param] = params;
      const handled = await onRequest(method, params, chainId);
      if (handled !== undefined) return handled;
      switch (method) {
        case 'eth_requestAccounts':
        case 'eth_accounts':
          return [account];
        case 'eth_chainId':
          return numberToHex(chainId);
        case 'wallet_switchEthereumChain':
          walletChainId = Number(param.chainId);
          listeners.chainChanged?.(param.chainId);
          return null;
        case 'personal_sign':
          return wallet.signMessage({ message: { raw: param } });
        case 'eth_call': {
          const { to, data } = param as { to: Address; data: Hex };
          if (to?.toLowerCase() !== multicall3 || !data.startsWith('0x82ad56cb')) {
            return read(chainId, to, data).catch(() => {
              throw Object.assign(new Error('execution reverted'), { code: 3 });
            });
          }
          const { args } = decodeFunctionData({
            abi: multicall3Abi,
            data,
          }) as unknown as {
            args: [readonly { target: Address; callData: Hex }[]];
          };
          const result = await Promise.all(
            args[0].map(({ target, callData }) =>
              read(chainId, target, callData).then(
                (returnData) => ({ success: returnData !== '0x', returnData }),
                () => ({ success: false, returnData: '0x' as Hex })
              )
            )
          );
          return encodeFunctionResult({
            abi: multicall3Abi,
            functionName: 'aggregate3',
            result: result as never,
          });
        }
        case 'eth_sendTransaction': {
          const contract = find(param.to, chainId)!;
          const { functionName, args = [] } = decodeFunctionData({
            abi: contract.abi,
            data: param.data,
          });
          sent.push({ to: getAddress(param.to), functionName, args });
          try {
            contract.writes?.[functionName]?.(...args);
            statuses.push('0x1');
          } catch {
            statuses.push('0x0');
          }
          return numberToHex(sent.length, { size: 32 });
        }
        case 'eth_getTransactionReceipt':
          return {
            transactionHash: param,
            status: statuses[Number(param) - 1],
            blockNumber: '0x1',
            blockHash: zeroHash,
            transactionIndex: '0x0',
            logs: [],
            from: account,
            to: null,
            gasUsed: '0x1',
            cumulativeGasUsed: '0x1',
            effectiveGasPrice: '0x1',
            type: '0x2',
          };
        case 'eth_getTransactionByHash':
          return {
            hash: param,
            blockHash: zeroHash,
            blockNumber: '0x1',
            from: account,
            to: account,
            nonce: '0x0',
            input: '0x',
            value: '0x0',
            gas: '0x1',
            gasPrice: '0x1',
            type: '0x0',
          };
        case 'eth_getBlockByNumber': {
          const number = param === 'latest' ? 1000 : Number(param);
          return {
            number: numberToHex(number),
            hash: zeroHash,
            // Twelve seconds per block, and block 1000 is now.
            timestamp: numberToHex(
              Math.floor(Date.now() / 1000) - (1000 - number) * 12
            ),
            baseFeePerGas: '0x1',
            transactions: [],
          };
        }
        case 'eth_blockNumber':
          return '0x3e8';
        case 'eth_getCode':
          return find(param, chainId) ? '0x60' : '0x';
        case 'eth_getTransactionCount':
          return '0x1';
        case 'eth_getBalance':
          return '0xde0b6b3a7640000';
        case 'eth_estimateGas':
        case 'eth_maxPriorityFeePerGas':
        case 'eth_gasPrice':
          return '0x5208';
        default:
          throw Object.assign(new Error(`Method not found: ${method}`), {
            code: -32601,
          });
      }
    };

  const provider = {
    request: makeRequest(),
    on: (event: string, listener: (value: string) => void) => {
      listeners[event] = listener;
    },
    removeListener: () => {},
  };
  const config = createConfig({
    chains: [mainnet, optimism, base],
    connectors: [
      injected({ target: { id: 'fake', name: 'Fake', provider: provider as any } }),
    ],
    multiInjectedProviderDiscovery: false,
    pollingInterval: 10,
    storage: null,
    transports: Object.fromEntries(
      [mainnet, optimism, base].map(({ id }) => [
        id,
        custom({ request: makeRequest(id) }, { retryCount: 0 }),
      ])
    ) as never,
  });
  if (connected) await connect(config, { connector: config.connectors[0] });

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const wrap = (children: React.ReactNode) => (
    <WagmiProvider config={config} reconnectOnMount={false}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
  const { rerender, unmount, container } = render(wrap(ui));
  return {
    sent,
    container,
    unmount,
    user: userEvent.setup(),
    rerender: (next: React.ReactNode) => rerender(wrap(next)),
  };
}
