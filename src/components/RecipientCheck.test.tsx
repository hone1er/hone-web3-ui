import { cleanup, screen, waitFor } from '@testing-library/react';
import { erc20Abi, numberToHex, type Address } from 'viem';
import { base } from 'viem/chains';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { account, setup } from '../test/harness';
import {
  findLookalike,
  getRememberedRecipients,
  RecipientCheck,
  rememberRecipient,
} from './RecipientCheck';

const friend: Address = '0xabcdef0000000000000000000000000000123456';
const fake: Address = '0xabcd000000000000000000000000000000003456';
const contract = numberToHex(9, { size: 20 });

beforeEach(() => localStorage.clear());
afterEach(cleanup);

it('warns about an address made to look like one that was paid before', async () => {
  rememberRecipient(friend);
  const onResult = vi.fn();
  await setup(<RecipientCheck address={fake} onResult={onResult} />);
  await screen.findByText(/This looks like/);
  await waitFor(() =>
    expect(onResult).toHaveBeenLastCalledWith(
      expect.objectContaining({ level: 'danger', isKnown: false })
    )
  );
});

it('is calm about an address that was paid before', async () => {
  rememberRecipient(friend);
  await setup(<RecipientCheck address={friend} />);
  await screen.findByText("You've used this address before.");
  expect(getRememberedRecipients()).toHaveLength(1);
});

it.each([
  ['the token itself', contract, 'This is the token', 1],
  ['your own address', account, 'This is your own address.', 1],
  [
    'the zero address',
    numberToHex(0, { size: 20 }),
    'Nobody controls this address.',
    1,
  ],
  ['a contract wallet from another chain', contract, /contract.*Base|Base.*contract/, base.id],
])('recognizes %s', async (_, address, message, contractChain) => {
  await setup(
    <RecipientCheck
      address={address}
      token={contractChain === 1 ? contract : undefined}
    />,
    { contracts: { [contract]: { abi: erc20Abi, chainId: contractChain } } }
  );
  await screen.findByText(message, { exact: false });
});

it('only calls different addresses lookalikes', () => {
  expect(findLookalike(friend, [friend])).toBeUndefined();
  expect(findLookalike(contract, [friend])).toBeUndefined();
  expect(findLookalike(fake, [contract, friend])?.toLowerCase()).toBe(friend);
});
