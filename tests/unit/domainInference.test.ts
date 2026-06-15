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

  it('detects space domain for NASA mission text', () => {
    const result = inferDomain({
      title: 'NASA Mission Successfully Launches New Satellite into Orbit',
      description:
        'The NASA mission control team confirmed the spacecraft reached orbit after launch from the space station.',
      keywords: [],
      schema: { paths: [] }
    });
    expect(result.domain).toBe('space');
  });

  it('detects renewable_energy domain for green hydrogen text, not agriculture', () => {
    const result = inferDomain({
      title: 'Green Hydrogen Plant Begins Production',
      description:
        'The new green hydrogen facility uses electrolysis powered by a wind farm to produce clean energy and reduce carbon emissions.',
      keywords: [],
      schema: { paths: [] }
    });
    expect(result.domain).toBe('renewable_energy');
  });

  it('detects logistics domain for a DHL shipment, not airline', () => {
    const result = inferDomain({
      title: 'DHL Shipment Delayed at Distribution Center',
      description:
        'DHL reported a delay in freight shipment as the parcel moved through the warehouse and supply chain.',
      keywords: [],
      schema: { paths: [] }
    });
    expect(result.domain).toBe('logistics');
  });

  it('detects manufacturing domain', () => {
    const result = inferDomain({
      title: 'New Manufacturing Plant Opens Assembly Line',
      description: 'The factory increased its production line output capacity for the new manufacturing plant.',
      keywords: [],
      schema: { paths: [] }
    });
    expect(result.domain).toBe('manufacturing');
  });
});
