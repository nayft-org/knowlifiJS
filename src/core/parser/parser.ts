import { scanSchema, DEFAULT_LIMITS } from '../scanner/schemaScanner.js';
import { detectFields, buildKnowledge } from '../extractor/knowledgeExtractor.js';
import { extractEntities } from '../../entities/entityExtractor.js';
import { inferDomain } from '../../domains/domainInference.js';
import { detectEvent } from '../../events/eventDetector.js';
import { buildEventSignature } from '../../events/eventSignature.js';
import { checkConsistency } from '../validator/consistency.js';
import { validate } from '../validator/validation.js';
import { computeConfidenceBreakdown } from '../confidence/confidenceScorer.js';
import { buildSentimentSummary } from '../../utils/sentiment.js';
import type {
  ConsistencyResult,
  DomainResult,
  EntityResult,
  EventResult,
  JsonRecord,
  JsonValue,
  KnowledgeResult,
  ParserLimits,
  ParserOptions,
  SchemaResult,
  ValidationResult
} from '../../types/index.js';

const DEFAULT_OPTIONS: Required<Omit<ParserOptions, 'plugins' | 'limits'>> = {
  detectDomain: true,
  detectEvents: true,
  extractEntities: true,
  checkConsistency: true,
  validate: true,
  includeSentiment: true,
  outputMode: 'slim'
};

const EMPTY_DOMAIN: DomainResult = { domain: 'unknown', confidence: 0, reasoning: [], scores: {} };
const EMPTY_EVENT: EventResult = {
  category: 'unknown',
  type: 'unknown',
  confidence: 0,
  reasoning: []
};
const EMPTY_CONSISTENCY: ConsistencyResult = {
  isContradictory: false,
  reason: null,
  details: null
};

const EMPTY_SCHEMA: SchemaResult = {
  paths: [],
  textFields: [],
  dateFields: [],
  numericFields: [],
  booleanFields: [],
  maxDepth: 0,
  leaves: [],
  warnings: []
};

/**
 * Converts a single raw JSON record (object) of unknown shape into the
 * canonical knowledge representation, including domain/event reasoning,
 * contradiction checks and an integrity validation pass.
 */
export function parseRecord(record: JsonRecord, options: ParserOptions = {}): KnowledgeResult {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const limits: ParserLimits = { ...DEFAULT_LIMITS, ...options.limits };

  // --- Phase 1: payload size guard ---
  // Approximate the payload size via its JSON length. Oversized payloads
  // skip the recursive schema scan entirely (graceful degradation) rather
  // than throwing.
  const approxSizeBytes = JSON.stringify(record).length;
  const payloadOversized = approxSizeBytes > limits.maxPayloadSizeBytes;

  const schema = payloadOversized ? EMPTY_SCHEMA : scanSchema(record as JsonValue, limits);
  const detected = detectFields(schema);

  const entities: EntityResult[] = opts.extractEntities
    ? extractEntities({
        entityCandidates: detected.entityCandidates,
        title: detected.title,
        combinedText: [detected.title, detected.description].filter(Boolean).join('. ')
      })
    : [];

  const knowledge = buildKnowledge(detected, entities);

  const domain: DomainResult = opts.detectDomain
    ? inferDomain({
        title: detected.title,
        description: detected.description,
        keywords: knowledge.keywords,
        schema
      })
    : EMPTY_DOMAIN;

  const event: EventResult = opts.detectEvents ? detectEvent(knowledge.combinedText) : EMPTY_EVENT;

  const eventSignature = buildEventSignature({
    eventType: event.type,
    entities,
    primarySubject: knowledge.primarySubject
  });

  const sentiment = opts.includeSentiment
    ? buildSentimentSummary(knowledge.combinedText)
    : undefined;

  const consistency: ConsistencyResult = opts.checkConsistency
    ? checkConsistency({
        title: detected.title,
        description: detected.description,
        event
      })
    : EMPTY_CONSISTENCY;

  const validation: ValidationResult = opts.validate
    ? validate({
        record,
        title: detected.title,
        description: detected.description,
        entities,
        event,
        consistency
      })
    : { passed: true, warnings: [] };

  // Surface schema-scan safety warnings (depth/leaves/array/circular limits
  // and oversized payloads) through the validation layer.
  const extraWarnings: string[] = [...schema.warnings];
  if (payloadOversized) extraWarnings.push('payload_size_exceeded');
  if (extraWarnings.length) {
    validation.warnings = [...validation.warnings, ...extraWarnings];
    validation.passed = validation.warnings.length === 0;
  }

  // --- Confidence inputs ---
  // schema confidence: did we actually find a title and a description?
  let schemaConfidence = 0;
  if (detected.title) schemaConfidence += 0.5;
  if (detected.description) schemaConfidence += 0.5;

  const entityConfidence = entities.length
    ? Math.round((entities.reduce((sum, e) => sum + e.confidence, 0) / entities.length) * 100) / 100
    : 0.3; // no entities found is itself a (mild) signal of low extraction confidence

  const confidenceBreakdown = computeConfidenceBreakdown({
    schemaConfidence,
    domainConfidence: domain.confidence,
    eventConfidence: event.confidence,
    entityConfidence,
    consistency,
    validation
  });

  return {
    source: {
      ...(opts.outputMode === 'full' ? { originalSchema: record } : {}),
      detectedSchema: {
        paths: schema.paths,
        textFields: schema.textFields,
        dateFields: schema.dateFields,
        numericFields: schema.numericFields,
        booleanFields: schema.booleanFields
      }
    },
    knowledge: {
      primarySubject: knowledge.primarySubject,
      entities,
      keywords: knowledge.keywords,
      textSummary: knowledge.textSummary,
      sourceDomain: domain.domain
    },
    domain: {
      name: domain.domain,
      confidence: domain.confidence
    },
    event: {
      category: event.category,
      type: event.type,
      confidence: event.confidence
    },
    eventSignature,
    ...(sentiment ? { sentiment } : {}),
    consistency,
    validation,
    confidence: confidenceBreakdown.overall,
    confidenceBreakdown,
    reasoning: {
      domain: domain.reasoning,
      event: event.reasoning
    }
  };
}

/**
 * Parses a whole JSON document, which may be a single record or an array
 * of records, into a list of canonical knowledge objects.
 */
export function parseDocument(json: JsonValue, options: ParserOptions = {}): KnowledgeResult[] {
  const records = (Array.isArray(json) ? json : [json]) as JsonRecord[];
  return records.map((record) => parseRecord(record, options));
}
