import {
  createPublicClient,
  custom,
  encodeAbiParameters,
  numberToHex,
  type Address,
} from 'viem';
import { mainnet } from 'viem/chains';
import { privateKeyToAccount } from 'viem/accounts';
import { expect, it } from 'vitest';
import { createTicketCode, formatTicketMessage, verifyTicket } from './tickets';

const owner = privateKeyToAccount(`0x${'11'.repeat(32)}`);
const thief = privateKeyToAccount(`0x${'22'.repeat(32)}`);
const device = privateKeyToAccount(`0x${'33'.repeat(32)}`);
const event = {
  event: 'Hone Meetup',
  contract: numberToHex(5, { size: 20 }),
  chainId: 1,
};
const now = 1_800_000_000_000;
const expiresAt = now / 1000 + 3600;

const makeClient = (currentOwner: Address | 'reverts' | 'offline') =>
  createPublicClient({
    chain: mainnet,
    transport: custom(
      {
        request: async ({ method }) => {
          if (currentOwner === 'offline') throw new Error('offline');
          if (method === 'eth_getCode') return '0x';
          if (currentOwner === 'reverts') {
            throw Object.assign(new Error('execution reverted'), { code: 3 });
          }
          return encodeAbiParameters([{ type: 'address' }], [currentOwner]);
        },
      },
      { retryCount: 0 }
    ),
  });
const client = makeClient(owner.address);

const makeCode = async ({ signer = owner, tokenId = 42n, forEvent = event } = {}) =>
  createTicketCode({
    tokenId,
    owner: owner.address,
    expiresAt,
    device,
    now,
    ownerSignature: await signer.signMessage({
      message: formatTicketMessage({
        ...forEvent,
        tokenId,
        deviceKey: device.address,
        expiresAt,
      }),
    }),
  });

it('accepts a fresh code from the owner', async () => {
  const check = await verifyTicket(client, await makeCode(), { ...event, now });
  expect(check).toMatchObject({
    isValid: true,
    ticket: { tokenId: 42n, owner: owner.address },
  });
});

it('refuses a screenshot once the code is out of date', async () => {
  const code = await makeCode();
  const at = (seconds: number) =>
    verifyTicket(client, code, { ...event, now: now + seconds * 1000 });
  expect((await at(40)).isValid).toBe(true);
  expect(await at(50)).toEqual({ isValid: false, reason: 'outdated' });
  expect(await at(-50)).toEqual({ isValid: false, reason: 'outdated' });
});

it('refuses a code whose time was changed', async () => {
  const parts = (await makeCode()).split('.');
  parts[4] = String(now / 1000 + 600);
  const later = { ...event, now: now + 600_000 };
  // The changed time was signed by nobody, so it leads to an unknown device.
  expect(await verifyTicket(client, parts.join('.'), later)).toEqual({
    isValid: false,
    reason: 'invalid-signature',
  });
});

it.each([
  ['someone else signed it', { signer: thief }, 'invalid-signature'],
  [
    "it's for another event",
    { forEvent: { ...event, event: 'Other' } },
    'invalid-signature',
  ],
])('refuses a code when %s', async (_, options, reason) => {
  const check = await verifyTicket(client, await makeCode(options), { ...event, now });
  expect(check).toEqual({ isValid: false, reason });
});

it('refuses a ticket that was sold or never existed', async () => {
  const code = await makeCode();
  for (const current of [thief.address, 'reverts'] as const) {
    expect(await verifyTicket(makeClient(current), code, { ...event, now })).toEqual({
      isValid: false,
      reason: 'not-owner',
    });
  }
});

it("rejects instead of refusing the ticket when it can't check", async () => {
  await expect(
    verifyTicket(makeClient('offline'), await makeCode(), { ...event, now })
  ).rejects.toThrow();
});

it('calls anything else unreadable', async () => {
  const code = await makeCode();
  for (const text of ['', 'https://example.com', code.replace('HT1', 'HT2'), code.slice(0, -20), code.replace('.42.', '.x.')]) {
    expect(await verifyTicket(client, text, { ...event, now })).toEqual({
      isValid: false,
      reason: 'unreadable',
    });
  }
});
