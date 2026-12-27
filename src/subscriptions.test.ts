import { numberToHex } from 'viem';
import { expect, it, vi } from 'vitest';
import {
  getNextChargeTime,
  getSubscriptionDelegation,
  RecurringPaymentsUnsupportedError,
  requestSubscription,
} from './subscriptions';

const [subscriber, collector, recipient, token, manager] = [1, 2, 3, 4, 5].map((n) =>
  numberToHex(n, { size: 20 })
);
const terms = {
  chainId: 1,
  subscriber,
  collector,
  recipient,
  token,
  amount: '10000000',
  periodSeconds: 2_592_000,
  startTime: 1000,
  expiresAt: 99_999_999,
  justification: 'Pro',
};
const grant = (request: any, data = {}) => [
  {
    ...request,
    permission: {
      ...request.permission,
      data: { ...request.permission.data, ...data },
    },
    context: '0x1234',
    delegationManager: manager,
  },
];
const makeProvider = (supported: unknown, answer: (request: any) => unknown = grant) => ({
  request: vi.fn(async ({ method, params }: { method: string; params?: any }) => {
    const result = method.includes('Supported') ? supported : answer(params[0]);
    if (result instanceof Error) throw result;
    return result;
  }),
});
const missing = Object.assign(new Error('nope'), { code: -32601 });
const support = (ruleTypes: string[], chainIds = ['0x1']) => ({
  'erc20-token-periodic': { chainIds, ruleTypes },
});
const getRules = (provider: ReturnType<typeof makeProvider>) =>
  provider.request.mock.calls
    .at(-1)![0]
    .params[0].rules.map((rule: { type: string }) => rule.type);

it('returns something that can be stored as JSON', async () => {
  const { justification, ...rest } = terms;
  const result = await requestSubscription(makeProvider(support(['expiry'])), terms);
  expect(result).toEqual({ ...rest, context: '0x1234', delegationManager: manager });
  expect(JSON.parse(JSON.stringify(result))).toEqual(result);
});

it('only fixes the recipient when the wallet knows how', async () => {
  const basic = makeProvider(support(['expiry']));
  await requestSubscription(basic, terms);
  expect(getRules(basic)).toEqual(['expiry']);
  const full = makeProvider(support(['expiry', 'payee']));
  await requestSubscription(full, terms);
  expect(getRules(full)).toEqual(['expiry', 'payee']);
});

it('tries anyway when the wallet only lacks the method that lists permissions', async () => {
  await expect(requestSubscription(makeProvider(missing), terms)).resolves.toBeTruthy();
});

it.each([
  ['method', makeProvider(missing, () => missing)],
  ['permission', makeProvider({})],
  ['chain', makeProvider(support([], ['0xa']))],
])('recognizes a wallet without the %s', async (_, provider) => {
  await expect(requestSubscription(provider, terms)).rejects.toBeInstanceOf(
    RecurringPaymentsUnsupportedError
  );
});

it.each([{ periodAmount: '0x1' }, { periodDuration: 1 }, { tokenAddress: recipient }])(
  'refuses other terms than it asked for: %j',
  async (data) => {
    const provider = makeProvider(support([]), (request) => grant(request, data));
    await expect(requestSubscription(provider, terms)).rejects.toThrow(
      'something other than this subscription'
    );
  }
);

it('finds the next charge, until the permission ends', () => {
  const dates = { startTime: 1000, periodSeconds: 100, expiresAt: 1250 };
  expect(getNextChargeTime(dates, 900)).toBe(1000);
  expect(getNextChargeTime(dates, 1000)).toBe(1100);
  expect(getNextChargeTime(dates, 1199)).toBe(1200);
  expect(getNextChargeTime(dates, 1200)).toBeUndefined();
});

it("copes with a permission it can't read", () => {
  expect(getSubscriptionDelegation({ context: '0x1234', subscriber })).toBeUndefined();
});
