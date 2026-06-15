import { scanSchema } from '../scanner/schemaScanner.js';
import { detectFields, buildKnowledge } from '../extractor/knowledgeExtractor.js';
import { extractEntities } from '../../entities/entityExtractor.js';
import { inferDomain } from '../../domains/domainInference.js';
import { detectEvent } from '../../events/eventDetector.js';
import { checkConsistency } from '../validator/consistency.js';
import { validate } from '../validator/validation.js';
import { computeOverallConfidence } from '../confidence/confidenceScorer.js';
import type {
  ConsistencyResult,
  DomainResult,
  EntityResult,
  EventResult,
  JsonRecord,
  JsonValue,
  KnowledgeResult,
  ParserOptions,
  ValidationResult
} from '../../types/index.js';

const DEFAULT_OPTIONS: Required<Omit<ParserOptions, 'plugins'>> = {
  detectDomain: true,
  detectEvents: true,
  extractEntities: true,
  checkConsistency: true,
  validate: true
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
const EMPTY_VALIDATION: ValidationResult = { passed: true, warnings: [] };

/**
 * Converts a single raw JSON record (object) of unknown shape into the
 * canonical knowledge representation, including domain/event reasoning,
 * contradiction checks and an integrity validation pass.
 */
export function parseRecord(record: JsonRecord, options: ParserOptions = {}): KnowledgeResult {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  const schema = scanSchema(record as JsonValue);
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
    : EMPTY_VALIDATION;

  // --- Confidence inputs ---
  // schema confidence: did we actually find a title and a description?
  let schemaConfidence = 0;
  if (detected.title) schemaConfidence += 0.5;
  if (detected.description) schemaConfidence += 0.5;

  const entityConfidence = entities.length
    ? Math.round((entities.reduce((sum, e) => sum + e.confidence, 0) / entities.length) * 100) / 100
    : 0.3; // no entities found is itself a (mild) signal of low extraction confidence

  const overallConfidence = computeOverallConfidence({
    schemaConfidence,
    domainConfidence: domain.confidence,
    eventConfidence: event.confidence,
    entityConfidence,
    consistency,
    validation
  });

  return {
    source: {
      originalSchema: record,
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
    consistency,
    validation,
    confidence: overallConfidence,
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
