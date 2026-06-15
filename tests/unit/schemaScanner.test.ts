import { describe, it, expect } from 'vitest';
import { scanSchema, isDateLike } from '../../src/core/scanner/schemaScanner.js';

describe('isDateLike', () => {
  it('recognizes ISO dates', () => {
    expect(isDateLike('2025-12-28')).toBe(true);
    expect(isDateLike('2025-12-28T10:00:00Z')).toBe(true);
  });

  it('recognizes slash dates', () => {
    expect(isDateLike('02/13/2025')).toBe(true);
    expect(isDateLike('2025/12/28')).toBe(true);
  });

  it('recognizes RFC-ish dates', () => {
    expect(isDateLike('Tue, 24 Nov 2026 00:00:00 GMT')).toBe(true);
  });

  it('rejects non-date strings and non-strings', () => {
    expect(isDateLike('hello world')).toBe(false);
    expect(isDateLike('')).toBe(false);
    expect(isDateLike(123)).toBe(false);
    expect(isDateLike(null)).toBe(false);
  });
});

describe('scanSchema', () => {
  it('flattens nested objects into dotted paths', () => {
    const result = scanSchema({
      title: 'Hello',
      metadata: { volumeUSD: 100, exchange: 'Binance' }
    });

    expect(result.paths).toContain('title');
    expect(result.paths).toContain('metadata');
    expect(result.paths).toContain('metadata.volumeUSD');
    expect(result.paths).toContain('metadata.exchange');
  });

  it('classifies leaves by type', () => {
    const result = scanSchema({
      title: 'Hello world',
      createdAt: '2025-12-28',
      count: 42,
      active: true
    });

    expect(result.textFields).toContain('title');
    expect(result.dateFields).toContain('createdAt');
    expect(result.numericFields).toContain('count');
    expect(result.booleanFields).toContain('active');
  });

  it('collapses arrays without adding an index segment to the path', () => {
    const result = scanSchema({ tags: ['a', 'b', 'c'] });
    expect(result.paths).toContain('tags');
    expect(result.leaves.filter((l) => l.path === 'tags')).toHaveLength(3);
  });

  it('tracks max depth and leaf metadata', () => {
    const result = scanSchema({ a: { b: { c: 'deep' } } });
    expect(result.maxDepth).toBeGreaterThanOrEqual(3);
    const leaf = result.leaves.find((l) => l.path === 'a.b.c');
    expect(leaf).toMatchObject({ key: 'c', value: 'deep' });
  });

  it('ignores empty-string leaves for textFields', () => {
    const result = scanSchema({ empty: '', blank: '   ' });
    expect(result.textFields).not.toContain('empty');
    expect(result.textFields).not.toContain('blank');
  });
});
