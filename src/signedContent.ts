import { keccak256, stringToHex } from 'viem';

export type SignedContentParams = {
  /** The full text, exactly as it will be shown. */
  content: string;
  title?: string;
  /** When it was signed: an ISO 8601 string, or a `Date`. */
  signedAt: string | Date;
};

/**
 * The same text can be stored in different ways: databases and editors change
 * line endings, and accented letters have two encodings.
 */
function normalize(text: string): string {
  return text.replace(/\r\n?/g, '\n').normalize('NFC');
}

/** Builds the message an author signs. It holds a hash, so long posts stay readable in a wallet. */
export function formatSignedContentMessage({
  content,
  title,
  signedAt,
}: SignedContentParams): string {
  return [
    'I am publishing this content.',
    '',
    ...(title ? [`Title: ${normalize(title).replace(/\s+/g, ' ').trim()}`] : []),
    `Date: ${new Date(signedAt).toISOString()}`,
    `Content hash (keccak256): ${keccak256(stringToHex(normalize(content)))}`,
  ].join('\n');
}
