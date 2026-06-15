import { describe, it, expect } from 'vitest';
import * as knowlifi from '../../src/index.js';

describe('package entry point', () => {
  it('exports the public API surface', () => {
    expect(typeof knowlifi.parse).toBe('function');
    expect(typeof knowlifi.Parser).toBe('function');
    expect(typeof knowlifi.parseRecord).toBe('function');
    expect(typeof knowlifi.parseDocument).toBe('function');
    expect(typeof knowlifi.scanSchema).toBe('function');
    expect(typeof knowlifi.detectFields).toBe('function');
    expect(typeof knowlifi.extractEntities).toBe('function');
    expect(typeof knowlifi.inferDomain).toBe('function');
    expect(typeof knowlifi.detectEvent).toBe('function');
    expect(typeof knowlifi.checkConsistency).toBe('function');
    expect(typeof knowlifi.validate).toBe('function');
    expect(typeof knowlifi.computeOverallConfidence).toBe('function');
    expect(typeof knowlifi.analyzeSentiment).toBe('function');
  });

  it('parses a record end-to-end via the package entry point', async () => {
    const result = await knowlifi.parse({
      headline: 'Acme Corp raises $50M in Series B funding',
      body: 'Acme Corp announced a $50M Series B funding round.'
    });
    expect(result.event.type).toBe('Funding Round');
  });
});
