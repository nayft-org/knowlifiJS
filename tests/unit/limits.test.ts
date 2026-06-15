import { describe, it, expect } from 'vitest';
import { scanSchema, DEFAULT_LIMITS } from '../../src/core/scanner/schemaScanner.js';
import { parseRecord } from '../../src/core/parser/parser.js';
import type { JsonRecord, JsonValue } from '../../src/types/index.js';

describe('scanSchema security limits', () => {
  it('stops at maxDepth and records a warning without throwing', () => {
    // Build an object nested deeper than the default max depth.
    let node: JsonValue = 'leaf';
    for (let i = 0; i < DEFAULT_LIMITS.maxDepth + 5; i++) {
      node = { child: node };
    }

    const result = scanSchema(node);
    expect(result.warnings).toContain('max_depth_exceeded');
  });

  it('detects circular references without infinite looping', () => {
    const obj: Record<string, unknown> = { name: 'test' };
    obj.self = obj;

    const result = scanSchema(obj as unknown as JsonValue);
    expect(result.warnings).toContain('circular_reference_detected');
  });

  it('truncates arrays beyond maxArrayItems', () => {
    const node = { items: Array.from({ length: DEFAULT_LIMITS.maxArrayItems + 20 }, (_, i) => i) };

    const result = scanSchema(node);
    expect(result.warnings).toContain('max_array_items_exceeded');
    expect(result.leaves.length).toBeLessThanOrEqual(DEFAULT_LIMITS.maxArrayItems);
  });

  it('stops collecting leaves beyond maxLeaves', () => {
    const node: Record<string, unknown> = {};
    for (let i = 0; i < DEFAULT_LIMITS.maxLeaves + 20; i++) {
      node[`field${i}`] = `value${i}`;
    }

    const result = scanSchema(node as unknown as JsonValue);
    expect(result.warnings).toContain('max_leaves_exceeded');
    expect(result.leaves.length).toBeLessThanOrEqual(DEFAULT_LIMITS.maxLeaves);
  });

  it('respects custom limits', () => {
    const node = { a: { b: { c: 'deep' } } };
    const result = scanSchema(node, { ...DEFAULT_LIMITS, maxDepth: 1 });
    expect(result.warnings).toContain('max_depth_exceeded');
  });
});

describe('parseRecord payload size protection', () => {
  it('rejects oversized payloads gracefully without throwing', () => {
    const bigRecord = { headline: 'Test', body: 'x'.repeat(3 * 1024 * 1024) } as JsonRecord;

    const result = parseRecord(bigRecord);
    expect(result.validation.warnings).toContain('payload_size_exceeded');
    expect(result.validation.passed).toBe(false);
  });

  it('does not flag normal-sized payloads', () => {
    const result = parseRecord({ headline: 'Small record', body: 'short text' });
    expect(result.validation.warnings).not.toContain('payload_size_exceeded');
  });
});

describe('parseRecord outputMode', () => {
  const record = { headline: 'Acme raises funding', body: 'Acme raised money today.' };

  it('omits source.originalSchema by default (slim)', () => {
    const result = parseRecord(record);
    expect(result.source.originalSchema).toBeUndefined();
    expect(result.source.detectedSchema).toBeDefined();
  });

  it('includes source.originalSchema in full mode', () => {
    const result = parseRecord(record, { outputMode: 'full' });
    expect(result.source.originalSchema).toEqual(record);
  });
});
