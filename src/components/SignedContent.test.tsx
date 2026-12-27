import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { formatSignedContentMessage } from '../signedContent';
import { account, setup, stranger, wallet } from '../test/harness';
import { SignContentButton, SignedContent } from './SignedContent';

const post = {
  content: 'Hello\n\ncafé',
  title: 'First post',
  signedAt: '2026-12-26T10:00:00.000Z',
};
const sign = (signer = wallet) =>
  signer.signMessage({ message: formatSignedContentMessage(post) });

afterEach(cleanup);

it('confirms the author without a wallet or network', async () => {
  const signature = await sign();
  const onStatusChange = vi.fn();
  await setup(
    <SignedContent
      {...post}
      // The same text, as another system might store it.
      content={'Hello\r\n\r\ncafe\u0301'}
      signedAt={new Date(post.signedAt)}
      author={account}
      signature={signature}
      onStatusChange={onStatusChange}
    />,
    {
      connected: false,
      onRequest: () => {
        throw new Error('offline');
      },
    }
  );
  await screen.findByText(/unchanged since/);
  expect(onStatusChange).toHaveBeenLastCalledWith('verified');
});

it.each([
  ['content', { content: 'Hello\n\ncafe' }],
  ['title', { title: 'Last post' }],
  ['date', { signedAt: '2026-12-27T10:00:00.000Z' }],
  ['author', { author: stranger.address }],
  ['date into nonsense', { signedAt: 'yesterday' }],
])('notices a changed %s', async (_, change) => {
  const signature = await sign();
  await setup(
    <SignedContent {...post} author={account} signature={signature} {...change} />
  );
  await screen.findByText(/doesn't match the author's signature/);
  expect(screen.queryByText(/unchanged since/)).toBeNull();
});

it("doesn't call content fake when it can't check", async () => {
  const signature = await sign(stranger);
  let isOffline = true;
  const { user } = await setup(
    <SignedContent {...post} author={account} signature={signature} />,
    {
      onRequest: (method) => {
        if (isOffline && method === 'eth_getCode') throw new Error('offline');
      },
    }
  );
  await screen.findByText("Couldn't check the signature.", {}, { timeout: 3000 });
  isOffline = false;
  await user.click(screen.getByRole('button', { name: 'Try again' }));
  await screen.findByText(/doesn't match the author's signature/);
});

it('signs content that then checks out', async () => {
  const onSigned = vi.fn();
  const { user, rerender } = await setup(
    <SignContentButton content={post.content} title={post.title} onSigned={onSigned} />
  );
  await user.click(screen.getByRole('button', { name: 'Sign and publish' }));
  await waitFor(() => expect(onSigned).toHaveBeenCalledOnce());
  rerender(
    <SignedContent
      content={post.content}
      title={post.title}
      {...onSigned.mock.calls[0][0]}
    >
      {(content) => <pre>{content.toUpperCase()}</pre>}
    </SignedContent>
  );
  await screen.findByText(/unchanged since/);
  screen.getByText(/HELLO/);
});
