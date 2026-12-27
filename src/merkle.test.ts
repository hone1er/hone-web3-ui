import { concat, encodePacked, keccak256, numberToHex, type Hex } from 'viem';
import { expect, it } from 'vitest';
import { buildMerkleClaims, getMerkleShardName, verifyMerkleClaim } from './merkle';

const address = (n: number) => numberToHex(n, { size: 20 });
const claimOf = (shards: ReturnType<typeof buildMerkleClaims>['shards'], n: number) =>
  shards[getMerkleShardName(address(n))][address(n)];

it.each([1, 2, 3, 5, 8, 33])('gives each of %s wallets a valid proof', (count) => {
  const entries = Array.from({ length: count }, (_, i) => ({
    address: address(i + 1),
    amount: BigInt(i + 1),
  }));
  const { merkleRoot, total, shards } = buildMerkleClaims(entries);
  expect(total).toBe(BigInt((count * (count + 1)) / 2));
  expect(Object.keys(shards)).toHaveLength(256);
  for (const { address: owner, amount } of entries) {
    const claim = claimOf(shards, Number(owner));
    expect(claim.amount).toBe(String(amount));
    expect(verifyMerkleClaim(owner, claim, merkleRoot)).toBe(true);
    expect(
      verifyMerkleClaim(owner, { ...claim, amount: String(amount + 1n) }, merkleRoot)
    ).toBe(false);
  }
});

it('hashes the way MerkleDistributor does', () => {
  const leaf = (index: bigint, n: number, amount: bigint) =>
    keccak256(
      encodePacked(['uint256', 'address', 'uint256'], [index, address(n), amount])
    );
  const pair: [Hex, Hex] = [leaf(0n, 1, 10n), leaf(1n, 2, 20n)];
  pair.sort((a, b) => (BigInt(a) < BigInt(b) ? -1 : 1));
  const { merkleRoot } = buildMerkleClaims([
    { address: address(1), amount: 10n },
    { address: address(2), amount: 20n },
  ]);
  expect(merkleRoot).toBe(keccak256(concat(pair)));
});

it('refuses lists that would lose someone tokens', () => {
  const entry = { address: address(1), amount: 1n };
  expect(() => buildMerkleClaims([])).toThrow('no claims');
  expect(() => buildMerkleClaims([entry, entry])).toThrow('listed twice');
  expect(() => buildMerkleClaims([{ ...entry, amount: 0n }])).toThrow('positive');
});
