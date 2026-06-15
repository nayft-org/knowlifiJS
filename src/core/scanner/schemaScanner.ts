import type { JsonValue, ParserLimits, SchemaLeaf, SchemaResult } from '../../types/index.js';

// Recognize common date-ish string formats without assuming any domain.
const DATE_PATTERNS = [
  /^\d{4}-\d{2}-\d{2}/, // 2025-12-28 (ISO)
  /^\d{1,2}\/\d{1,2}\/\d{4}$/, // 02/13/2025
  /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun),\s+\d{1,2}\s+\w+\s+\d{4}/, // RFC-ish "Tue, 24 Nov 2026 ..."
  /^\d{4}\/\d{1,2}\/\d{1,2}$/ // 2025/12/28
];

/**
 * Default safety limits applied while scanning a record's schema. These
 * bound worst-case recursion depth, leaf count and array size so that even
 * hostile/malformed input cannot cause unbounded work. Limits are never
 * enforced by throwing - traversal simply stops early and a warning is
 * recorded.
 */
export const DEFAULT_LIMITS: ParserLimits = {
  maxDepth: 20,
  maxLeaves: 500,
  maxArrayItems: 100,
  maxPayloadSizeBytes: 2 * 1024 * 1024
};

export function isDateLike(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return DATE_PATTERNS.some((re) => re.test(trimmed));
}

/**
 * Recursively walks any JSON value and produces:
 *  - a flat list of leaf values (with their dotted path, key and nesting depth)
 *  - the set of all object paths encountered
 *  - classified leaf paths by type (text / date / numeric / boolean)
 *  - any warnings raised by safety limits (depth, leaves, array size,
 *    circular references)
 *
 * Arrays do not add an index segment to the path - each element is walked
 * under the same path as its parent array, so repeated structures (e.g. a
 * list of "analystRatings" strings) collapse into one logical path.
 *
 * Traversal never throws: when a limit is exceeded, that branch is simply
 * not explored further and a one-time warning is recorded.
 */
export function scanSchema(value: JsonValue, limits: ParserLimits = DEFAULT_LIMITS): SchemaResult {
  const leaves: SchemaLeaf[] = [];
  const allPaths = new Set<string>();
  const warnings = new Set<string>();
  const visiting = new WeakSet<object>();
  let maxDepth = 0;
  let leafLimitReached = false;

  function walk(node: JsonValue, path: string, depth: number): void {
    if (leafLimitReached) return;

    if (depth > limits.maxDepth) {
      warnings.add('max_depth_exceeded');
      return;
    }
    maxDepth = Math.max(maxDepth, depth);

    if (Array.isArray(node) || (node !== null && typeof node === 'object')) {
      const obj = node as object;
      if (visiting.has(obj)) {
        warnings.add('circular_reference_detected');
        return;
      }
      visiting.add(obj);

      if (Array.isArray(node)) {
        if (path) allPaths.add(path);
        const items = node;
        const limit = Math.min(items.length, limits.maxArrayItems);
        if (items.length > limits.maxArrayItems) {
          warnings.add('max_array_items_exceeded');
        }
        for (let i = 0; i < limit; i++) {
          walk(items[i] as JsonValue, path, depth + 1);
          if (leafLimitReached) break;
        }
      } else {
        if (path) allPaths.add(path);
        for (const key of Object.keys(node as object)) {
          const childPath = path ? `${path}.${key}` : key;
          walk((node as Record<string, JsonValue>)[key] as JsonValue, childPath, depth + 1);
          if (leafLimitReached) break;
        }
      }

      visiting.delete(obj);
      return;
    }

    // Leaf value (string / number / boolean / null)
    if (path) {
      if (leaves.length >= limits.maxLeaves) {
        warnings.add('max_leaves_exceeded');
        leafLimitReached = true;
        return;
      }
      leaves.push({ path, key: path.split('.').pop() as string, value: node, depth });
      allPaths.add(path);
    }
  }

  walk(value, '', 0);

  const textFields = new Set<string>();
  const dateFields = new Set<string>();
  const numericFields = new Set<string>();
  const booleanFields = new Set<string>();

  for (const leaf of leaves) {
    const v = leaf.value;
    if (typeof v === 'number') {
      numericFields.add(leaf.path);
    } else if (typeof v === 'boolean') {
      booleanFields.add(leaf.path);
    } else if (typeof v === 'string') {
      if (isDateLike(v)) dateFields.add(leaf.path);
      else if (v.trim().length > 0) textFields.add(leaf.path);
    }
  }

  return {
    paths: [...allPaths].sort(),
    textFields: [...textFields].sort(),
    dateFields: [...dateFields].sort(),
    numericFields: [...numericFields].sort(),
    booleanFields: [...booleanFields].sort(),
    maxDepth,
    leaves,
    warnings: [...warnings]
  };
}
