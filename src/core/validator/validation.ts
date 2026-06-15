import type {
  ConsistencyResult,
  EntityResult,
  EventResult,
  JsonRecord,
  ValidationResult
} from '../../types/index.js';

export const EVENT_CONFIDENCE_THRESHOLD = 0.5;

export interface ValidateInput {
  record: JsonRecord;
  title?: string;
  description?: string;
  entities?: EntityResult[];
  event?: Pick<EventResult, 'type' | 'confidence'>;
  consistency?: Partial<ConsistencyResult>;
}

/**
 * Knowledge integrity checks. These are structural/sanity checks, not
 * domain rules - they verify that the pieces we extracted are actually
 * grounded in the source record.
 */
export function validate({
  record,
  title = '',
  description = '',
  entities = [],
  event = {} as Pick<EventResult, 'type' | 'confidence'>,
  consistency = {}
}: ValidateInput): ValidationResult {
  const warnings: string[] = [];

  // 1. We need at least some text to call this a knowledge record.
  if (!title && !description) {
    warnings.push(
      'No title or description could be detected - record may not contain narrative text.'
    );
  }

  // 2. Title/summary alignment.
  if (consistency.isContradictory) {
    warnings.push(
      `Title and summary appear contradictory (${consistency.reason}): ${consistency.details}`
    );
  }

  // 3. Entities should be traceable back to the source record.
  if (entities.length) {
    const sourceText = JSON.stringify(record).toLowerCase();
    for (const entity of entities) {
      if (!sourceText.includes(entity.name.toLowerCase())) {
        warnings.push(`Entity "${entity.name}" was not found verbatim in the source record.`);
      }
    }
  }

  // 4. The detected event type should be backed by reasonable confidence.
  if (
    event.type &&
    event.type !== 'unknown' &&
    (event.confidence ?? 0) < EVENT_CONFIDENCE_THRESHOLD
  ) {
    warnings.push(
      `Event type "${event.type}" has low supporting evidence (confidence ${event.confidence}).`
    );
  }

  return { passed: warnings.length === 0, warnings };
}
