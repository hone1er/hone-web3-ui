import { Address, Hex, Hash, PublicClient } from 'viem';

/** An ERC-20 token, with its contract address on each chain it can be sent on. */
type TipToken = {
    name: string;
    symbol: string;
    decimals: number;
    /** Contract addresses, keyed by chain id. */
    addresses: Record<number, Address>;
};
type BuiltInToken = 'USDC' | 'USDT' | 'DAI' | 'WETH' | 'POL';
/**
 * - `'native'`: the chain's own currency, such as ETH on Base or POL on Polygon.
 * - A token symbol: one of the tokens this package knows the addresses of.
 * - A `TipToken`: any other ERC-20.
 */
type TipCurrency = 'native' | BuiltInToken | TipToken;
/** A currency as it exists on one specific chain. */
type ChainCurrency = {
    id: string;
    name: string;
    symbol: string;
    decimals: number;
    /** Undefined for the chain's native currency. */
    address?: Address;
};

/** One wallet's claim. Plain JSON, so it can be hosted as a static file. */
type MerkleClaimEntry = {
    /** Position in the list, which the contract uses to mark claims as done. */
    index: number;
    /** In base units, as a decimal string. */
    amount: string;
    proof: Hex[];
};
/** Claims of the wallets whose addresses start the same, by lowercase address. */
type MerkleClaimShard = Record<string, MerkleClaimEntry>;
/** Name of the file an address is in: its first characters after `0x`. */
declare function getMerkleShardName(address: Address, length?: number): string;
/** Whether a claim belongs to the list the contract was deployed with. */
declare function verifyMerkleClaim(account: Address, { index, amount, proof }: MerkleClaimEntry, merkleRoot: Hex): boolean;
/**
 * Prepares an airdrop for Uniswap's MerkleDistributor: the root to deploy the
 * contract with, and the claims split into small files so a visitor only
 * downloads the part they could be in. Run it in a script, not in the browser.
 *
 * There's a file for every possible name, also if it's empty, so that a missing
 * file always means a mistake in the hosting.
 */
declare function buildMerkleClaims(entries: readonly {
    address: Address;
    amount: bigint;
}[], shardLength?: number): {
    merkleRoot: Hex;
    /** Sum of all amounts, which the contract has to hold. */
    total: bigint;
    /** Contents of each file, by name without extension. */
    shards: Record<string, MerkleClaimShard>;
};

/** Everything your server needs to collect the payments. Safe to store as JSON. */
type Subscription = {
    chainId: number;
    subscriber: Address;
    /** The account that's allowed to collect. */
    collector: Address;
    recipient: Address;
    token: Address;
    /** The most that can be collected per period, in base units. */
    amount: string;
    periodSeconds: number;
    /** Unix time in seconds. */
    startTime: number;
    /** Unix time in seconds. */
    expiresAt: number;
    /** The permission itself. Together with `delegationManager` it lets the collector take payments. */
    context: Hex;
    delegationManager: Address;
};

type SupporterTip = {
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
/**
 * Finds the tips an address received by searching a chain's events. Meant for a
 * server or a scheduled job: a long history takes many requests.
 *
 * Tips in the native currency are only found on chains with EIP-7708, from the
 * moment it was activated. Elsewhere plain transfers leave no event, and you
 * need an indexer for them.
 */
declare function fetchTips(client: PublicClient, { recipient, fromBlock, toBlock: toBlockOption, currencies: offeredCurrencies, maxBlockRange, }: {
    recipient: Address;
    fromBlock: bigint;
    /** Defaults to the latest block. */
    toBlock?: bigint;
    /** The same values as `TipDrawer`. Other tokens are ignored, as anyone can send worthless ones. */
    currencies?: readonly TipCurrency[];
    /** Most blocks to ask for at once. Many RPC providers have a limit. */
    maxBlockRange?: number;
}): Promise<SupporterTip[]>;
type Supporter = {
    address: Address;
    /** US dollars, over the tips that have a price. */
    totalUsd: number;
    tipCount: number;
};
/** Adds up tips per sender, highest first. Leaves out currencies without a price. */
declare function rankSupporters(tips: readonly SupporterTip[], tokenPrices: Record<string, number>): Supporter[];

/** What makes a ticket: the same values on the pass and on the scanner. */
type TicketEvent = {
    /** Name of the event. Part of what's signed, so a ticket shown for one event can't be used at another. */
    event: string;
    /** Address of the ERC-721 ticket contract. */
    contract: Address;
    chainId: number;
};
type Ticket = TicketEvent & {
    tokenId: bigint;
    owner: Address;
    /** Identifies this ticket at this event, to record that it was used. */
    key: string;
};
type TicketRejection = 'unreadable' | 'outdated' | 'expired' | 'invalid-signature' | 'not-owner';
type TicketCheck = {
    isValid: true;
    ticket: Ticket;
} | {
    isValid: false;
    reason: TicketRejection;
};
/**
 * Checks a scanned code: it was made just now, by a device the ticket's current
 * owner allowed, for this event. It doesn't know whether the ticket was used
 * before. Rejects if the network can't be reached.
 */
declare function verifyTicket(client: PublicClient | undefined, code: string, { event, contract, chainId, toleranceSeconds, now, }: TicketEvent & {
    /** How old a code may be. Leaves room for phones with a clock that's off. */
    toleranceSeconds?: number;
    /** Milliseconds, as in `Date.now()`. */
    now?: number;
}): Promise<TicketCheck>;

export { type BuiltInToken as B, type ChainCurrency as C, type MerkleClaimEntry as M, type Subscription as S, type TipCurrency as T, type SupporterTip as a, type Ticket as b, type MerkleClaimShard as c, type TipToken as d, type Supporter as e, type TicketCheck as f, type TicketEvent as g, type TicketRejection as h, buildMerkleClaims as i, fetchTips as j, getMerkleShardName as k, verifyTicket as l, rankSupporters as r, verifyMerkleClaim as v };
