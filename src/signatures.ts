import {
  verifyMessage,
  type Address,
  type Hex,
  type PublicClient,
} from 'viem';

/**
 * How signatures end from contract wallets that aren't deployed yet (ERC-6492).
 * Older viem versions don't export a check for it.
 */
const undeployedWalletSuffix = '6492'.repeat(16);

/**
 * Checks who signed a message. Normal wallets are checked offline. Contract
 * wallets check signatures in their own code, which takes the network. Rejects
 * if the network can't be reached, as that says nothing about the signature.
 */
export async function isSignedBy(
  client: PublicClient | undefined,
  params: { address: Address; message: string; signature: Hex }
): Promise<boolean> {
  const isValid = await verifyMessage(params).catch(() => false);
  if (isValid) return true;
  if (!client) throw new Error('No connection to this chain.');
  // Looked up first because `client.verifyMessage` also returns `false` when
  // the request fails.
  const code = await client.getCode({ address: params.address });
  if (!code && !params.signature.endsWith(undeployedWalletSuffix)) return false;
  return client.verifyMessage(params);
}
