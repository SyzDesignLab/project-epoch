import { describe, expect, it } from 'vitest';
import { adjustQuantity, parseQuantity } from '../src/features/inventory/logic/quantity';

describe('inventory quantity shortcuts', () => {
  it('adds and subtracts ten', () => {
    expect(adjustQuantity('1', 10, 30)).toBe('11');
    expect(adjustQuantity('21', -10, 30)).toBe('11');
  });
  it('clamps to the stack and minimum', () => {
    expect(adjustQuantity('8', 10, 12)).toBe('12');
    expect(adjustQuantity('5', -10, 12)).toBe('1');
    expect(adjustQuantity('1', 10, 1)).toBe('1');
  });
  it('recovers invalid or blank input using one', () => {
    expect(adjustQuantity('', 10, 20)).toBe('11');
    expect(adjustQuantity('1.5', -10, 20)).toBe('1');
  });
  it.each(['', '0', '-1', '1.5', '1e1', '13', 'Infinity'])('rejects invalid manual input %j', (value) => {
    expect(parseQuantity(value, 12)).toBeNull();
  });
  it('accepts both bounds', () => {
    expect(parseQuantity('1', 12)).toBe(1);
    expect(parseQuantity('12', 12)).toBe(12);
  });
});
