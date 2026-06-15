import type { ConfidenceBreakdown, ConfidenceInputs } from '../../types/index.js';

// Relative weight of each sub-confidence in the overall score. Kept as
// named constants (not magic numbers) so the formula is easy to retune.
export const WEIGHTS = {
  schema: 0.25,
  domain: 0.25,
  event: 0.25,
  entity: 0.25
};

export const CONTRADICTION_PENALTY = 0.25;
export const VALIDATION_WARNING_PENALTY = 0.05;
export const MAX_VALIDATION_PENALTY = 0.2;

/**
 * Combines independent confidence signals into a single overall score, and
 * returns each weighted contribution + penalty for explainability.
 * Never returns an `overall` of exactly 1 (capped) or below 0, and
 * `overall` never exceeds the strongest individual supporting signal -
 * confidence cannot exceed the evidence behind it.
 */
export function computeConfidenceBreakdown({
  schemaConfidence,
  domainConfidence,
  eventConfidence,
  entityConfidence,
  consistency,
  validation
}: ConfidenceInputs): ConfidenceBreakdown {
  const schema = WEIGHTS.schema * schemaConfidence;
  const domain = WEIGHTS.domain * domainConfidence;
  const event = WEIGHTS.event * eventConfidence;
  const entity = WEIGHTS.entity * entityConfidence;

  const consistencyPenalty = consistency?.isContradictory ? -CONTRADICTION_PENALTY : 0;

  const validationPenalty = validation?.warnings?.length
    ? -Math.min(MAX_VALIDATION_PENALTY, validation.warnings.length * VALIDATION_WARNING_PENALTY)
    : 0;

  let overall = schema + domain + event + entity + consistencyPenalty + validationPenalty;

  // Confidence can never exceed the strongest underlying signal.
  const strongestSignal = Math.max(
    schemaConfidence,
    domainConfidence,
    eventConfidence,
    entityConfidence
  );
  overall = Math.min(overall, strongestSignal);

  overall = Math.max(0, Math.min(0.97, overall));
  overall = Math.round(overall * 100) / 100;

  return {
    schema: Math.round(schema * 100) / 100,
    domain: Math.round(domain * 100) / 100,
    event: Math.round(event * 100) / 100,
    entity: Math.round(entity * 100) / 100,
    consistencyPenalty,
    validationPenalty,
    overall
  };
}

/**
 * Convenience wrapper returning just the overall confidence score, kept for
 * backward compatibility with existing callers/tests.
 */
export function computeOverallConfidence(inputs: ConfidenceInputs): number {
  return computeConfidenceBreakdown(inputs).overall;
}
