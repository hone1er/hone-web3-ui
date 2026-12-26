import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { custom, getAddress, type Address } from 'viem';
import { base, mainnet, polygon } from 'viem/chains';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createConfig, WagmiProvider } from 'wagmi';
import { AddressBadge, type AddressBadgeProps } from './AddressBadge';

const mockUseEnsName = vi.fn();
const mockUseEnsAvatar = vi.fn();

vi.mock('wagmi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('wagmi')>();
  return {
    ...actual,
    useEnsName: (...args: unknown[]) => mockUseEnsName(...args),
    useEnsAvatar: (...args: unknown[]) => mockUseEnsAvatar(...args),
  };
});

const rawAddress = '0xd8da6bf26964af9d7eed9e03e53415d37aa96045' as Address;
const checksummedAddress = getAddress(rawAddress);
const truncatedAddress = '0xd8dA…6045';

function makeConfig() {
  const transport = custom({ request: async () => '0x1' }, { retryCount: 0 });
  return createConfig({
    chains: [mainnet, polygon, base],
    multiInjectedProviderDiscovery: false,
    storage: null,
    transports: {
      [mainnet.id]: transport,
      [polygon.id]: transport,
      [base.id]: transport,
    },
  });
}

function renderBadge(props: Partial<AddressBadgeProps> = {}) {
  const config = makeConfig();
  return render(
    <WagmiProvider config={config} reconnectOnMount={false}>
      <QueryClientProvider client={new QueryClient()}>
        <AddressBadge address={rawAddress} {...props} />
      </QueryClientProvider>
    </WagmiProvider>
  );
}

beforeEach(() => {
  mockUseEnsName.mockReturnValue({ data: undefined });
  mockUseEnsAvatar.mockReturnValue({ data: undefined });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe('AddressBadge', () => {
  it('renders a truncated checksummed address by default', () => {
    renderBadge();
    const label = screen.getByText(truncatedAddress);
    expect(label.getAttribute('title')).toBe(checksummedAddress);
  });

  it('renders the full checksummed address when full is true', () => {
    renderBadge({ full: true });
    expect(screen.getByText(checksummedAddress)).toBeTruthy();
  });

  it('supports custom prefixLength and suffixLength', () => {
    renderBadge({ prefixLength: 8, suffixLength: 6 });
    expect(screen.getByText('0xd8dA6B…A96045')).toBeTruthy();
  });

  it('displays resolved ENS name and avatar when available', () => {
    mockUseEnsName.mockReturnValue({ data: 'vitalik.eth' });
    mockUseEnsAvatar.mockReturnValue({
      data: 'https://example.com/vitalik.png',
    });

    renderBadge();

    const ensText = screen.getByText('vitalik.eth');
    expect(ensText.getAttribute('title')).toBe(checksummedAddress);
    const avatar = screen.getByRole('img', { name: 'vitalik.eth' });
    expect(avatar.getAttribute('src')).toBe('https://example.com/vitalik.png');
  });

  it('falls back to identicon when avatar fails to load', () => {
    mockUseEnsName.mockReturnValue({ data: 'vitalik.eth' });
    mockUseEnsAvatar.mockReturnValue({
      data: 'https://example.com/broken.png',
    });

    renderBadge();
    const avatar = screen.getByRole('img', { name: 'vitalik.eth' });
    fireEvent.error(avatar);

    expect(screen.queryByRole('img', { name: 'vitalik.eth' })).toBeNull();
  });

  it('hides ENS name when showEns is false', () => {
    mockUseEnsName.mockReturnValue({ data: 'vitalik.eth' });
    renderBadge({ showEns: false });

    expect(screen.queryByText('vitalik.eth')).toBeNull();
    expect(screen.getByText(truncatedAddress)).toBeTruthy();
    expect(mockUseEnsName).toHaveBeenCalledWith(
      expect.objectContaining({
        query: expect.objectContaining({ enabled: false }),
      })
    );
  });

  it('copies the full checksummed address and shows copied feedback', async () => {
    const onCopy = vi.fn();
    renderBadge({ onCopy, copiedDuration: 1500 });
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText');

    await user.click(screen.getByRole('button', { name: 'Copy address' }));

    expect(writeText).toHaveBeenCalledWith(checksummedAddress);
    expect(onCopy).toHaveBeenCalledWith(checksummedAddress);
    expect(
      screen.getByRole('button', { name: 'Copied address' })
    ).toBeTruthy();
    expect(screen.getByText('Address copied')).toBeTruthy();
  });

  it('does not report copied when clipboard APIs are unavailable', async () => {
    const originalClipboard = navigator.clipboard;
    const originalExecCommand = document.execCommand;
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    });
    document.execCommand = undefined as unknown as typeof document.execCommand;
    const onCopy = vi.fn();

    try {
      renderBadge({ onCopy });
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: 'Copy address' }));
      });

      expect(onCopy).not.toHaveBeenCalled();
      expect(screen.getByRole('button', { name: 'Copy address' })).toBeTruthy();
      expect(screen.queryByText('Address copied')).toBeNull();
    } finally {
      Object.defineProperty(navigator, 'clipboard', {
        value: originalClipboard,
        configurable: true,
      });
      document.execCommand = originalExecCommand;
    }
  });

  it('renders an invalid address state without copy or explorer actions', () => {
    renderBadge({ address: '0xnot-an-address' as Address });
    expect(screen.getByText('Invalid address')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Copy/i })).toBeNull();
    expect(
      screen.queryByRole('link', { name: 'View on block explorer' })
    ).toBeNull();
  });

  it('resets copied feedback after copiedDuration', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    renderBadge({ copiedDuration: 1000 });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy address' }));
    });
    expect(
      screen.getByRole('button', { name: 'Copied address' })
    ).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByRole('button', { name: 'Copy address' })).toBeTruthy();
  });

  it('omits copy button when copyable is false', () => {
    renderBadge({ copyable: false });
    expect(screen.queryByRole('button', { name: /Copy/i })).toBeNull();
  });

  it('auto-resolves block explorer link from wagmi chain', () => {
    renderBadge({ chainId: polygon.id });
    const link = screen.getByRole('link', { name: 'View on block explorer' });
    expect(link.getAttribute('href')).toBe(
      `https://polygonscan.com/address/${checksummedAddress}`
    );
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('uses custom explorerUrl when provided', () => {
    renderBadge({ explorerUrl: 'https://custom.explorer.io/' });
    const link = screen.getByRole('link', { name: 'View on block explorer' });
    expect(link.getAttribute('href')).toBe(
      `https://custom.explorer.io/address/${checksummedAddress}`
    );
  });

  it('hides explorer link when showExplorerLink is false', () => {
    renderBadge({ showExplorerLink: false });
    expect(
      screen.queryByRole('link', { name: 'View on block explorer' })
    ).toBeNull();
  });
});
