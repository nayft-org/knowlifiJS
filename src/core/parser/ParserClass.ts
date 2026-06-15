import { parseDocument, parseRecord } from './parser.js';
import type {
  JsonRecord,
  JsonValue,
  KnowledgeResult,
  KnowlifiPlugin,
  ParserOptions
} from '../../types/index.js';

/**
 * Object-oriented entry point for KnowlifiJS.
 *
 * ```ts
 * const parser = new Parser({ detectDomain: true, detectEvents: true });
 * const result = await parser.parse(record);
 * ```
 *
 * Plugins registered via `use()` run after each record is parsed and may
 * augment or annotate the resulting `KnowledgeResult`.
 */
export class Parser {
  readonly options: Readonly<ParserOptions>;
  private plugins: KnowlifiPlugin[] = [];

  constructor(options: ParserOptions = {}) {
    const { plugins = [], ...rest } = options;
    this.options = Object.freeze({ ...rest });
    for (const plugin of plugins) this.use(plugin);
  }

  /** Register a plugin. Calls its `setup` hook immediately, if present. */
  use(plugin: KnowlifiPlugin): this {
    this.plugins.push(plugin);
    plugin.setup?.(this);
    return this;
  }

  /** Parse a single JSON record into its canonical knowledge representation. */
  async parse(data: JsonRecord): Promise<KnowledgeResult> {
    let result = parseRecord(data, this.options);
    for (const plugin of this.plugins) {
      const next = plugin.afterParse?.(result, data);
      if (next) result = next;
    }
    return result;
  }

  /**
   * Parse a whole JSON document (a single record or an array of records)
   * into a list of canonical knowledge representations.
   */
  async parseAll(data: JsonValue): Promise<KnowledgeResult[]> {
    const records = (Array.isArray(data) ? data : [data]) as JsonRecord[];
    return Promise.all(records.map((record) => this.parse(record)));
  }
}

/**
 * Convenience function for one-off parsing without constructing a `Parser`.
 *
 * ```ts
 * const result = await parse(record);
 * const results = await parse([record1, record2]);
 * ```
 */
export async function parse(data: JsonRecord, options?: ParserOptions): Promise<KnowledgeResult>;
export async function parse(data: JsonValue[], options?: ParserOptions): Promise<KnowledgeResult[]>;
export async function parse(
  data: JsonValue,
  options: ParserOptions = {}
): Promise<KnowledgeResult | KnowledgeResult[]> {
  if (Array.isArray(data)) {
    return parseDocument(data, options);
  }
  return parseRecord(data as JsonRecord, options);
}
