import { cleanup, screen, waitFor } from '@testing-library/react';
import {
  encodeAbiParameters,
  erc20Abi,
  numberToHex,
  parseAbiParameters,
  zeroHash,
} from 'viem';
import { afterEach, expect, it, vi } from 'vitest';
import { delegationManagerAbi, type Subscription } from '../subscriptions';
import { account, setup } from '../test/harness';
import { SubscribeButton } from './SubscribeButton';

const [token, manager, collector, recipient] = [1, 2, 3, 4].map((n) =>
  numberToHex(n, { size: 20 })
);
const delegationHash = numberToHex(99, { size: 32 });
const context = encodeAbiParameters(
  parseAbiParameters([
    'Delegation[] delegations',
    'struct Delegation { address delegate; address delegator; bytes32 authority; Caveat[] caveats; uint256 salt; bytes signature; }',
    'struct Caveat { address enforcer; bytes terms; bytes args; }',
  ]),
  [
    [
      {
        delegate: collector,
        delegator: account,
        authority: zeroHash,
        caveats: [{ enforcer: token, terms: '0x12', args: '0x' }],
        salt: 5n,
        signature: '0xabcd',
      },
    ],
  ]
);

const makeOptions = ({ isSupported = true } = {}) => {
  let isDisabled = false;
  return {
    contracts: {
      [token]: { abi: erc20Abi, reads: { symbol: 'USDC', decimals: 6 } },
      [manager]: {
        abi: delegationManagerAbi,
        reads: {
          getDelegationHash: delegationHash,
          disabledDelegations: () => isDisabled,
        },
        writes: { disableDelegation: () => void (isDisabled = true) },
      },
    },
    onRequest: (method: string, params: any[]) =>
      isSupported && method === 'wallet_requestExecutionPermissions'
        ? [{ ...params[0], context, delegationManager: manager }]
        : undefined,
  };
};
const props = {
  token,
  amount: 10_000_000n,
  collector,
  recipient,
  description: 'Hone Pro',
};

afterEach(cleanup);

it('subscribes once and cancels on chain', async () => {
  const onSubscribe = vi.fn();
  const onCancel = vi.fn();
  const { user, sent } = await setup(
    <SubscribeButton {...props} onSubscribe={onSubscribe} onCancel={onCancel} />,
    makeOptions()
  );
  await user.click(
    await screen.findByRole('button', { name: 'Subscribe for 10 USDC every 30 days' })
  );
  await screen.findByText('Subscribed: 10 USDC every 30 days');
  screen.getByText(/Next charge from/);
  expect(onSubscribe).toHaveBeenCalledWith(
    expect.objectContaining({ amount: '10000000', subscriber: account, context })
  );
  expect(sent).toHaveLength(0);

  await user.click(screen.getByRole('button', { name: 'Cancel subscription' }));
  await screen.findByText(/Your subscription is canceled/);
  expect(sent).toMatchObject([{ functionName: 'disableDelegation' }]);
  expect(sent[0].args[0]).toMatchObject({ delegator: account, salt: 5n });
  expect(onCancel).toHaveBeenCalledOnce();
});

it('keeps an approval that could not be saved, to save or cancel it', async () => {
  const onSubscribe = vi.fn().mockRejectedValueOnce(new Error('500')).mockResolvedValue(undefined);
  const { user } = await setup(
    <SubscribeButton {...props} onSubscribe={onSubscribe} />,
    makeOptions()
  );
  await user.click(await screen.findByRole('button', { name: /^Subscribe for/ }));
  await screen.findByText(/couldn't be saved/);
  screen.getByRole('button', { name: 'Cancel subscription' });
  await user.click(screen.getByRole('button', { name: 'Try again' }));
  await screen.findByText(/^Subscribed:/);
  expect(onSubscribe.mock.calls[1]).toEqual(onSubscribe.mock.calls[0]);
});

it("explains a wallet that can't do this", async () => {
  const { user } = await setup(
    <SubscribeButton {...props} onSubscribe={() => {}} />,
    makeOptions({ isSupported: false })
  );
  await user.click(await screen.findByRole('button', { name: /^Subscribe for/ }));
  await screen.findByText(/can't approve recurring payments on Ethereum/);
});

it('shows a stored subscription, and only lets its owner cancel', async () => {
  const now = Math.floor(Date.now() / 1000);
  const stored: Subscription = {
    chainId: 1,
    subscriber: collector,
    collector,
    recipient,
    token,
    amount: '5000000',
    periodSeconds: 604_800,
    startTime: now - 100,
    expiresAt: now + 1_000_000,
    context,
    delegationManager: manager,
  };
  const { rerender } = await setup(
    <SubscribeButton {...props} subscription={stored} onSubscribe={() => {}} />,
    makeOptions()
  );
  await screen.findByText('Subscribed: 5 USDC per week');
  expect(screen.queryByRole('button', { name: 'Cancel subscription' })).toBeNull();
  rerender(
    <SubscribeButton
      {...props}
      subscription={{ ...stored, expiresAt: now - 1 }}
      onSubscribe={() => {}}
    />
  );
  await waitFor(() => screen.getByRole('button', { name: /^Subscribe for/ }));
});
