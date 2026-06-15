import { describe, it, expect } from 'vitest';
import { analyzeSentiment } from '../../src/utils/sentiment.js';

describe('analyzeSentiment', () => {
  it('returns neutral for empty/invalid input', () => {
    expect(analyzeSentiment('')).toEqual({
      polarity: 'neutral',
      score: 0,
      positiveMatches: [],
      negativeMatches: []
    });
    expect(analyzeSentiment(null)).toEqual({
      polarity: 'neutral',
      score: 0,
      positiveMatches: [],
      negativeMatches: []
    });
  });

  it('detects positive polarity', () => {
    const result = analyzeSentiment('Revenue surged and the company saw strong growth.');
    expect(result.polarity).toBe('positive');
    expect(result.score).toBeGreaterThan(0);
  });

  it('detects negative polarity', () => {
    const result = analyzeSentiment('Shares fell sharply after the lawsuit and breach.');
    expect(result.polarity).toBe('negative');
    expect(result.score).toBeLessThan(0);
  });

  it('returns neutral when no sentiment words are present', () => {
    const result = analyzeSentiment('The quarterly report was published on Tuesday.');
    expect(result.polarity).toBe('neutral');
    expect(result.score).toBe(0);
  });

  it('returns neutral when positive and negative counts balance out', () => {
    const result = analyzeSentiment('Revenue rose then fell.');
    expect(result.polarity).toBe('neutral');
  });
});
