import { describe, it, expect } from 'vitest';
import { analyzeSentiment, buildSentimentSummary } from '../../src/utils/sentiment.js';
import { parseRecord } from '../../src/core/parser/parser.js';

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

describe('buildSentimentSummary', () => {
  it('adds confidence and reasoning for positive text', () => {
    const result = buildSentimentSummary('Revenue surged and the company saw strong growth.');
    expect(result.polarity).toBe('positive');
    expect(result.confidence).toBeGreaterThan(0);
    expect(result.reasoning.some((r) => r.startsWith('Positive words:'))).toBe(true);
  });

  it('adds confidence and reasoning for negative text', () => {
    const result = buildSentimentSummary('Shares fell sharply after the lawsuit and breach.');
    expect(result.polarity).toBe('negative');
    expect(result.confidence).toBeGreaterThan(0);
    expect(result.reasoning.some((r) => r.startsWith('Negative words:'))).toBe(true);
  });

  it('returns zero confidence and a no-signal reason for neutral text', () => {
    const result = buildSentimentSummary('The quarterly report was published on Tuesday.');
    expect(result.polarity).toBe('neutral');
    expect(result.confidence).toBe(0);
    expect(result.reasoning).toEqual(['No sentiment-bearing language detected.']);
  });
});

describe('parseRecord sentiment integration', () => {
  const record = { headline: 'Revenue surged after strong growth', body: 'The company reported a record quarter.' };

  it('includes a sentiment field by default', () => {
    const result = parseRecord(record);
    expect(result.sentiment).toBeDefined();
    expect(result.sentiment?.polarity).toBe('positive');
  });

  it('omits sentiment when includeSentiment is false', () => {
    const result = parseRecord(record, { includeSentiment: false });
    expect(result.sentiment).toBeUndefined();
  });
});
