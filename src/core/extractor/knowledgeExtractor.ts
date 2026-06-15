import { isDateLike } from '../scanner/schemaScanner.js';
import type {
  DetectedFields,
  EntityResult,
  KnowledgeBuildResult,
  SchemaResult
} from '../../types/index.js';

// Key-name heuristics. These are *generic* English words that show up as
// object keys across many domains - none of them name a specific domain.
const TITLE_KEY_RE = /(?:^|[._])(title|headline|subject|name|label|caption)$/i;
const DESC_KEY_RE =
  /(description|summary|body|content|narrative|details?|message|notice|update|result|outcome|abstract|overview)$/i;
const ENTITY_KEY_RE =
  /(company|organization|org|person|people|author|publisher|client|vendor|sponsor|institution|agency|carrier|airline|contractor|plaintiff|defendant|facility|country|exchange|asset|symbol|team|owner)$/i;

// Identifier-ish fields (record ids, reference numbers, codes) read like
// short strings but are not meaningful titles/descriptions/entities.
const ID_KEY_RE = /(^id$|[iI]d$|^ref$|referenceid|^code$|^uuid$)/i;

// Words that commonly lead a sentence but aren't entity names on their own.
const LEAD_WORD_BLOCKLIST = new Set([
  'Plaintiff',
  'Defendant',
  'Construction',
  'Analysts',
  'The',
  'This',
  'Following'
]);

const STOPWORDS = new Set([
  'the',
  'a',
  'an',
  'and',
  'or',
  'but',
  'of',
  'in',
  'on',
  'at',
  'to',
  'for',
  'with',
  'by',
  'from',
  'as',
  'is',
  'was',
  'were',
  'are',
  'be',
  'been',
  'has',
  'have',
  'had',
  'its',
  'it',
  'this',
  'that',
  'these',
  'those',
  'after',
  'before',
  'during',
  'into',
  'about',
  'than',
  'over',
  'under',
  'will',
  'would',
  'could',
  'should',
  'their',
  'his',
  'her',
  'they',
  'them',
  'amid',
  'following',
  'while',
  'today',
  'new',
  'said',
  'announced'
]);

export function truncate(text: string | null | undefined, max: number): string {
  if (!text) return '';
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trim()}…`;
}

interface ScorableLeaf {
  key: string;
  value: string;
  depth: number;
  path: string;
}

/** Score how well a string leaf reads like a "title". */
function scoreTitle(leaf: ScorableLeaf): number {
  let score = 0;
  if (TITLE_KEY_RE.test(leaf.key)) score += 10;
  const len = leaf.value.trim().length;
  if (len >= 5 && len <= 150) score += 3;
  if (len > 200) score -= 3;
  score -= leaf.depth * 0.5;
  return score;
}

/** Score how well a string leaf reads like a "description". */
function scoreDescription(leaf: ScorableLeaf): number {
  let score = 0;
  if (DESC_KEY_RE.test(leaf.key)) score += 10;
  score += Math.min(leaf.value.trim().length / 50, 6);
  score -= leaf.depth * 0.25;
  return score;
}

/**
 * Phase 2: semantic field detection.
 * Returns { title, description, entities, dates } plus the raw leaves
 * chosen for title/description so downstream phases can reuse them.
 */
export function detectFields(schema: SchemaResult): DetectedFields {
  const stringLeaves = schema.leaves.filter(
    (l): l is ScorableLeaf =>
      typeof l.value === 'string' &&
      l.value.trim().length > 0 &&
      !isDateLike(l.value) &&
      !ID_KEY_RE.test(l.key)
  ) as unknown as ScorableLeaf[];

  // --- Title ---
  let titleLeaf: ScorableLeaf | null = null;
  let titleScore = -Infinity;
  for (const leaf of stringLeaves) {
    const s = scoreTitle(leaf);
    if (s > titleScore) {
      titleScore = s;
      titleLeaf = leaf;
    }
  }
  // Fallback: shortest non-trivial string field if nothing scored positively.
  if (titleLeaf && titleScore <= 0) {
    const shortest = [...stringLeaves].sort((a, b) => a.value.length - b.value.length)[0];
    if (shortest) titleLeaf = shortest;
  }

  // --- Description ---
  let descLeaf: ScorableLeaf | null = null;
  let descScore = -Infinity;
  for (const leaf of stringLeaves) {
    if (titleLeaf && leaf.path === titleLeaf.path && leaf.value === titleLeaf.value) continue;
    const s = scoreDescription(leaf);
    if (s > descScore) {
      descScore = s;
      descLeaf = leaf;
    }
  }
  // Fallback: longest remaining string field.
  if (!descLeaf || descScore <= 0) {
    const longest = [...stringLeaves]
      .filter((l) => !titleLeaf || l.path !== titleLeaf.path || l.value !== titleLeaf.value)
      .sort((a, b) => b.value.length - a.value.length)[0];
    if (longest) descLeaf = longest;
  }

  // --- Entity candidates ---
  // Each candidate remembers *how* it was found (a typed key vs. a proper
  // noun phrase pulled from free text) so entityExtractor can assign a
  // type and confidence without any domain-specific logic.
  const candidateMap = new Map<
    string,
    { name: string; source: 'key' | 'text'; key: string | null }
  >();
  const addCandidate = (name: string, source: 'key' | 'text', key: string | null) => {
    const trimmed = name.trim();
    if (!trimmed || candidateMap.has(trimmed)) return;
    candidateMap.set(trimmed, { name: trimmed, source, key });
  };

  for (const leaf of stringLeaves) {
    if (ENTITY_KEY_RE.test(leaf.key) && leaf.value.length <= 80) {
      addCandidate(leaf.value, 'key', leaf.key);
    }
  }
  // Pull capitalized multi-word phrases out of the title + description as
  // extra entity candidates (e.g. "Vertex Holdings", "Singapore Airlines").
  const descText = descLeaf ? descLeaf.value : '';
  const titleText = titleLeaf ? titleLeaf.value : '';
  const properNounRe = /\b([A-Z][a-zA-Z0-9&]*(?:\s+[A-Z][a-zA-Z0-9&]*)*)\b/g;
  for (const text of [titleText, descText]) {
    let m: RegExpExecArray | null;
    while ((m = properNounRe.exec(text)) !== null) {
      const phrase = (m[1] ?? '').trim();
      const words = phrase.split(/\s+/);
      const firstWord = words[0] ?? '';
      if (
        words.length >= 2 &&
        words.length <= 4 &&
        !STOPWORDS.has(firstWord.toLowerCase()) &&
        !LEAD_WORD_BLOCKLIST.has(firstWord)
      ) {
        addCandidate(phrase, 'text', null);
      }
    }
  }

  // --- Dates ---
  const dates = schema.leaves
    .filter(
      (l): l is { path: string; key: string; value: string; depth: number } =>
        typeof l.value === 'string' && isDateLike(l.value)
    )
    .map((l) => ({ path: l.path, value: l.value as string }));

  return {
    title: titleLeaf ? titleLeaf.value.trim() : '',
    description: descLeaf ? descLeaf.value.trim() : '',
    entityCandidates: [...candidateMap.values()],
    dates,
    titleLeaf: titleLeaf as unknown as DetectedFields['titleLeaf'],
    descLeaf: descLeaf as unknown as DetectedFields['descLeaf']
  };
}

/** Extract simple keywords from title+description text. */
export function extractKeywords(text: string, entities: string[]): string[] {
  const keywords = new Set<string>();

  // Numbers / amounts with units (e.g. "$320M", "1568090", "15%").
  const numberRe = /\$?\d[\d,.]*\s?(?:%|[MKB]\b)?/g;
  let m: RegExpExecArray | null;
  while ((m = numberRe.exec(text)) !== null) {
    const token = m[0].trim();
    if (token.length > 1) keywords.add(token);
  }

  // Notable words: longer than 3 chars, not stopwords, lowercase normalized.
  const words = text
    .replace(/[^a-zA-Z0-9$%.\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !STOPWORDS.has(w.toLowerCase()));

  const freq = new Map<string, number>();
  for (const w of words) {
    const key = w.toLowerCase();
    freq.set(key, (freq.get(key) || 0) + 1);
  }
  const sorted = [...freq.entries()].sort((a, b) => b[1] - a[1]).map(([w]) => w);
  for (const w of sorted) {
    keywords.add(w);
    if (keywords.size >= 12) break;
  }

  for (const e of entities) keywords.add(e);

  return [...keywords].slice(0, 12);
}

/**
 * Phase 3: build the generic (domain-independent) parts of the knowledge
 * object for a single record. Domain inference, entity typing, event
 * detection, consistency and validation are handled by their own modules
 * and combined in parser.ts.
 */
export function buildKnowledge(
  detected: Pick<DetectedFields, 'title' | 'description'>,
  entities: EntityResult[]
): KnowledgeBuildResult {
  const { title, description } = detected;
  const combinedText = [title, description].filter(Boolean).join('. ');
  const entityNames = entities.map((e) => e.name);

  const primarySubject = title || entityNames[0] || (description ? truncate(description, 80) : '');
  const keywords = extractKeywords(combinedText, entityNames);
  const textSummary = truncate(description || title, 300);

  return {
    primarySubject,
    keywords,
    textSummary,
    combinedText
  };
}
