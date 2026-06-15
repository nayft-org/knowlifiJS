import type { JsonValue, SchemaLeaf, SchemaResult } from '../../types/index.js';

// Recognize common date-ish string formats without assuming any domain.
const DATE_PATTERNS = [
  /^\d{4}-\d{2}-\d{2}/, // 2025-12-28 (ISO)
  /^\d{1,2}\/\d{1,2}\/\d{4}$/, // 02/13/2025
  /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun),\s+\d{1,2}\s+\w+\s+\d{4}/, // RFC-ish "Tue, 24 Nov 2026 ..."
  /^\d{4}\/\d{1,2}\/\d{1,2}$/ // 2025/12/28
];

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
 *
 * Arrays do not add an index segment to the path - each element is walked
 * under the same path as its parent array, so repeated structures (e.g. a
 * list of "analystRatings" strings) collapse into one logical path.
 */
export function scanSchema(value: JsonValue): SchemaResult {
  const leaves: SchemaLeaf[] = [];
  const allPaths = new Set<string>();
  let maxDepth = 0;

  function walk(node: JsonValue, path: string, depth: number): void {
    maxDepth = Math.max(maxDepth, depth);

    if (Array.isArray(node)) {
      if (path) allPaths.add(path);
      for (const item of node) walk(item, path, depth + 1);
      return;
    }

    if (node !== null && typeof node === 'object') {
      if (path) allPaths.add(path);
      for (const key of Object.keys(node)) {
        const childPath = path ? `${path}.${key}` : key;
        walk(node[key] as JsonValue, childPath, depth + 1);
      }
      return;
    }

    // Leaf value (string / number / boolean / null)
    if (path) {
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
    leaves
  };
}
