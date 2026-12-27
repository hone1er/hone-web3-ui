import { cleanup, screen } from '@testing-library/react';
import { erc20Abi, numberToHex, parseAbi } from 'viem';
import { afterEach, expect, it, vi } from 'vitest';
import { buildMerkleClaims } from '../merkle';
import { account, setup, stranger } from '../test/harness';
import { MerkleClaim } from './MerkleClaim';

const [distributor, token] = [1, 2].map((n) => numberToHex(n, { size: 20 }));
const { merkleRoot, shards } = buildMerkleClaims([
  { address: account, amount: 1_250_500_000n },
  { address: stranger.address, amount: 5n },
]);
const abi = parseAbi([
  'function token() view returns (address)',
  'function merkleRoot() view returns (bytes32)',
  'function isClaimed(uint256 index) view returns (bool)',
  'function claim(uint256 index, address account, uint256 amount, bytes32[] merkleProof)',
]);

const makeContracts = ({ root = merkleRoot, isClaimed = false } = {}) => {
  const state = { isClaimed };
  return {
    [token]: { abi: erc20Abi, reads: { symbol: 'USDC', decimals: 6 } },
    [distributor]: {
      abi,
      reads: { token, merkleRoot: root, isClaimed: () => state.isClaimed },
      writes: { claim: () => void (state.isClaimed = true) },
    },
  };
};
const serve = (files: Record<string, unknown> = shards) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string | URL) => {
      const name = String(url).match(/\/claims\/(\w+)\.json$/)?.[1];
      const file = name && files[name];
      return new Response(JSON.stringify(file ?? null), { status: file ? 200 : 404 });
    })
  );

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('claims with the proof from the hosted files', async () => {
  serve();
  const onClaimed = vi.fn();
  const { user, sent } = await setup(
    <MerkleClaim distributor={distributor} claims='/claims' onClaimed={onClaimed} />,
    { contracts: makeContracts() }
  );
  await screen.findByText(/1,250\.5/);
  await user.click(await screen.findByRole('button', { name: 'Claim' }));
  await screen.findByText(/You've claimed this/);
  expect(sent[0].args.slice(0, 3)).toEqual([0n, account, 1_250_500_000n]);
  expect(onClaimed).toHaveBeenCalledWith({
    amount: 1_250_500_000n,
    hash: expect.any(String),
  });
});

it('shows an earlier claim instead of a button', async () => {
  serve();
  await setup(<MerkleClaim distributor={distributor} claims='/claims' />, {
    contracts: makeContracts({ isClaimed: true }),
  });
  await screen.findByText(/You've claimed this/);
  expect(screen.queryByRole('button', { name: 'Claim' })).toBeNull();
});

it("tells a wallet that isn't on the list", async () => {
  await setup(<MerkleClaim distributor={distributor} claims={() => null} />, {
    contracts: makeContracts(),
  });
  await screen.findByText(/nothing to claim/);
});

it("doesn't offer a claim that the contract would refuse", async () => {
  serve();
  await setup(<MerkleClaim distributor={distributor} claims='/claims' />, {
    contracts: makeContracts({ root: numberToHex(1, { size: 32 }) }),
  });
  await screen.findByText(/doesn't match the contract/);
  expect(screen.queryByRole('button', { name: 'Claim' })).toBeNull();
});

it("doesn't mistake a missing file for having nothing to claim", async () => {
  serve({});
  await setup(<MerkleClaim distributor={distributor} claims='/claims' />, {
    contracts: makeContracts(),
  });
  await screen.findByText("Couldn't load the list of claims.");
  expect(screen.queryByText(/nothing to claim/)).toBeNull();
});
