import { describe, it, expect } from 'vitest';
import { buildEventSignature } from '../../src/events/eventSignature.js';
import { parseRecord } from '../../src/core/parser/parser.js';

describe('buildEventSignature', () => {
  it('builds a deterministic signature from event type and entities', () => {
    const signature = buildEventSignature({
      eventType: 'Funding Round',
      entities: [
        { name: 'OpenAI', type: 'organization', confidence: 0.9, source: 'key' },
        { name: 'Microsoft', type: 'organization', confidence: 0.85, source: 'text' }
      ],
      primarySubject: 'OpenAI raises funding from Microsoft'
    });

    expect(signature).toBe('funding_round:openai:microsoft');
  });

  it('is deterministic across repeated calls', () => {
    const input = {
      eventType: 'Acquisition',
      entities: [{ name: 'Acme Corp', type: 'organization' as const, confidence: 0.8, source: 'key' as const }],
      primarySubject: 'Acme Corp acquires Widget Inc'
    };

    expect(buildEventSignature(input)).toBe(buildEventSignature(input));
  });

  it('falls back to the primary subject when there are no entities', () => {
    const signature = buildEventSignature({
      eventType: 'Expansion',
      entities: [],
      primarySubject: 'Factory Expands Production Line'
    });

    expect(signature).toBe('expansion:factory_expands_production_line');
  });

  it('falls back to "unknown" when no event type was detected', () => {
    const signature = buildEventSignature({ eventType: 'unknown', entities: [], primarySubject: '' });
    expect(signature).toBe('unknown');
  });
});

describe('parseRecord eventSignature integration', () => {
  it('exposes a deterministic eventSignature on the result', () => {
    const record = {
      headline: 'Acme Robotics raises $50M in Series B funding',
      body: 'Acme Robotics, a leading robotics company, announced today that it raised $50M in a Series B funding round led by Vertex Holdings.',
      company: 'Acme Robotics',
      createdAt: '2025-12-28'
    };

    const result = parseRecord(record);
    expect(result.eventSignature).toMatch(/^funding_round:/);
    expect(result.eventSignature).toBe(parseRecord(record).eventSignature);
  });
});
