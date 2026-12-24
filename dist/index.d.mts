import * as React from 'react';
import { Address } from 'viem';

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

export { type BuiltInToken, type TipCurrency, TipDrawer, type TipDrawerProps, type TipToken };
