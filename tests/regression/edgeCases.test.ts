import { describe, it, expect } from 'vitest';
import { parseRecord } from '../../src/core/parser/parser.js';

describe('regression: edge cases', () => {
  it('handles a completely empty record', () => {
    const result = parseRecord({});
    expect(result.knowledge.primarySubject).toBe('');
    expect(result.domain.name).toBe('general');
    expect(result.event.type).toBe('unknown');
    expect(result.validation.passed).toBe(false);
    expect(result.confidence).toBeGreaterThanOrEqual(0);
  });

  it('handles a record with only numeric/boolean fields and no text', () => {
    const result = parseRecord({ id: 'X-1', count: 42, active: true });
    expect(result.knowledge.primarySubject).toBe('');
    expect(result.source.detectedSchema.numericFields).toContain('count');
    expect(result.source.detectedSchema.booleanFields).toContain('active');
  });

  it('handles a record whose only string field is an identifier', () => {
    const result = parseRecord({ id: 'ABC-99999', referenceId: 'REF-001' });
    // id-like fields should not become the title
    expect(result.knowledge.primarySubject).not.toBe('ABC-99999');
  });

  it('does not crash on deeply nested structures', () => {
    const deep = { a: { b: { c: { d: { e: { f: 'deep value here' } } } } } };
    const result = parseRecord(deep);
    expect(result.source.detectedSchema.paths.length).toBeGreaterThan(0);
  });

  it('handles identical title and description without throwing', () => {
    const result = parseRecord({ headline: 'Same text', summary: 'Same text' });
    expect(result.knowledge.primarySubject).toBe('Same text');
  });

  it('does not flag a contradiction when both title and description are positive', () => {
    const result = parseRecord({
      headline: 'Company reports record growth',
      summary: 'Profits surged and the company saw strong improvement.'
    });
    expect(result.consistency.isContradictory).toBe(false);
  });

  it('flags a contradiction between an upbeat headline and a downbeat summary', () => {
    const result = parseRecord({
      headline: 'Company celebrates record growth',
      summary: 'However, profits declined and losses mounted this quarter.'
    });
    expect(result.consistency.isContradictory).toBe(true);
    expect(result.validation.warnings.some((w) => w.includes('contradictory'))).toBe(true);
  });

  it('caps overall confidence below 1 even for an ideal record', () => {
    const result = parseRecord({
      headline: 'Acme Corp completes Series B funding round',
      summary:
        'Acme Corp, a robotics company, successfully completed a $50M Series B funding round led by Vertex Holdings.',
      company: 'Acme Corp'
    });
    expect(result.confidence).toBeLessThan(1);
  });

  it('handles arrays of strings as a field value', () => {
    const result = parseRecord({ headline: 'Quarterly update', tags: ['finance', 'growth', 'q3'] });
    expect(result.source.detectedSchema.paths).toContain('tags');
  });
});
