import { cleanup, screen } from '@testing-library/react';
import { numberToHex } from 'viem';
import { afterEach, expect, it, vi } from 'vitest';
import { setup } from '../test/harness';
import type { SupporterTip } from '../tips';
import { SupporterWall } from './SupporterWall';

const now = Math.floor(Date.now() / 1000);
const tip = (from: number, amount: string, secondsAgo: number, symbol = 'USDC'): SupporterTip => ({
  from: numberToHex(from, { size: 20 }),
  amount,
  symbol,
  decimals: 6,
  timestamp: now - secondsAgo,
  chainId: 1,
  hash: numberToHex(secondsAgo, { size: 32 }),
});
const tips = [tip(1, '3000000', 7300), tip(2, '9000000', 90_000), tip(1, '4000000', 130)];

afterEach(cleanup);

it('lists the newest tips first, with a link to each', async () => {
  await setup(<SupporterWall tips={tips} limit={2} />);
  const items = screen.getAllByRole('listitem').map((item) => item.textContent);
  expect(items).toHaveLength(2);
  expect(items[0]).toMatch(/4 USDC.*2 minutes ago/);
  expect(items[1]).toMatch(/3 USDC.*2 hours ago/);
  expect(screen.getAllByRole('link')[0].getAttribute('href')).toBe(
    `https://etherscan.io/tx/${tips[2].hash}`
  );
});

it('ranks supporters by what they gave in total', async () => {
  const { user } = await setup(<SupporterWall tips={tips} tokenPrices={{ USDC: 1 }} />);
  await user.click(screen.getByRole('button', { name: 'Top' }));
  const items = screen.getAllByRole('listitem').map((item) => item.textContent);
  expect(items[0]).toMatch(/\$9\.00.*1 tip$/);
  expect(items[1]).toMatch(/\$7\.00.*2 tips$/);
});

it("doesn't offer a ranking without prices", async () => {
  await setup(<SupporterWall tips={tips} />);
  expect(screen.queryByRole('button', { name: 'Top' })).toBeNull();
});

it('can try again after the tips failed to load', async () => {
  const loadTips = vi
    .fn<() => Promise<SupporterTip[]>>()
    .mockRejectedValueOnce(new Error())
    .mockResolvedValue([]);
  const { user } = await setup(<SupporterWall loadTips={loadTips} />);
  await user.click(await screen.findByRole('button', { name: 'Try again' }));
  await screen.findByText('No tips yet. Be the first!');
});
