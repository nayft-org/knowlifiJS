/**
 * Public type definitions for KnowlifiJS.
 */

/** Any JSON-serializable value. */
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

/** A single record (object) extracted from a JSON document. */
export type JsonRecord = { [key: string]: JsonValue };

/** A flattened leaf value discovered while scanning a record's schema. */
export interface SchemaLeaf {
  path: string;
  key: string;
  value: string | number | boolean | null;
  depth: number;
}

/** Result of the schema discovery phase. */
export interface SchemaResult {
  paths: string[];
  textFields: string[];
  dateFields: string[];
  numericFields: string[];
  booleanFields: string[];
  maxDepth: number;
  leaves: SchemaLeaf[];
  warnings: string[];
}

/** Safety limits applied during recursive schema scanning. */
export interface ParserLimits {
  /** Maximum object/array nesting depth to traverse. */
  maxDepth: number;
  /** Maximum number of leaf values to collect. */
  maxLeaves: number;
  /** Maximum number of items to scan per array. */
  maxArrayItems: number;
  /** Maximum size (in bytes, approximated via JSON length) of an input record. */
  maxPayloadSizeBytes: number;
}

/** A candidate entity discovered during field detection, before typing/scoring. */
export interface EntityCandidate {
  name: string;
  source: 'key' | 'text';
  key: string | null;
}

/** Result of semantic field detection (phase 2). */
export interface DetectedFields {
  title: string;
  description: string;
  entityCandidates: EntityCandidate[];
  dates: Array<{ path: string; value: string }>;
  titleLeaf: SchemaLeaf | null;
  descLeaf: SchemaLeaf | null;
}

/** A typed, scored entity. */
export interface EntityResult {
  name: string;
  type: 'person' | 'location' | 'facility' | 'instrument' | 'organization' | 'entity';
  confidence: number;
  source: 'key' | 'text';
}

/** Domain-independent knowledge built from detected fields + entities. */
export interface KnowledgeBuildResult {
  primarySubject: string;
  keywords: string[];
  textSummary: string;
  combinedText: string;
}

/** Result of domain inference. */
export interface DomainResult {
  domain: string;
  confidence: number;
  reasoning: string[];
  scores: Record<string, number>;
}

/** Result of event/topic classification. */
export interface EventResult {
  category: string;
  type: string;
  confidence: number;
  reasoning: string[];
}

/** Sentiment polarity assessment of a piece of text. */
export interface SentimentResult {
  polarity: 'positive' | 'negative' | 'neutral';
  score: number;
  positiveMatches: string[];
  negativeMatches: string[];
}

/** Result of the headline/summary/event consistency check. */
export interface ConsistencyResult {
  isContradictory: boolean;
  reason: 'headline_vs_summary' | 'headline_vs_event' | null;
  details: string | null;
}

/** Result of the integrity validation layer. */
export interface ValidationResult {
  passed: boolean;
  warnings: string[];
}

/** Inputs accepted by the confidence scorer. */
export interface ConfidenceInputs {
  schemaConfidence: number;
  domainConfidence: number;
  eventConfidence: number;
  entityConfidence: number;
  consistency: ConsistencyResult;
  validation: ValidationResult;
}

/** Explainable breakdown of how the overall confidence score was derived. */
export interface ConfidenceBreakdown {
  schema: number;
  domain: number;
  event: number;
  entity: number;
  consistencyPenalty: number;
  validationPenalty: number;
  overall: number;
}

/** Sentiment assessment exposed on the knowledge result, with explainability. */
export interface SentimentSummary extends SentimentResult {
  confidence: number;
  reasoning: string[];
}

/** The canonical knowledge representation produced for a single record. */
export interface KnowledgeResult {
  source: {
    originalSchema?: JsonRecord;
    detectedSchema: {
      paths: string[];
      textFields: string[];
      dateFields: string[];
      numericFields: string[];
      booleanFields: string[];
    };
  };
  knowledge: {
    primarySubject: string;
    entities: EntityResult[];
    keywords: string[];
    textSummary: string;
    sourceDomain: string;
  };
  domain: {
    name: string;
    confidence: number;
  };
  event: {
    category: string;
    type: string;
    confidence: number;
  };
  eventSignature: string;
  sentiment?: SentimentSummary;
  consistency: ConsistencyResult;
  validation: ValidationResult;
  confidence: number;
  confidenceBreakdown: ConfidenceBreakdown;
  reasoning: {
    domain: string[];
    event: string[];
  };
}

/**
 * A plugin can hook into the parsing pipeline to extend or post-process
 * results without modifying the core library.
 */
export interface KnowlifiPlugin {
  /** Unique plugin name, used for diagnostics. */
  name: string;
  /** Called once when the plugin is registered via `parser.use(plugin)`. */
  setup?: (parser: ParserLike) => void;
  /** Called after a record has been fully parsed; may mutate/augment the result. */
  afterParse?: (result: KnowledgeResult, record: JsonRecord) => KnowledgeResult | void;
}

/** Minimal surface a plugin can rely on from the Parser instance. */
export interface ParserLike {
  readonly options: Readonly<ParserOptions>;
}

/** Configuration options accepted by `Parser` and `parse()`. */
export interface ParserOptions {
  /** Run domain inference. Defaults to `true`. */
  detectDomain?: boolean;
  /** Run event/topic classification. Defaults to `true`. */
  detectEvents?: boolean;
  /** Run entity extraction. Defaults to `true`. */
  extractEntities?: boolean;
  /** Run the consistency/contradiction check. Defaults to `true`. */
  checkConsistency?: boolean;
  /** Run the integrity validation layer. Defaults to `true`. */
  validate?: boolean;
  /** Compute and expose the public sentiment layer. Defaults to `true`. */
  includeSentiment?: boolean;
  /**
   * Controls how much of the source record is echoed back.
   * `'slim'` (default) omits `source.originalSchema` to reduce memory
   * footprint; `'full'` includes it for debugging.
   */
  outputMode?: 'full' | 'slim';
  /** Safety limits applied during recursive schema scanning. */
  limits?: Partial<ParserLimits>;
  /** Plugins to install at construction time. */
  plugins?: KnowlifiPlugin[];
}
