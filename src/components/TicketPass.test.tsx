import { act, cleanup, screen, waitFor } from '@testing-library/react';
import { erc721Abi, numberToHex } from 'viem';
import { afterEach, expect, it, vi } from 'vitest';
import { account, setup, stranger } from '../test/harness';
import * as tickets from '../tickets';
import { TicketPass } from './TicketPass';

const contract = numberToHex(1, { size: 20 });
const makeContracts = (owner: string = account) => ({
  [contract]: { abi: erc721Abi, reads: { ownerOf: owner } },
});
const pass = (props = {}) => (
  <TicketPass event='Hone Meetup' contract={contract} tokenId={42n} {...props} />
);

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('shows a code that the scanner accepts, and keeps changing it', async () => {
  const createCode = vi.spyOn(tickets, 'createTicketCode');
  const { user, unmount } = await setup(pass({ rotateSeconds: 0.05 }), {
    contracts: makeContracts(),
  });
  await user.click(await screen.findByRole('button', { name: 'Show my ticket' }));
  await screen.findByRole('img', { name: 'Ticket code for Hone Meetup' });
  const code = await createCode.mock.results[0].value;
  await expect(
    tickets.verifyTicket(
      { readContract: async () => account } as never,
      code,
      { event: 'Hone Meetup', contract, chainId: 1 }
    )
  ).resolves.toMatchObject({ isValid: true });

  await waitFor(() => expect(createCode.mock.calls.length).toBeGreaterThan(3));
  unmount();
  const { length } = createCode.mock.calls;
  await act(() => new Promise((resolve) => setTimeout(resolve, 120)));
  expect(createCode.mock.calls).toHaveLength(length);
});

it("doesn't show someone else's ticket", async () => {
  await setup(pass(), { contracts: makeContracts(stranger.address) });
  await screen.findByText("This ticket isn't in your connected wallet.");
  expect(screen.queryByRole('button')).toBeNull();
});

it('stops when the ticket expires', async () => {
  const { user } = await setup(
    pass({ rotateSeconds: 0.05, expiresAt: Math.ceil(Date.now() / 1000) + 1 }),
    { contracts: makeContracts() }
  );
  await user.click(await screen.findByRole('button', { name: 'Show my ticket' }));
  await screen.findByRole('img');
  await screen.findByText('This ticket has expired.', {}, { timeout: 3000 });
  expect(screen.queryByRole('img')).toBeNull();
});
