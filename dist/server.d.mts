export { M as MerkleClaimEntry, c as MerkleClaimShard, S as Subscription, e as Supporter, a as SupporterTip, b as Ticket, f as TicketCheck, g as TicketEvent, h as TicketRejection, i as buildMerkleClaims, j as fetchTips, k as getMerkleShardName, r as rankSupporters, v as verifyMerkleClaim, l as verifyTicket } from './tickets-CfH7lcDl.mjs';
import { PublicClient, Address, Hex } from 'viem';

/**
 * Checks who signed a message. Normal wallets are checked offline. Contract
 * wallets check signatures in their own code, which takes the network. Rejects
 * if the network can't be reached, as that says nothing about the signature.
 */
declare function isSignedBy(client: PublicClient | undefined, params: {
    address: Address;
    message: string;
    signature: Hex;
}): Promise<boolean>;

type SignedContentParams = {
    /** The full text, exactly as it will be shown. */
    content: string;
    title?: string;
    /** When it was signed: an ISO 8601 string, or a `Date`. */
    signedAt: string | Date;
};
/** Builds the message an author signs. It holds a hash, so long posts stay readable in a wallet. */
declare function formatSignedContentMessage({ content, title, signedAt, }: SignedContentParams): string;

export { type SignedContentParams, formatSignedContentMessage, isSignedBy };
