import { parseAbiItem, type Address, type Hash, type PublicClient } from 'viem';
import {
  defaultCurrencies,
  getChainCurrencies,
  type TipCurrency,
} from './currencies';

export type SupporterTip = {
  from: Address;
  /** In base units. A decimal string also works, since JSON has no bigint. */
  amount: bigint | string;
  symbol: string;
  decimals: number;
  /** Unix time in seconds. */
  timestamp: number;
  chainId: number;
  hash: Hash;
  /** Tells apart several tips in one transaction. */
  logIndex?: number;
};

const transferEvent = parseAbiItem(
  'event Transfer(address indexed from, address indexed to, uint256 value)'
);

/** Emits a `Transfer` event for plain ETH transfers on chains with EIP-7708. */
const nativeTransferAddress = '0xfffffffffffffffffffffffffffffffffffffffe';

/**
 * Finds the tips an address received by searching a chain's events. Meant for a
 * server or a scheduled job: a long history takes many requests.
 *
 * Tips in the native currency are only found on chains with EIP-7708, from the
 * moment it was activated. Elsewhere plain transfers leave no event, and you
 * need an indexer for them.
 */
export async function fetchTips(
  client: PublicClient,
  {
    recipient,
    fromBlock,
    toBlock: toBlockOption,
    currencies: offeredCurrencies = defaultCurrencies,
    maxBlockRange = 10_000,
  }: {
    recipient: Address;
    fromBlock: bigint;
    /** Defaults to the latest block. */
    toBlock?: bigint;
    /** The same values as `TipDrawer`. Other tokens are ignored, as anyone can send worthless ones. */
    currencies?: readonly TipCurrency[];
    /** Most blocks to ask for at once. Many RPC providers have a limit. */
    maxBlockRange?: number;
  }
): Promise<SupporterTip[]> {
  if (!client.chain) throw new Error('The client needs a chain.');
  const chain = client.chain;
  const currencies = new Map(
    getChainCurrencies(chain, offeredCurrencies).map((currency) => [
      (currency.address ?? nativeTransferAddress).toLowerCase(),
      currency,
    ])
  );
  if (!currencies.size) return [];

  const toBlock = toBlockOption ?? (await client.getBlockNumber());
  const step = BigInt(maxBlockRange);
  const timestamps = new Map<bigint, number>();
  const tips: SupporterTip[] = [];

  for (let start = fromBlock; start <= toBlock; start += step) {
    const last = start + step - 1n;
    const logs = await client.getLogs({
      address: [...currencies.keys()] as Address[],
      event: transferEvent,
      args: { to: recipient },
      fromBlock: start,
      toBlock: last < toBlock ? last : toBlock,
      strict: true,
    });
    for (const log of logs) {
      const currency = currencies.get(log.address.toLowerCase());
      if (!currency || !log.args.value) continue;
      // Not every RPC includes the time in the log itself.
      const { blockTimestamp } = log as { blockTimestamp?: bigint | string };
      let timestamp = blockTimestamp
        ? Number(blockTimestamp)
        : timestamps.get(log.blockNumber);
      if (timestamp === undefined) {
        const block = await client.getBlock({ blockNumber: log.blockNumber });
        timestamp = Number(block.timestamp);
        timestamps.set(log.blockNumber, timestamp);
      }
      tips.push({
        from: log.args.from,
        amount: log.args.value,
        symbol: currency.symbol,
        decimals: currency.decimals,
        timestamp,
        chainId: chain.id,
        hash: log.transactionHash,
        logIndex: log.logIndex,
      });
    }
  }
  return tips;
}

export type Supporter = {
  address: Address;
  /** US dollars, over the tips that have a price. */
  totalUsd: number;
  tipCount: number;
};

/** Adds up tips per sender, highest first. Leaves out currencies without a price. */
export function rankSupporters(
  tips: readonly SupporterTip[],
  tokenPrices: Record<string, number>
): Supporter[] {
  const supporters = new Map<string, Supporter>();
  for (const { from, amount, symbol, decimals } of tips) {
    const price = tokenPrices[symbol];
    if (price === undefined) continue;
    const key = from.toLowerCase();
    const supporter = supporters.get(key) ?? {
      address: from,
      totalUsd: 0,
      tipCount: 0,
    };
    supporter.totalUsd += (Number(amount) / 10 ** decimals) * price;
    supporter.tipCount++;
    supporters.set(key, supporter);
  }
  return [...supporters.values()].sort((a, b) => b.totalUsd - a.totalUsd);
}
