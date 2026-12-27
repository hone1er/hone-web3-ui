import { expect, it } from 'vitest';
import { formatAmount, formatDuration } from './format';

it.each([
  [0n, 6, '0'],
  [1_234_567_890_000n, 6, '1,234,567.89'],
  [1_999_999_999_999_999_999n, 18, '1.999999'],
  [1n, 18, '<0.000001'],
  [-2_500_000n, 6, '-2.5'],
  [1000n, 0, '1,000'],
])('formats %s with %s decimals as %s', (value, decimals, expected) => {
  expect(formatAmount(value, decimals)).toBe(expected);
});

it.each([
  [5, 'less than a minute'],
  [60, '1 minute'],
  [3_660, '1 hour 1 minute'],
  [90_000, '1 day 1 hour'],
  [86_400 * 3 + 120, '3 days'],
  [-10, 'less than a minute'],
])('formats %s seconds as %s', (seconds, expected) => {
  expect(formatDuration(seconds)).toBe(expected);
});
