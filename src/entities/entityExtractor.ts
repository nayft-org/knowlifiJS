import type { EntityCandidate, EntityResult } from '../types/index.js';

// Maps the *kind* of key an entity candidate came from to a semantic type.
// Generic across domains - "company"/"organization"/"carrier"/"contractor"
// all describe an organizational entity regardless of the source domain.
const KEY_TYPE_RULES: Array<{ re: RegExp; type: EntityResult['type'] }> = [
  { re: /(person|people|author|owner)/i, type: 'person' },
  { re: /(country|location|city|region)/i, type: 'location' },
  { re: /(facility)/i, type: 'facility' },
  { re: /(asset|symbol|exchange)/i, type: 'instrument' },
  {
    re: /(company|organization|org|institution|agency|publisher|vendor|sponsor|carrier|airline|contractor|plaintiff|defendant|client|team)/i,
    type: 'organization'
  }
];

// Suffixes that strongly suggest a text-derived phrase names an
// organization (e.g. "Vertex Holdings", "Acme Corp").
const ORG_SUFFIX_RE =
  /\b(Inc|Corp|Corp\.|Ltd|Ltd\.|LLC|Holdings|Group|Partners|Ventures|Capital|Co|Co\.|Properties|Industries|Financial|Robotics|Energy|Carriers|Defense)$/;

export function inferTypeFromKey(key: string | null | undefined): EntityResult['type'] | null {
  if (!key) return null;
  for (const rule of KEY_TYPE_RULES) {
    if (rule.re.test(key)) return rule.type;
  }
  return null;
}

export function inferTypeFromPhrase(phrase: string): EntityResult['type'] {
  if (ORG_SUFFIX_RE.test(phrase)) return 'organization';
  return 'entity';
}

function countOccurrences(haystack: string, needle: string): number {
  if (!needle) return 0;
  // Case-insensitive substring count without compiling a RegExp per call.
  const lowerHaystack = haystack.toLowerCase();
  const lowerNeedle = needle.toLowerCase();
  if (!lowerHaystack.includes(lowerNeedle)) return 0;
  return lowerHaystack.split(lowerNeedle).length - 1;
}

export interface ExtractEntitiesInput {
  entityCandidates?: EntityCandidate[];
  title?: string;
  combinedText?: string;
}

/**
 * Turns the raw entity candidates collected during field detection into
 * typed, scored entities:
 *  - type comes from the originating key name (strong signal) or, for
 *    free-text phrases, from naming conventions (org suffixes).
 *  - confidence starts from a base that reflects how the candidate was
 *    found, then is nudged up by repetition and by appearing in the title.
 */
export function extractEntities({
  entityCandidates = [],
  title = '',
  combinedText = ''
}: ExtractEntitiesInput): EntityResult[] {
  const entities = entityCandidates.map((candidate) => {
    const { name, source, key } = candidate;

    let type = inferTypeFromKey(key);
    let confidence = 0.85; // came from a typed field - fairly reliable

    if (!type) {
      type = inferTypeFromPhrase(name);
      confidence = type === 'organization' ? 0.7 : 0.6; // text-derived - less certain
    }

    const occurrences = countOccurrences(combinedText, name);
    if (occurrences > 1) confidence += Math.min(0.1, (occurrences - 1) * 0.03);
    if (title && title.toLowerCase().includes(name.toLowerCase())) confidence += 0.05;

    confidence = Math.round(Math.min(confidence, 0.97) * 100) / 100;

    return { name, type, confidence, source };
  });

  // Highest confidence first, cap the list to keep output readable.
  entities.sort((a, b) => b.confidence - a.confidence);
  return entities.slice(0, 8);
}
