import {
  concat,
  encodePacked,
  getAddress,
  keccak256,
  type Address,
  type Hex,
} from 'viem';

/** One wallet's claim. Plain JSON, so it can be hosted as a static file. */
export type MerkleClaimEntry = {
  /** Position in the list, which the contract uses to mark claims as done. */
  index: number;
  /** In base units, as a decimal string. */
  amount: string;
  proof: Hex[];
};

/** Claims of the wallets whose addresses start the same, by lowercase address. */
export type MerkleClaimShard = Record<string, MerkleClaimEntry>;

const hashPair = (a: Hex, b: Hex) =>
  keccak256(BigInt(a) < BigInt(b) ? concat([a, b]) : concat([b, a]));

const hashLeaf = (index: number, account: Address, amount: bigint) =>
  keccak256(
    encodePacked(
      ['uint256', 'address', 'uint256'],
      [BigInt(index), account, amount]
    )
  );

/** Name of the file an address is in: its first characters after `0x`. */
export function getMerkleShardName(address: Address, length = 2): string {
  return address.slice(2, 2 + length).toLowerCase();
}

/** Whether a claim belongs to the list the contract was deployed with. */
export function verifyMerkleClaim(
  account: Address,
  { index, amount, proof }: MerkleClaimEntry,
  merkleRoot: Hex
): boolean {
  try {
    const root = proof.reduce(hashPair, hashLeaf(index, account, BigInt(amount)));
    return root === merkleRoot.toLowerCase();
  } catch {
    return false;
  }
}

/**
 * Prepares an airdrop for Uniswap's MerkleDistributor: the root to deploy the
 * contract with, and the claims split into small files so a visitor only
 * downloads the part they could be in. Run it in a script, not in the browser.
 *
 * There's a file for every possible name, also if it's empty, so that a missing
 * file always means a mistake in the hosting.
 */
export function buildMerkleClaims(
  entries: readonly { address: Address; amount: bigint }[],
  shardLength = 2
): {
  merkleRoot: Hex;
  /** Sum of all amounts, which the contract has to hold. */
  total: bigint;
  /** Contents of each file, by name without extension. */
  shards: Record<string, MerkleClaimShard>;
} {
  if (!entries.length) throw new Error('There are no claims to build.');

  const seen = new Set<string>();
  const leaves = entries.map(({ address, amount }, index) => {
    const account = getAddress(address);
    if (seen.has(account)) throw new Error(`${account} is listed twice.`);
    if (amount <= 0n) throw new Error(`The amount for ${account} isn't positive.`);
    seen.add(account);
    return hashLeaf(index, account, amount);
  });

  const layers: Hex[][] = [leaves];
  while (layers[layers.length - 1].length > 1) {
    const layer = layers[layers.length - 1];
    const next: Hex[] = [];
    for (let i = 0; i < layer.length; i += 2) {
      // A node without a sibling moves up as it is.
      next.push(i + 1 < layer.length ? hashPair(layer[i], layer[i + 1]) : layer[i]);
    }
    layers.push(next);
  }

  const shards: Record<string, MerkleClaimShard> = {};
  for (let i = 0; i < 16 ** shardLength; i++) {
    shards[i.toString(16).padStart(shardLength, '0')] = {};
  }
  entries.forEach(({ address, amount }, index) => {
    const proof: Hex[] = [];
    let position = index;
    for (const layer of layers.slice(0, -1)) {
      const sibling = layer[position ^ 1];
      if (sibling) proof.push(sibling);
      position >>= 1;
    }
    shards[getMerkleShardName(address, shardLength)][address.toLowerCase()] = {
      index,
      amount: amount.toString(),
      proof,
    };
  });

  return {
    merkleRoot: layers[layers.length - 1][0],
    total: entries.reduce((sum, { amount }) => sum + amount, 0n),
    shards,
  };
}
