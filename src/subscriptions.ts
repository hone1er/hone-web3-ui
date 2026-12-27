import {
  decodeAbiParameters,
  isAddressEqual,
  numberToHex,
  parseAbi,
  parseAbiParameters,
  type Address,
  type Hex,
} from 'viem';

/** Everything your server needs to collect the payments. Safe to store as JSON. */
export type Subscription = {
  chainId: number;
  subscriber: Address;
  /** The account that's allowed to collect. */
  collector: Address;
  recipient: Address;
  token: Address;
  /** The most that can be collected per period, in base units. */
  amount: string;
  periodSeconds: number;
  /** Unix time in seconds. */
  startTime: number;
  /** Unix time in seconds. */
  expiresAt: number;
  /** The permission itself. Together with `delegationManager` it lets the collector take payments. */
  context: Hex;
  delegationManager: Address;
};

type Provider = {
  request: (args: { method: string; params?: unknown }) => Promise<unknown>;
};

type PermissionResponse = {
  chainId: Hex;
  to?: Address;
  from?: Address;
  permission: { type: string; data: Record<string, unknown> };
  context: Hex;
  delegationManager: Address;
};

const permissionType = 'erc20-token-periodic';

const delegationParameters = parseAbiParameters([
  'Delegation[] delegations',
  'struct Delegation { address delegate; address delegator; bytes32 authority; Caveat[] caveats; uint256 salt; bytes signature; }',
  'struct Caveat { address enforcer; bytes terms; bytes args; }',
]);

export const delegationManagerAbi = parseAbi([
  'struct Caveat { address enforcer; bytes terms; bytes args; }',
  'struct Delegation { address delegate; address delegator; bytes32 authority; Caveat[] caveats; uint256 salt; bytes signature; }',
  'function disableDelegation(Delegation delegation)',
  'function disabledDelegations(bytes32 delegationHash) view returns (bool)',
  'function getDelegationHash(Delegation delegation) pure returns (bytes32)',
]);

/** Reads the subscriber's own delegation from the permission. */
export function getSubscriptionDelegation({
  context,
  subscriber,
}: Pick<Subscription, 'context' | 'subscriber'>) {
  try {
    const [delegations] = decodeAbiParameters(delegationParameters, context);
    return delegations.find(({ delegator }) =>
      isAddressEqual(delegator, subscriber)
    );
  } catch {
    return undefined;
  }
}

function isMethodMissing(error: unknown): boolean {
  const { code, message = '' } = (error ?? {}) as {
    code?: number;
    message?: string;
  };
  return (
    code === -32601 ||
    code === 4200 ||
    /method.*(not (found|supported|available)|does not exist)|unsupported method/i.test(
      message
    )
  );
}

export class RecurringPaymentsUnsupportedError extends Error {
  override name = 'RecurringPaymentsUnsupportedError';
}

/**
 * Asks the wallet to let `collector` take a fixed amount per period (ERC-7715).
 * The limit is enforced by contracts, so the collector can't go over it.
 */
export async function requestSubscription(
  provider: Provider,
  terms: Omit<Subscription, 'context' | 'delegationManager'> & {
    /** Shown by the wallet. */
    justification: string;
  }
): Promise<Subscription> {
  const { justification, ...subscription } = terms;

  type Supported = Record<
    string,
    { chainIds?: (Hex | number)[]; ruleTypes?: string[] } | undefined
  >;
  // Wallets don't have to have this method, so only trust it if it answers.
  const supported = (await provider
    .request({ method: 'wallet_getSupportedExecutionPermissions', params: [] })
    .catch(() => undefined)) as Supported | null | undefined;
  const support = supported?.[permissionType];
  if (
    supported &&
    (!support ||
      support.chainIds?.every((id) => Number(id) !== subscription.chainId))
  ) {
    throw new RecurringPaymentsUnsupportedError();
  }

  let responses: PermissionResponse[];
  try {
    responses = (await provider.request({
      method: 'wallet_requestExecutionPermissions',
      params: [
        {
          chainId: numberToHex(subscription.chainId),
          from: subscription.subscriber,
          to: subscription.collector,
          permission: {
            type: permissionType,
            isAdjustmentAllowed: false,
            data: {
              tokenAddress: subscription.token,
              periodAmount: numberToHex(BigInt(subscription.amount)),
              periodDuration: subscription.periodSeconds,
              startTime: subscription.startTime,
              justification,
            },
          },
          rules: [
            { type: 'expiry', data: { timestamp: subscription.expiresAt } },
            // Wallets reject rules they don't know.
            ...(support?.ruleTypes?.includes('payee')
              ? [{ type: 'payee', data: { addresses: [subscription.recipient] } }]
              : []),
          ],
        },
      ],
    })) as PermissionResponse[];
  } catch (error) {
    if (isMethodMissing(error)) throw new RecurringPaymentsUnsupportedError();
    throw error;
  }

  // The wallet may answer with other terms than the ones it was asked for.
  const response = responses?.[0];
  const data = response?.permission?.data;
  const isAsRequested =
    !!data &&
    response.permission.type === permissionType &&
    Number(response.chainId) === subscription.chainId &&
    String(data.tokenAddress).toLowerCase() ===
      subscription.token.toLowerCase() &&
    BigInt(data.periodAmount as Hex) === BigInt(subscription.amount) &&
    Number(data.periodDuration) === subscription.periodSeconds;
  if (!isAsRequested) {
    throw new Error(
      'Your wallet approved something other than this subscription, so it was not started. You can remove the permission in your wallet.'
    );
  }

  return {
    ...subscription,
    // The user may have picked another account in the wallet.
    subscriber: response.from ?? subscription.subscriber,
    startTime: Number(data.startTime ?? subscription.startTime),
    context: response.context,
    delegationManager: response.delegationManager,
  };
}

/** When the next period starts, or `undefined` if the subscription ends first. */
export function getNextChargeTime(
  {
    startTime,
    periodSeconds,
    expiresAt,
  }: Pick<Subscription, 'startTime' | 'periodSeconds' | 'expiresAt'>,
  now = Date.now() / 1000
): number | undefined {
  const periods = now < startTime ? 0 : Math.floor((now - startTime) / periodSeconds) + 1;
  const next = startTime + periods * periodSeconds;
  return next < expiresAt ? next : undefined;
}
