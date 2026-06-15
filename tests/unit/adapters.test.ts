import { describe, it, expect } from 'vitest';
import { parseJsonFeed } from '../../src/adapters/jsonFeedAdapter.js';
import { parseRssFeed } from '../../src/adapters/rssFeedAdapter.js';
import { parseDocument } from '../../src/core/parser/parser.js';

describe('parseJsonFeed', () => {
  it('converts a JSON Feed document into records', () => {
    const feed = {
      version: 'https://jsonfeed.org/version/1.1',
      title: 'Example Feed',
      home_page_url: 'https://example.com',
      items: [
        { id: '1', title: 'First item', content_text: 'Hello world' },
        { id: '2', title: 'Second item', content_text: 'Goodbye world' }
      ]
    };

    const records = parseJsonFeed(feed);
    expect(records).toHaveLength(2);
    expect(records[0]?.title).toBe('First item');
    expect(records[0]?.feedTitle).toBe('Example Feed');
    expect(records[0]?.feedUrl).toBe('https://example.com');
  });

  it('passes a bare array through unchanged', () => {
    const records = parseJsonFeed([{ a: 1 }, { b: 2 }]);
    expect(records).toEqual([{ a: 1 }, { b: 2 }]);
  });

  it('returns an empty array for unsupported input', () => {
    expect(parseJsonFeed({ items: 'not-an-array' } as never)).toEqual([]);
    expect(parseJsonFeed('not an object' as never)).toEqual([]);
  });

  it('output is parseable by the pipeline', () => {
    const records = parseJsonFeed({
      title: 'Acme News',
      items: [{ title: 'Acme Robotics raises $50M', content_text: 'Acme Robotics raised funding.' }]
    });
    const results = parseDocument(records);
    expect(results).toHaveLength(1);
    expect(results[0]?.knowledge.primarySubject).toContain('Acme Robotics');
  });
});

describe('parseRssFeed', () => {
  const xml = `<?xml version="1.0"?>
<rss version="2.0">
  <channel>
    <title>Example RSS</title>
    <item>
      <title>First &amp; Best Story</title>
      <description><![CDATA[<p>Some <b>HTML</b> content</p>]]></description>
      <link>https://example.com/1</link>
      <pubDate>Tue, 24 Nov 2026 10:00:00 GMT</pubDate>
      <guid>guid-1</guid>
    </item>
    <item>
      <title>Second Story</title>
      <description>Plain text description</description>
      <link>https://example.com/2</link>
      <pubDate>Wed, 25 Nov 2026 10:00:00 GMT</pubDate>
    </item>
  </channel>
</rss>`;

  it('extracts items with their fields', () => {
    const records = parseRssFeed(xml);
    expect(records).toHaveLength(2);
    expect(records[0]?.title).toBe('First & Best Story');
    expect(records[0]?.link).toBe('https://example.com/1');
    expect(records[0]?.pubDate).toBe('Tue, 24 Nov 2026 10:00:00 GMT');
    expect(records[0]?.guid).toBe('guid-1');
    expect(records[1]?.guid).toBeUndefined();
  });

  it('strips CDATA wrappers and decodes entities', () => {
    const records = parseRssFeed(xml);
    expect(records[0]?.description).toBe('<p>Some <b>HTML</b> content</p>');
  });

  it('returns an empty array for empty or invalid input', () => {
    expect(parseRssFeed('')).toEqual([]);
    expect(parseRssFeed('<rss></rss>')).toEqual([]);
  });

  it('output is parseable by the pipeline', () => {
    const results = parseDocument(parseRssFeed(xml));
    expect(results).toHaveLength(2);
    for (const r of results) {
      expect(r.knowledge.primarySubject).toBeTruthy();
    }
  });
});
