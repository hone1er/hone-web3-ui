# hone-tip-drawer

A customizable tipping component for any React app, built with [wagmi](https://wagmi.sh) and [shadcn/ui](https://ui.shadcn.com). Give it an address and visitors can tip you straight from their wallet.

- Your own title, description and button
- Any chain in your wagmi config
- Native currencies, built-in stablecoins, or any other ERC-20
- Asks the wallet to switch chains when needed and links to the transaction on the chain's block explorer

## Installation

```bash
npm install hone-tip-drawer wagmi viem @tanstack/react-query
```

Requires React 18 or later, viem 2 and wagmi 2.10.2 or later (including wagmi 3).

## Setup

### 1. wagmi

`TipDrawer` uses your app's wagmi config, so render it inside `WagmiProvider` and `QueryClientProvider`. If your app doesn't use wagmi yet, this is all it needs:

```jsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TipDrawer } from 'hone-tip-drawer';
import { createConfig, http, WagmiProvider } from 'wagmi';
import { base, mainnet } from 'wagmi/chains';

const config = createConfig({
  chains: [mainnet, base],
  transports: {
    [mainnet.id]: http(),
    [base.id]: http(),
  },
});
const queryClient = new QueryClient();

export default function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <TipDrawer tipJarAddress='0xYourAddress' />
      </QueryClientProvider>
    </WagmiProvider>
  );
}
```

Connecting a wallet is up to your app, either with [wagmi's hooks](https://wagmi.sh/react/guides/connect-wallet) or a library such as RainbowKit or ConnectKit. Until a wallet is connected, the drawer asks the visitor to connect one and keeps the Send button disabled.

### 2. Tailwind CSS

The component is styled with Tailwind classes and the shadcn/ui theme.

**If your app already uses shadcn/ui**, Tailwind only has to scan the package. With Tailwind 4, add this to your CSS file (paths are relative to that file):

```css
@source '../node_modules/hone-tip-drawer/dist';
```

With Tailwind 3, add this to `content` in `tailwind.config.js`:

```js
'./node_modules/hone-tip-drawer/dist/*.{js,mjs}',
```

**If it doesn't**, load the theme from this package as well:

1. With Tailwind 4, add this to your CSS file:

   ```css
   @config '../node_modules/hone-tip-drawer/tailwind.config.js';
   @source '../node_modules/hone-tip-drawer/dist';
   ```

   With Tailwind 3, use the package's config as a preset in `tailwind.config.js`:

   ```js
   module.exports = {
     presets: [require('hone-tip-drawer/tailwind.config.js')],
     content: [
       './src/**/*.{js,jsx,ts,tsx}',
       './node_modules/hone-tip-drawer/dist/*.{js,mjs}',
     ],
   };
   ```

2. Copy the two `@layer base` blocks from [`globals.css`](https://github.com/hone1er/hone-tip-drawer/blob/main/src/styles/globals.css) into your CSS file. They hold the theme's colors, so change them to match your app.

## Usage

The receiving address is the only required prop. Everything else can be customized:

```jsx
import { TipDrawer } from 'hone-tip-drawer';
import { arbitrum, base } from 'wagmi/chains';

export function TipJar() {
  return (
    <TipDrawer
      tipJarAddress='0xYourAddress'
      title='Buy me a coffee'
      description='Tips keep this project running. Thank you!'
      chains={[base.id, arbitrum.id]}
      currencies={[
        'native',
        'USDC',
        {
          name: 'Arbitrum',
          symbol: 'ARB',
          decimals: 18,
          addresses: {
            [arbitrum.id]: '0x912CE59144191C1204E64559FE8253a0e49E6548',
          },
        },
      ]}
      trigger={<button>☕ Tip me</button>}
    />
  );
}
```

If the visitor is on a chain you don't offer, the first one in `chains` is preselected and their wallet is asked to switch when they send. If there's only one currency to choose from, it's preselected too.

### Props

| Prop            | Type                | Default                              | Description                                                                                                |
| --------------- | ------------------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `tipJarAddress` | `` `0x${string}` `` | **Required**                         | The address that receives the tips. Make sure you control it on every chain you offer.                     |
| `title`         | `ReactNode`         | "Send a tip!"                        | Heading of the drawer.                                                                                     |
| `description`   | `ReactNode`         | "Show your appreciation with a tip." | Text under the title.                                                                                      |
| `chains`        | `number[]`          | Every chain in your wagmi config     | Ids of the chains to offer, in order. Chains that aren't in your wagmi config are left out.                |
| `currencies`    | `TipCurrency[]`     | `'native'` and every built-in token  | Currencies to offer, in order. Each is only shown on the chains it exists on.                              |
| `trigger`       | `ReactElement`      | A "Send Tip" button                  | Element that opens the drawer. It has to accept a ref and button props, as a plain `<button>` does.        |
| `className`     | `string`            |                                      | Extra classes for the default button.                                                                      |

### Currencies

Each entry in `currencies` is one of:

- `'native'`: the chain's own currency, such as ETH on Base or POL on Polygon.
- The symbol of a built-in token:

  | Token    | Chains                                      |
  | -------- | ------------------------------------------- |
  | `'USDC'` | Ethereum, Optimism, Polygon, Base, Arbitrum |
  | `'DAI'`  | Ethereum, Optimism, Polygon, Base, Arbitrum |
  | `'USDT'` | Ethereum                                    |
  | `'WETH'` | Polygon                                     |
  | `'POL'`  | Ethereum                                    |

- An object describing any other ERC-20: `{ name, symbol, decimals, addresses }`, where `addresses` maps chain ids to the token's contract address. Copy the addresses and decimals from the token's official documentation, because a wrong value sends the wrong token or amount. If a token's decimals differ between chains, add one entry for each.

In TypeScript, `TipDrawerProps`, `TipCurrency` and `TipToken` are exported for typing your own configuration.

## More components

Besides `TipDrawer`, the package exports building blocks for wallet-based apps. All of them need the same `WagmiProvider` / `QueryClientProvider` setup and Tailwind configuration as `TipDrawer`. Props, data types and helpers are exported with full TypeScript types.

| Component | Group | Purpose |
| --- | --- | --- |
| `TipDrawer` | Payments | Drawer for tipping an address in native or ERC-20 currency |
| `CryptoCheckout` | Payments | Pay a fixed amount (token or USD) to a recipient. Helpers: `usdToTokenAmount`, `getPaymentUri` |
| `SplitPaymentDrawer` | Payments | Split one payment between several recipients. Helpers: `getSplitBps`, `splitAmount` |
| `TokenGate` | Payments | Render children only if the wallet holds ERC-20, ERC-721 or ERC-1155 tokens |
| `AddressBadge` | Identity | Shortened address with ENS name, avatar, copy and explorer link |
| `AddressInput` | Identity | Address field with ENS resolution and validation |
| `SiweButton` | Identity | Sign-In with Ethereum button. Helper: `formatSiweMessage` |
| `ApproveAndCallButton` | Tokens | Approves an ERC-20 allowance, then runs a contract call |
| `AllowanceTable` | Tokens | Lists ERC-20 allowances and lets users revoke or change them |
| `TokenAmountInput` | Tokens | Amount field with a currency selector |
| `ChainGuard` | Transactions | Shows children only on the right chain, otherwise offers a switch |
| `TxStatus` | Transactions | Pending, confirmed and failed state of a transaction. Helper: `getWalletErrorMessage` |
| `GasFeePreview` | Transactions | Estimated network fee, optionally in USD |
| `TxPreview` | Transactions | What a transaction would do: tokens out and in, approvals, and whether it fails |
| `RecipientCheck` | Transactions | Warns about lookalike addresses, token contracts and wallets on the wrong chain. Helper: `rememberRecipient` |
| `WithdrawalTracker` | Transactions | Guides a withdrawal from an OP Stack chain through proving, waiting and finishing |
| `VaultCard` | Earning | Deposit to and withdraw from any ERC-4626 vault |
| `MerkleClaim` | Earning | Claim from a `MerkleDistributor` airdrop. Server helper: `buildMerkleClaims` |
| `VestingSchedule` | Earning | Chart and release button for an OpenZeppelin `VestingWallet` |
| `SupporterWall` | Community | Recent and top tippers. Server helper: `fetchTips` |
| `DelegateVotes` | Community | Voting power of a governance token, and who it's delegated to |
| `ProposalCard` | Community | Votes, quorum and time left for an OpenZeppelin Governor proposal, with voting |
| `SignedContent` | Signatures | Shows that a text was signed by its author and hasn't changed. Goes with `SignContentButton` |
| `TicketPass` | Signatures | NFT ticket as a QR code that keeps changing |
| `TicketScanner` | Signatures | Checks those codes at the door, with a camera or handheld scanner |
| `SubscribeButton` | Payments | Approve a recurring payment once, and cancel it later |

Some of them need more than a wallet:

| Component | Also needs |
| --- | --- |
| `SupporterWall` | Somewhere to get the tips from: an indexer, or a server that runs `fetchTips` |
| `MerkleClaim` | Static files with everyone's claims, made with `buildMerkleClaims` |
| `TicketScanner` | A server that records used tickets, if you have more than one scanner |
| `SubscribeButton` | A server that collects the payments, and a wallet with ERC-7715 (such as MetaMask) |
| `TxPreview` | viem 2.23 or later, and an RPC with `eth_simulateV1` |
| `WithdrawalTracker` | A recent viem (tested with 2.58), and an RPC for the L2 with `eth_getProof` for blocks up to about a day old |

### Payments

```jsx
import { CryptoCheckout, SplitPaymentDrawer, TokenGate } from 'hone-tip-drawer';

<CryptoCheckout recipient='0xShop' amount='25' denomination='usd' tokenPrices={{ ETH: 3000 }} onSuccess={(p) => console.log(p)} />

<SplitPaymentDrawer
  recipients={[
    { address: '0xAlice', share: 60 },
    { address: '0xBob', share: 40 },
  ]}
/>

<TokenGate requirements={{ type: 'erc721', address: '0xNft' }} fallback={{ locked: <p>Holders only</p> }}>
  <SecretContent />
</TokenGate>
```

### Identity

```jsx
import { AddressBadge, AddressInput, SiweButton } from 'hone-tip-drawer';

<AddressBadge address='0xYourAddress' showEns copyable />
<AddressInput onChange={(address) => setRecipient(address)} />
<SiweButton getNonce={fetchNonce} verify={(params) => api.verify(params)} />
```

### Tokens

```jsx
import { AllowanceTable, ApproveAndCallButton, TokenAmountInput } from 'hone-tip-drawer';

<TokenAmountInput value={amount} onValueChange={setAmount} />
<ApproveAndCallButton token='0xToken' spender='0xSpender' amount={1000000n} onExecute={deposit}>
  Deposit
</ApproveAndCallButton>
<AllowanceTable items={allowances} />
```

### Transactions

```jsx
import { ChainGuard, GasFeePreview, TxStatus } from 'hone-tip-drawer';

<ChainGuard chainId={8453}>
  <GasFeePreview to='0xContract' data={calldata} />
  <TxStatus hash={hash} />
</ChainGuard>
```

`TxPreview` takes the same `to`, `data` and `value` as `GasFeePreview`, or several `calls`. Use `onResult` to disable your button when the transaction would fail:

```jsx
import { RecipientCheck, TxPreview, WithdrawalTracker, rememberRecipient } from 'hone-tip-drawer';

<TxPreview to='0xContract' data={calldata} onResult={(result) => setCanSend(!!result?.willSucceed)} />
```

`RecipientCheck` compares an address with the ones paid before. Call `rememberRecipient` after each payment to save them in the browser, or pass your own `knownAddresses`:

```jsx
<AddressInput onChange={setRecipient} />
<RecipientCheck address={recipient} token='0xToken' />
<TxStatus hash={hash} onConfirmed={() => rememberRecipient(recipient)} />
```

`WithdrawalTracker` reads its progress from the chains, so the hash of the withdrawal is all you have to save. The user can come back days later. Both chains have to be in your wagmi config:

```jsx
<WithdrawalTracker l2ChainId={10} hash={withdrawalHash} />
```

Many free RPCs don't give proofs for blocks that are more than a few minutes or hours old. Proving then fails with a message that says so. On Base in particular, check that yours does.

### Earning

```jsx
import { MerkleClaim, VaultCard, VestingSchedule } from 'hone-tip-drawer';

<VaultCard vault='0xVault' description='Earns interest on your USDC.' />
<VestingSchedule vestingWallet='0xVestingWallet' token='0xToken' />
<MerkleClaim distributor='0xDistributor' claims='/claims' />
```

For `MerkleClaim`, make the files once with a script. They're split up so that visitors only download a small part of the list:

```js
import { mkdirSync, writeFileSync } from 'node:fs';
import { buildMerkleClaims } from 'hone-tip-drawer/server';

const { merkleRoot, total, shards } = buildMerkleClaims([
  { address: '0xAlice', amount: 1000000n },
  { address: '0xBob', amount: 2500000n },
]);
mkdirSync('public/claims', { recursive: true });
for (const [name, claims] of Object.entries(shards)) {
  writeFileSync(`public/claims/${name}.json`, JSON.stringify(claims));
}
// Deploy a MerkleDistributor with `merkleRoot`, and send it `total` tokens.
```

The format is the one of Uniswap's [merkle-distributor](https://github.com/Uniswap/merkle-distributor), including the version with a deadline. The list is public, as anyone can download the files.

### Community

```jsx
import { DelegateVotes, ProposalCard, SupporterWall } from 'hone-tip-drawer';

<SupporterWall
  loadTips={() => fetch('/api/tips').then((response) => response.json())}
  tokenPrices={{ ETH: 3000, USDC: 1 }}
/>
<DelegateVotes token='0xGovernanceToken' delegates={[{ address: '0xAda', name: 'Ada' }]} />
<ProposalCard governor='0xGovernor' proposalId={proposalId} title='Fund the docs team' />
```

`fetchTips` reads tips from a chain's events, for example in a Next.js route. Each call searches every block since `fromBlock`, so on a busy site save the results and only ask for new blocks:

```js
import { fetchTips } from 'hone-tip-drawer/server';
import { createPublicClient, http } from 'viem';
import { base } from 'viem/chains';

const client = createPublicClient({ chain: base, transport: http(process.env.RPC_URL) });

export async function GET() {
  const tips = await fetchTips(client, {
    recipient: '0xYourAddress',
    fromBlock: 30000000n,
    maxBlockRange: 2000, // Depends on your RPC provider.
  });
  // JSON has no bigint.
  return Response.json(tips.map((tip) => ({ ...tip, amount: String(tip.amount) })));
}
```

It finds ERC-20 tips on every chain. Tips in ETH only show up on chains with [EIP-7708](https://eips.ethereum.org/EIPS/eip-7708); elsewhere, plain transfers leave no event and you need an indexer for them. It returns every transfer of the tokens you list, not only the ones made with `TipDrawer`.

### Signatures

```jsx
import { SignContentButton, SignedContent, TicketPass, TicketScanner } from 'hone-tip-drawer';

<SignContentButton title={title} content={content} onSigned={(signed) => save({ title, content, ...signed })} />

<SignedContent title={post.title} content={post.content} author='0xAuthor' signature={post.signature} signedAt={post.signedAt}>
  {(content) => <Markdown>{content}</Markdown>}
</SignedContent>
```

Readers don't need a wallet. The date is the one the author's device gave, so it isn't proof of when something was written.

```jsx
<TicketPass event='Hone Meetup' contract='0xNft' tokenId={42n} />

<TicketScanner
  event='Hone Meetup'
  contract='0xNft'
  checkIn={async ({ key }) => {
    const response = await fetch('/api/check-in', { method: 'POST', body: JSON.stringify({ key }) });
    if (!response.ok) throw new Error();
    return (await response.json()).isFirst;
  }}
/>
```

The holder signs once to open the ticket, after which the code changes every 15 seconds. A copy works for up to 45 seconds, so what really stops sharing is that each ticket is only admitted once. Without `checkIn`, the scanner's own browser keeps track, which is only enough for a single scanner. Your server should require a login for `/api/check-in` and record the key in one step, such as an insert into a column that's unique. Cameras only work on `https` pages.

### Subscriptions

```jsx
import { SubscribeButton } from 'hone-tip-drawer';

<SubscribeButton
  token='0xUsdc'
  amount={10000000n}
  interval='month'
  collector='0xYourServerAccount'
  recipient='0xYourAddress'
  description='Pro plan'
  subscription={user.subscription}
  onSubscribe={(subscription) => api.saveSubscription(subscription)}
/>
```

The wallet approves a limit per period, which its contracts enforce. Nothing is paid until your server collects it, for example with MetaMask's [Smart Accounts Kit](https://docs.metamask.io/smart-accounts-kit/):

```js
import { erc7710WalletActions } from '@metamask/smart-accounts-kit/actions';

const client = createWalletClient({ account: collector, chain, transport: http() }).extend(erc7710WalletActions());

await client.sendTransactionWithDelegation({
  to: subscription.token,
  data: encodeFunctionData({ abi: erc20Abi, functionName: 'transfer', args: [subscription.recipient, BigInt(subscription.amount)] }),
  permissionContext: subscription.context,
  delegationManager: subscription.delegationManager,
});
```

- Check on your server that the subscription has the token, amount, period and recipient you expect: it comes from the visitor's browser.
- A month is 30 days. What isn't collected in a period doesn't carry over.
- Users can also cancel in their wallet, and may not have enough tokens. Treat a failed collection as a missed payment.
- Keep the key of the `collector` account safe. In wallets that can't restrict the recipient, it could send the money elsewhere, up to the limit.

### Server helpers

`hone-tip-drawer/server` has the functions that don't need React: `buildMerkleClaims`, `verifyMerkleClaim`, `fetchTips`, `rankSupporters`, `verifyTicket`, `isSignedBy` and `formatSignedContentMessage`. Import them from there in servers and scripts.

Check the exported `*Props` types for every option.

## Upgrading

From 0.2:

- `@tanstack/react-query` 5 is now listed as a peer dependency. wagmi already needed it, so there's nothing to install.

From 0.1:

- New props: `title`, `chains`, `currencies` and `trigger`.
- The default description no longer mentions the author of this package. Use `description` to set your own.

From 0.0.x:

- The recipient is now set with `tipJarAddress`. Earlier releases ignored that prop and read the `NEXT_PUBLIC_TIP_ADDRESS` environment variable instead.
- `wagmi`, `viem` and `react` are now peer dependencies, so the component shares your app's copies.

## Development

```bash
npm install
npm test
npm run typecheck
npm run build
```

## License

MIT

## Author

Created by hone1er.
