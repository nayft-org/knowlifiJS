import { describe, it, expect } from 'vitest';
import { inferDomain } from '../../src/domains/domainInference.js';

describe('inferDomain', () => {
  it('detects crypto domain from title vocabulary', () => {
    const result = inferDomain({
      title: 'ETH Stabilizes as network upgrade unfolds',
      description: 'ETH saw a network upgrade affecting blockchain trading volume.',
      keywords: ['blockchain', 'ETH'],
      schema: { paths: ['headline', 'body', 'asset'] }
    });

    expect(result.domain).toBe('crypto');
    expect(result.confidence).toBeGreaterThan(0);
    expect(result.reasoning.length).toBeGreaterThan(0);
  });

  it('detects healthcare domain', () => {
    const result = inferDomain({
      title: 'Cedar Valley Regional Medical Center expands ICU capacity',
      description: 'The hospital announced an expansion of ICU capacity for critical patients.',
      keywords: [],
      schema: { paths: ['update.facility', 'update.notice'] }
    });

    expect(result.domain).toBe('healthcare');
  });

  it('falls back to "general" when nothing matches', () => {
    const result = inferDomain({ title: '', description: '', keywords: [], schema: { paths: [] } });
    expect(result.domain).toBe('general');
    expect(result.confidence).toBe(0.2);
  });

  it('boosts score when a schema path mentions the domain stem', () => {
    const result = inferDomain({
      title: '',
      description: '',
      keywords: [],
      schema: { paths: ['agricultureReport.tonnes'] }
    });
    expect(result.domain).toBe('agriculture');
  });

  it('produces confidence strictly below 1', () => {
    const result = inferDomain({
      title: 'blockchain cryptocurrency defi wallet token crypto',
      description: 'blockchain cryptocurrency defi wallet token network upgrade trading volume',
      keywords: ['crypto', 'blockchain'],
      schema: { paths: [] }
    });
    expect(result.confidence).toBeLessThan(1);
  });
});
