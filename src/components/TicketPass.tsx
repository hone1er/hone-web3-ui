import * as React from 'react';
import encodeQR from 'qr';
import {
  useAccount,
  useChainId,
  useReadContract,
  useSignMessage,
} from 'wagmi';
import {
  erc721Abi,
  isAddressEqual,
  type Address,
  type Hex,
  type LocalAccount,
} from 'viem';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import { cn } from '@/lib/utils';
import { formatDateTime } from '../format';
import { createTicketCode, formatTicketMessage } from '../tickets';
import { getWalletErrorMessage } from './TxStatus';
import { Button } from './ui/button';

export type TicketPassProps = {
  /** Name of the event. Has to be the same on the scanner. */
  event: string;
  /** Address of the ERC-721 ticket contract. */
  contract: Address;
  tokenId: bigint;
  /** Chain of the tickets. Defaults to the app's current chain. */
  chainId?: number;
  /** When the ticket stops working on this device, in unix seconds. Defaults to 12 hours after it's opened. */
  expiresAt?: number;
  /** Seconds between new codes. Keep it well below the scanner's tolerance. Defaults to 15. */
  rotateSeconds?: number;
  /** Shown under the event name, such as the date, place or seat. */
  description?: React.ReactNode;
  className?: string;
};

type Session = {
  owner: Address;
  expiresAt: number;
  ownerSignature: Hex;
  device: LocalAccount;
};

export function TicketPass(props: TicketPassProps) {
  const { address } = useAccount();
  const currentChainId = useChainId();
  const chainId = props.chainId ?? currentChainId;
  // A code belongs to one ticket and one wallet, so start over when they change.
  return (
    <Pass
      key={[props.event, chainId, props.contract, props.tokenId, address].join()}
      {...props}
      chainId={chainId}
    />
  );
}

function Pass({
  event,
  contract,
  tokenId,
  chainId,
  expiresAt,
  rotateSeconds = 15,
  description,
  className,
}: TicketPassProps & { chainId: number }) {
  const { address: account } = useAccount();
  const { signMessageAsync } = useSignMessage();
  // Only kept in memory, so the key is gone once the page is closed.
  const [session, setSession] = React.useState<Session>();
  const [code, setCode] = React.useState('');
  const [isBusy, setIsBusy] = React.useState(false);
  const [error, setError] = React.useState('');

  const owner = useReadContract({
    chainId,
    address: contract,
    abi: erc721Abi,
    functionName: 'ownerOf',
    args: [tokenId],
    query: { enabled: !!account },
  });
  const isOwner =
    !!account && !!owner.data && isAddressEqual(owner.data, account);

  React.useEffect(() => {
    if (!session) return;
    let isCurrent = true;
    const update = async () => {
      if (Date.now() / 1000 >= session.expiresAt) {
        setSession(undefined);
        setCode('');
        return;
      }
      const next = await createTicketCode({ tokenId, ...session });
      if (isCurrent) setCode(next);
    };
    // A phone that was asleep skipped its timers, so its code is out of date.
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') void update();
    };
    void update();
    const timer = setInterval(update, rotateSeconds * 1000);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      isCurrent = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [session, tokenId, rotateSeconds]);

  const handleShow = async () => {
    if (!account || isBusy) return;
    setError('');
    setIsBusy(true);
    try {
      const device = privateKeyToAccount(generatePrivateKey());
      const expiry = Math.floor(expiresAt ?? Date.now() / 1000 + 12 * 3600);
      const ownerSignature = await signMessageAsync({
        account,
        message: formatTicketMessage({
          event,
          contract,
          chainId,
          tokenId,
          deviceKey: device.address,
          expiresAt: expiry,
        }),
      });
      setSession({ owner: account, expiresAt: expiry, ownerSignature, device });
    } catch (error) {
      setError(getWalletErrorMessage(error));
    } finally {
      setIsBusy(false);
    }
  };

  const hasExpired = !!expiresAt && Date.now() / 1000 >= expiresAt;

  return (
    <section
      className={cn(
        'flex w-full max-w-xs flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm',
        className
      )}
    >
      <div className='space-y-1'>
        <h3 className='break-words font-semibold leading-tight'>{event}</h3>
        {description && (
          <div className='text-sm text-muted-foreground'>{description}</div>
        )}
        <p className='truncate text-sm text-muted-foreground'>
          Ticket #{tokenId.toString()}
        </p>
      </div>

      {!account ? (
        <p className='text-sm text-muted-foreground'>
          Connect your wallet to show your ticket.
        </p>
      ) : hasExpired ? (
        <p className='text-sm text-muted-foreground'>This ticket has expired.</p>
      ) : session && code ? (
        <>
          <QRCode value={code} label={`Ticket code for ${event}`} />
          <p className='text-sm text-muted-foreground'>
            This code keeps changing, so a screenshot won&apos;t work for long.
            Keep this page open until you&apos;re inside.
          </p>
          <p className='text-xs text-muted-foreground'>
            Works until {formatDateTime(session.expiresAt)}
          </p>
        </>
      ) : isOwner ? (
        <Button type='button' onClick={handleShow} disabled={isBusy}>
          {isBusy ? 'Confirm in your wallet…' : 'Show my ticket'}
        </Button>
      ) : owner.data ? (
        <p className='text-sm text-red-600'>
          This ticket isn&apos;t in your connected wallet.
        </p>
      ) : owner.isError ? (
        <div className='flex flex-col items-start gap-2 text-sm'>
          <p className='text-red-600'>Couldn&apos;t find this ticket.</p>
          <Button
            type='button'
            size='sm'
            variant='outline'
            onClick={() => owner.refetch()}
          >
            Try again
          </Button>
        </div>
      ) : (
        <p role='status' className='text-sm text-muted-foreground'>
          Finding your ticket…
        </p>
      )}
      <div className='text-sm empty:hidden' aria-live='polite'>
        {error && <p className='break-words text-red-600'>{error}</p>}
      </div>
    </section>
  );
}

function QRCode({ value, label }: { value: string; label: string }) {
  const rows = React.useMemo(() => {
    try {
      return encodeQR(value, 'raw', { ecc: 'medium', border: 4 });
    } catch {
      // Some contract wallets have signatures of several kilobytes.
      return undefined;
    }
  }, [value]);
  if (!rows) {
    return (
      <p role='alert' className='text-sm text-red-600'>
        This wallet&apos;s signature is too long for a QR code. Move the ticket
        to another wallet to use it.
      </p>
    );
  }
  const path = rows
    .flatMap((row, y) =>
      row.map((isDark, x) => (isDark ? `M${x} ${y}h1v1h-1z` : ''))
    )
    .join('');
  return (
    <svg
      viewBox={`0 0 ${rows.length} ${rows.length}`}
      role='img'
      aria-label={label}
      shapeRendering='crispEdges'
      // Always dark on white: many scanners can't read inverted codes.
      className='w-full rounded-md bg-white'
    >
      <path d={path} fill='#000' />
    </svg>
  );
}
