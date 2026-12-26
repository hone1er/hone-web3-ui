import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  custom,
  getAddress,
  hexToString,
  numberToHex,
  UserRejectedRequestError,
  type Address,
  type EIP1193Parameters,
  type Hex,
} from 'viem';
import { mainnet } from 'viem/chains';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createConfig, WagmiProvider } from 'wagmi';
import { connect } from 'wagmi/actions';
import { injected } from 'wagmi/connectors';
import {
  formatSiweMessage,
  SiweButton,
  type SiweButtonProps,
} from './SiweButton';

const rawAccount = '0xd8da6bf26964af9d7eed9e03e53415d37aa96045' as Address;
const checksummedAccount = getAddress(rawAccount);
const fakeSignature = `0x${'12'.repeat(65)}` as Hex;

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

async function setup({
  connected = true,
  onSign = async (_message: string): Promise<Hex> => fakeSignature,
  props = {} as Partial<SiweButtonProps>,
} = {}) {
  const signedMessages: string[] = [];
  const request = async ({ method, params }: EIP1193Parameters) => {
    const [first] = (params ?? []) as any[];
    switch (method as string) {
      case 'eth_requestAccounts':
      case 'eth_accounts':
        return [rawAccount];
      case 'eth_chainId':
        return numberToHex(mainnet.id);
      case 'personal_sign': {
        const message =
          typeof first === 'string' && first.startsWith('0x')
            ? hexToString(first as Hex)
            : String(first);
        signedMessages.push(message);
        return onSign(message);
      }
      default:
        throw new Error(`Unexpected request: ${method}`);
    }
  };

  const provider = {
    request,
    on: () => {},
    removeListener: () => {},
  };

  const transport = custom({ request }, { retryCount: 0 });
  const connector = injected({
    target: { id: 'fake', name: 'Fake', provider: provider as any },
  });
  const config = createConfig({
    chains: [mainnet],
    connectors: [connector],
    multiInjectedProviderDiscovery: false,
    storage: null,
    transports: { [mainnet.id]: transport },
  });

  if (connected) {
    await connect(config, { connector: config.connectors[0] });
  }

  const verify = props.verify ?? vi.fn().mockResolvedValue(true);
  const user = userEvent.setup();

  render(
    <WagmiProvider config={config} reconnectOnMount={false}>
      <QueryClientProvider client={new QueryClient()}>
        <SiweButton
          nonce='abc12345'
          domain='example.com'
          uri='https://example.com'
          verify={verify}
          {...props}
        />
      </QueryClientProvider>
    </WagmiProvider>
  );

  return { user, signedMessages, verify, config };
}

describe('formatSiweMessage', () => {
  it('formats a complete EIP-4361 message with all optional fields', () => {
    const message = formatSiweMessage({
      scheme: 'https',
      domain: 'example.com',
      address: rawAccount,
      statement: 'Sign in with Ethereum to Example.',
      uri: 'https://example.com/login',
      chainId: 1,
      nonce: '32891756',
      issuedAt: '2025-01-01T00:00:00.000Z',
      expirationTime: '2025-01-02T00:00:00.000Z',
      notBefore: '2025-01-01T00:00:00.000Z',
      requestId: 'req-42',
      resources: ['https://example.com/terms', 'ipfs://bafybeigdyrzt'],
    });

    expect(message).toBe(
      [
        'https://example.com wants you to sign in with your Ethereum account:',
        checksummedAccount,
        '',
        'Sign in with Ethereum to Example.',
        '',
        'URI: https://example.com/login',
        'Version: 1',
        'Chain ID: 1',
        'Nonce: 32891756',
        'Issued At: 2025-01-01T00:00:00.000Z',
        'Expiration Time: 2025-01-02T00:00:00.000Z',
        'Not Before: 2025-01-01T00:00:00.000Z',
        'Request ID: req-42',
        'Resources:',
        '- https://example.com/terms',
        '- ipfs://bafybeigdyrzt',
      ].join('\n')
    );
  });

  it('formats a minimal EIP-4361 message without statement', () => {
    const message = formatSiweMessage({
      domain: 'example.com',
      address: rawAccount,
      uri: 'https://example.com',
      chainId: 1,
      nonce: 'abc12345',
      issuedAt: new Date('2025-01-01T00:00:00.000Z'),
    });

    expect(message).toBe(
      `example.com wants you to sign in with your Ethereum account:\n${checksummedAccount}\n\n\nURI: https://example.com\nVersion: 1\nChain ID: 1\nNonce: abc12345\nIssued At: 2025-01-01T00:00:00.000Z`
    );
  });

  it('validates nonce, address, and multiline statement', () => {
    expect(() =>
      formatSiweMessage({
        domain: 'example.com',
        address: rawAccount,
        uri: 'https://example.com',
        chainId: 1,
        nonce: 'short',
      })
    ).toThrow(/at least 8 alphanumeric/);

    expect(() =>
      formatSiweMessage({
        domain: 'example.com',
        address: '0x123' as Address,
        uri: 'https://example.com',
        chainId: 1,
        nonce: 'abc12345',
      })
    ).toThrow(/valid Ethereum address/);

    expect(() =>
      formatSiweMessage({
        domain: 'example.com',
        address: rawAccount,
        statement: 'line 1\nline 2',
        uri: 'https://example.com',
        chainId: 1,
        nonce: 'abc12345',
      })
    ).toThrow(/must not contain newlines/);
  });
});

describe('SiweButton', () => {
  it('renders a disabled button when disconnected', async () => {
    await setup({ connected: false });
    const button = screen.getByRole<HTMLButtonElement>('button', {
      name: 'Connect wallet to sign in',
    });
    expect(button.disabled).toBe(true);
  });

  it('fetches nonce via getNonce, signs EIP-4361 message, verifies, and transitions to signed-in', async () => {
    const getNonce = vi.fn().mockResolvedValue('nonce98765');
    const verify = vi.fn().mockResolvedValue(true);
    const onSignIn = vi.fn();

    const { user, signedMessages } = await setup({
      props: {
        getNonce,
        verify,
        onSignIn,
        statement: 'Welcome to Hone.',
      },
    });

    await user.click(
      screen.getByRole('button', { name: 'Sign in with Ethereum' })
    );

    await screen.findByRole('button', { name: 'Sign out' });
    expect(getNonce).toHaveBeenCalledTimes(1);
    expect(signedMessages).toHaveLength(1);
    expect(signedMessages[0]).toContain('Nonce: nonce98765');
    expect(signedMessages[0]).toContain('Welcome to Hone.');
    expect(verify).toHaveBeenCalledWith({
      message: signedMessages[0],
      signature: fakeSignature,
      address: checksummedAccount,
    });
    expect(onSignIn).toHaveBeenCalledWith({
      message: signedMessages[0],
      signature: fakeSignature,
      address: checksummedAccount,
    });
    expect(screen.getByText('0xd8dA…6045')).toBeTruthy();
  });

  it('shows signing state while wallet signature is pending and prevents duplicate clicks', async () => {
    let resolveSign!: (sig: Hex) => void;
    const onSign = vi.fn(
      () => new Promise<Hex>((resolve) => (resolveSign = resolve))
    );

    const { user } = await setup({ onSign });
    const button = screen.getByRole<HTMLButtonElement>('button', {
      name: 'Sign in with Ethereum',
    });

    await user.click(button);
    await waitFor(() => expect(onSign).toHaveBeenCalledTimes(1));
    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'Signing in…' })
        .disabled
    ).toBe(true);

    resolveSign(fakeSignature);
    await screen.findByRole('button', { name: 'Sign out' });
  });

  it('calls onSignOut and returns to signed-out state', async () => {
    const onSignOut = vi.fn().mockResolvedValue(undefined);
    const { user } = await setup({ props: { onSignOut } });

    await user.click(
      screen.getByRole('button', { name: 'Sign in with Ethereum' })
    );
    await user.click(await screen.findByRole('button', { name: 'Sign out' }));

    expect(onSignOut).toHaveBeenCalledTimes(1);
    await screen.findByRole('button', { name: 'Sign in with Ethereum' });
  });

  it('shows an error when the user rejects signing', async () => {
    const onError = vi.fn();
    const { user } = await setup({
      onSign: async () => {
        throw new UserRejectedRequestError(new Error('User denied'));
      },
      props: { onError },
    });

    await user.click(
      screen.getByRole('button', { name: 'Sign in with Ethereum' })
    );

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toMatch(/User rejected the request/);
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it('shows an error when verify returns false', async () => {
    const verify = vi.fn().mockResolvedValue(false);
    const onError = vi.fn();
    const { user } = await setup({ props: { verify, onError } });

    await user.click(
      screen.getByRole('button', { name: 'Sign in with Ethereum' })
    );

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe('Signature verification failed.');
    expect(onError).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole('button', { name: 'Sign in with Ethereum' })
    ).toBeTruthy();
  });
});
