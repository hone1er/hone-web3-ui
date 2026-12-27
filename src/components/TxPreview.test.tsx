import { cleanup, screen } from '@testing-library/react';
import {
  encodeAbiParameters,
  encodeErrorResult,
  encodeEventTopics,
  maxUint256,
  numberToHex,
  pad,
  parseAbi,
  type Address,
  type Hex,
} from 'viem';
import { afterEach, expect, it, vi } from 'vitest';
import * as wagmi from 'wagmi';
import { account, setup, stranger } from '../test/harness';
import { TxPreview } from './TxPreview';

vi.mock('wagmi', { spy: true });

const [token, nft] = [1, 2].map((n) => numberToHex(n, { size: 20 }));
const spender = stranger.address;
const native = '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee';
const events = parseAbi([
  'event Approval(address indexed owner, address indexed spender, uint256 value)',
  'event ApprovalForAll(address indexed owner, address indexed operator, bool approved)',
]);

const approve = (owner: Address, value: bigint) => ({
  address: token,
  topics: encodeEventTopics({ abi: events, eventName: 'Approval', args: { owner, spender } }),
  data: numberToHex(value, { size: 32 }),
});
const receiveNft = {
  address: nft,
  topics: [
    '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef',
    pad(spender),
    pad(account),
    numberToHex(42, { size: 32 }),
  ],
  data: '0x' as Hex,
};
const approveCollection = {
  address: nft,
  topics: encodeEventTopics({
    abi: events,
    eventName: 'ApprovalForAll',
    args: { owner: account, operator: spender },
  }),
  data: encodeAbiParameters([{ type: 'bool' }], [true]),
};
const change = (address: Address, symbol: string, decimals: number, diff: bigint) => ({
  token: { address, symbol, decimals },
  value: { diff },
});

/** Previews a transaction of which the simulation has this outcome. */
async function preview(outcome: unknown, props = {}) {
  const simulateCalls = vi.fn(async () => {
    if (outcome instanceof Error) throw outcome;
    return { assetChanges: [], ...(outcome as object) };
  });
  const names: Record<string, string> = { [token]: 'USDC', [nft]: 'PUNK' };
  const client = {
    simulateCalls,
    readContract: async ({ address, functionName }: { address: string; functionName: string }) =>
      functionName === 'symbol' ? names[address] : 6,
  };
  vi.mocked(wagmi.usePublicClient).mockReturnValue(client as never);
  const onResult = vi.fn();
  await setup(<TxPreview to={token} data='0x12' onResult={onResult} {...props} />);
  return { onResult, simulateCalls };
}
const succeed = (logs: unknown[], assetChanges: unknown[] = []) => ({
  results: [{ status: 'success', logs }],
  assetChanges,
});

afterEach(cleanup);

it('shows what leaves and what arrives', async () => {
  const { onResult } = await preview(
    succeed(
      [receiveNft],
      [
        change(native, 'ETH', 18, 0n),
        // viem counts NFTs too, but doesn't say which ones.
        change(nft, 'PUNK', 1, 1n),
        change(token, 'USDC', 6, -1_500_000n),
      ]
    )
  );
  expect((await screen.findByText('You send')).parentElement?.textContent).toMatch(/1\.5 USDC/);
  expect(screen.getByText('You get').parentElement?.textContent).toMatch(/PUNK #42/);
  expect(onResult.mock.lastCall![0]).toMatchObject({
    willSucceed: true,
    changes: [
      { type: 'erc20', amount: -1_500_000n },
      { type: 'nft', tokenId: 42n, amount: 1n },
    ],
  });
});

it.each([
  ['an unlimited approval', [approve(account, maxUint256)], /spend all your USDC, with no limit/],
  ['a limited approval', [approve(account, 5_000_000n)], /spend up to 5 USDC/],
  ['only the last of two approvals', [approve(account, 5n), approve(account, 0n)], /Stops .* from using your USDC/],
  ['access to a whole collection', [approveCollection], /move all your PUNK NFTs/],
])('warns about %s', async (_, logs, message) => {
  await preview(succeed(logs));
  await screen.findByText(message);
  expect(screen.queryByText(/stay the same/)).toBeNull();
});

it("ignores other people's approvals", async () => {
  await preview(succeed([approve(spender, maxUint256)]));
  await screen.findByText('Your balances and approvals stay the same.');
});

it.each([
  [
    'a message',
    encodeErrorResult({ abi: parseAbi(['error Error(string)']), args: ['Sale is over'] }),
    'Sale is over',
  ],
  [
    'a custom error',
    encodeErrorResult({ abi: parseAbi(['error SaleClosed()']) }),
    'SaleClosed',
  ],
  ['no reason', '0x', /without giving a reason/],
])('explains a failure with %s', async (_, data, message) => {
  const { onResult } = await preview(
    { results: [{ status: 'success' }, { status: 'failure', data }] },
    { abi: parseAbi(['error SaleClosed()']) }
  );
  await screen.findByText('This transaction would fail');
  await screen.findByText(message);
  expect(onResult.mock.lastCall![0]).toMatchObject({ willSucceed: false });
});

it("doesn't guess when the simulation itself is unavailable", async () => {
  const { onResult } = await preview(new Error('method not supported'), {
    refreshInterval: false,
  });
  await screen.findByText(/Couldn't preview this transaction/, {}, { timeout: 4000 });
  expect(onResult.mock.lastCall![0]).toBeUndefined();
});

it('says when there is not enough to send', async () => {
  await preview(new Error('insufficient funds for transfer'), { value: 5n });
  await screen.findByText('Not enough ETH to send this.');
});
