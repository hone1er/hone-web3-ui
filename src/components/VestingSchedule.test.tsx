import { cleanup, screen } from '@testing-library/react';
import { erc20Abi, numberToHex, parseAbi } from 'viem';
import { afterEach, expect, it, vi } from 'vitest';
import { account, setup } from '../test/harness';
import { VestingSchedule } from './VestingSchedule';

const [vesting, token] = [1, 2].map((n) => numberToHex(n, { size: 20 }));
const abi = parseAbi([
  'function start() view returns (uint256)',
  'function duration() view returns (uint256)',
  'function end() view returns (uint256)',
  'function owner() view returns (address)',
  'function released(address token) view returns (uint256)',
  'function releasable(address token) view returns (uint256)',
  'function vestedAmount(address token, uint64 timestamp) view returns (uint256)',
  'function release(address token)',
]);
const unit = 10n ** 18n;
const now = BigInt(Math.floor(Date.now() / 1000));

const makeContracts = () => {
  const state = { released: 0n };
  // 1,000 tokens over 1,000 days, 250 days ago.
  const start = now - 250n * 86_400n;
  const duration = 1000n * 86_400n;
  const total = 1000n * unit;
  return {
    [token]: {
      abi: erc20Abi,
      reads: { symbol: 'HONE', decimals: 18, balanceOf: () => total - state.released },
    },
    [vesting]: {
      abi,
      reads: {
        start,
        duration,
        end: start + duration,
        owner: account,
        released: () => state.released,
        releasable: () => 250n * unit - state.released,
        vestedAmount: (_: string, time: bigint) =>
          time < start ? 0n : time > start + duration ? total : (total * (time - start)) / duration,
      },
      writes: { release: () => void (state.released = 250n * unit) },
    },
  };
};

afterEach(cleanup);

it("shows what's unlocked and releases it", async () => {
  const onReleased = vi.fn();
  const { user, sent } = await setup(
    <VestingSchedule vestingWallet={vesting} token={token} onReleased={onReleased} />,
    { contracts: makeContracts() }
  );
  await user.click(await screen.findByRole('button', { name: 'Release 250 HONE' }));
  await screen.findByRole('button', { name: 'Nothing to release yet' });
  expect(screen.getByText('Still locked').parentElement?.textContent).toMatch(/750 HONE/);
  expect(sent).toMatchObject([{ functionName: 'release' }]);
  expect(onReleased).toHaveBeenCalledOnce();
});

it('offers the chart as a table too', async () => {
  await setup(<VestingSchedule vestingWallet={vesting} token={token} />, {
    contracts: makeContracts(),
  });
  await screen.findByText('Show as table');
  expect(screen.getAllByRole('row', { hidden: true }).length).toBeGreaterThan(20);
});

it("says when the address isn't a vesting wallet", async () => {
  await setup(<VestingSchedule vestingWallet={token} />, { contracts: makeContracts() });
  await screen.findByText(/Couldn't read a vesting schedule/);
});
