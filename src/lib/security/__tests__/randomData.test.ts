import { describe, expect, it } from 'vitest';
import { generateData, type DataOptions } from '../randomData';

const base: DataOptions = {
  kind: 'string', count: 1, length: 32, uppercase: true, lowercase: true, numbers: true, symbols: false,
  excludeSimilar: false, custom: '', bytes: 32, format: 'hex', min: 1, max: 6, decimals: 2,
};
const make = (o: Partial<DataOptions>) => generateData({ ...base, ...o }).split('\n');

describe('generateData', () => {
  it('makes strings from the chosen characters', () => {
    const lines = make({ count: 50 });
    expect(lines).toHaveLength(50);
    for (const line of lines) expect(line).toMatch(/^[A-Za-z0-9]{32}$/);
    expect(make({ custom: 'ab', length: 40 })[0]).toMatch(/^[ab]{40}$/);
    expect([...make({ custom: '🌍🌙', length: 5 })[0]]).toHaveLength(5);
    expect(make({ excludeSimilar: true, length: 1000 })[0]).not.toMatch(/[iIl1Lo0O]/);
  });
  it('makes valid version 4 UUIDs', () => {
    for (const id of make({ kind: 'uuid', count: 100 })) {
      expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    }
  });
  it('makes bytes in each format', () => {
    expect(make({ kind: 'bytes', bytes: 16 })[0]).toMatch(/^[0-9a-f]{32}$/);
    expect(make({ kind: 'bytes', bytes: 16, format: 'base64' })[0]).toMatch(/^[A-Za-z0-9+/]{22}==$/);
    expect(make({ kind: 'bytes', bytes: 16, format: 'base64url' })[0]).toMatch(/^[A-Za-z0-9_-]{22}$/);
  });
  it('covers both ends of an integer range', () => {
    expect(new Set(make({ kind: 'integer', count: 1000 }))).toEqual(new Set(['1', '2', '3', '4', '5', '6']));
  });
  it('keeps decimals in range', () => {
    for (const n of make({ kind: 'decimal', min: -1, max: 1, decimals: 3, count: 500 })) {
      expect(n).toMatch(/^-?\d\.\d{3}$/);
      expect(Math.abs(Number(n))).toBeLessThanOrEqual(1);
    }
  });
  it('says which option is off', () => {
    expect(() => make({ count: 0 })).toThrow('How many must be a whole number from 1 to 1,000.');
    expect(() => make({ kind: 'integer', min: 5, max: 1 })).toThrow('larger than the maximum');
    expect(() => make({ uppercase: false, lowercase: false, numbers: false })).toThrow('Tick at least one');
  });
});
