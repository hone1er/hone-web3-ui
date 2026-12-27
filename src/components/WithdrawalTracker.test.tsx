import { cleanup, screen, waitFor } from '@testing-library/react';
import { numberToHex, parseAbi } from 'viem';
import { base, mainnet, optimism } from 'viem/chains';
import * as opStack from 'viem/op-stack';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { setup, stranger } from '../test/harness';
import { WithdrawalTracker } from './WithdrawalTracker';

// What these do is up to the real portal contracts, which a fake can't imitate.
vi.mock('viem/op-stack', () => ({
  buildProveWithdrawal: vi.fn(async () => ({})),
  finalizeWithdrawal: vi.fn(),
  getGame: vi.fn(),
  getTimeToFinalize: vi.fn(),
  getTimeToProve: vi.fn(),
  getWithdrawalStatus: vi.fn(),
  getWithdrawals: vi.fn(),
  proveWithdrawal: vi.fn(),
  waitToProve: vi.fn(),
}));
const viem = vi.mocked(opStack);
const hash = numberToHex(1, { size: 32 });
const withdrawal = { withdrawalHash: numberToHex(7, { size: 32 }) };
const tracker = <WithdrawalTracker hash={hash} l2ChainId={optimism.id} />;

/** Goes from one status to the next when a transaction is sent. */
const options = (submitter?: string) => ({
  contracts: {
    [optimism.contracts.portal[mainnet.id].address]: {
      abi: parseAbi([
        'function numProofSubmitters(bytes32) view returns (uint256)',
        'function proofSubmitters(bytes32, uint256) view returns (address)',
      ]),
      reads: submitter
        ? { numProofSubmitters: 2n, proofSubmitters: (_: string, i: bigint) => i === 1n && submitter }
        : {},
    },
  },
  onRequest: (method: string) =>
    method === 'eth_getTransactionReceipt'
      ? {
          transactionHash: hash,
          status: '0x1',
          blockNumber: '0x64',
          logs: [],
          gasUsed: '0x1',
          cumulativeGasUsed: '0x1',
          effectiveGasPrice: '0x1',
        }
      : undefined,
});

beforeEach(() => {
  vi.clearAllMocks();
  viem.getWithdrawals.mockReturnValue([withdrawal] as never);
});
afterEach(cleanup);

it('tells how long to wait', async () => {
  viem.getWithdrawalStatus.mockResolvedValue('waiting-to-finalize');
  viem.getTimeToFinalize.mockResolvedValue({ seconds: 3 * 86_400 + 30 } as never);
  await setup(tracker, options());
  await screen.findByText(/Ready in about 3 days, around/);
  expect(screen.queryByRole('button')).toBeNull();
});

it('proves with the newest checkpoint, even between two blocks', async () => {
  viem.getWithdrawalStatus.mockResolvedValue('ready-to-prove');
  viem.waitToProve.mockResolvedValue({
    game: { metadata: '0x12', usesSuperRoots: true },
    output: { l2BlockNumber: 1n },
  } as never);
  const now = Math.floor(Date.now() / 1000);
  // Block 990 of the fake chain was 120 seconds ago, and 989 was 132 ago.
  viem.getGame.mockResolvedValue({
    index: 5n,
    rootClaim: '0x56',
    timestamp: 9n,
    l2BlockNumber: BigInt(now - 125),
  } as never);
  viem.proveWithdrawal.mockImplementation(async () => {
    viem.getWithdrawalStatus.mockResolvedValue('waiting-to-finalize');
    return hash;
  });
  viem.getTimeToFinalize.mockResolvedValue({ seconds: 604_800 } as never);

  const { user } = await setup(tracker, options());
  await user.click(await screen.findByRole('button', { name: 'Prove withdrawal' }));
  await screen.findByText(/Gives time to catch fraud/);
  expect(viem.buildProveWithdrawal.mock.calls[0][1]).toMatchObject({
    output: { l2BlockNumber: 989n, outputIndex: 5n, outputRoot: '0x56' },
  });
});

it("explains an RPC that can't give proofs", async () => {
  viem.getWithdrawalStatus.mockResolvedValue('ready-to-prove');
  viem.waitToProve.mockResolvedValue({ game: { metadata: '0x' }, output: {} } as never);
  viem.buildProveWithdrawal.mockRejectedValueOnce(new Error('proof window'));
  const { user } = await setup(tracker, options());
  await user.click(await screen.findByRole('button', { name: 'Prove withdrawal' }));
  await screen.findByText(/Couldn't get proof of the withdrawal from OP Mainnet/);
});

it.each([
  ["someone else's proof", stranger.address, stranger.address],
  ['an older portal', undefined, undefined],
])('finishes with %s', async (_, submitter, expected) => {
  viem.getWithdrawalStatus.mockResolvedValue('ready-to-finalize');
  viem.finalizeWithdrawal.mockImplementation(async () => {
    viem.getWithdrawalStatus.mockResolvedValue('finalized');
    return hash;
  });
  const { user } = await setup(tracker, options(submitter));
  await user.click(await screen.findByRole('button', { name: 'Finish withdrawal' }));
  await screen.findByText('The withdrawal is complete.');
  expect(viem.finalizeWithdrawal.mock.calls[0][1]).toMatchObject({
    withdrawal,
    proofSubmitter: expected,
  });
});

it('recognizes a transaction that is something else', async () => {
  viem.getWithdrawals.mockReturnValue([]);
  await setup(tracker, options());
  await screen.findByText("This transaction isn't a withdrawal.");
});

it.each([
  [mainnet.id, "Withdrawals from Ethereum can't be tracked here."],
  [137, "This app isn't connected to one of the networks."],
])('refuses chain %s', async (l2ChainId, message) => {
  await setup(<WithdrawalTracker hash={hash} l2ChainId={l2ChainId} />, options());
  await waitFor(() => screen.getByText(message));
  expect(base.id).not.toBe(l2ChainId);
});
