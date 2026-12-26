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

Check the exported `*Props` types for every option.

## Upgrading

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
