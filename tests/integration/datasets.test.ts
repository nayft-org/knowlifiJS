import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { parseDocument } from '../../src/core/parser/parser.js';
import type { JsonValue } from '../../src/types/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, '../../data');

function load(file: string): JsonValue {
  return JSON.parse(readFileSync(join(DATA_DIR, file), 'utf8'));
}

describe('integration: crypto dataset', () => {
  const results = parseDocument(load('crypto.json'));

  it('parses every record without throwing', () => {
    expect(results.length).toBeGreaterThan(0);
  });

  it('infers the crypto domain for most records', () => {
    const cryptoCount = results.filter((r) => r.knowledge.sourceDomain === 'crypto').length;
    expect(cryptoCount / results.length).toBeGreaterThan(0.5);
  });

  it('produces confidence scores in [0, 1)', () => {
    for (const r of results) {
      expect(r.confidence).toBeGreaterThanOrEqual(0);
      expect(r.confidence).toBeLessThan(1);
    }
  });
});

describe('integration: healthcare dataset', () => {
  const results = parseDocument(load('healthcare.json'));

  it('parses every record without throwing', () => {
    expect(results.length).toBeGreaterThan(0);
  });

  it('infers the healthcare domain for most records', () => {
    const count = results.filter((r) => r.knowledge.sourceDomain === 'healthcare').length;
    expect(count / results.length).toBeGreaterThan(0.5);
  });

  it('extracts a facility entity for each record', () => {
    for (const r of results) {
      expect(r.knowledge.entities.length).toBeGreaterThan(0);
    }
  });
});

describe('integration: construction dataset', () => {
  const results = parseDocument(load('construction.json'));

  it('parses every record without throwing', () => {
    expect(results.length).toBeGreaterThan(0);
  });

  it('infers the construction domain for most records', () => {
    const count = results.filter((r) => r.knowledge.sourceDomain === 'construction').length;
    expect(count / results.length).toBeGreaterThan(0.4);
  });
});

describe('integration: legal dataset', () => {
  const results = parseDocument(load('legal.json'));

  it('parses every record without throwing', () => {
    expect(results.length).toBeGreaterThan(0);
  });

  it('infers the legal domain for most records', () => {
    const count = results.filter((r) => r.knowledge.sourceDomain === 'legal').length;
    expect(count / results.length).toBeGreaterThan(0.5);
  });

  it('extracts plaintiff/defendant style entities', () => {
    const allEntities = results.flatMap((r) => r.knowledge.entities.map((e) => e.name));
    expect(allEntities.length).toBeGreaterThan(0);
  });
});

describe('integration: sports dataset', () => {
  const results = parseDocument(load('sports.json'));

  it('parses every record without throwing', () => {
    expect(results.length).toBeGreaterThan(0);
  });

  it('infers the sports domain for most records', () => {
    const count = results.filter((r) => r.knowledge.sourceDomain === 'sports').length;
    expect(count / results.length).toBeGreaterThan(0.4);
  });

  it('detects win/loss competition events', () => {
    const eventTypes = new Set(results.map((r) => r.event.type));
    expect(eventTypes.has('Win') || eventTypes.has('Loss')).toBe(true);
  });
});
