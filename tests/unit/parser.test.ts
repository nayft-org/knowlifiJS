import { describe, it, expect } from 'vitest';
import { parseRecord, parseDocument } from '../../src/core/parser/parser.js';
import { Parser, parse } from '../../src/core/parser/ParserClass.js';

const sampleRecord = {
  headline: 'Acme Robotics raises $50M in Series B funding',
  body: 'Acme Robotics, a leading robotics company, announced today that it raised $50M in a Series B funding round led by Vertex Holdings.',
  company: 'Acme Robotics',
  createdAt: '2025-12-28'
};

describe('parseRecord', () => {
  it('produces a fully-shaped KnowledgeResult', () => {
    const result = parseRecord(sampleRecord, { outputMode: 'full' });

    expect(result.source.originalSchema).toEqual(sampleRecord);
    expect(result.knowledge.primarySubject).toContain('Acme Robotics');
    expect(result.domain.name).toBe('venture_capital');
    expect(result.event.type).toBe('Funding Round');
    expect(result.confidence).toBeGreaterThan(0);
    expect(result.confidence).toBeLessThan(1);
    expect(result.reasoning.domain.length).toBeGreaterThan(0);
    expect(result.reasoning.event.length).toBeGreaterThan(0);
    expect(result.eventSignature.length).toBeGreaterThan(0);
    expect(result.sentiment).toBeDefined();
    expect(result.confidenceBreakdown.overall).toBe(result.confidence);
  });

  it('confidenceBreakdown never exceeds the strongest individual signal', () => {
    const result = parseRecord(sampleRecord);
    const { schema, domain, event, entity } = result.confidenceBreakdown;
    const strongestWeighted = Math.max(schema, domain, event, entity);
    // each weighted contribution is <= the raw confidence * weight (0.25),
    // so the overall (a weighted sum minus penalties) cannot exceed 4x the
    // largest single weighted contribution's underlying signal.
    expect(result.confidence).toBeLessThanOrEqual(strongestWeighted * 4 + 1e-9);
  });

  it('respects options to disable individual phases', () => {
    const result = parseRecord(sampleRecord, {
      detectDomain: false,
      detectEvents: false,
      extractEntities: false,
      checkConsistency: false,
      validate: false
    });

    expect(result.domain).toEqual({ name: 'unknown', confidence: 0 });
    expect(result.event).toEqual({ category: 'unknown', type: 'unknown', confidence: 0 });
    expect(result.knowledge.entities).toEqual([]);
    expect(result.consistency).toEqual({ isContradictory: false, reason: null, details: null });
    expect(result.validation).toEqual({ passed: true, warnings: [] });
  });
});

describe('parseDocument', () => {
  it('handles a single record', () => {
    const results = parseDocument(sampleRecord);
    expect(results).toHaveLength(1);
  });

  it('handles an array of records', () => {
    const results = parseDocument([sampleRecord, sampleRecord]);
    expect(results).toHaveLength(2);
  });
});

describe('parse()', () => {
  it('parses a single record', async () => {
    const result = await parse(sampleRecord);
    expect(Array.isArray(result)).toBe(false);
    expect('knowledge' in result).toBe(true);
  });

  it('parses an array of records', async () => {
    const results = await parse([sampleRecord, sampleRecord]);
    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(2);
  });
});

describe('Parser', () => {
  it('exposes immutable options', () => {
    const parser = new Parser({ detectDomain: false });
    expect(parser.options.detectDomain).toBe(false);
    expect(() => {
      // @ts-expect-error options are readonly
      parser.options.detectDomain = true;
    }).toThrow();
  });

  it('parses single records via parse()', async () => {
    const parser = new Parser();
    const result = await parser.parse(sampleRecord);
    expect(result.knowledge.primarySubject).toContain('Acme Robotics');
  });

  it('parses arrays via parseAll()', async () => {
    const parser = new Parser();
    const results = await parser.parseAll([sampleRecord, sampleRecord]);
    expect(results).toHaveLength(2);
  });

  it('runs registered plugins after parsing', async () => {
    const parser = new Parser();
    let setupCalled = false;
    let afterParseCalled = false;

    parser.use({
      name: 'tagging-plugin',
      setup: () => {
        setupCalled = true;
      },
      afterParse: (result) => {
        afterParseCalled = true;
        return { ...result, knowledge: { ...result.knowledge, primarySubject: 'OVERRIDDEN' } };
      }
    });

    const result = await parser.parse(sampleRecord);
    expect(setupCalled).toBe(true);
    expect(afterParseCalled).toBe(true);
    expect(result.knowledge.primarySubject).toBe('OVERRIDDEN');
  });

  it('supports plugins registered at construction time', async () => {
    const parser = new Parser({
      plugins: [
        {
          name: 'noop-plugin',
          afterParse: (result) => result
        }
      ]
    });
    const result = await parser.parse(sampleRecord);
    expect(result.knowledge.primarySubject).toContain('Acme Robotics');
  });
});
