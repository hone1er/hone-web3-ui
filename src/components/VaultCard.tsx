import * as React from 'react';
import {
  useAccount,
  useChainId,
  useChains,
  useReadContracts,
  useSimulateContract,
} from 'wagmi';
import { erc20Abi, erc4626Abi, formatUnits, type Address, type Hash } from 'viem';
import { cn } from '@/lib/utils';
import { parseAmount } from '../currencies';
import { formatAmount } from '../format';
import {
  getActionLabel,
  useContractAction,
  useRefreshReads,
} from '../useContractAction';
import { ApproveAndCallButton } from './ApproveAndCallButton';
import { TokenAmountInput } from './TokenAmountInput';
import { getWalletErrorMessage, TxStatus } from './TxStatus';
import { Button } from './ui/button';
import { Input } from './ui/input';

export type VaultCardProps = {
  /** Address of the ERC-4626 vault. */
  vault: Address;
  /** Chain the vault is on. Defaults to the app's current chain. */
  chainId?: number;
  /** Heading. Defaults to the vault's name. */
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Called once a deposit or withdrawal is confirmed. */
  onSuccess?: (result: { type: 'deposit' | 'withdraw'; hash: Hash }) => void;
  className?: string;
};

export function VaultCard({
  vault,
  chainId: chainIdProp,
  title,
  description,
  onSuccess,
  className,
}: VaultCardProps) {
  const inputId = React.useId();
  const [mode, setMode] = React.useState<'deposit' | 'withdraw'>('deposit');
  const [amount, setAmount] = React.useState('');
  const [isWithdrawingAll, setIsWithdrawingAll] = React.useState(false);
  const [deposit, setDeposit] = React.useState<Hash>();

  const { address: account } = useAccount();
  const currentChainId = useChainId();
  const chains = useChains();
  const chainId = chainIdProp ?? currentChainId;
  const chain = chains.find(({ id }) => id === chainId);
  const refreshReads = useRefreshReads();
  const withdrawal = useContractAction(chainId);

  const contract = { chainId, address: vault, abi: erc4626Abi } as const;
  const details = useReadContracts({
    contracts: [
      { ...contract, functionName: 'asset' },
      { ...contract, functionName: 'name' },
      { ...contract, functionName: 'symbol' },
      { ...contract, functionName: 'decimals' },
      { ...contract, functionName: 'totalAssets' },
    ],
    allowFailure: false,
  });
  const [asset, name, shareSymbol, shareDecimals, totalAssets] =
    details.data ?? [];

  const assetContract = { chainId, address: asset!, abi: erc20Abi } as const;
  const assetDetails = useReadContracts({
    contracts: [
      { ...assetContract, functionName: 'name' },
      { ...assetContract, functionName: 'symbol' },
      { ...assetContract, functionName: 'decimals' },
      // Shares and assets often have different decimals, so the price is only
      // right when it's asked for one whole share.
      {
        ...contract,
        functionName: 'convertToAssets',
        args: [10n ** BigInt(shareDecimals ?? 0)],
      },
    ],
    allowFailure: false,
    query: { enabled: !!details.data },
  });
  const [assetName, assetSymbol = '', assetDecimals = 0, sharePrice] =
    assetDetails.data ?? [];

  const position = useReadContracts({
    contracts: [
      { ...contract, functionName: 'balanceOf', args: [account!] },
      { ...contract, functionName: 'maxDeposit', args: [account!] },
      { ...contract, functionName: 'maxWithdraw', args: [account!] },
    ],
    query: { enabled: !!account },
  });
  const shares = position.data?.[0].result;
  const maxDeposit = position.data?.[1].result;
  const maxWithdraw = position.data?.[2].result;
  const positionValue = useReadContracts({
    contracts: [
      { ...contract, functionName: 'convertToAssets', args: [shares ?? 0n] },
    ],
    query: { enabled: !!shares },
  }).data?.[0].result;
  const depositedAssets = shares === 0n ? 0n : positionValue;

  const value = asset && parseAmount(amount, assetDecimals);
  const preview = useReadContracts({
    contracts: [
      { ...contract, functionName: 'previewDeposit', args: [value ?? 0n] },
    ],
    query: { enabled: mode === 'deposit' && !!value },
  }).data?.[0].result;

  // Redeeming the exact shares leaves nothing behind, which an amount of assets
  // can't promise: its value keeps growing while the transaction is pending.
  const request = isWithdrawingAll
    ? ({
        ...contract,
        functionName: 'redeem',
        args: [shares ?? 0n, account!, account!],
      } as const)
    : ({
        ...contract,
        functionName: 'withdraw',
        args: [value ?? 0n, account!, account!],
      } as const);
  const canSimulate =
    mode === 'withdraw' && !!account && !!shares && !!value;
  // Vaults may report a lower limit than they allow (some always say 0), so
  // whether a withdrawal works is only certain from trying it.
  const simulation = useSimulateContract({
    ...(request as typeof request & { functionName: 'withdraw' }),
    account,
    query: { enabled: canSimulate, retry: false },
  });

  const format = (assets: bigint | undefined) =>
    assets === undefined ? '…' : `${formatAmount(assets, assetDecimals)} ${assetSymbol}`;

  const switchMode = (next: typeof mode) => {
    setMode(next);
    setAmount('');
    setIsWithdrawingAll(false);
  };

  const handleWithdraw = async () => {
    const hash = await withdrawal.run(request);
    if (!hash) return;
    setAmount('');
    setIsWithdrawingAll(false);
    await refreshReads();
    onSuccess?.({ type: 'withdraw', hash });
  };

  const error = details.error ?? assetDetails.error;
  const isReady = !!details.data && !!assetDetails.data;
  const isOverDepositLimit =
    !!value && maxDeposit !== undefined && maxDeposit > 0n && value > maxDeposit;

  return (
    <section
      className={cn(
        'flex w-full max-w-sm flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm',
        className
      )}
    >
      <div className='space-y-1'>
        <h3 className='font-semibold leading-tight'>{title ?? name ?? 'Vault'}</h3>
        {description && (
          <div className='text-sm text-muted-foreground'>{description}</div>
        )}
      </div>

      {!chain ? (
        <p className='text-sm text-muted-foreground'>
          This vault is on a chain that isn&apos;t configured.
        </p>
      ) : error ? (
        <p role='alert' className='break-words text-sm text-red-600'>
          Couldn&apos;t load this vault on {chain.name}. Is it an ERC-4626 vault?
        </p>
      ) : !isReady ? (
        <p role='status' className='text-sm text-muted-foreground'>
          Loading vault…
        </p>
      ) : (
        <>
          <dl className='flex flex-col gap-1.5 text-sm'>
            {account && (
              <Row label='Your deposit' value={format(depositedAssets)} isStrong />
            )}
            <Row
              label={`1 ${shareSymbol}`}
              // Vaults round down, so 1.05 comes back as 1.049999.
              value={
                sharePrice === undefined
                  ? '…'
                  : `${Number(
                      formatUnits(sharePrice, assetDecimals)
                    ).toLocaleString('en-US', {
                      maximumSignificantDigits: 5,
                    })} ${assetSymbol}`
              }
            />
            <Row label='Total in vault' value={format(totalAssets)} />
          </dl>

          <div className='grid grid-cols-2 gap-2'>
            {(['deposit', 'withdraw'] as const).map((option) => (
              <Button
                key={option}
                type='button'
                size='sm'
                variant={mode === option ? 'outline' : 'secondary'}
                aria-pressed={mode === option}
                disabled={withdrawal.isBusy}
                onClick={() => switchMode(option)}
                className={cn('border', mode === option && 'border-primary')}
              >
                {option === 'deposit' ? 'Deposit' : 'Withdraw'}
              </Button>
            ))}
          </div>

          {mode === 'deposit' ? (
            <>
              <TokenAmountInput
                value={amount}
                onValueChange={setAmount}
                chainId={chainId}
                currencies={[
                  {
                    name: assetName!,
                    symbol: assetSymbol,
                    decimals: assetDecimals,
                    addresses: { [chainId]: asset! },
                  },
                ]}
              />
              <div className='flex flex-col gap-1 text-sm text-muted-foreground empty:hidden'>
                {preview !== undefined && !!value && (
                  <p>
                    You get about {formatAmount(preview, shareDecimals!)}{' '}
                    {shareSymbol}
                  </p>
                )}
                {maxDeposit === 0n && (
                  <p>
                    This vault says it isn&apos;t accepting deposits right now. A
                    deposit may fail.
                  </p>
                )}
                {isOverDepositLimit && (
                  <p className='text-red-600'>
                    You can deposit at most {format(maxDeposit)} right now.
                  </p>
                )}
              </div>
              <ApproveAndCallButton
                token={asset!}
                spender={vault}
                amount={value ?? 0n}
                chainId={chainId}
                disabled={!value || isOverDepositLimit}
                approveLabel={`Approve ${assetSymbol}`}
                call={{
                  address: vault,
                  abi: erc4626Abi,
                  functionName: 'deposit',
                  args: [value ?? 0n, account!],
                }}
                onSuccess={(hash) => {
                  setDeposit(hash);
                  setAmount('');
                }}
              >
                Deposit
              </ApproveAndCallButton>
              <TxStatus
                hash={deposit}
                chainId={chainId}
                pendingMessage='Depositing…'
                confirmedMessage='Deposit confirmed'
                revertedMessage='The deposit failed'
                onConfirmed={() => {
                  void refreshReads();
                  onSuccess?.({ type: 'deposit', hash: deposit! });
                }}
              />
            </>
          ) : (
            <>
              <div className='flex flex-col gap-2'>
                <label htmlFor={inputId} className='text-sm font-medium'>
                  Amount in {assetSymbol}
                </label>
                <div className='flex gap-2'>
                  <Input
                    id={inputId}
                    placeholder='Enter amount'
                    inputMode='decimal'
                    autoComplete='off'
                    value={amount}
                    disabled={withdrawal.isBusy}
                    onChange={(event) => {
                      setAmount(event.target.value);
                      setIsWithdrawingAll(false);
                    }}
                  />
                  <Button
                    type='button'
                    variant='outline'
                    disabled={!depositedAssets || withdrawal.isBusy}
                    onClick={() => {
                      setAmount(formatUnits(depositedAssets!, assetDecimals));
                      setIsWithdrawingAll(true);
                    }}
                  >
                    All
                  </Button>
                </div>
              </div>
              <div
                className='flex flex-col gap-1 text-sm empty:hidden'
                aria-live='polite'
              >
                {!account && (
                  <p className='text-muted-foreground'>
                    Connect your wallet to withdraw.
                  </p>
                )}
                {shares === 0n && (
                  <p className='text-muted-foreground'>
                    You have nothing in this vault.
                  </p>
                )}
                {!!amount && !value && (
                  <p className='text-red-600'>
                    Enter an amount above 0 with at most {assetDecimals} decimal
                    places.
                  </p>
                )}
                {canSimulate && simulation.isError && (
                  <p className='break-words text-red-600'>
                    {!isWithdrawingAll &&
                    depositedAssets !== undefined &&
                    value > depositedAssets
                      ? `That's more than your deposit of ${format(depositedAssets)}.`
                      : maxWithdraw !== undefined && maxWithdraw < value
                        ? `The vault only has ${format(maxWithdraw)} available for you to withdraw right now.`
                        : getWalletErrorMessage(simulation.error)}
                  </p>
                )}
                {withdrawal.error && (
                  <p className='break-words text-red-600'>{withdrawal.error}</p>
                )}
                {withdrawal.hash && !withdrawal.isBusy && !withdrawal.error && (
                  <p>Withdrawal confirmed.</p>
                )}
              </div>
              <Button
                type='button'
                onClick={handleWithdraw}
                disabled={!simulation.isSuccess || !canSimulate || withdrawal.isBusy}
              >
                {getActionLabel(withdrawal.step, 'Withdraw')}
              </Button>
            </>
          )}
        </>
      )}
    </section>
  );
}

function Row({
  label,
  value,
  isStrong,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  isStrong?: boolean;
}) {
  return (
    <div className='flex items-baseline justify-between gap-3'>
      <dt className='text-muted-foreground'>{label}</dt>
      <dd className={cn('min-w-0 break-words text-right', isStrong && 'font-semibold')}>
        {value}
      </dd>
    </div>
  );
}
