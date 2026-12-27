import { cleanup, screen } from '@testing-library/react';
import { erc721Abi, numberToHex } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { account, setup, wallet } from '../test/harness';
import { createTicketCode, formatTicketMessage } from '../tickets';
import { TicketScanner } from './TicketScanner';

const contract = numberToHex(1, { size: 20 });
const device = privateKeyToAccount(`0x${'33'.repeat(32)}`);
const contracts = { [contract]: { abi: erc721Abi, reads: { ownerOf: account } } };
const makeCode = async (event = 'Hone Meetup') => {
  const ticket = { tokenId: 42n, expiresAt: Math.floor(Date.now() / 1000) + 60 };
  const ownerSignature = await wallet.signMessage({
    message: formatTicketMessage({
      ...ticket,
      event,
      contract,
      chainId: 1,
      deviceKey: device.address,
    }),
  });
  return createTicketCode({ ...ticket, owner: account, ownerSignature, device });
};
const scanner = (props = {}) => (
  <TicketScanner event='Hone Meetup' contract={contract} {...props} />
);
type User = Awaited<ReturnType<typeof setup>>['user'];
const scan = async (user: User, code: string) => {
  const next = screen.queryByRole('button', { name: 'Scan next' });
  if (next) await user.click(next);
  // What a handheld scanner does: type the code and press Enter.
  await user.click(screen.getByLabelText('Ticket code'));
  await user.paste(code);
  await user.keyboard('{Enter}');
};

beforeEach(() => localStorage.clear());
afterEach(cleanup);

it('admits a ticket once, without a wallet, even after a reload', async () => {
  const onAdmitted = vi.fn();
  const first = await setup(scanner({ onAdmitted }), { contracts, connected: false });
  await scan(first.user, await makeCode());
  await screen.findByText('Admit');
  expect(onAdmitted).toHaveBeenCalledWith(
    expect.objectContaining({ tokenId: 42n, owner: account })
  );
  await scan(first.user, await makeCode());
  await screen.findByText('This ticket was already used.');
  cleanup();

  const second = await setup(scanner({ onAdmitted }), { contracts, connected: false });
  await scan(second.user, await makeCode());
  await screen.findByText('This ticket was already used.');
  expect(onAdmitted).toHaveBeenCalledOnce();
});

it('uses a shared record for several doors', async () => {
  const used = new Set<string>();
  const checkIn = vi.fn(async ({ key }: { key: string }) => !used.has(key) && !!used.add(key));
  const { user } = await setup(scanner({ checkIn }), { contracts });
  await scan(user, await makeCode());
  await screen.findByText('Admit');
  await scan(user, await makeCode());
  await screen.findByText('This ticket was already used.');
});

it("doesn't admit anyone when the ticket can't be recorded", async () => {
  const onAdmitted = vi.fn();
  const checkIn = () => Promise.reject(new Error('offline'));
  const { user } = await setup(scanner({ checkIn, onAdmitted }), { contracts });
  await scan(user, await makeCode());
  await screen.findByText('Not checked');
  expect(screen.queryByText('Admit')).toBeNull();
  expect(onAdmitted).not.toHaveBeenCalled();
});

it('refuses other codes without recording them', async () => {
  const checkIn = vi.fn(() => true);
  const { user } = await setup(scanner({ checkIn }), { contracts });
  await scan(user, 'https://example.com');
  await screen.findByText("This isn't a ticket code.");
  await scan(user, await makeCode('Other event'));
  await screen.findByText(/for another event/);
  expect(checkIn).not.toHaveBeenCalled();
});

it('explains a camera that is blocked', async () => {
  const getUserMedia = vi
    .fn()
    .mockRejectedValue(Object.assign(new Error(), { name: 'NotAllowedError' }));
  Object.defineProperty(navigator, 'mediaDevices', {
    value: { getUserMedia },
    configurable: true,
  });
  const { user } = await setup(scanner(), { contracts });
  await user.click(screen.getByRole('button', { name: 'Start camera' }));
  await screen.findByText(/Allow camera access/);
  screen.getByRole('button', { name: 'Start camera' });
});
