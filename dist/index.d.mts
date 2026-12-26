import * as React from 'react';
import { Address, Abi, Hash, Hex } from 'viem';
import * as class_variance_authority_types from 'class-variance-authority/types';
import { VariantProps } from 'class-variance-authority';

/** An ERC-20 token, with its contract address on each chain it can be sent on. */
type TipToken = {
    name: string;
    symbol: string;
    decimals: number;
    /** Contract addresses, keyed by chain id. */
    addresses: Record<number, Address>;
};
type BuiltInToken = 'USDC' | 'USDT' | 'DAI' | 'WETH' | 'POL';
/**
 * - `'native'`: the chain's own currency, such as ETH on Base or POL on Polygon.
 * - A token symbol: one of the tokens this package knows the addresses of.
 * - A `TipToken`: any other ERC-20.
 */
type TipCurrency = 'native' | BuiltInToken | TipToken;
/** A currency as it exists on one specific chain. */
type ChainCurrency = {
    id: string;
    name: string;
    symbol: string;
    decimals: number;
    /** Undefined for the chain's native currency. */
    address?: Address;
};

type TipDrawerProps = {
    /** Address that receives the tips, on every chain that's offered. */
    tipJarAddress: Address;
    /** Heading of the drawer. */
    title?: React.ReactNode;
    /** Text under the title. */
    description?: React.ReactNode;
    /**
     * Ids of the chains to offer, in order. They also have to be in your wagmi
     * config; ones that aren't are left out. Defaults to every chain in the config.
     */
    chains?: readonly number[];
    /**
     * Currencies to offer, in order. Each is only shown on the chains it exists
     * on. Defaults to the native currency and every built-in token.
     */
    currencies?: readonly TipCurrency[];
    /**
     * Element that opens the drawer, instead of the default button. It has to
     * accept a ref and button props, as a plain `<button>` does.
     */
    trigger?: React.ReactElement;
    /** Extra classes for the default button. */
    className?: string;
};
declare function TipDrawer({ tipJarAddress, title, description, chains: chainIds, currencies: offeredCurrencies, trigger, className, }: TipDrawerProps): React.JSX.Element;

type AddressBadgeProps = {
    /** Ethereum address to display. */
    address: Address;
    /** Chain id used to auto-resolve the block explorer URL (defaults to current wagmi chain). */
    chainId?: number;
    /** Chain id used for ENS name and avatar resolution (defaults to Ethereum mainnet, 1). */
    ensChainId?: number;
    /** Whether to resolve and display the ENS name. Defaults to `true`. */
    showEns?: boolean;
    /** Whether to display the ENS avatar or a deterministic fallback identicon. Defaults to `true`. */
    showAvatar?: boolean;
    /** Whether to show a copy-to-clipboard button. Defaults to `true`. */
    copyable?: boolean;
    /** Whether to show a block explorer link when an explorer URL is available. Defaults to `true`. */
    showExplorerLink?: boolean;
    /** Custom block explorer base URL (e.g. `https://etherscan.io`) or full address URL. Overrides wagmi chain lookup. */
    explorerUrl?: string;
    /** Number of leading characters to keep when truncating (including `0x`). Defaults to `6`. */
    prefixLength?: number;
    /** Number of trailing characters to keep when truncating. Defaults to `4`. */
    suffixLength?: number;
    /** Show the full checksummed address instead of truncating. Defaults to `false`. */
    full?: boolean;
    /** Visual size of the badge. Defaults to `'md'`. */
    size?: 'sm' | 'md' | 'lg';
    /** Duration in milliseconds to display copied feedback. Defaults to `2000`. */
    copiedDuration?: number;
    /** Callback fired after the address is copied to the clipboard. */
    onCopy?: (address: string) => void;
    /** Extra classes for the root container. */
    className?: string;
};
declare function AddressBadge({ address, chainId, ensChainId, showEns, showAvatar, copyable, showExplorerLink, explorerUrl, prefixLength, suffixLength, full, size, copiedDuration, onCopy, className, }: AddressBadgeProps): React.JSX.Element;

type AddressInputResolveResult = {
    /** Validated checksummed address, or `null` when empty, invalid, or unresolved. */
    address: Address | null;
    /** Resolved ENS name, if available. */
    ensName: string | null;
    /** Resolved ENS avatar URL, if available. */
    ensAvatar: string | null;
    /** Trimmed raw input value. */
    input: string;
};
type AddressInputProps = {
    /** Controlled raw input value. */
    value?: string;
    /** Initial raw input value for uncontrolled usage. */
    defaultValue?: string;
    /** Called with the validated checksummed address (or `null`) and the raw input value. */
    onChange?: (address: Address | null, rawValue: string) => void;
    /** Called when address/ENS/avatar resolution updates. */
    onResolve?: (result: AddressInputResolveResult) => void;
    /** Chain id used for ENS resolution (defaults to Ethereum mainnet, 1). */
    ensChainId?: number;
    /** Whether to resolve ENS names and reverse-resolve hex addresses. Defaults to `true`. */
    enableEns?: boolean;
    /** Reject mixed-case hex addresses with an invalid EIP-55 checksum. Defaults to `true`. */
    strictChecksum?: boolean;
    /** Reject the zero address (`0x0000...0000`). Defaults to `false`. */
    disallowZeroAddress?: boolean;
    /** Optional label displayed above the input. */
    label?: React.ReactNode;
    /** Input placeholder text. Defaults to `'0x… or name.eth'`. */
    placeholder?: string;
    /** Whether the input is disabled. */
    disabled?: boolean;
    /** Optional HTML id for the input element. */
    id?: string;
    /** Optional HTML name attribute for the input element. */
    name?: string;
    /** External error message (takes precedence over internal validation errors). */
    error?: string;
    /** Extra classes for the root container. */
    className?: string;
    /** Extra classes for the `<Input>` element. */
    inputClassName?: string;
};
declare function AddressInput({ value, defaultValue, onChange, onResolve, ensChainId, enableEns, strictChecksum, disallowZeroAddress, label, placeholder, disabled, id, name, error: externalError, className, inputClassName, }: AddressInputProps): React.JSX.Element;

type AllowanceItem = {
    token: Address;
    spender: Address;
    spenderName?: string;
    /** Read from the token when left out. */
    symbol?: string;
    /** Read from the token when left out. */
    decimals?: number;
    /** Defaults to the app's current chain. */
    chainId?: number;
};
type AllowanceTableProps = {
    items: readonly AllowanceItem[];
    className?: string;
};
declare function AllowanceTable({ items, className }: AllowanceTableProps): React.JSX.Element;

type ApproveAndCallContractCall = {
    address: Address;
    abi: Abi;
    functionName: string;
    args?: readonly unknown[];
    /** Native currency to send along with the call. */
    value?: bigint;
};
type ApproveAndCallButtonProps = {
    /** The ERC-20 token to approve. */
    token: Address;
    /** The contract that is allowed to spend the token. */
    spender: Address;
    /** The amount (in base units) the action needs. */
    amount: bigint;
    /**
     * How much to approve when the allowance is too low, in base units. Defaults
     * to exactly `amount`. Values below `amount` are raised to `amount`.
     */
    approvalAmount?: bigint;
    /** Chain to run on. Defaults to the app's current chain. */
    chainId?: number;
    /** The contract call to make once approved. */
    call?: ApproveAndCallContractCall;
    /** Alternative to `call`: any async action to run once approved. */
    onExecute?: () => Promise<unknown> | unknown;
    /** Called after the approval transaction is confirmed. */
    onApproved?: (hash: Hash) => void;
    /** Called after the action succeeded. Gets the hash of a contract call. */
    onSuccess?: (hash?: Hash) => void;
    onError?: (error: unknown) => void;
    /** Label of the button once approved (or when no approval is needed). */
    children?: React.ReactNode;
    approveLabel?: React.ReactNode;
    disabled?: boolean;
    className?: string;
};
declare function ApproveAndCallButton({ token, spender, amount, approvalAmount, chainId: chainIdProp, call, onExecute, onApproved, onSuccess, onError, children, approveLabel, disabled, className, }: ApproveAndCallButtonProps): React.JSX.Element;

type ChainGuardTarget = {
    id: number;
    name: string;
};
type ChainGuardFallbackState = {
    isConnected: boolean;
    currentChainId: number | undefined;
    targetChains: readonly ChainGuardTarget[];
    switchChain: (chainId: number) => Promise<void>;
    isPending: boolean;
    switchingChainId: number | null;
    error: string;
};
type ChainGuardProps = {
    /** Content rendered once the wallet is connected and on an allowed chain. */
    children: React.ReactNode;
    /** Single allowed chain ID. Can be combined with `allowedChainIds`. */
    chainId?: number;
    /** List of allowed chain IDs. When omitted alongside `chainId`, any chain in the wagmi config is allowed. */
    allowedChainIds?: readonly number[];
    /** Whether a connected wallet is required to render `children`. Defaults to `true`. */
    requireConnection?: boolean;
    /** Heading for the default fallback prompt. */
    title?: React.ReactNode;
    /** Description for the default fallback prompt. */
    description?: React.ReactNode;
    /** Custom fallback rendered when the wallet is disconnected. */
    disconnectedFallback?: React.ReactNode;
    /**
     * Custom fallback rendered when the wallet is disconnected (if `disconnectedFallback`
     * is not set) or on a disallowed chain. May be a React node or a render function.
     */
    fallback?: React.ReactNode | ((state: ChainGuardFallbackState) => React.ReactNode);
    /** Called after a network switch succeeds. */
    onSwitchSuccess?: (chainId: number) => void;
    /** Called if switching networks fails. */
    onSwitchError?: (error: Error) => void;
    /** Extra classes for the default fallback card. */
    className?: string;
};
declare function ChainGuard({ children, chainId, allowedChainIds, requireConnection, title, description, disconnectedFallback, fallback, onSwitchSuccess, onSwitchError, className, }: ChainGuardProps): React.JSX.Element;

/**
 * Converts a USD amount into base units of a currency at the given USD price,
 * rounding up so the payment never falls short.
 */
declare function usdToTokenAmount(usd: string, price: number | undefined, decimals: number): bigint | undefined;
/**
 * An EIP-681 URI that asks a wallet to make the payment: a plain transfer for
 * the native currency, a `transfer` call for an ERC-20 token.
 */
declare function getPaymentUri({ recipient, chainId, currency, amount, }: {
    recipient: Address;
    chainId: number;
    currency: Pick<ChainCurrency, 'address'>;
    amount: bigint;
}): string;
/** A completed payment, as passed to `onSuccess`. */
type CryptoCheckoutPayment = {
    hash: Hash;
    chainId: number;
    /** The currency paid with, on the chain it was paid on. */
    currency: ChainCurrency;
    /** Amount paid, in the currency's base units. */
    amount: bigint;
};
type CryptoCheckoutProps = {
    /** Address that receives the payment, on every chain that's offered. */
    recipient: Address;
    /**
     * Price to pay, as a decimal string: an amount of the chosen currency, or
     * of US dollars when `denomination` is `'usd'`.
     */
    amount: string;
    /** What `amount` is in. Defaults to `'token'`. */
    denomination?: 'token' | 'usd';
    /**
     * USD price of one whole token, keyed by symbol (e.g. `{ ETH: 3000, USDC: 1 }`).
     * Needed for `'usd'` amounts; currencies without a price aren't offered.
     */
    tokenPrices?: Record<string, number>;
    /** Heading of the drawer. */
    title?: React.ReactNode;
    /** Text under the title. Defaults to the price. */
    description?: React.ReactNode;
    /**
     * Ids of the chains to offer, in order. They also have to be in your wagmi
     * config; ones that aren't are left out. Defaults to every chain in the config.
     */
    chains?: readonly number[];
    /**
     * Currencies to offer, in order. Each is only shown on the chains it exists
     * on. Defaults to the native currency and every built-in token.
     */
    currencies?: readonly TipCurrency[];
    /** Called once the payment is confirmed on-chain. */
    onSuccess?: (payment: CryptoCheckoutPayment) => void;
    /** Called when sending fails, or the payment reverts. */
    onError?: (error: unknown) => void;
    /**
     * Element that opens the drawer, instead of the default button. It has to
     * accept a ref and button props, as a plain `<button>` does.
     */
    trigger?: React.ReactElement;
    /** Extra classes for the default button. */
    className?: string;
};
declare function CryptoCheckout({ recipient, amount, denomination, tokenPrices, title, description, chains: chainIds, currencies: offeredCurrencies, onSuccess, onError, trigger, className, }: CryptoCheckoutProps): React.JSX.Element;

type GasFeePreviewProps = {
    /** Transaction recipient address. */
    to?: Address;
    /** Encoded calldata for contract calls. */
    data?: Hex;
    /** Native currency value in wei. */
    value?: bigint;
    /** Chain ID to estimate gas on. Defaults to the current wagmi chain. */
    chainId?: number;
    /** Sender address override for gas estimation. Defaults to the connected wallet account. */
    account?: Address;
    /** Optional USD price of 1 unit of the chain's native token (e.g. 3200 for ETH). */
    nativeTokenUsdPrice?: number;
    /** Whether estimation queries are enabled. Defaults to `true` when `to` or `data` is set. */
    enabled?: boolean;
    /** Label shown on the left side of the preview row. */
    label?: React.ReactNode;
    /** When true, also shows the raw estimated gas units (e.g. `21,000 gas`). */
    showGasUnits?: boolean;
    /** Whether to show the manual refresh button. Defaults to `true`. */
    showRefresh?: boolean;
    /** Extra classes for the container. */
    className?: string;
};
declare function GasFeePreview({ to, data, value, chainId, account: accountOverride, nativeTokenUsdPrice, enabled, label, showGasUnits, showRefresh, className, }: GasFeePreviewProps): React.JSX.Element | null;

declare const buttonVariants: (props?: ({
    variant?: "link" | "default" | "destructive" | "outline" | "secondary" | "ghost" | null | undefined;
    size?: "default" | "sm" | "lg" | "icon" | null | undefined;
} & class_variance_authority_types.ClassProp) | undefined) => string;
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
    asChild?: boolean;
}

type SiweMessageParams = {
    /** Optional RFC 3986 URI scheme (e.g. `'https'`). */
    scheme?: string;
    /** RFC 3986 authority requesting the signing (e.g. `'example.com'`). */
    domain: string;
    /** Ethereum address performing the signing. */
    address: Address;
    /** Human-readable ASCII assertion the user will sign (must not contain newlines). */
    statement?: string;
    /** RFC 3986 URI referring to the resource that is the subject of the signing. */
    uri: string;
    /** Current version of the SIWE message. Defaults to `'1'`. */
    version?: '1';
    /** EIP-155 Chain ID to which the session is bound. */
    chainId: number;
    /** Randomized token used to prevent replay attacks (at least 8 alphanumeric characters). */
    nonce: string;
    /** ISO 8601 datetime string or Date of issuance. Defaults to `new Date().toISOString()`. */
    issuedAt?: string | Date;
    /** ISO 8601 datetime string or Date when the message expires. */
    expirationTime?: string | Date;
    /** ISO 8601 datetime string or Date before which the message is invalid. */
    notBefore?: string | Date;
    /** System-specific identifier used to uniquely refer to the sign-in request. */
    requestId?: string;
    /** List of information or references the user wishes to have resolved. */
    resources?: readonly string[];
};
type SiweVerifyParams = {
    message: string;
    signature: Hex;
    address: Address;
};
type SiweButtonProps = {
    /** Async or sync callback returning a fresh nonce. Takes precedence over static `nonce`. */
    getNonce?: () => Promise<string> | string;
    /** Static nonce string (at least 8 alphanumeric characters). Used when `getNonce` is omitted. */
    nonce?: string;
    /** Verification callback called with `{ message, signature, address }`. Return `false` or throw to fail sign-in. */
    verify: (params: SiweVerifyParams) => Promise<boolean | void> | boolean | void;
    /** Domain requesting sign-in. Defaults to `window.location.host`. */
    domain?: string;
    /** URI for the SIWE message. Defaults to `window.location.origin`. */
    uri?: string;
    /** Optional RFC 3986 URI scheme (e.g. `'https'`). */
    scheme?: string;
    /** Optional human-readable statement presented in the wallet prompt. */
    statement?: string;
    /** Chain ID to embed in the SIWE message (defaults to connected wallet chain or current wagmi chain). */
    chainId?: number;
    /** Optional expiration timestamp. */
    expirationTime?: string | Date;
    /** Optional not-before timestamp. */
    notBefore?: string | Date;
    /** Optional request ID. */
    requestId?: string;
    /** Optional resource URIs. */
    resources?: readonly string[];
    /** Controlled signed-in state. When omitted, managed internally. */
    signedIn?: boolean;
    /** Callback fired after sign-in and verification succeed. */
    onSignIn?: (params: SiweVerifyParams) => void;
    /** Callback fired when the user clicks Sign Out. */
    onSignOut?: () => Promise<void> | void;
    /** Callback fired when an error occurs during sign-in or sign-out. */
    onError?: (error: Error) => void;
    /** Label for the sign-in button. Defaults to `'Sign in with Ethereum'`. */
    signInLabel?: React.ReactNode;
    /** Label for the sign-out button. Defaults to `'Sign out'`. */
    signOutLabel?: React.ReactNode;
    /** Label shown when no wallet is connected. Defaults to `'Connect wallet to sign in'`. */
    disconnectedLabel?: React.ReactNode;
    /** Visual variant passed to `<Button>`. */
    variant?: ButtonProps['variant'];
    /** Size passed to `<Button>`. */
    size?: ButtonProps['size'];
    /** Disable the button. */
    disabled?: boolean;
    /** Extra classes for the root container. */
    className?: string;
    /** Extra classes for the action button. */
    buttonClassName?: string;
};
/**
 * Formats an EIP-4361 Sign-In with Ethereum message string.
 */
declare function formatSiweMessage(params: SiweMessageParams): string;
declare function SiweButton({ getNonce, nonce, verify, domain, uri, scheme, statement, chainId, expirationTime, notBefore, requestId, resources, signedIn: controlledSignedIn, onSignIn, onSignOut, onError, signInLabel, signOutLabel, disconnectedLabel, variant, size, disabled, className, buttonClassName, }: SiweButtonProps): React.JSX.Element;

type SplitRecipient = {
    address: Address;
    /** Share of the total, in `shareUnit`s. */
    share: number;
    /** Shown instead of the address in the breakdown. */
    label?: React.ReactNode;
};
/** How recipients' shares are expressed. */
type SplitShareUnit = 'percent' | 'bps';
type SplitTransferStatus = 'idle' | 'signing' | 'pending' | 'confirmed' | 'failed';
/** A recipient's transfer once every split payment is confirmed. */
type SplitTransfer = {
    address: Address;
    amount: bigint;
    hash: Hash;
};
type SplitPaymentResult = {
    chainId: number;
    currency: ChainCurrency;
    /** Total sent, in the currency's base units. */
    total: bigint;
    transfers: SplitTransfer[];
};
/**
 * Converts shares to basis points, or explains why they can't be used: every
 * address has to be valid and every share positive, with at most 2 decimals
 * for percentages and none for basis points, adding up to 100%.
 */
declare function getSplitBps(recipients: readonly SplitRecipient[], shareUnit?: SplitShareUnit): {
    bps: number[];
    error?: undefined;
} | {
    bps?: undefined;
    error: string;
};
/**
 * Splits `total` by basis points. Rounding leftovers go to the last
 * recipient, so the amounts always add up to `total`.
 */
declare function splitAmount(total: bigint, bps: readonly number[]): bigint[];
type SplitPaymentDrawerProps = {
    /** Who gets paid, and their share of the total. */
    recipients: readonly SplitRecipient[];
    /** Whether shares are percentages (default) or basis points. */
    shareUnit?: SplitShareUnit;
    /**
     * Total to split, as a decimal amount of the chosen currency. When left out,
     * the user enters it.
     */
    amount?: string;
    /** Heading of the drawer. */
    title?: React.ReactNode;
    /** Text under the title. */
    description?: React.ReactNode;
    /**
     * Ids of the chains to offer, in order. They also have to be in your wagmi
     * config; ones that aren't are left out. Defaults to every chain in the config.
     */
    chains?: readonly number[];
    /**
     * Currencies to offer, in order. Each is only shown on the chains it exists
     * on. Defaults to the native currency and every built-in token.
     */
    currencies?: readonly TipCurrency[];
    /** Called once every recipient's transfer is confirmed. */
    onSuccess?: (result: SplitPaymentResult) => void;
    /**
     * Element that opens the drawer, instead of the default button. It has to
     * accept a ref and button props, as a plain `<button>` does.
     */
    trigger?: React.ReactElement;
    /** Extra classes for the default button. */
    className?: string;
};
declare function SplitPaymentDrawer({ recipients, shareUnit, amount: fixedAmount, title, description, chains: chainIds, currencies: offeredCurrencies, onSuccess, trigger, className, }: SplitPaymentDrawerProps): React.JSX.Element;

type TokenAmountInputProps = {
    /** The amount as typed, such as `'1.5'`. */
    value: string;
    onValueChange: (value: string) => void;
    /** Called when the selected currency changes (and on its first resolution). */
    onCurrencyChange?: (currency: ChainCurrency | undefined) => void;
    /** Currencies to offer, in order. Defaults to native and every built-in token. */
    currencies?: readonly TipCurrency[];
    /** Chain to use. Defaults to the app's current chain. */
    chainId?: number;
    label?: React.ReactNode;
    disabled?: boolean;
    className?: string;
};
declare function TokenAmountInput({ value, onValueChange, onCurrencyChange, currencies: offeredCurrencies, chainId: chainIdProp, label, disabled, className, }: TokenAmountInputProps): React.JSX.Element;

type BaseRequirement = {
    /** Contract address of the token. */
    address: Address;
    /**
     * Chain the token lives on. Defaults to the gate's `chainId`, or else the
     * chain the wallet is on.
     */
    chainId?: number;
    /** Human-readable description, shown in the default locked message. */
    label?: React.ReactNode;
};
/** Holds at least `minBalance` (in base units) of an ERC-20 token. */
type Erc20Requirement = BaseRequirement & {
    type: 'erc20';
    /** Minimum balance in base units. Defaults to `1n`. */
    minBalance?: bigint;
    /** Used with `symbol` to describe the requirement when there's no `label`. */
    decimals?: number;
    symbol?: string;
};
/**
 * Owns a specific NFT of an ERC-721 collection (`tokenId`), or at least
 * `minBalance` of them (any token id).
 */
type Erc721Requirement = BaseRequirement & {
    type: 'erc721';
    /** When set, the wallet must be the `ownerOf` this token. */
    tokenId?: bigint;
    /** Minimum number of tokens held when no `tokenId` is set. Defaults to `1n`. */
    minBalance?: bigint;
};
/** Holds at least `minBalance` of the ERC-1155 token `tokenId`. */
type Erc1155Requirement = BaseRequirement & {
    type: 'erc1155';
    tokenId: bigint;
    /** Defaults to `1n`. */
    minBalance?: bigint;
};
type TokenGateRequirement = Erc20Requirement | Erc721Requirement | Erc1155Requirement;
/** What the wallet was found to hold for one requirement. */
type TokenGateResult = {
    requirement: TokenGateRequirement;
    /**
     * Balance in base units. For an ERC-721 `tokenId` requirement, `1n` when the
     * wallet owns the token and `0n` otherwise. Undefined if it couldn't be read.
     */
    balance?: bigint;
    met: boolean;
};
type TokenGateStatus = 'disconnected' | 'wrongChain' | 'loading' | 'locked' | 'unlocked';
type TokenGateState = {
    status: TokenGateStatus;
    address?: Address;
    /** Chain the wallet is on. */
    chainId?: number;
    /** Chain the gate requires, if any. */
    requiredChainId?: number;
    results: TokenGateResult[];
    /** Why access couldn't be checked, if a read or the custom check failed. */
    error?: string;
    /** Switches the wallet to `requiredChainId`. */
    switchChain: () => Promise<void>;
    /** Reads the balances again, e.g. after the user acquired the token. */
    refetch: () => void;
};
type TokenGateCheckContext = {
    address: Address;
    chainId?: number;
    results: TokenGateResult[];
};
type FallbackContent = React.ReactNode | ((state: TokenGateState) => React.ReactNode);
type TokenGateProps = {
    /** Content shown once the wallet meets the requirements. */
    children?: React.ReactNode;
    /** Token(s) the wallet has to hold. */
    requirements?: TokenGateRequirement | readonly TokenGateRequirement[];
    /** Whether every requirement (`'all'`, default) or just one has to be met. */
    mode?: 'all' | 'any';
    /**
     * Extra condition, checked after the token requirements pass (or on its own
     * when there are none). May be async.
     */
    check?: (context: TokenGateCheckContext) => boolean | Promise<boolean>;
    /**
     * Chain the wallet has to be on. When set, other chains show the wrong-chain
     * fallback with a switch button, and requirements default to this chain.
     */
    chainId?: number;
    /**
     * Replacements for the default fallback UI. Each can be a node or a function
     * that receives the gate's state.
     */
    fallback?: {
        disconnected?: FallbackContent;
        wrongChain?: FallbackContent;
        loading?: FallbackContent;
        locked?: FallbackContent;
    };
    /** Called whenever the gate's status changes. */
    onStatusChange?: (status: TokenGateStatus) => void;
    /** Extra classes for the default fallback UI. */
    className?: string;
};
declare function TokenGate({ children, requirements: requirementsProp, mode, check, chainId: requiredChainId, fallback, onStatusChange, className, }: TokenGateProps): React.JSX.Element;

/**
 * Extracts a concise, human-readable message from wagmi, viem, or EIP-1193
 * wallet errors.
 */
declare function getWalletErrorMessage(error: unknown): string;
type TxStatusProps = {
    /** Transaction hash to track. When omitted (and no `error` is passed), nothing is rendered. */
    hash?: Hash;
    /** Chain ID the transaction was submitted on. Used for receipt lookup and block explorer links. */
    chainId?: number;
    /** Number of block confirmations to wait for before marking the transaction confirmed. */
    confirmations?: number;
    /** Custom block explorer base URL (overrides the URL from wagmi chain config). */
    explorerUrl?: string;
    /** Optional external error (for example, when sending failed before a hash was returned). */
    error?: unknown;
    /** Custom message displayed while waiting for confirmation. */
    pendingMessage?: React.ReactNode;
    /** Custom message displayed once the transaction is confirmed. */
    confirmedMessage?: React.ReactNode;
    /** Custom message displayed when the transaction reverts or fails to confirm. */
    revertedMessage?: React.ReactNode;
    /** Called once when the transaction receipt confirms with status `"success"`. */
    onConfirmed?: (receipt: {
        blockNumber: bigint;
        gasUsed: bigint;
        transactionHash: Hash;
        status: 'success' | 'reverted';
    }) => void;
    /** Called when the transaction reverts or receipt lookup fails. */
    onError?: (error: Error) => void;
    /** Extra classes for the status banner/card. */
    className?: string;
};
declare function TxStatus({ hash, chainId, confirmations, explorerUrl: customExplorerUrl, error: externalError, pendingMessage, confirmedMessage, revertedMessage, onConfirmed, onError, className, }: TxStatusProps): React.JSX.Element | null;

export { AddressBadge, type AddressBadgeProps, AddressInput, type AddressInputProps, type AddressInputResolveResult, type AllowanceItem, AllowanceTable, type AllowanceTableProps, ApproveAndCallButton, type ApproveAndCallButtonProps, type ApproveAndCallContractCall, type BuiltInToken, ChainGuard, type ChainGuardFallbackState, type ChainGuardProps, type ChainGuardTarget, CryptoCheckout, type CryptoCheckoutPayment, type CryptoCheckoutProps, type Erc1155Requirement, type Erc20Requirement, type Erc721Requirement, GasFeePreview, type GasFeePreviewProps, SiweButton, type SiweButtonProps, type SiweMessageParams, type SiweVerifyParams, SplitPaymentDrawer, type SplitPaymentDrawerProps, type SplitPaymentResult, type SplitRecipient, type SplitShareUnit, type SplitTransfer, type SplitTransferStatus, type TipCurrency, TipDrawer, type TipDrawerProps, type TipToken, TokenAmountInput, type TokenAmountInputProps, TokenGate, type TokenGateCheckContext, type TokenGateProps, type TokenGateRequirement, type TokenGateResult, type TokenGateState, type TokenGateStatus, TxStatus, type TxStatusProps, formatSiweMessage, getPaymentUri, getSplitBps, getWalletErrorMessage, splitAmount, usdToTokenAmount };
