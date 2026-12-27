import * as React from 'react';
import {
  useAccount,
  useChainId,
  useConfig,
  useReadContracts,
  useSwitchChain,
  useWriteContract,
} from 'wagmi';
import { waitForTransactionReceipt } from 'wagmi/actions';
import {
  erc20Abi,
  formatUnits,
  maxUint256,
  parseAbi,
  parseUnits,
  type Address,
} from 'viem';
import { Input } from './ui/input';
import { Button } from './ui/button';

// USDT on Ethereum returns nothing from `approve`.
const approveAbi = parseAbi([
  'function approve(address spender, uint256 amount)',
]);

/** Allowances at or above this are shown as unlimited: many apps approve max and spend some. */
const unlimitedThreshold = maxUint256 / 2n;

function getErrorMessage(error: unknown): string {
  const { shortMessage, message } = (error ?? {}) as {
    shortMessage?: string;
    message?: string;
  };
  return shortMessage || message || 'Something went wrong. Please try again.';
}

export type AllowanceItem = {
  token: Address;
  spender: Address;
  spenderName?: string;
  /** Read from the token when left out. */
  symbol?: string;
  /** Read from the token when left out. */
  decimals?: number;
  /** Defaults to the app's current chain. */
  chainId?: number;
};

export type AllowanceTableProps = {
  items: readonly AllowanceItem[];
  className?: string;
};

type RowState = { status: 'pending' | 'confirmed' | 'error'; error?: string };

const shorten = (address: string) =>
  `${address.slice(0, 6)}…${address.slice(-4)}`;

export function AllowanceTable({ items, className }: AllowanceTableProps) {
  const [rows, setRows] = React.useState<Record<string, RowState>>({});
  const [capping, setCapping] = React.useState<string>();
  const [capAmount, setCapAmount] = React.useState('');

  const config = useConfig();
  const { address: account, chainId: walletChainId } = useAccount();
  const currentChainId = useChainId();
  const { switchChainAsync } = useSwitchChain();
  const { writeContractAsync } = useWriteContract();

  const resolved = items.map((item) => ({
    ...item,
    chainId: item.chainId ?? currentChainId,
  }));
  const keyOf = (item: (typeof resolved)[number]) =>
    `${item.chainId}:${item.token}:${item.spender}`;

  // Three reads per item (allowance, symbol, decimals); the last two are
  // skipped when given. Remember where each landed.
  const contracts = resolved.flatMap((item) => {
    const base = { chainId: item.chainId, address: item.token, abi: erc20Abi };
    return [
      {
        ...base,
        functionName: 'allowance' as const,
        args: [account as Address, item.spender] as const,
      },
      ...(item.symbol === undefined
        ? [{ ...base, functionName: 'symbol' as const }]
        : []),
      ...(item.decimals === undefined
        ? [{ ...base, functionName: 'decimals' as const }]
        : []),
    ];
  });
  const reads = useReadContracts({
    contracts,
    query: { enabled: !!account && items.length > 0 },
  });

  let cursor = 0;
  const entries = resolved.map((item) => {
    const results = reads.data;
    const next = () => results?.[cursor++];
    const allowance = next();
    const symbol = item.symbol === undefined ? next() : undefined;
    const decimals = item.decimals === undefined ? next() : undefined;
    return {
      item,
      key: keyOf(item),
      allowance:
        allowance?.status === 'success'
          ? (allowance.result as bigint)
          : undefined,
      symbol:
        item.symbol ??
        (symbol?.status === 'success' ? (symbol.result as string) : ''),
      decimals:
        item.decimals ??
        (decimals?.status === 'success' ? Number(decimals.result) : undefined),
      failed: allowance?.status === 'failure',
    };
  });

  const setRow = (key: string, state: RowState | undefined) =>
    setRows((rows) => {
      const { [key]: _, ...rest } = rows;
      return state ? { ...rest, [key]: state } : rest;
    });

  const sendApproval = async (
    item: (typeof resolved)[number],
    key: string,
    value: bigint,
  ) => {
    setRow(key, { status: 'pending' });
    try {
      if (walletChainId !== item.chainId) {
        await switchChainAsync({ chainId: item.chainId });
      }
      const hash = await writeContractAsync({
        chainId: item.chainId,
        address: item.token,
        abi: approveAbi,
        functionName: 'approve',
        args: [item.spender, value],
      });
      const receipt = await waitForTransactionReceipt(config, {
        chainId: item.chainId,
        hash,
      });
      if (receipt.status !== 'success') {
        throw new Error('The transaction failed.');
      }
      setRow(key, { status: 'confirmed' });
      await reads.refetch();
    } catch (error) {
      setRow(key, { status: 'error', error: getErrorMessage(error) });
    }
  };

  if (!account) {
    return (
      <p className={`text-sm text-muted-foreground ${className ?? ''}`.trim()}>
        Connect your wallet to see your token allowances.
      </p>
    );
  }
  if (!items.length) {
    return (
      <p className={`text-sm text-muted-foreground ${className ?? ''}`.trim()}>
        No allowances to show.
      </p>
    );
  }

  return (
    <div className={className}>
      <table className='w-full text-sm'>
        <thead>
          <tr className='border-b text-left'>
            <th className='p-2 font-medium'>Spender</th>
            <th className='p-2 font-medium'>Token</th>
            <th className='p-2 font-medium'>Allowance</th>
            <th className='p-2 font-medium'>Actions</th>
          </tr>
        </thead>
        <tbody>
          {entries.map(({ item, key, allowance, symbol, decimals, failed }) => {
            const row = rows[key];
            const isPending = row?.status === 'pending';
            const isCapping = capping === key;
            const capValue =
              decimals === undefined ||
              !/^\d*\.?\d+$|^\d+\.?$/.test(capAmount.trim())
                ? undefined
                : (() => {
                    const [whole, fraction = ''] = capAmount.trim().split('.');
                    return fraction.length > decimals
                      ? undefined
                      : parseUnits(
                          `${whole || '0'}.${fraction || '0'}`,
                          decimals,
                        );
                  })();
            return (
              <tr key={key} className='border-b align-top'>
                <td className='p-2'>
                  {item.spenderName ?? shorten(item.spender)}
                </td>
                <td className='p-2'>{symbol || shorten(item.token)}</td>
                <td className='p-2'>
                  {allowance === undefined || decimals === undefined
                    ? failed
                      ? 'Unavailable'
                      : 'Loading…'
                    : allowance >= unlimitedThreshold
                      ? 'Unlimited'
                      : formatUnits(allowance, decimals)}
                </td>
                <td className='p-2'>
                  <div className='flex flex-wrap items-center gap-2'>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      onClick={() => sendApproval(item, key, 0n)}
                      disabled={isPending || !allowance}
                      aria-label={`Revoke ${item.spenderName ?? item.spender}`}
                    >
                      Revoke
                    </Button>
                    <Button
                      type='button'
                      size='sm'
                      variant='secondary'
                      onClick={() => {
                        setCapping(isCapping ? undefined : key);
                        setCapAmount('');
                      }}
                      disabled={isPending || decimals === undefined}
                      aria-label={`Cap ${item.spenderName ?? item.spender}`}
                    >
                      Cap
                    </Button>
                    {isCapping && (
                      <>
                        <Input
                          className='h-8 w-28'
                          placeholder='New cap'
                          aria-label='New cap'
                          inputMode='decimal'
                          autoComplete='off'
                          value={capAmount}
                          onChange={(event) => setCapAmount(event.target.value)}
                        />
                        <Button
                          type='button'
                          size='sm'
                          onClick={() => {
                            if (capValue === undefined) return;
                            setCapping(undefined);
                            sendApproval(item, key, capValue);
                          }}
                          disabled={isPending || capValue === undefined}
                        >
                          Set cap
                        </Button>
                      </>
                    )}
                  </div>
                  <div className='text-xs empty:hidden' aria-live='polite'>
                    {isPending && (
                      <p className='text-muted-foreground'>
                        Waiting for confirmation…
                      </p>
                    )}
                    {row?.status === 'confirmed' && <p>Confirmed.</p>}
                    {row?.status === 'error' && (
                      <p className='break-words text-red-600'>{row.error}</p>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
