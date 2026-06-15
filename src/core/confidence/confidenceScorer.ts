import type { ConfidenceInputs } from '../../types/index.js';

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
 * Combines independent confidence signals into a single overall score.
 * Never returns exactly 1 (capped) and never goes below 0.
 */
export function computeOverallConfidence({
  schemaConfidence,
  domainConfidence,
  eventConfidence,
  entityConfidence,
  consistency,
  validation
}: ConfidenceInputs): number {
  let score =
    WEIGHTS.schema * schemaConfidence +
    WEIGHTS.domain * domainConfidence +
    WEIGHTS.event * eventConfidence +
    WEIGHTS.entity * entityConfidence;

  if (consistency?.isContradictory) {
    score -= CONTRADICTION_PENALTY;
  }

  if (validation?.warnings?.length) {
    score -= Math.min(
      MAX_VALIDATION_PENALTY,
      validation.warnings.length * VALIDATION_WARNING_PENALTY
    );
  }

  score = Math.max(0, Math.min(0.97, score));
  return Math.round(score * 100) / 100;
}
