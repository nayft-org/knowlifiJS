import type { EntityResult } from '../types/index.js';

/**
 * Normalizes a string into a lowercase, underscore-separated slug suitable
 * for use as a stable identifier segment.
 */
function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .replace(/_+/g, '_');
}

export interface BuildEventSignatureInput {
  eventType: string;
  entities?: EntityResult[];
  primarySubject?: string;
}

/**
 * Builds a deterministic signature identifying "what kind of thing happened,
 * to whom" - intended for future semantic deduplication of equivalent
 * records (e.g. the same funding round reported by multiple sources).
 *
 * Format: `<event_type>:<entity1>[:<entity2>]`, e.g.
 * `funding_round:openai:microsoft`. Falls back to the primary subject when
 * no entities were extracted, and to `unknown:<subject>` when no event type
 * was detected.
 */
export function buildEventSignature({
  eventType,
  entities = [],
  primarySubject = ''
}: BuildEventSignatureInput): string {
  const typeSlug = slugify(eventType || 'unknown');

  const entitySlugs = entities
    .slice(0, 2)
    .map((e) => slugify(e.name))
    .filter(Boolean);

  if (entitySlugs.length === 0) {
    const subjectSlug = slugify(primarySubject);
    if (subjectSlug) entitySlugs.push(subjectSlug);
  }

  return entitySlugs.length > 0 ? [typeSlug, ...entitySlugs].join(':') : typeSlug;
}
