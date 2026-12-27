import {
  ContractFunctionRevertedError,
  BaseError,
  erc721Abi,
  getAddress,
  isAddressEqual,
  recoverMessageAddress,
  type Address,
  type Hex,
  type LocalAccount,
  type PublicClient,
} from 'viem';
import { isSignedBy } from './signatures';

/** What makes a ticket: the same values on the pass and on the scanner. */
export type TicketEvent = {
  /** Name of the event. Part of what's signed, so a ticket shown for one event can't be used at another. */
  event: string;
  /** Address of the ERC-721 ticket contract. */
  contract: Address;
  chainId: number;
};

export type Ticket = TicketEvent & {
  tokenId: bigint;
  owner: Address;
  /** Identifies this ticket at this event, to record that it was used. */
  key: string;
};

export type TicketRejection =
  | 'unreadable'
  | 'outdated'
  | 'expired'
  | 'invalid-signature'
  | 'not-owner';

export type TicketCheck =
  | { isValid: true; ticket: Ticket }
  | { isValid: false; reason: TicketRejection };

const version = 'HT1';

/** What the ticket holder signs once, to let a temporary key on their phone show the ticket. */
export function formatTicketMessage({
  event,
  contract,
  chainId,
  tokenId,
  deviceKey,
  expiresAt,
}: TicketEvent & {
  tokenId: bigint;
  /** Address of the temporary key. */
  deviceKey: Address;
  /** Unix time in seconds. */
  expiresAt: number;
}): string {
  return [
    `Show my ticket for ${event.replace(/\s+/g, ' ').trim()}`,
    '',
    "This lets this device show your ticket. It can't move the ticket or spend anything.",
    '',
    `Ticket: ${getAddress(contract)} #${tokenId}`,
    `Chain ID: ${chainId}`,
    `Device key: ${getAddress(deviceKey)}`,
    `Expires: ${new Date(expiresAt * 1000).toISOString()}`,
  ].join('\n');
}

/** What the temporary key signs each time the code changes. */
function formatCodeMessage(tokenId: bigint, timestamp: number): string {
  return `${version}:${tokenId}:${timestamp}`;
}

// Base64 takes a third less space than hex, which keeps the QR code scannable.
function toBase64Url(hex: Hex): string {
  const bytes = hex.slice(2).match(/../g) ?? [];
  return btoa(
    bytes.map((byte) => String.fromCharCode(parseInt(byte, 16))).join('')
  )
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function fromBase64Url(text: string): Hex {
  const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
  return `0x${[...binary]
    .map((char) => char.charCodeAt(0).toString(16).padStart(2, '0'))
    .join('')}`;
}

/** Makes the text of one QR code, which is only valid for a short while. */
export async function createTicketCode({
  tokenId,
  owner,
  expiresAt,
  ownerSignature,
  device,
  now = Date.now(),
}: {
  tokenId: bigint;
  owner: Address;
  /** Unix time in seconds, as signed. */
  expiresAt: number;
  /** The owner's signature of `formatTicketMessage`. */
  ownerSignature: Hex;
  /** The temporary key. */
  device: LocalAccount;
  /** Milliseconds, as in `Date.now()`. */
  now?: number;
}): Promise<string> {
  const timestamp = Math.floor(now / 1000);
  const signature = await device.signMessage({
    message: formatCodeMessage(tokenId, timestamp),
  });
  return [
    version,
    tokenId,
    toBase64Url(owner),
    expiresAt,
    timestamp,
    toBase64Url(ownerSignature),
    toBase64Url(signature),
  ].join('.');
}

/**
 * Checks a scanned code: it was made just now, by a device the ticket's current
 * owner allowed, for this event. It doesn't know whether the ticket was used
 * before. Rejects if the network can't be reached.
 */
export async function verifyTicket(
  client: PublicClient | undefined,
  code: string,
  {
    event,
    contract,
    chainId,
    toleranceSeconds = 45,
    now = Date.now(),
  }: TicketEvent & {
    /** How old a code may be. Leaves room for phones with a clock that's off. */
    toleranceSeconds?: number;
    /** Milliseconds, as in `Date.now()`. */
    now?: number;
  }
): Promise<TicketCheck> {
  let tokenId: bigint;
  let owner: Address;
  let expiresAt: number;
  let timestamp: number;
  let ownerSignature: Hex;
  let deviceKey: Address;
  try {
    const parts = code.trim().split('.');
    if (parts.length !== 7 || parts[0] !== version) throw new Error();
    if (![parts[1], parts[3], parts[4]].every((part) => /^\d+$/.test(part))) {
      throw new Error();
    }
    tokenId = BigInt(parts[1]);
    owner = getAddress(fromBase64Url(parts[2]));
    expiresAt = Number(parts[3]);
    timestamp = Number(parts[4]);
    ownerSignature = fromBase64Url(parts[5]);
    deviceKey = await recoverMessageAddress({
      message: formatCodeMessage(tokenId, timestamp),
      signature: fromBase64Url(parts[6]),
    });
    // Throws on a date that doesn't exist.
    new Date(expiresAt * 1000).toISOString();
  } catch {
    return { isValid: false, reason: 'unreadable' };
  }

  const nowSeconds = now / 1000;
  if (Math.abs(nowSeconds - timestamp) > toleranceSeconds) {
    return { isValid: false, reason: 'outdated' };
  }
  if (nowSeconds > expiresAt) return { isValid: false, reason: 'expired' };

  const isAllowed = await isSignedBy(client, {
    address: owner,
    message: formatTicketMessage({
      event,
      contract,
      chainId,
      tokenId,
      deviceKey,
      expiresAt,
    }),
    signature: ownerSignature,
  });
  if (!isAllowed) return { isValid: false, reason: 'invalid-signature' };

  if (!client) throw new Error('No connection to this chain.');
  try {
    const currentOwner = await client.readContract({
      address: contract,
      abi: erc721Abi,
      functionName: 'ownerOf',
      args: [tokenId],
    });
    if (!isAddressEqual(currentOwner, owner)) {
      return { isValid: false, reason: 'not-owner' };
    }
  } catch (error) {
    // The contract refuses to answer for a ticket that doesn't exist.
    if (
      error instanceof BaseError &&
      error.walk((cause) => cause instanceof ContractFunctionRevertedError)
    ) {
      return { isValid: false, reason: 'not-owner' };
    }
    throw error;
  }

  return {
    isValid: true,
    ticket: {
      event,
      contract,
      chainId,
      tokenId,
      owner,
      key: `${event}:${chainId}:${contract.toLowerCase()}:${tokenId}`,
    },
  };
}
