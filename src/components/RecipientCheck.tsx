import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  OctagonAlert,
} from 'lucide-react';
import { useAccount, useChainId, useChains, useConfig } from 'wagmi';
import { getBalance, getBytecode, getTransactionCount } from 'wagmi/actions';
import {
  getAddress,
  isAddress,
  isAddressEqual,
  zeroAddress,
  type Address,
} from 'viem';
import { cn } from '@/lib/utils';
import { shortenAddress } from '../format';

const storageKey = 'hone:recipients';
const maxRemembered = 200;
const burnAddress = '0x000000000000000000000000000000000000dEaD';

/** Addresses saved with `rememberRecipient` in this browser, newest first. */
export function getRememberedRecipients(): Address[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    return Array.isArray(saved)
      ? saved.filter((address): address is Address => isAddress(address))
      : [];
  } catch {
    // Storage can be blocked, missing (on a server) or hold something else.
    return [];
  }
}

/**
 * Remembers an address the user has paid, so `RecipientCheck` can spot
 * lookalikes of it later. Call it once a payment is confirmed.
 */
export function rememberRecipient(address: Address): void {
  const others = getRememberedRecipients().filter(
    (saved) => !isAddressEqual(saved, address)
  );
  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify([getAddress(address), ...others].slice(0, maxRemembered))
    );
  } catch {
    // Without storage there's nothing to compare with, but paying still works.
  }
}

/**
 * Finds a known address that `address` could be mistaken for. Wallets and
 * explorers show only the first and last few characters, so scammers generate
 * addresses that match those.
 */
export function findLookalike(
  address: Address,
  known: readonly Address[]
): Address | undefined {
  const target = address.slice(2).toLowerCase();
  if (known.some((other) => isAddressEqual(other, address))) return undefined;
  return known.find((other) => {
    const candidate = other.slice(2).toLowerCase();
    // Two unrelated addresses match on 3 + 3 characters once in 16 million.
    return (
      candidate.slice(0, 3) === target.slice(0, 3) &&
      candidate.slice(-3) === target.slice(-3)
    );
  });
}

export type RecipientIssueCode =
  | 'invalid'
  | 'burn-address'
  | 'token-contract'
  | 'lookalike'
  | 'contract-on-other-chain'
  | 'own-address'
  | 'unused'
  | 'contract'
  | 'unchecked';

export type RecipientIssue = {
  code: RecipientIssueCode;
  level: 'danger' | 'warning' | 'info';
  message: string;
};

export type RecipientCheckResult = {
  /** The most serious level found, or `'ok'`. */
  level: RecipientIssue['level'] | 'ok';
  issues: RecipientIssue[];
  /** Whether the user has paid this exact address before. */
  isKnown: boolean;
};

export type RecipientCheckProps = {
  /** The address to check. Nothing is shown without one. */
  address?: Address | null;
  /** Token being sent, to catch sending it to its own contract. */
  token?: Address;
  /** Chain the payment is made on. Defaults to the app's current chain. */
  chainId?: number;
  /**
   * Addresses the user trusts or has paid before, on top of the ones saved with
   * `rememberRecipient`.
   */
  knownAddresses?: readonly Address[];
  /** Called with every new result, and with `undefined` while checking. */
  onResult?: (result: RecipientCheckResult | undefined) => void;
  className?: string;
};

const levels = ['danger', 'warning', 'info'] as const;

/** Code of an ordinary account that delegates to a contract (EIP-7702). */
const isDelegation = (code: string | undefined) => !!code?.startsWith('0xef0100');

export function RecipientCheck({
  address,
  token,
  chainId: chainIdProp,
  knownAddresses,
  onResult,
  className,
}: RecipientCheckProps) {
  const config = useConfig();
  const { address: account } = useAccount();
  const currentChainId = useChainId();
  const chains = useChains();
  const chainId = chainIdProp ?? currentChainId;
  const chainName = chains.find(({ id }) => id === chainId)?.name ?? 'this chain';
  const isValid = !!address && isAddress(address, { strict: false });

  const onChain = useQuery({
    queryKey: [
      'hone-recipient-check',
      address?.toLowerCase(),
      chainId,
      chains.map(({ id }) => id),
    ],
    queryFn: async () => {
      const target = address!;
      const [code, transactionCount, balance, ...others] = await Promise.all([
        getBytecode(config, { address: target, chainId }),
        getTransactionCount(config, { address: target, chainId }),
        getBalance(config, { address: target, chainId }),
        ...chains
          .filter(({ id }) => id !== chainId)
          .map(async (chain) => {
            try {
              const otherCode = await getBytecode(config, {
                address: target,
                chainId: chain.id,
              });
              const isContract = !!otherCode && !isDelegation(otherCode);
              return { name: chain.name, isContract };
            } catch {
              return { name: chain.name, isContract: undefined };
            }
          }),
      ]);
      return {
        isContract: !!code && !isDelegation(code),
        isUnused: !code && transactionCount === 0 && balance.value === 0n,
        contractOn: others.filter((o) => o.isContract).map((o) => o.name),
        uncheckedChains: others
          .filter((o) => o.isContract === undefined)
          .map((o) => o.name),
      };
    },
    enabled: isValid,
    retry: 1,
    staleTime: 60_000,
  });

  const known = React.useMemo(
    () => [...(knownAddresses ?? []), ...getRememberedRecipients()],
    // Read again for every new address: one may have been saved since.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [knownAddresses, address]
  );

  const issues: RecipientIssue[] = [];
  const add = (
    code: RecipientIssueCode,
    level: RecipientIssue['level'],
    message: string
  ) => issues.push({ code, level, message });

  const isKnown =
    isValid && known.some((other) => isAddressEqual(other, address));

  if (address && !isValid) {
    add('invalid', 'danger', 'This is not a valid address.');
  } else if (isValid) {
    const lookalike = findLookalike(address, known);
    if (
      isAddressEqual(address, zeroAddress) ||
      isAddressEqual(address, burnAddress)
    ) {
      add(
        'burn-address',
        'danger',
        'Nobody controls this address. Anything you send is lost.'
      );
    }
    if (token && isAddressEqual(address, token)) {
      add(
        'token-contract',
        'danger',
        "This is the token's own contract, not a person. Tokens you send there are usually lost."
      );
    }
    if (lookalike) {
      add(
        'lookalike',
        'danger',
        `This looks like ${shortenAddress(lookalike)}, which you know, but it's a different address. Scammers create lookalikes so you copy the wrong one. Compare every character with ${getAddress(lookalike)}.`
      );
    }
    if (account && isAddressEqual(address, account)) {
      add('own-address', 'info', 'This is your own address.');
    }
    if (onChain.data) {
      const { isContract, isUnused, contractOn, uncheckedChains } = onChain.data;
      if (!isContract && contractOn.length) {
        add(
          'contract-on-other-chain',
          'warning',
          `This is a contract on ${contractOn.join(' and ')}, but it doesn't exist on ${chainName}. If it's a multisig or smart wallet, the owner may not be able to use what you send. Check with them first.`
        );
      } else if (isUnused && !isKnown) {
        add(
          'unused',
          'info',
          `This address has never been used on ${chainName}. Make sure it's right.`
        );
      }
      if (isContract && !(token && isAddressEqual(address, token))) {
        add(
          'contract',
          'info',
          'This is a contract, such as a smart wallet or an app. Make sure it can receive what you send.'
        );
      }
      if (uncheckedChains.length) {
        add(
          'unchecked',
          'info',
          `Couldn't check this address on ${uncheckedChains.join(' and ')}.`
        );
      }
    } else if (onChain.isError) {
      add('unchecked', 'warning', `Couldn't check this address on ${chainName}.`);
    }
  }
  issues.sort((a, b) => levels.indexOf(a.level) - levels.indexOf(b.level));

  // What's already known to be wrong is shown without waiting for the network.
  const isChecking = isValid && onChain.isLoading;
  const isDone = !!address && !isChecking;
  const level = issues[0]?.level ?? 'ok';

  const onResultRef = React.useRef(onResult);
  onResultRef.current = onResult;
  const resultRef = React.useRef<RecipientCheckResult>(undefined);
  resultRef.current = isDone ? { level, issues, isKnown } : undefined;
  const resultKey = isDone ? JSON.stringify([address, isKnown, issues]) : '';
  React.useEffect(() => {
    onResultRef.current?.(resultRef.current);
  }, [resultKey]);

  if (!address) return null;

  return (
    <div
      role={level === 'danger' ? 'alert' : 'status'}
      aria-live='polite'
      className={cn('flex flex-col gap-2 text-sm', className)}
    >
      {issues.map(({ code, level, message }) => {
        const Icon =
          level === 'danger'
            ? OctagonAlert
            : level === 'warning'
              ? AlertTriangle
              : Info;
        return (
          <div
            key={code}
            className={cn(
              'flex items-start gap-2 rounded-md border px-3 py-2',
              level === 'danger' && 'border-red-500/40 bg-red-500/5',
              level === 'warning' && 'border-amber-500/40 bg-amber-500/5'
            )}
          >
            <Icon
              className={cn(
                'mt-0.5 h-4 w-4 shrink-0',
                level === 'danger'
                  ? 'text-red-600'
                  : level === 'warning'
                    ? 'text-amber-600'
                    : 'text-muted-foreground'
              )}
              aria-hidden
            />
            {/* Holds a full address, which has nowhere to wrap on its own. */}
            <p className='min-w-0 [overflow-wrap:anywhere]'>{message}</p>
          </div>
        );
      })}
      {isChecking && (
        <p className='flex items-center gap-2 text-muted-foreground'>
          <Loader2 className='h-4 w-4 shrink-0 animate-spin' aria-hidden />
          Checking this address…
        </p>
      )}
      {isDone && (isKnown || !issues.length) && (
        <p className='flex items-center gap-2 text-muted-foreground'>
          <CheckCircle2
            className='h-4 w-4 shrink-0 text-emerald-600'
            aria-hidden
          />
          {isKnown ? "You've used this address before." : 'No problems found.'}
        </p>
      )}
    </div>
  );
}
