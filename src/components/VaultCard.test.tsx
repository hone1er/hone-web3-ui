import { cleanup, screen, waitFor } from '@testing-library/react';
import { erc20Abi, erc4626Abi, numberToHex } from 'viem';
import { afterEach, expect, it, vi } from 'vitest';
import { setup } from '../test/harness';
import { VaultCard } from './VaultCard';

const [vault, asset] = [1, 2].map((n) => numberToHex(n, { size: 20 }));
const usdc = (n: number) => BigInt(n * 1e6);
const share = 10n ** 18n;

/** Shares with 18 decimals that are worth 1.5 USDC each. */
const makeContracts = ({ shares = 0n, maxWithdraw = usdc(1000), reverts = false } = {}) => {
  const state = { shares, allowance: 0n };
  return {
    [asset]: {
      abi: erc20Abi,
      reads: {
        name: 'USD Coin',
        symbol: 'USDC',
        decimals: 6,
        balanceOf: usdc(500),
        allowance: () => state.allowance,
      },
      writes: {
        approve: (_: string, value: bigint) => void (state.allowance = value),
      },
    },
    [vault]: {
      abi: erc4626Abi,
      reads: {
        asset,
        name: 'Yield USDC',
        symbol: 'yUSDC',
        decimals: 18,
        totalAssets: usdc(1_000_000),
        convertToAssets: (value: bigint) => (value * usdc(1.5)) / share,
        previewDeposit: (value: bigint) => (value * share) / usdc(1.5),
        balanceOf: () => state.shares,
        maxDeposit: 2n ** 256n - 1n,
        maxWithdraw,
        withdraw: () => {
          if (reverts) throw new Error();
          return 1n;
        },
        redeem: usdc(1),
      },
      writes: {
        deposit: (value: bigint) => void (state.shares += (value * share) / usdc(1.5)),
        redeem: (value: bigint) => void (state.shares -= value),
      },
    },
  };
};

afterEach(cleanup);

it('approves and deposits, then shows the new position', async () => {
  const onSuccess = vi.fn();
  const { user, sent } = await setup(
    <VaultCard vault={vault} onSuccess={onSuccess} />,
    { contracts: makeContracts() }
  );
  await screen.findByText('Yield USDC');
  await screen.findByText('1.5 USDC');
  await user.type(screen.getByPlaceholderText('Enter amount'), '300');
  await user.click(await screen.findByRole('button', { name: /approve/i }));
  await waitFor(() =>
    expect(onSuccess).toHaveBeenCalledWith({ type: 'deposit', hash: expect.any(String) })
  );
  await screen.findByText('300 USDC');
  expect(sent.map((tx) => tx.functionName)).toEqual(['approve', 'deposit']);
});

it('redeems all shares, so that nothing is left behind', async () => {
  const { user, sent } = await setup(<VaultCard vault={vault} />, {
    contracts: makeContracts({ shares: 2n * share }),
  });
  await user.click(await screen.findByRole('button', { name: 'Withdraw' }));
  await user.click(await screen.findByRole('button', { name: 'All' }));
  const submit = await waitFor(() => {
    const button = screen.getAllByRole('button', { name: 'Withdraw' }).at(-1)!;
    expect((button as HTMLButtonElement).disabled).toBe(false);
    return button;
  });
  await user.click(submit);
  await screen.findByText('Withdrawal confirmed.');
  expect(sent).toMatchObject([{ functionName: 'redeem' }]);
  expect(sent[0].args[0]).toBe(2n * share);
});

it("doesn't send a withdrawal that would fail", async () => {
  const { user, sent } = await setup(<VaultCard vault={vault} />, {
    contracts: makeContracts({ shares: 2n * share, reverts: true }),
  });
  await user.click(await screen.findByRole('button', { name: 'Withdraw' }));
  await user.type(await screen.findByPlaceholderText('Enter amount'), '1');
  await waitFor(() => {
    const button = screen.getAllByRole('button', { name: 'Withdraw' }).at(-1)!;
    expect((button as HTMLButtonElement).disabled).toBe(true);
  });
  expect(sent).toHaveLength(0);
});

it("says when the address isn't a vault", async () => {
  await setup(<VaultCard vault={asset} />, { contracts: makeContracts() });
  await screen.findByText(/Is it an ERC-4626 vault\?/);
});
