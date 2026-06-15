import type { JsonRecord } from '../types/index.js';

const ENTITY_MAP: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&apos;': "'",
  '&#39;': "'"
};

/** Decodes the small set of XML entities commonly found in RSS feeds. */
function decodeEntities(text: string): string {
  return text.replace(/&amp;|&lt;|&gt;|&quot;|&apos;|&#39;/g, (m) => ENTITY_MAP[m] ?? m);
}

/** Strips CDATA wrappers and decodes entities from a tag's inner text. */
function cleanText(text: string): string {
  const cdataMatch = text.match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/);
  const inner = cdataMatch ? (cdataMatch[1] ?? '') : text;
  return decodeEntities(inner).trim();
}

/** Extracts the inner text of the first occurrence of `<tag>...</tag>`. */
function extractTag(block: string, tag: string): string | undefined {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i');
  const match = block.match(re);
  return match ? cleanText(match[1] ?? '') : undefined;
}

const RSS_FIELDS = ['title', 'description', 'link', 'pubDate', 'guid', 'author', 'category'];

/**
 * Lightweight, dependency-free extraction of `<item>` entries from RSS 2.0
 * XML into records ready for `parse()`/`parseAll()`. Only the common RSS
 * fields (title, description, link, pubDate, guid, author, category) are
 * extracted; unrecognized tags are ignored. Malformed XML simply yields
 * fewer/empty fields rather than throwing.
 */
export function parseRssFeed(xml: string): JsonRecord[] {
  if (typeof xml !== 'string' || !xml.trim()) return [];

  const items: JsonRecord[] = [];
  const itemRe = /<item[^>]*>([\s\S]*?)<\/item>/gi;
  let match: RegExpExecArray | null;

  while ((match = itemRe.exec(xml)) !== null) {
    const block = match[1] ?? '';
    const record: JsonRecord = {};
    for (const field of RSS_FIELDS) {
      const value = extractTag(block, field);
      if (value !== undefined && value !== '') record[field] = value;
    }
    items.push(record);
  }

  return items;
}
