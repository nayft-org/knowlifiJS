import { describe, it, expect } from 'vitest';
import { scanSchema } from '../../src/core/scanner/schemaScanner.js';
import {
  detectFields,
  buildKnowledge,
  extractKeywords,
  truncate
} from '../../src/core/extractor/knowledgeExtractor.js';
import { extractEntities } from '../../src/entities/entityExtractor.js';

describe('truncate', () => {
  it('returns empty string for falsy input', () => {
    expect(truncate('', 10)).toBe('');
    expect(truncate(undefined, 10)).toBe('');
  });

  it('leaves short strings untouched', () => {
    expect(truncate('hello', 10)).toBe('hello');
  });

  it('truncates long strings with an ellipsis', () => {
    const result = truncate('a'.repeat(20), 10);
    expect(result.length).toBe(10);
    expect(result.endsWith('…')).toBe(true);
  });
});

describe('detectFields', () => {
  it('identifies title and description fields by key heuristics', () => {
    const schema = scanSchema({
      headline: 'Company X raises $50M in Series B funding',
      body: 'Company X, a leading provider of widgets, announced today that it has raised $50M in a Series B funding round led by Vertex Holdings.'
    });
    const detected = detectFields(schema);

    expect(detected.title).toBe('Company X raises $50M in Series B funding');
    expect(detected.description).toContain('Series B funding round');
  });

  it('extracts entity candidates from typed keys and proper-noun phrases', () => {
    const schema = scanSchema({
      headline: 'Vertex Holdings announces expansion',
      company: 'Vertex Holdings',
      body: 'Vertex Holdings will expand operations with partner Acme Corp.'
    });
    const detected = detectFields(schema);

    const names = detected.entityCandidates.map((c) => c.name);
    expect(names).toContain('Vertex Holdings');
  });

  it('collects date-like leaves separately', () => {
    const schema = scanSchema({ title: 'X', createdAt: '2025-12-28' });
    const detected = detectFields(schema);
    expect(detected.dates).toEqual([{ path: 'createdAt', value: '2025-12-28' }]);
  });

  it('ignores identifier-like fields when picking title/description', () => {
    const schema = scanSchema({ id: 'ABC-12345', headline: 'Real headline text here' });
    const detected = detectFields(schema);
    expect(detected.title).toBe('Real headline text here');
  });
});

describe('extractKeywords', () => {
  it('extracts numeric/amount tokens and notable words', () => {
    const keywords = extractKeywords('Revenue jumped to $320M, a 15% increase year over year.', []);
    expect(keywords.some((k) => k.includes('320M') || k.includes('$320M'))).toBe(true);
    expect(keywords).toContain('revenue');
  });

  it('always includes provided entity names', () => {
    const keywords = extractKeywords('Short text.', ['Acme Corp']);
    expect(keywords).toContain('Acme Corp');
  });

  it('caps the keyword list at 12', () => {
    const text = Array.from({ length: 30 }, (_, i) => `wordnumber${i}`).join(' ');
    const keywords = extractKeywords(text, []);
    expect(keywords.length).toBeLessThanOrEqual(12);
  });
});

describe('buildKnowledge', () => {
  it('builds primarySubject, keywords and a textSummary', () => {
    const schema = scanSchema({
      headline: 'Acme Corp raises $50M',
      body: 'Acme Corp, a robotics company, raised $50M in funding to expand operations.'
    });
    const detected = detectFields(schema);
    const entities = extractEntities({
      entityCandidates: detected.entityCandidates,
      title: detected.title,
      combinedText: [detected.title, detected.description].filter(Boolean).join('. ')
    });

    const knowledge = buildKnowledge(detected, entities);

    expect(knowledge.primarySubject).toBe('Acme Corp raises $50M');
    expect(knowledge.combinedText).toContain('Acme Corp raises $50M');
    expect(knowledge.textSummary.length).toBeLessThanOrEqual(300);
  });

  it('falls back to entity name or truncated description when no title exists', () => {
    const result = buildKnowledge(
      { title: '', description: 'Some long description text here.' },
      []
    );
    expect(result.primarySubject).toBe('Some long description text here.');
  });
});
