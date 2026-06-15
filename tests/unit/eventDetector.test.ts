import { describe, it, expect } from 'vitest';
import { detectEvent } from '../../src/events/eventDetector.js';

describe('detectEvent', () => {
  it('returns unknown for empty/invalid input', () => {
    expect(detectEvent('')).toEqual({
      category: 'unknown',
      type: 'unknown',
      confidence: 0,
      reasoning: []
    });
    expect(detectEvent(null)).toEqual({
      category: 'unknown',
      type: 'unknown',
      confidence: 0,
      reasoning: []
    });
    expect(detectEvent(undefined)).toEqual({
      category: 'unknown',
      type: 'unknown',
      confidence: 0,
      reasoning: []
    });
  });

  it('detects a funding round event', () => {
    const result = detectEvent('The company raised $50M in a Series B funding round.');
    expect(result.category).toBe('Investment');
    expect(result.type).toBe('Funding Round');
    expect(result.confidence).toBeGreaterThan(0);
  });

  it('detects a ransomware/security event', () => {
    const result = detectEvent(
      'The hospital suffered a ransomware attack that led to a data breach.'
    );
    expect(result.category).toBe('Security');
    expect(['Ransomware', 'Breach']).toContain(result.type);
  });

  it('detects market price movement', () => {
    const up = detectEvent('Shares rose and surged after the announcement.');
    expect(up.type).toBe('Price Increase');

    const down = detectEvent('Shares fell and dropped after the announcement.');
    expect(down.type).toBe('Price Decrease');
  });

  it('confidence never reaches 1', () => {
    const result = detectEvent('rose jumped surged gained rebounded');
    expect(result.confidence).toBeLessThan(1);
  });
});
