/**
 * KnowlifiJS — turn arbitrary JSON into structured, explainable knowledge.
 *
 * @packageDocumentation
 */

// --- Public API ---
export { Parser, parse } from './core/parser/ParserClass.js';
export { parseRecord, parseDocument } from './core/parser/parser.js';

// --- Core building blocks (advanced / extension usage) ---
export { scanSchema, isDateLike, DEFAULT_LIMITS } from './core/scanner/schemaScanner.js';
export {
  detectFields,
  buildKnowledge,
  extractKeywords,
  truncate
} from './core/extractor/knowledgeExtractor.js';
export {
  extractEntities,
  inferTypeFromKey,
  inferTypeFromPhrase
} from './entities/entityExtractor.js';
export { inferDomain, DOMAIN_LEXICON } from './domains/domainInference.js';
export { detectEvent, EVENT_TAXONOMY } from './events/eventDetector.js';
export { buildEventSignature } from './events/eventSignature.js';
export { checkConsistency, EVENT_POLARITY } from './core/validator/consistency.js';
export { validate, EVENT_CONFIDENCE_THRESHOLD } from './core/validator/validation.js';
export {
  computeOverallConfidence,
  computeConfidenceBreakdown,
  WEIGHTS
} from './core/confidence/confidenceScorer.js';
export {
  analyzeSentiment,
  buildSentimentSummary,
  POSITIVE_WORDS,
  NEGATIVE_WORDS
} from './utils/sentiment.js';
export { parseJsonFeed } from './adapters/jsonFeedAdapter.js';
export { parseRssFeed } from './adapters/rssFeedAdapter.js';

// --- Types ---
export type {
  JsonValue,
  JsonRecord,
  SchemaLeaf,
  SchemaResult,
  EntityCandidate,
  DetectedFields,
  EntityResult,
  KnowledgeBuildResult,
  DomainResult,
  EventResult,
  SentimentResult,
  SentimentSummary,
  ConsistencyResult,
  ValidationResult,
  ConfidenceInputs,
  ConfidenceBreakdown,
  ParserLimits,
  KnowledgeResult,
  KnowlifiPlugin,
  ParserLike,
  ParserOptions
} from './types/index.js';
