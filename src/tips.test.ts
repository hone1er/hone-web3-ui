import {
  createPublicClient,
  custom,
  encodeAbiParameters,
  encodeEventTopics,
  erc20Abi,
  numberToHex,
  type Address,
} from 'viem';
import { mainnet } from 'viem/chains';
import { expect, it } from 'vitest';
import { fetchTips, rankSupporters, type SupporterTip } from './tips';

const [me, ada, bo] = [1, 2, 3].map((n) => numberToHex(n, { size: 20 }));
const usdc = '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48';
const native = '0xfffffffffffffffffffffffffffffffffffffffe';

const makeLog = (
  address: Address,
  from: Address,
  value: bigint,
  block: number,
  blockTimestamp?: number
) => ({
  address,
  topics: encodeEventTopics({
    abi: erc20Abi,
    eventName: 'Transfer',
    args: { from, to: me },
  }),
  data: encodeAbiParameters([{ type: 'uint256' }], [value]),
  blockNumber: numberToHex(block),
  blockTimestamp: blockTimestamp && numberToHex(blockTimestamp),
  transactionHash: numberToHex(block, { size: 32 }),
  logIndex: '0x0',
  transactionIndex: '0x0',
  blockHash: numberToHex(block, { size: 32 }),
  removed: false,
});

it('reads tips in chunks, and asks for the time only when the log lacks it', async () => {
  const ranges: number[][] = [];
  const blocks: number[] = [];
  const logs = [
    makeLog(usdc, ada, 5_000_000n, 10, 111),
    makeLog(usdc, bo, 0n, 11, 112),
    makeLog(native, bo, 10n ** 18n, 25),
  ];
  const client = createPublicClient({
    chain: mainnet,
    transport: custom({
      request: async ({ method, params }) => {
        if (method === 'eth_getBlockByNumber') {
          blocks.push(Number(params[0]));
          return { number: params[0], timestamp: '0xde', transactions: [] };
        }
        const [{ fromBlock, toBlock, address }] = params;
        expect(address).toContain(native);
        const [from, to] = [Number(fromBlock), Number(toBlock)];
        ranges.push([from, to]);
        return logs.filter(
          ({ blockNumber }) => +blockNumber >= from && +blockNumber <= to
        );
      },
    }),
  });
  const tips = await fetchTips(client, {
    recipient: me,
    fromBlock: 1n,
    toBlock: 25n,
    maxBlockRange: 10,
  });
  expect(ranges).toEqual([[1, 10], [11, 20], [21, 25]]);
  expect(blocks).toEqual([25]);
  expect(tips).toMatchObject([
    { amount: 5_000_000n, symbol: 'USDC', decimals: 6, timestamp: 111 },
    { amount: 10n ** 18n, symbol: 'ETH', decimals: 18, timestamp: 222 },
  ]);
});

it('ranks by value and skips currencies without a price', () => {
  const tip = (from: Address, amount: bigint | string, symbol: string, decimals: number) =>
    ({ from, amount, symbol, decimals, timestamp: 1, chainId: 1, hash: '0x' }) as SupporterTip;
  expect(
    rankSupporters(
      [
        tip(ada, '5000000', 'USDC', 6),
        tip(bo, 10n ** 16n, 'ETH', 18),
        tip(ada, 1_000_000n, 'USDC', 6),
        tip(bo, 10n ** 30n, 'SCAM', 18),
      ],
      { USDC: 1, ETH: 3000 }
    )
  ).toEqual([
    { address: bo, totalUsd: 30, tipCount: 1 },
    { address: ada, totalUsd: 6, tipCount: 2 },
  ]);
});
