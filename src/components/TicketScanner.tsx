import * as React from 'react';
import { Check, TriangleAlert, X } from 'lucide-react';
import { useChainId, usePublicClient } from 'wagmi';
import type { Address } from 'viem';
import { cn } from '@/lib/utils';
import { shortenAddress } from '../format';
import { verifyTicket, type Ticket, type TicketRejection } from '../tickets';
import { Button } from './ui/button';
import { Input } from './ui/input';

export type TicketScannerProps = {
  /** Name of the event. Has to be the same as on the pass. */
  event: string;
  /** Address of the ERC-721 ticket contract. */
  contract: Address;
  /** Chain of the tickets. Defaults to the app's current chain. */
  chainId?: number;
  /**
   * Records that a ticket was used, and resolves to `false` if it already was.
   * By default this browser remembers it, which only works with one scanner.
   * With several, call your server, and make sure it checks and records in a
   * single step (such as an insert with a unique `ticket.key`).
   */
  checkIn?: (ticket: Ticket) => Promise<boolean> | boolean;
  /** How old a code may be, in seconds. Defaults to 45. */
  toleranceSeconds?: number;
  onAdmitted?: (ticket: Ticket) => void;
  className?: string;
};

type Result =
  | { type: 'checking' }
  | { type: 'admitted'; ticket: Ticket }
  | { type: 'denied'; message: string }
  /** We don't know: the ticket may be fine. */
  | { type: 'error'; message: string };

const rejectionMessages: Record<TicketRejection, string> = {
  unreadable: "This isn't a ticket code.",
  outdated:
    "This code is out of date. It may be a screenshot, or the phone's clock may be wrong.",
  expired: 'This ticket has expired.',
  'invalid-signature': 'This ticket is for another event, or the code is fake.',
  'not-owner': 'This ticket now belongs to someone else.',
};

const storageKey = 'hone:used-tickets';

function checkInLocally(ticket: Ticket): boolean {
  const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
  const used = Array.isArray(stored) ? stored : [];
  if (used.includes(ticket.key)) return false;
  localStorage.setItem(storageKey, JSON.stringify([...used, ticket.key]));
  return true;
}

function getCameraErrorMessage(error: unknown): string {
  const name = (error as { name?: string })?.name;
  if (name === 'NotAllowedError') {
    return 'Allow camera access in your browser settings to scan tickets.';
  }
  if (name === 'NotFoundError') return 'No camera was found on this device.';
  return "Couldn't start the camera. It may be in use by another app.";
}

export function TicketScanner({
  event,
  contract,
  chainId: chainIdProp,
  checkIn = checkInLocally,
  toleranceSeconds,
  onAdmitted,
  className,
}: TicketScannerProps) {
  const currentChainId = useChainId();
  const chainId = chainIdProp ?? currentChainId;
  const client = usePublicClient({ chainId });

  const videoRef = React.useRef<HTMLVideoElement>(null);
  const isPaused = React.useRef(false);
  const [isCameraOn, setIsCameraOn] = React.useState(false);
  const [cameraError, setCameraError] = React.useState('');
  const [typedCode, setTypedCode] = React.useState('');
  const [result, setResult] = React.useState<Result>();

  const handleCode = async (code: string) => {
    // A camera reads the same code many times a second.
    if (isPaused.current) return;
    isPaused.current = true;
    setResult({ type: 'checking' });
    try {
      const check = await verifyTicket(client, code, {
        event,
        contract,
        chainId,
        toleranceSeconds,
      });
      if (!check.isValid) {
        setResult({ type: 'denied', message: rejectionMessages[check.reason] });
        return;
      }
      if ((await checkIn(check.ticket)) !== true) {
        setResult({ type: 'denied', message: 'This ticket was already used.' });
        return;
      }
      setResult({ type: 'admitted', ticket: check.ticket });
      onAdmitted?.(check.ticket);
    } catch {
      setResult({
        type: 'error',
        message: "Couldn't check this ticket. Check your connection and scan again.",
      });
    }
  };
  const handleCodeRef = React.useRef(handleCode);
  handleCodeRef.current = handleCode;

  const handleNext = () => {
    isPaused.current = false;
    setResult(undefined);
  };

  React.useEffect(() => {
    const video = videoRef.current;
    if (!isCameraOn || !video) return;
    let isStopped = false;
    let stop = () => {};
    (async () => {
      // Loaded here because most visitors never open a scanner.
      const { QRCanvas, frameLoop, rearCamera } = await import('qr/dom.js');
      if (isStopped) return;
      const camera = await rearCamera(video);
      if (isStopped) return camera.stop();
      const canvas = new QRCanvas();
      let isReading = false;
      const cancel = frameLoop(async () => {
        if (isReading || isPaused.current) return;
        isReading = true;
        try {
          const decoded = await camera.readFrame(canvas);
          if (!isStopped && typeof decoded === 'string') {
            void handleCodeRef.current(decoded);
          }
        } catch {
          // A single unreadable frame doesn't matter.
        } finally {
          isReading = false;
        }
      });
      stop = () => {
        cancel();
        camera.stop();
      };
    })().catch((error) => {
      if (isStopped) return;
      setCameraError(getCameraErrorMessage(error));
      setIsCameraOn(false);
    });
    return () => {
      isStopped = true;
      stop();
    };
  }, [isCameraOn]);

  const isDone = !!result && result.type !== 'checking';

  return (
    <section
      className={cn(
        'flex w-full max-w-sm flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm',
        className
      )}
    >
      <div className='flex items-center justify-between gap-3'>
        <h3 className='min-w-0 break-words font-semibold leading-tight'>
          {event}
        </h3>
        <Button
          type='button'
          size='sm'
          variant={isCameraOn ? 'outline' : 'default'}
          onClick={() => {
            setCameraError('');
            setIsCameraOn(!isCameraOn);
          }}
        >
          {isCameraOn ? 'Stop camera' : 'Start camera'}
        </Button>
      </div>

      <video
        ref={videoRef}
        muted
        playsInline
        aria-label='Camera'
        className={cn(
          'aspect-square w-full rounded-md bg-black object-cover',
          !isCameraOn && 'hidden'
        )}
      />
      {cameraError && (
        <p role='alert' className='text-sm text-red-600'>
          {cameraError}
        </p>
      )}

      <div aria-live='assertive' className='empty:hidden'>
        {result?.type === 'checking' && (
          <p className='text-sm text-muted-foreground'>Checking…</p>
        )}
        {result?.type === 'admitted' && (
          <ResultCard
            icon={Check}
            title='Admit'
            className='bg-emerald-700 text-white'
          >
            Ticket #{result.ticket.tokenId.toString()} ·{' '}
            {shortenAddress(result.ticket.owner)}
          </ResultCard>
        )}
        {result?.type === 'denied' && (
          <ResultCard
            icon={X}
            title="Don't admit"
            className='bg-red-700 text-white'
          >
            {result.message}
          </ResultCard>
        )}
        {result?.type === 'error' && (
          <ResultCard
            icon={TriangleAlert}
            title='Not checked'
            className='border border-amber-500/60 bg-amber-500/10'
          >
            {result.message}
          </ResultCard>
        )}
      </div>

      {isDone ? (
        <Button type='button' autoFocus onClick={handleNext}>
          Scan next
        </Button>
      ) : (
        <form
          className='flex gap-2'
          onSubmit={(submitEvent) => {
            submitEvent.preventDefault();
            if (!typedCode.trim()) return;
            setTypedCode('');
            void handleCode(typedCode);
          }}
        >
          <Input
            aria-label='Ticket code'
            placeholder='Or enter a code'
            autoComplete='off'
            spellCheck={false}
            value={typedCode}
            disabled={!!result}
            onChange={(changeEvent) => setTypedCode(changeEvent.target.value)}
          />
          <Button type='submit' variant='outline' disabled={!!result}>
            Check
          </Button>
        </form>
      )}
    </section>
  );
}

function ResultCard({
  icon: Icon,
  title,
  className,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('flex items-center gap-3 rounded-md p-4', className)}>
      <Icon className='h-8 w-8 shrink-0' aria-hidden />
      <div className='min-w-0'>
        <p className='text-lg font-semibold leading-tight'>{title}</p>
        <p className='break-words text-sm'>{children}</p>
      </div>
    </div>
  );
}
