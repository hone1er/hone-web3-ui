import { isAddress } from 'viem';
import { arbitrum, base, mainnet, optimism, polygon, sepolia } from 'viem/chains';
import { describe, expect, it } from 'vitest';
import {
  defaultCurrencies,
  getChainCurrencies,
  parseAmount,
} from './currencies';

describe('parseAmount', () => {
  it.each([
    ['1', 6, 1_000_000n],
    ['1', 18, 1_000_000_000_000_000_000n],
    ['0.01', 6, 10_000n],
    ['.5', 6, 500_000n],
    ['5.', 6, 5_000_000n],
    [' 2 ', 6, 2_000_000n],
    ['0.000001', 6, 1n],
  ])('parses %j with %i decimals', (amount, decimals, expected) => {
    expect(parseAmount(amount, decimals)).toBe(expected);
  });

  it.each(['', '.', '0', '0.00', '-1', '1e5', '1,5', 'abc', '0.0000001'])(
    'rejects %j',
    (amount) => {
      expect(parseAmount(amount, 6)).toBeUndefined();
    }
  );
});

const getSymbols = (...args: Parameters<typeof getChainCurrencies>) =>
  getChainCurrencies(...args).map(({ symbol }) => symbol);

describe('getChainCurrencies', () => {
  it.each([
    [mainnet, ['ETH', 'USDC', 'USDT', 'DAI', 'POL']],
    [optimism, ['ETH', 'USDC', 'DAI']],
    [polygon, [polygon.nativeCurrency.symbol, 'USDC', 'DAI', 'WETH']],
    [base, ['ETH', 'USDC', 'DAI']],
    [arbitrum, ['ETH', 'USDC', 'DAI']],
    [sepolia, ['ETH']],
  ])('has defaults for $name', (chain, symbols) => {
    const currencies = getChainCurrencies(chain, defaultCurrencies);
    expect(currencies.map(({ symbol }) => symbol)).toEqual(symbols);
    expect(currencies[0].address).toBeUndefined();
    for (const { address } of currencies.slice(1))
      expect(isAddress(address!)).toBe(true);
  });

  it('keeps the given order and skips tokens the chain lacks', () => {
    expect(getSymbols(base, ['USDC', 'USDT', 'native'])).toEqual([
      'USDC',
      'ETH',
    ]);
  });

  it('only identifies native currencies as the same if they are', () => {
    const [id, sameId, otherId] = [mainnet, base, polygon].map(
      (chain) => getChainCurrencies(chain, ['native'])[0].id
    );
    expect(sameId).toBe(id);
    expect(otherId).not.toBe(id);
  });
});
