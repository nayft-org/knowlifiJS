import { describe, it, expect } from 'vitest';
import {
  extractEntities,
  inferTypeFromKey,
  inferTypeFromPhrase
} from '../../src/entities/entityExtractor.js';

describe('inferTypeFromKey', () => {
  it('maps known key patterns to semantic types', () => {
    expect(inferTypeFromKey('company')).toBe('organization');
    expect(inferTypeFromKey('person')).toBe('person');
    expect(inferTypeFromKey('country')).toBe('location');
    expect(inferTypeFromKey('facility')).toBe('facility');
    expect(inferTypeFromKey('symbol')).toBe('instrument');
  });

  it('returns null for unrecognized or missing keys', () => {
    expect(inferTypeFromKey('randomKey')).toBeNull();
    expect(inferTypeFromKey(null)).toBeNull();
  });
});

describe('inferTypeFromPhrase', () => {
  it('detects organization suffixes', () => {
    expect(inferTypeFromPhrase('Vertex Holdings')).toBe('organization');
    expect(inferTypeFromPhrase('Acme Corp')).toBe('organization');
  });

  it('falls back to generic entity', () => {
    expect(inferTypeFromPhrase('Singapore Airlines Flight')).toBe('entity');
  });
});

describe('extractEntities', () => {
  it('assigns higher confidence to key-derived candidates', () => {
    const entities = extractEntities({
      entityCandidates: [
        { name: 'Acme Corp', source: 'key', key: 'company' },
        { name: 'Some Phrase', source: 'text', key: null }
      ],
      title: '',
      combinedText: 'Acme Corp did something. Some Phrase appeared once.'
    });

    const acme = entities.find((e) => e.name === 'Acme Corp');
    const phrase = entities.find((e) => e.name === 'Some Phrase');
    expect(acme!.confidence).toBeGreaterThan(phrase!.confidence);
    expect(acme!.type).toBe('organization');
  });

  it('boosts confidence for repeated mentions and title presence', () => {
    const entities = extractEntities({
      entityCandidates: [{ name: 'Acme Corp', source: 'key', key: 'company' }],
      title: 'Acme Corp expands',
      combinedText: 'Acme Corp expands. Acme Corp is growing. Acme Corp said today.'
    });

    expect(entities[0]!.confidence).toBeGreaterThan(0.85);
    expect(entities[0]!.confidence).toBeLessThanOrEqual(0.97);
  });

  it('sorts by confidence descending and caps the list at 8', () => {
    const candidates = Array.from({ length: 12 }, (_, i) => ({
      name: `Entity${i}`,
      source: 'text' as const,
      key: null
    }));
    const entities = extractEntities({ entityCandidates: candidates, title: '', combinedText: '' });

    expect(entities.length).toBe(8);
    for (let i = 1; i < entities.length; i++) {
      expect(entities[i - 1]!.confidence).toBeGreaterThanOrEqual(entities[i]!.confidence);
    }
  });
});
