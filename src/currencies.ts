import { parseUnits, type Address, type Chain } from 'viem';

/** An ERC-20 token, with its contract address on each chain it can be sent on. */
export type TipToken = {
  name: string;
  symbol: string;
  decimals: number;
  /** Contract addresses, keyed by chain id. */
  addresses: Record<number, Address>;
};

export type BuiltInToken = 'USDC' | 'USDT' | 'DAI' | 'WETH' | 'POL';

/**
 * - `'native'`: the chain's own currency, such as ETH on Base or POL on Polygon.
 * - A token symbol: one of the tokens this package knows the addresses of.
 * - A `TipToken`: any other ERC-20.
 */
export type TipCurrency = 'native' | BuiltInToken | TipToken;

/** A currency as it exists on one specific chain. */
export type ChainCurrency = {
  id: string;
  name: string;
  symbol: string;
  decimals: number;
  /** Undefined for the chain's native currency. */
  address?: Address;
};

const builtInTokens: Record<BuiltInToken, TipToken> = {
  USDC: {
    name: 'USD Coin',
    symbol: 'USDC',
    decimals: 6,
    addresses: {
      1: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
      10: '0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85',
      137: '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359',
      8453: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
      42161: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831',
    },
  },
  USDT: {
    name: 'Tether USD',
    symbol: 'USDT',
    decimals: 6,
    addresses: { 1: '0xdAC17F958D2ee523a2206206994597C13D831ec7' },
  },
  DAI: {
    name: 'Dai Stablecoin',
    symbol: 'DAI',
    decimals: 18,
    addresses: {
      1: '0x6B175474E89094C44Da98b954EedeAC495271d0F',
      10: '0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1',
      137: '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063',
      8453: '0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb',
      42161: '0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1',
    },
  },
  WETH: {
    name: 'Wrapped Ether',
    symbol: 'WETH',
    decimals: 18,
    addresses: { 137: '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619' },
  },
  POL: {
    name: 'Polygon',
    symbol: 'POL',
    decimals: 18,
    addresses: { 1: '0x455e53CBB86018Ac2B8092FdCd39d8444aFFC3F6' },
  },
};

export const defaultCurrencies: readonly TipCurrency[] = [
  'native',
  'USDC',
  'USDT',
  'DAI',
  'WETH',
  'POL',
];

/** The given currencies that exist on the chain, in the order they were given. */
export function getChainCurrencies(
  chain: Pick<Chain, 'id' | 'nativeCurrency'>,
  currencies: readonly TipCurrency[]
): ChainCurrency[] {
  return currencies.flatMap((currency, index) => {
    // Identifies the same currency across chains. The index keeps two tokens
    // that share a symbol apart; the symbol keeps `native` apart on chains whose
    // native currencies differ, so an amount of POL never turns into ETH.
    const getId = (symbol: string) => `${index}:${symbol}`;

    if (currency === 'native') {
      const { name, symbol, decimals } = chain.nativeCurrency;
      return [{ id: getId(symbol), name, symbol, decimals }];
    }
    const { name, symbol, decimals, addresses } =
      typeof currency === 'string' ? builtInTokens[currency] : currency;
    const address = addresses[chain.id];
    return address
      ? [{ id: getId(symbol), name, symbol, decimals, address }]
      : [];
  });
}

/**
 * Converts what the user typed into base units, or returns `undefined` if it
 * isn't a positive amount the currency can represent exactly.
 */
export function parseAmount(
  amount: string,
  decimals: number
): bigint | undefined {
  const match = /^(\d*)\.?(\d*)$/.exec(amount.trim());
  if (!match || match[2].length > decimals) return undefined;
  const value = parseUnits(`${match[1] || '0'}.${match[2] || '0'}`, decimals);
  return value > 0n ? value : undefined;
}
