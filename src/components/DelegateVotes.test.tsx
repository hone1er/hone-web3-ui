import { cleanup, screen, waitFor } from '@testing-library/react';
import { numberToHex, parseAbi } from 'viem';
import { afterEach, expect, it, vi } from 'vitest';
import { account, setup, stranger } from '../test/harness';
import { DelegateVotes } from './DelegateVotes';

const token = numberToHex(1, { size: 20 });
const unit = 10n ** 18n;
const abi = parseAbi([
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function balanceOf(address) view returns (uint256)',
  'function delegates(address) view returns (address)',
  'function getVotes(address) view returns (uint256)',
  'function getCurrentVotes(address) view returns (uint96)',
  'function delegate(address)',
]);

const makeContracts = (votesFunction = 'getVotes') => {
  const state = { delegate: numberToHex(0, { size: 20 }) as string };
  return {
    [token]: {
      abi,
      reads: {
        symbol: 'HONE',
        decimals: 18,
        balanceOf: 25_000n * unit,
        delegates: () => state.delegate,
        [votesFunction]: () => (state.delegate === account ? 25_000n * unit : 0n),
      },
      writes: { delegate: (to: string) => void (state.delegate = to) },
    },
  };
};

afterEach(cleanup);

it.each(['getVotes', 'getCurrentVotes'])(
  'activates votes by delegating to yourself (%s)',
  async (votesFunction) => {
    const onDelegated = vi.fn();
    const { user } = await setup(
      <DelegateVotes token={token} onDelegated={onDelegated} />,
      { contracts: makeContracts(votesFunction) }
    );
    await screen.findByText(/doesn't count in votes yet/);
    await user.click(screen.getByRole('button', { name: 'Delegate to myself' }));
    await screen.findByText('yourself');
    await screen.findByText('Delegation confirmed.');
    expect(screen.queryByRole('button', { name: 'Delegate to myself' })).toBeNull();
    expect(onDelegated).toHaveBeenCalledWith({
      delegate: account,
      hash: expect.any(String),
    });
  }
);

it('delegates to a suggestion or a typed address', async () => {
  const ada = numberToHex(7, { size: 20 });
  const { user, sent } = await setup(
    <DelegateVotes token={token} delegates={[{ address: ada, name: 'Ada' }]} />,
    { contracts: makeContracts() }
  );
  await user.click(await screen.findByRole('button', { name: 'Choose someone else' }));
  await user.click(screen.getByRole('button', { name: 'Delegate to Ada' }));
  await screen.findByText('Delegation confirmed.');

  await user.click(screen.getByRole('button', { name: 'Choose someone else' }));
  await user.type(screen.getByLabelText('Address or ENS name'), stranger.address);
  const submit = screen.getByRole<HTMLButtonElement>('button', { name: 'Delegate' });
  await waitFor(() => expect(submit.disabled).toBe(false));
  await user.click(submit);
  await waitFor(() => expect(sent).toHaveLength(2));
  expect(sent.map((tx) => tx.args[0])).toEqual([ada, stranger.address]);
});

it("says when the token doesn't have votes", async () => {
  const { [token]: contract } = makeContracts();
  const { symbol, decimals, balanceOf } = contract.reads;
  await setup(<DelegateVotes token={token} />, {
    contracts: { [token]: { abi, reads: { symbol, decimals, balanceOf } } },
  });
  await screen.findByText(/Couldn't read votes/);
});
