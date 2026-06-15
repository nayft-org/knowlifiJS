import { describe, it, expect } from 'vitest';
import { computeOverallConfidence } from '../../src/core/confidence/confidenceScorer.js';

const baseConsistency = { isContradictory: false, reason: null, details: null } as const;
const baseValidation = { passed: true, warnings: [] as string[] };

describe('computeOverallConfidence', () => {
  it('combines weighted sub-scores', () => {
    const score = computeOverallConfidence({
      schemaConfidence: 1,
      domainConfidence: 1,
      eventConfidence: 1,
      entityConfidence: 1,
      consistency: baseConsistency,
      validation: baseValidation
    });
    // weights sum to 1, so a perfect input is capped at 0.97
    expect(score).toBe(0.97);
  });

  it('applies a contradiction penalty', () => {
    const withContradiction = computeOverallConfidence({
      schemaConfidence: 1,
      domainConfidence: 1,
      eventConfidence: 1,
      entityConfidence: 1,
      consistency: { isContradictory: true, reason: 'headline_vs_summary', details: 'x' },
      validation: baseValidation
    });
    // raw score is 1 (capped to 0.97 only at the end), minus the 0.25 penalty
    expect(withContradiction).toBeCloseTo(1 - 0.25, 5);
  });

  it('caps the validation penalty', () => {
    const score = computeOverallConfidence({
      schemaConfidence: 1,
      domainConfidence: 1,
      eventConfidence: 1,
      entityConfidence: 1,
      consistency: baseConsistency,
      validation: { passed: false, warnings: Array(10).fill('warning') }
    });
    // raw score is 1 (capped to 0.97 only at the end), minus the capped 0.2 penalty
    expect(score).toBeCloseTo(1 - 0.2, 5);
  });

  it('never returns a value below 0', () => {
    const score = computeOverallConfidence({
      schemaConfidence: 0,
      domainConfidence: 0,
      eventConfidence: 0,
      entityConfidence: 0,
      consistency: { isContradictory: true, reason: 'headline_vs_event', details: 'x' },
      validation: { passed: false, warnings: Array(10).fill('warning') }
    });
    expect(score).toBe(0);
  });
});
