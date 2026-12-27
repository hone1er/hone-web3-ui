import * as React from 'react';
import { Address, Abi, Hash, Hex } from 'viem';
import { T as TipCurrency, C as ChainCurrency, M as MerkleClaimEntry, S as Subscription, a as SupporterTip, b as Ticket } from './tickets-CfH7lcDl.mjs';
export { B as BuiltInToken, c as MerkleClaimShard, d as TipToken } from './tickets-CfH7lcDl.mjs';
import * as class_variance_authority_types from 'class-variance-authority/types';
import { VariantProps } from 'class-variance-authority';
import { GetWithdrawalStatusReturnType } from 'viem/op-stack';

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

type DelegateOption = {
    address: Address;
    name: string;
    description?: React.ReactNode;
};
type DelegateVotesProps = {
    /** Address of the governance token (`ERC20Votes` or compatible). */
    token: Address;
    /** Chain of the token. Defaults to the app's current chain. */
    chainId?: number;
    /** Delegates to suggest. */
    delegates?: readonly DelegateOption[];
    title?: React.ReactNode;
    /** Called once the delegation is confirmed. */
    onDelegated?: (result: {
        delegate: Address;
        hash: Hash;
    }) => void;
    className?: string;
};
declare function DelegateVotes({ token, chainId: chainIdProp, delegates, title, onDelegated, className, }: DelegateVotesProps): React.JSX.Element;

type MerkleClaimProps = {
    /** Address of the MerkleDistributor contract. */
    distributor: Address;
    /**
     * Where the claims are: the URL of the folder with the files made by
     * `buildMerkleClaims`, or a function that looks up one wallet's claim.
     */
    claims: string | ((account: Address) => Promise<MerkleClaimEntry | null> | MerkleClaimEntry | null);
    /** Length of the file names, if `buildMerkleClaims` was given another one. */
    shardLength?: number;
    /** Chain of the contract. Defaults to the app's current chain. */
    chainId?: number;
    title?: React.ReactNode;
    description?: React.ReactNode;
    /** Called once the claim is confirmed. */
    onClaimed?: (claim: {
        hash: Hash;
        amount: bigint;
    }) => void;
    className?: string;
};
declare function MerkleClaim({ distributor, claims, shardLength, chainId: chainIdProp, title, description, onClaimed, className, }: MerkleClaimProps): React.JSX.Element;

/** The numbers the contract uses for each kind of vote. */
declare const supportValues: {
    readonly for: 1;
    readonly against: 0;
    readonly abstain: 2;
};
type ProposalVote = keyof typeof supportValues;
type ProposalCardProps = {
    /** Address of the OpenZeppelin Governor contract. */
    governor: Address;
    proposalId: bigint;
    /** Chain of the governor. Defaults to the app's current chain. */
    chainId?: number;
    /** The contract doesn't store these, so pass them along from your own data. */
    title: React.ReactNode;
    description?: React.ReactNode;
    /** Called once the vote is confirmed. */
    onVoted?: (result: {
        vote: ProposalVote;
        hash: Hash;
    }) => void;
    className?: string;
};
declare function ProposalCard({ governor, proposalId, chainId: chainIdProp, title, description, onVoted, className, }: ProposalCardProps): React.JSX.Element;

/** Addresses saved with `rememberRecipient` in this browser, newest first. */
declare function getRememberedRecipients(): Address[];
/**
 * Remembers an address the user has paid, so `RecipientCheck` can spot
 * lookalikes of it later. Call it once a payment is confirmed.
 */
declare function rememberRecipient(address: Address): void;
/**
 * Finds a known address that `address` could be mistaken for. Wallets and
 * explorers show only the first and last few characters, so scammers generate
 * addresses that match those.
 */
declare function findLookalike(address: Address, known: readonly Address[]): Address | undefined;
type RecipientIssueCode = 'invalid' | 'burn-address' | 'token-contract' | 'lookalike' | 'contract-on-other-chain' | 'own-address' | 'unused' | 'contract' | 'unchecked';
type RecipientIssue = {
    code: RecipientIssueCode;
    level: 'danger' | 'warning' | 'info';
    message: string;
};
type RecipientCheckResult = {
    /** The most serious level found, or `'ok'`. */
    level: RecipientIssue['level'] | 'ok';
    issues: RecipientIssue[];
    /** Whether the user has paid this exact address before. */
    isKnown: boolean;
};
type RecipientCheckProps = {
    /** The address to check. Nothing is shown without one. */
    address?: Address | null;
    /** Token being sent, to catch sending it to its own contract. */
    token?: Address;
    /** Chain the payment is made on. Defaults to the app's current chain. */
    chainId?: number;
    /**
     * Addresses the user trusts or has paid before, on top of the ones saved with
     * `rememberRecipient`.
     */
    knownAddresses?: readonly Address[];
    /** Called with every new result, and with `undefined` while checking. */
    onResult?: (result: RecipientCheckResult | undefined) => void;
    className?: string;
};
declare function RecipientCheck({ address, token, chainId: chainIdProp, knownAddresses, onResult, className, }: RecipientCheckProps): React.JSX.Element | null;

type SignedContentStatus = 'verifying' | 'verified'
/** The content was changed, or someone else signed it. */
 | 'invalid'
/** The network couldn't be reached, which only contract wallets need. */
 | 'error';
type SignedContentProps = {
    /** The text that was signed. */
    content: string;
    /** The title that was signed, if any. */
    title?: string;
    /** The date that was signed: an ISO 8601 string, or a `Date`. */
    signedAt: string | Date;
    /** Address of the author you expect. Don't take it from the same place as the content if that place could be tampered with. */
    author: Address;
    signature: Hex;
    /** Chain of the author's wallet, if it's a contract. Defaults to the app's current chain. */
    chainId?: number;
    onStatusChange?: (status: SignedContentStatus) => void;
    /** Renders the content, for example as Markdown. Defaults to plain text. */
    children?: (content: string) => React.ReactNode;
    className?: string;
};
declare function SignedContent({ content, title, signedAt, author, signature, chainId: chainIdProp, onStatusChange, children, className, }: SignedContentProps): React.JSX.Element;
type SignedContentResult = {
    author: Address;
    signature: Hex;
    /** ISO 8601. Save it with the signature: both are needed to check the content. */
    signedAt: string;
};
type SignContentButtonProps = {
    content: string;
    title?: string;
    /** Called with everything `SignedContent` needs. Save it with the content. */
    onSigned: (result: SignedContentResult) => Promise<void> | void;
    children?: React.ReactNode;
    variant?: ButtonProps['variant'];
    size?: ButtonProps['size'];
    disabled?: boolean;
    className?: string;
};
declare function SignContentButton({ content, title, onSigned, children, variant, size, disabled, className, }: SignContentButtonProps): React.JSX.Element;

declare const intervals: {
    readonly day: {
        readonly seconds: 86400;
        readonly label: "per day";
    };
    readonly week: {
        readonly seconds: number;
        readonly label: "per week";
    };
    readonly month: {
        readonly seconds: number;
        readonly label: "every 30 days";
    };
};
type SubscribeButtonProps = {
    /** Address of the ERC-20 token to pay with. */
    token: Address;
    /** Price per period, in base units. This is also the most that can be collected. */
    amount: bigint;
    /** A month is 30 days. Defaults to `'month'`. */
    interval?: keyof typeof intervals;
    /** The account your server collects with. */
    collector: Address;
    /** Who gets paid. Only enforced by wallets that support it. */
    recipient: Address;
    /** Chain of the token. Defaults to the app's current chain. */
    chainId?: number;
    /** When the permission ends, in unix seconds. Defaults to a year from now. */
    expiresAt?: number;
    /** What the subscription is for, shown by the wallet. */
    description: string;
    /**
     * The user's subscription from your server, or `null` if they have none.
     * Leave it out to only remember it until the page is closed.
     */
    subscription?: Subscription | null;
    /** Save the subscription on your server here: collecting is impossible without it. */
    onSubscribe: (subscription: Subscription) => Promise<void> | void;
    /** Called once the cancellation is confirmed. */
    onCancel?: (result: {
        subscription: Subscription;
        hash: Hash;
    }) => void;
    className?: string;
};
declare function SubscribeButton({ token, amount, interval, collector, recipient, chainId: chainIdProp, expiresAt, description, subscription: subscriptionProp, onSubscribe, onCancel, className, }: SubscribeButtonProps): React.JSX.Element;

type SupporterWallProps = {
    /** The tips to show, if you already have them. */
    tips?: readonly SupporterTip[];
    /** Loads the tips, for example from your API or an indexer. */
    loadTips?: () => Promise<readonly SupporterTip[]>;
    /** Milliseconds between loads, or `false` to load once. Defaults to a minute. */
    refreshInterval?: number | false;
    /**
     * USD price of one whole token, keyed by symbol (e.g. `{ ETH: 3000, USDC: 1 }`).
     * Needed to rank top supporters; currencies without a price don't count.
     */
    tokenPrices?: Record<string, number>;
    /** Most entries to show in each list. Defaults to 10. */
    limit?: number;
    title?: React.ReactNode;
    /** Shown when there are no tips yet. */
    emptyMessage?: React.ReactNode;
    className?: string;
};
declare function SupporterWall({ tips: tipsProp, loadTips, refreshInterval, tokenPrices, limit, title, emptyMessage, className, }: SupporterWallProps): React.JSX.Element;

type TicketPassProps = {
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
declare function TicketPass(props: TicketPassProps): React.JSX.Element;

type TicketScannerProps = {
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
declare function TicketScanner({ event, contract, chainId: chainIdProp, checkIn, toleranceSeconds, onAdmitted, className, }: TicketScannerProps): React.JSX.Element;

type TxPreviewCall = {
    to: Address;
    data?: Hex;
    value?: bigint;
};
type TxPreviewChange = {
    type: 'native' | 'erc20' | 'nft';
    /** Contract of the token. Undefined for the native currency. */
    token?: Address;
    symbol: string;
    decimals: number;
    /** In base units. Negative when it leaves the wallet. */
    amount: bigint;
    /** NFTs only, when the token id is known. */
    tokenId?: bigint;
};
type TxPreviewApproval = {
    /** `'nft'` is a single NFT, `'collection'` all NFTs of a contract. */
    type: 'erc20' | 'nft' | 'collection';
    token: Address;
    symbol: string;
    spender: Address;
    /** ERC-20 only, in base units. */
    amount?: bigint;
    decimals?: number;
    tokenId?: bigint;
    isUnlimited: boolean;
    /** Whether it takes away an existing approval instead of granting one. */
    isRevoked: boolean;
};
type TxPreviewResult = {
    willSucceed: boolean;
    /** Why it would fail, if it would. */
    error?: string;
    changes: TxPreviewChange[];
    approvals: TxPreviewApproval[];
};
type TxPreviewProps = {
    /** Contract or account the transaction is sent to. */
    to?: Address;
    /** Encoded calldata for contract calls. */
    data?: Hex;
    /** Native currency value in wei. */
    value?: bigint;
    /** Several calls that run in order, instead of `to`, `data` and `value`. */
    calls?: readonly TxPreviewCall[];
    /** Chain to simulate on. Defaults to the app's current chain. */
    chainId?: number;
    /** Sender to simulate as. Defaults to the connected account. */
    account?: Address;
    /** ABI of the called contract. Only used to name its custom errors. */
    abi?: Abi;
    enabled?: boolean;
    /** Milliseconds between simulations, or `false` to run once. Defaults to 30 seconds. */
    refreshInterval?: number | false;
    /**
     * Called with every new result, and with `undefined` while there is none, for
     * example to disable a button when `willSucceed` is false.
     */
    onResult?: (result: TxPreviewResult | undefined) => void;
    label?: React.ReactNode;
    className?: string;
};
declare function TxPreview({ to, data, value, calls: callsProp, chainId: chainIdProp, account: accountProp, abi, enabled, refreshInterval, onResult, label, className, }: TxPreviewProps): React.JSX.Element | null;

type VaultCardProps = {
    /** Address of the ERC-4626 vault. */
    vault: Address;
    /** Chain the vault is on. Defaults to the app's current chain. */
    chainId?: number;
    /** Heading. Defaults to the vault's name. */
    title?: React.ReactNode;
    description?: React.ReactNode;
    /** Called once a deposit or withdrawal is confirmed. */
    onSuccess?: (result: {
        type: 'deposit' | 'withdraw';
        hash: Hash;
    }) => void;
    className?: string;
};
declare function VaultCard({ vault, chainId: chainIdProp, title, description, onSuccess, className, }: VaultCardProps): React.JSX.Element;

type VestingScheduleProps = {
    /** Address of the OpenZeppelin `VestingWallet` contract. */
    vestingWallet: Address;
    /** The ERC-20 token that's vesting. Leave it out for the native currency. */
    token?: Address;
    /** Chain of the contract. Defaults to the app's current chain. */
    chainId?: number;
    title?: React.ReactNode;
    /** Called once a release is confirmed. */
    onReleased?: (hash: Hash) => void;
    className?: string;
};
declare function VestingSchedule({ vestingWallet, token, chainId: chainIdProp, title, onReleased, className, }: VestingScheduleProps): React.JSX.Element;

type WithdrawalStatus = GetWithdrawalStatusReturnType;
type WithdrawalTrackerProps = {
    /** Hash of the withdrawal on the L2. The only thing to save: the rest is read from the chains. */
    hash: Hash;
    /** The OP Stack chain that was withdrawn from, such as OP Mainnet or Base. */
    l2ChainId: number;
    /** The chain that's withdrawn to. Defaults to the chain the L2 settles on. */
    l1ChainId?: number;
    title?: React.ReactNode;
    onStatusChange?: (status: WithdrawalStatus) => void;
    className?: string;
};
declare function WithdrawalTracker({ hash, l2ChainId, l1ChainId: l1ChainIdProp, title, onStatusChange, className, }: WithdrawalTrackerProps): React.JSX.Element;

export { AddressBadge, type AddressBadgeProps, AddressInput, type AddressInputProps, type AddressInputResolveResult, type AllowanceItem, AllowanceTable, type AllowanceTableProps, ApproveAndCallButton, type ApproveAndCallButtonProps, type ApproveAndCallContractCall, ChainCurrency, ChainGuard, type ChainGuardFallbackState, type ChainGuardProps, type ChainGuardTarget, CryptoCheckout, type CryptoCheckoutPayment, type CryptoCheckoutProps, type DelegateOption, DelegateVotes, type DelegateVotesProps, type Erc1155Requirement, type Erc20Requirement, type Erc721Requirement, GasFeePreview, type GasFeePreviewProps, MerkleClaim, MerkleClaimEntry, type MerkleClaimProps, ProposalCard, type ProposalCardProps, type ProposalVote, RecipientCheck, type RecipientCheckProps, type RecipientCheckResult, type RecipientIssue, type RecipientIssueCode, SignContentButton, type SignContentButtonProps, SignedContent, type SignedContentProps, type SignedContentResult, type SignedContentStatus, SiweButton, type SiweButtonProps, type SiweMessageParams, type SiweVerifyParams, SplitPaymentDrawer, type SplitPaymentDrawerProps, type SplitPaymentResult, type SplitRecipient, type SplitShareUnit, type SplitTransfer, type SplitTransferStatus, SubscribeButton, type SubscribeButtonProps, Subscription, SupporterTip, SupporterWall, type SupporterWallProps, Ticket, TicketPass, type TicketPassProps, TicketScanner, type TicketScannerProps, TipCurrency, TipDrawer, type TipDrawerProps, TokenAmountInput, type TokenAmountInputProps, TokenGate, type TokenGateCheckContext, type TokenGateProps, type TokenGateRequirement, type TokenGateResult, type TokenGateState, type TokenGateStatus, TxPreview, type TxPreviewApproval, type TxPreviewCall, type TxPreviewChange, type TxPreviewProps, type TxPreviewResult, TxStatus, type TxStatusProps, VaultCard, type VaultCardProps, VestingSchedule, type VestingScheduleProps, type WithdrawalStatus, WithdrawalTracker, type WithdrawalTrackerProps, findLookalike, formatSiweMessage, getPaymentUri, getRememberedRecipients, getSplitBps, getWalletErrorMessage, rememberRecipient, splitAmount, usdToTokenAmount };
