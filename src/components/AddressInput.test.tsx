import * as React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { custom, getAddress, zeroAddress, type Address } from 'viem';
import { mainnet } from 'viem/chains';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createConfig, WagmiProvider } from 'wagmi';
import { AddressInput, type AddressInputProps } from './AddressInput';

const mockUseEnsAddress = vi.fn();
const mockUseEnsName = vi.fn();
const mockUseEnsAvatar = vi.fn();

vi.mock('wagmi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('wagmi')>();
  return {
    ...actual,
    useEnsAddress: (...args: unknown[]) => mockUseEnsAddress(...args),
    useEnsName: (...args: unknown[]) => mockUseEnsName(...args),
    useEnsAvatar: (...args: unknown[]) => mockUseEnsAvatar(...args),
  };
});

const lowerAddress = '0xd8da6bf26964af9d7eed9e03e53415d37aa96045' as Address;
const checksummedAddress = getAddress(lowerAddress);
const invalidChecksumAddress = '0xD8da6bf26964af9d7eed9e03e53415d37aa96045';

function makeConfig() {
  const transport = custom({ request: async () => '0x1' }, { retryCount: 0 });
  return createConfig({
    chains: [mainnet],
    multiInjectedProviderDiscovery: false,
    storage: null,
    transports: { [mainnet.id]: transport },
  });
}

function renderInput(props: Partial<AddressInputProps> = {}) {
  const config = makeConfig();
  return render(
    <WagmiProvider config={config} reconnectOnMount={false}>
      <QueryClientProvider client={new QueryClient()}>
        <AddressInput label='Recipient' {...props} />
      </QueryClientProvider>
    </WagmiProvider>
  );
}

beforeEach(() => {
  mockUseEnsAddress.mockReturnValue({
    data: undefined,
    isLoading: false,
    isFetching: false,
    isSuccess: false,
    isError: false,
  });
  mockUseEnsName.mockReturnValue({ data: undefined });
  mockUseEnsAvatar.mockReturnValue({ data: undefined });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('AddressInput', () => {
  it('validates a hex address, checksums it, and calls onChange/onResolve', async () => {
    const onChange = vi.fn();
    const onResolve = vi.fn();
    const user = userEvent.setup();

    renderInput({ onChange, onResolve });
    const input = screen.getByLabelText('Recipient');
    await user.type(input, lowerAddress);

    await waitFor(() => {
      expect(onChange).toHaveBeenLastCalledWith(
        checksummedAddress,
        lowerAddress
      );
    });
    expect(onResolve).toHaveBeenLastCalledWith({
      address: checksummedAddress,
      ensName: null,
      ensAvatar: null,
      input: lowerAddress,
    });
    expect(screen.getByText('0xd8dA…6045')).toBeTruthy();
    expect(input.getAttribute('aria-invalid')).toBe('false');
  });

  it('rejects malformed hex addresses and invalid EIP-55 checksums', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();

    renderInput({ onChange });
    const input = screen.getByLabelText('Recipient');

    await user.type(input, '0x1234');
    expect(screen.getByRole('alert').textContent).toBe(
      'Invalid Ethereum address.'
    );
    expect(input.getAttribute('aria-invalid')).toBe('true');

    await user.clear(input);
    await user.type(input, invalidChecksumAddress);
    expect(screen.getByRole('alert').textContent).toBe(
      'Invalid address checksum.'
    );
    expect(onChange).toHaveBeenLastCalledWith(null, invalidChecksumAddress);
  });

  it('accepts mixed-case address when strictChecksum is false', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();

    renderInput({ strictChecksum: false, onChange });
    await user.type(screen.getByLabelText('Recipient'), invalidChecksumAddress);

    await waitFor(() => {
      expect(onChange).toHaveBeenLastCalledWith(
        checksummedAddress,
        invalidChecksumAddress
      );
    });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('rejects zero address when disallowZeroAddress is true', async () => {
    const user = userEvent.setup();
    renderInput({ disallowZeroAddress: true });

    await user.type(screen.getByLabelText('Recipient'), zeroAddress);
    expect(screen.getByRole('alert').textContent).toBe(
      'Zero address is not allowed.'
    );
  });

  it('resolves ENS names and displays address, ENS name, and avatar preview', async () => {
    mockUseEnsAddress.mockImplementation(
      ({ name, query }: { name?: string; query?: { enabled?: boolean } }) => {
        if (query?.enabled && name === 'vitalik.eth') {
          return {
            data: checksummedAddress,
            isLoading: false,
            isFetching: false,
            isSuccess: true,
            isError: false,
          };
        }
        return {
          data: undefined,
          isLoading: false,
          isFetching: false,
          isSuccess: false,
          isError: false,
        };
      }
    );
    mockUseEnsAvatar.mockImplementation(
      ({ name, query }: { name?: string; query?: { enabled?: boolean } }) => ({
        data:
          query?.enabled && name === 'vitalik.eth'
            ? 'https://example.com/vitalik.png'
            : undefined,
      })
    );

    const onChange = vi.fn();
    const onResolve = vi.fn();
    const user = userEvent.setup();

    renderInput({ onChange, onResolve });
    await user.type(screen.getByLabelText('Recipient'), 'vitalik.eth');

    await waitFor(() => {
      expect(onChange).toHaveBeenLastCalledWith(
        checksummedAddress,
        'vitalik.eth'
      );
    });
    expect(onResolve).toHaveBeenLastCalledWith({
      address: checksummedAddress,
      ensName: 'vitalik.eth',
      ensAvatar: 'https://example.com/vitalik.png',
      input: 'vitalik.eth',
    });
    expect(screen.getByText('vitalik.eth')).toBeTruthy();
    expect(screen.getByText('0xd8dA…6045')).toBeTruthy();
    expect(
      screen.getByRole('img', { name: 'vitalik.eth' }).getAttribute('src')
    ).toBe('https://example.com/vitalik.png');
  });

  it('shows resolving status while ENS lookup is pending', async () => {
    mockUseEnsAddress.mockReturnValue({
      data: undefined,
      isLoading: true,
      isFetching: true,
      isSuccess: false,
      isError: false,
    });
    const user = userEvent.setup();

    renderInput();
    await user.type(screen.getByLabelText('Recipient'), 'vitalik.eth');

    expect(screen.getByText('Resolving ENS name…')).toBeTruthy();
  });

  it('shows error when ENS name does not resolve', async () => {
    mockUseEnsAddress.mockReturnValue({
      data: null,
      isLoading: false,
      isFetching: false,
      isSuccess: true,
      isError: false,
    });
    const user = userEvent.setup();

    renderInput();
    await user.type(screen.getByLabelText('Recipient'), 'nonexistent.eth');

    expect(screen.getByRole('alert').textContent).toBe(
      'ENS name could not be resolved.'
    );
  });

  it('supports controlled value updates', async () => {
    const resolved: (Address | null)[] = [];
    function ControlledWrapper() {
      const [val, setVal] = React.useState('');
      return (
        <AddressInput
          label='Controlled'
          value={val}
          onChange={(addr, raw) => {
            resolved.push(addr);
            setVal(raw);
          }}
        />
      );
    }

    const config = makeConfig();
    const user = userEvent.setup();
    render(
      <WagmiProvider config={config} reconnectOnMount={false}>
        <QueryClientProvider client={new QueryClient()}>
          <ControlledWrapper />
        </QueryClientProvider>
      </WagmiProvider>
    );

    await user.type(screen.getByLabelText('Controlled'), checksummedAddress);
    expect(resolved[resolved.length - 1]).toBe(checksummedAddress);
    expect(screen.getByText('0xd8dA…6045')).toBeTruthy();
  });

  it('displays external error prop when provided', () => {
    renderInput({ error: 'Recipient is required.' });
    expect(screen.getByRole('alert').textContent).toBe(
      'Recipient is required.'
    );
  });
});
