import { cleanup, screen } from '@testing-library/react';
import { erc20Abi, numberToHex, parseAbi } from 'viem';
import { afterEach, expect, it, vi } from 'vitest';
import { setup } from '../test/harness';
import { ProposalCard } from './ProposalCard';

const [governor, token] = [1, 2].map((n) => numberToHex(n, { size: 20 }));
const unit = 10n ** 18n;
const abi = parseAbi([
  'function state(uint256) view returns (uint8)',
  'function proposalSnapshot(uint256) view returns (uint256)',
  'function proposalDeadline(uint256) view returns (uint256)',
  'function proposalVotes(uint256) view returns (uint256, uint256, uint256)',
  'function quorum(uint256) view returns (uint256)',
  'function hasVoted(uint256, address) view returns (bool)',
  'function getVotes(address, uint256) view returns (uint256)',
  'function token() view returns (address)',
  'function COUNTING_MODE() view returns (string)',
  'function CLOCK_MODE() view returns (string)',
  'function castVote(uint256, uint8) returns (uint256)',
  'function castVoteWithReason(uint256, uint8, string) returns (uint256)',
]);

const makeContracts = (reads: Record<string, unknown> = {}) => {
  const votes = [100n * unit, 300n * unit, 0n];
  const state = { hasVoted: false };
  const cast = (_: bigint, support: number) => {
    votes[support] += 200n * unit;
    state.hasVoted = true;
  };
  return {
    [token]: { abi: erc20Abi, reads: { decimals: 18 } },
    [governor]: {
      abi,
      reads: {
        state: 1,
        // The fake chain is at block 1000, with a block every 12 seconds.
        proposalSnapshot: 900n,
        proposalDeadline: 1602n,
        proposalVotes: () => votes,
        quorum: 1000n * unit,
        hasVoted: () => state.hasVoted,
        getVotes: 200n * unit,
        token,
        COUNTING_MODE: 'support=bravo&quorum=for,abstain',
        CLOCK_MODE: 'mode=blocknumber&from=default',
        ...reads,
      },
      writes: { castVote: cast, castVoteWithReason: cast },
    },
  };
};
const card = <ProposalCard governor={governor} proposalId={7n} title='Fund docs' />;

afterEach(cleanup);

it('shows the votes, quorum and time left', async () => {
  await setup(card, { contracts: makeContracts() });
  await screen.findByText('75%');
  await screen.findByText('25%');
  // Votes against don't count towards the quorum.
  await screen.findByText('300 of 1,000');
  await screen.findByText('Voting ends in about 2 hours');
});

it('votes, with a reason if there is one', async () => {
  const onVoted = vi.fn();
  const { user, sent } = await setup(
    <ProposalCard governor={governor} proposalId={7n} title='Fund docs' onVoted={onVoted} />,
    { contracts: makeContracts() }
  );
  await user.type(await screen.findByLabelText(/Reason/), ' Docs matter ');
  await user.click(screen.getByRole('button', { name: 'For' }));
  await screen.findByText('You voted For.');
  await screen.findByText('83.3%');
  expect(sent).toMatchObject([
    { functionName: 'castVoteWithReason', args: [7n, 1, 'Docs matter'] },
  ]);
  expect(onVoted).toHaveBeenCalledWith({ vote: 'for', hash: expect.any(String) });
  expect(screen.queryByRole('button', { name: 'For' })).toBeNull();
});

it('uses the plain vote without a reason', async () => {
  const { user, sent } = await setup(card, { contracts: makeContracts() });
  await user.click(await screen.findByRole('button', { name: 'Against' }));
  await screen.findByText('You voted Against.');
  expect(sent).toMatchObject([{ functionName: 'castVote', args: [7n, 0] }]);
});

it.each([
  ['someone without votes', { getVotes: 0n }, /You have no votes/],
  ['a repeat voter', { hasVoted: true }, "You've voted on this proposal."],
  ['another voting system', { COUNTING_MODE: 'support=fractional' }, /isn't supported/],
])("doesn't let %s vote", async (_, reads, message) => {
  await setup(card, { contracts: makeContracts(reads) });
  await screen.findByText(message);
  expect(screen.queryByRole('button', { name: 'For' })).toBeNull();
});

it('reads exact times from governors that use timestamps', async () => {
  const start = BigInt(Math.floor(Date.now() / 1000) + 2 * 86_400 + 60);
  await setup(card, {
    contracts: makeContracts({
      state: 0,
      proposalSnapshot: start,
      proposalDeadline: start + 1000n,
      CLOCK_MODE: 'mode=timestamp',
      quorum: undefined,
    }),
  });
  await screen.findByText('Voting starts in 2 days');
});

it("says when the proposal doesn't exist, without a date", async () => {
  await setup(card, {
    contracts: makeContracts({ state: undefined, proposalDeadline: 0n }),
  });
  await screen.findByText(/Couldn't find this proposal/);
  expect(screen.queryByText(/Voting ended/)).toBeNull();
});
