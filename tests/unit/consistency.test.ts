import { describe, it, expect } from 'vitest';
import { checkConsistency } from '../../src/core/validator/consistency.js';

describe('checkConsistency', () => {
  it('flags contradictory headline vs. summary sentiment', () => {
    const result = checkConsistency({
      title: 'Funding surges to record high',
      description: 'However, funding declined sharply over the quarter.',
      event: { type: 'unknown' }
    });

    expect(result.isContradictory).toBe(true);
    expect(result.reason).toBe('headline_vs_summary');
  });

  it('flags contradictory headline vs. event polarity', () => {
    const result = checkConsistency({
      title: 'Company celebrates record growth',
      description: '',
      event: { type: 'Cancellation' }
    });

    expect(result.isContradictory).toBe(true);
    expect(result.reason).toBe('headline_vs_event');
  });

  it('returns no contradiction for aligned sentiment', () => {
    const result = checkConsistency({
      title: 'Revenue rose this quarter',
      description: 'The company saw strong growth and improved margins.',
      event: { type: 'unknown' }
    });

    expect(result.isContradictory).toBe(false);
    expect(result.reason).toBeNull();
  });

  it('returns no contradiction when text is neutral', () => {
    const result = checkConsistency({
      title: 'Quarterly report released',
      description: 'It covers Q3 results.',
      event: { type: 'unknown' }
    });
    expect(result.isContradictory).toBe(false);
  });
});
