import { describe, it, expect } from 'vitest';
import { validate, EVENT_CONFIDENCE_THRESHOLD } from '../../src/core/validator/validation.js';

describe('validate', () => {
  it('passes for a well-formed record', () => {
    const record = { headline: 'Acme Corp expands', company: 'Acme Corp' };
    const result = validate({
      record,
      title: 'Acme Corp expands',
      description: 'Acme Corp expands operations.',
      entities: [{ name: 'Acme Corp', type: 'organization', confidence: 0.9, source: 'key' }],
      event: { type: 'Expansion', confidence: 0.8 },
      consistency: { isContradictory: false, reason: null, details: null }
    });

    expect(result.passed).toBe(true);
    expect(result.warnings).toEqual([]);
  });

  it('warns when no title or description was found', () => {
    const result = validate({ record: {}, title: '', description: '' });
    expect(result.passed).toBe(false);
    expect(result.warnings[0]).toMatch(/No title or description/);
  });

  it('warns on contradictory consistency result', () => {
    const result = validate({
      record: { title: 'x' },
      title: 'x',
      description: 'y',
      consistency: { isContradictory: true, reason: 'headline_vs_summary', details: 'mismatch' }
    });
    expect(result.warnings.some((w) => w.includes('contradictory'))).toBe(true);
  });

  it('warns when an entity is not found verbatim in the source record', () => {
    const result = validate({
      record: { headline: 'Acme Corp expands' },
      title: 'Acme Corp expands',
      description: '',
      entities: [{ name: 'Globex Inc', type: 'organization', confidence: 0.8, source: 'text' }]
    });
    expect(result.warnings.some((w) => w.includes('Globex Inc'))).toBe(true);
  });

  it('warns when event confidence is below the threshold', () => {
    const result = validate({
      record: { headline: 'x' },
      title: 'x',
      description: 'y',
      event: { type: 'Acquisition', confidence: EVENT_CONFIDENCE_THRESHOLD - 0.1 }
    });
    expect(result.warnings.some((w) => w.includes('low supporting evidence'))).toBe(true);
  });

  it('does not warn about "unknown" event type regardless of confidence', () => {
    const result = validate({
      record: { headline: 'x' },
      title: 'x',
      description: 'y',
      event: { type: 'unknown', confidence: 0 }
    });
    expect(result.warnings.some((w) => w.includes('low supporting evidence'))).toBe(false);
  });
});
