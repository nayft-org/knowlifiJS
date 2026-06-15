import type { JsonRecord, JsonValue } from '../types/index.js';

/**
 * Converts a [JSON Feed](https://jsonfeed.org)-shaped document (or a bare
 * array of items) into an array of records ready for `parse()`/`parseAll()`.
 *
 * Each item is returned as-is, merged with `feedTitle`/`feedUrl` from the
 * feed's top-level metadata (if present and not already set on the item),
 * so domain/event inference can pick up feed-level context.
 */
export function parseJsonFeed(input: JsonValue): JsonRecord[] {
  if (Array.isArray(input)) {
    return input.filter((item): item is JsonRecord => isRecord(item));
  }

  if (!isRecord(input)) return [];

  const items = Array.isArray(input.items) ? input.items : [];
  const feedTitle = typeof input.title === 'string' ? input.title : undefined;
  const feedUrl = typeof input.home_page_url === 'string' ? input.home_page_url : undefined;

  return items.filter((item): item is JsonRecord => isRecord(item)).map((item) => ({
    ...(feedTitle !== undefined && item.feedTitle === undefined ? { feedTitle } : {}),
    ...(feedUrl !== undefined && item.feedUrl === undefined ? { feedUrl } : {}),
    ...item
  }));
}

function isRecord(value: JsonValue): value is JsonRecord {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
