# KnowlifiJS

> Turn arbitrary JSON into structured, explainable knowledge.

KnowlifiJS inspects JSON of _any_ shape — a news feed, a CRM export, a
sensor log — and produces a canonical "knowledge" representation: it finds
the title/description, extracts entities, infers the domain (crypto,
healthcare, legal, sports, ...), classifies the event/topic, checks for
internal contradictions, validates the result, and scores its own
confidence. Every decision comes with a human-readable reasoning trail.

[![CI](https://github.com/nayft-org/knowlifiJS/actions/workflows/ci.yml/badge.svg)](https://github.com/nayft-org/knowlifiJS/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/knowlifijs.svg)](https://www.npmjs.com/package/knowlifijs)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

---

## Overview

KnowlifiJS is a **domain-agnostic** knowledge extraction pipeline. It does
not hardcode a single schema — instead it discovers structure on the fly:

1. **Schema Discovery** — flattens any JSON object into typed paths (text,
   date, numeric, boolean).
2. **Dynamic Field Detection** — scores fields to find the most likely
   _title_ and _description_, plus candidate entities and dates.
3. **Entity Extraction** — types and scores entities (organizations,
   people, locations, instruments, facilities, ...).
4. **Domain Inference** — infers the topical domain (crypto, healthcare,
   legal, sports, etc.) from a weighted vocabulary lexicon.
5. **Event Classification** — classifies the underlying event using a
   hierarchical taxonomy (Investment, Corporate, Legal, Security, Market...).
6. **Consistency Checking** — flags contradictions between headline,
   summary, and detected event sentiment.
7. **Validation** — sanity-checks that extracted facts are grounded in the
   source record.
8. **Confidence Scoring** — combines every signal above into a single,
   explainable confidence score (always `< 1`).

Every result includes a `reasoning` trail explaining _why_ a domain or
event was chosen.

## Installation

```bash
npm install knowlifijs
```

Works in Node.js (>= 18) and modern browsers. Ships ESM + CommonJS builds
with full TypeScript declarations.

## Quick Start

```ts
import { parse } from 'knowlifijs';

const result = await parse({
  headline: 'Acme Robotics raises $50M in Series B funding',
  body: 'Acme Robotics, a leading robotics company, announced today that it raised $50M in a Series B funding round led by Vertex Holdings.',
  company: 'Acme Robotics',
  createdAt: '2025-12-28'
});

console.log(result.knowledge.primarySubject);
// "Acme Robotics raises $50M in Series B funding"

console.log(result.domain);
// { name: 'venture_capital', confidence: 0.74 }

console.log(result.event);
// { category: 'Investment', type: 'Funding Round', confidence: 0.9 }

console.log(result.confidence);
// 0.85
```

`parse()` also accepts an array of records and returns an array of results:

```ts
const results = await parse([recordA, recordB, recordC]);
```

## Advanced Usage

Use the `Parser` class for repeated parsing with shared options, and to
register plugins:

```ts
import { Parser } from 'knowlifijs';

const parser = new Parser({
  detectDomain: true,
  detectEvents: true,
  extractEntities: true,
  checkConsistency: true,
  validate: true
});

const result = await parser.parse(record);
const results = await parser.parseAll([recordA, recordB]);
```

### Plugins

Plugins can post-process every parsed record without modifying core code:

```ts
import { Parser } from 'knowlifijs';
import type { KnowlifiPlugin } from 'knowlifijs';

const tagHighConfidence: KnowlifiPlugin = {
  name: 'tag-high-confidence',
  afterParse(result) {
    if (result.confidence > 0.8) {
      return {
        ...result,
        knowledge: {
          ...result.knowledge,
          keywords: [...result.knowledge.keywords, 'high-confidence']
        }
      };
    }
  }
};

const parser = new Parser({ plugins: [tagHighConfidence] });
// or: parser.use(tagHighConfidence);
```

See [Extensibility](#extensibility) below for the plugin contract.

## Configuration

`ParserOptions` (all default to `true`):

| Option             | Type               | Default | Description                                          |
| ------------------ | ------------------ | ------- | ---------------------------------------------------- |
| `detectDomain`     | `boolean`          | `true`  | Run domain inference (`result.domain`).              |
| `detectEvents`     | `boolean`          | `true`  | Run event/topic classification (`result.event`).     |
| `extractEntities`  | `boolean`          | `true`  | Run entity extraction (`result.knowledge.entities`). |
| `checkConsistency` | `boolean`          | `true`  | Run the headline/summary contradiction check.        |
| `validate`         | `boolean`          | `true`  | Run the integrity validation layer.                  |
| `plugins`          | `KnowlifiPlugin[]` | `[]`    | Plugins to register at construction time.            |

Disabled phases return neutral placeholder values (e.g. `{ name: 'unknown', confidence: 0 }`)
so the result shape is always stable.

## Architecture

```text
JSON record
   │
   ▼
scanSchema()         — flatten into typed paths/leaves
   │
   ▼
detectFields()       — find title, description, entity candidates, dates
   │
   ▼
extractEntities()    — type + score entities
   │
   ▼
buildKnowledge()      — primarySubject, keywords, textSummary
   │
   ├─▶ inferDomain()      — domain + confidence + reasoning
   ├─▶ detectEvent()      — event category/type + confidence + reasoning
   ├─▶ checkConsistency() — headline/summary/event contradiction check
   └─▶ validate()         — integrity warnings
   │
   ▼
computeOverallConfidence() — combine all signals into one score
   │
   ▼
KnowledgeResult
```

Each phase lives in its own module under `src/` and can be imported and
used independently for advanced/extension scenarios:

```ts
import { scanSchema, detectFields, inferDomain } from 'knowlifijs';
```

## Output Format

```ts
interface KnowledgeResult {
  source: {
    originalSchema: JsonRecord;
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
  domain: { name: string; confidence: number };
  event: { category: string; type: string; confidence: number };
  consistency: ConsistencyResult;
  validation: ValidationResult;
  confidence: number;
  reasoning: { domain: string[]; event: string[] };
}
```

## Examples

Runnable examples live in [`examples/`](./examples):

```bash
node examples/crypto.js
node examples/healthcare.js
node examples/legal.js
node examples/sports.js
node examples/startup-funding.js
```

## Extensibility

KnowlifiJS supports a lightweight plugin architecture via `KnowlifiPlugin`:

```ts
interface KnowlifiPlugin {
  name: string;
  setup?: (parser: ParserLike) => void;
  afterParse?: (result: KnowledgeResult, record: JsonRecord) => KnowledgeResult | void;
}
```

- `setup` runs once when the plugin is registered.
- `afterParse` runs after every record is parsed and can return an
  augmented result (or `void` to leave it unchanged).

This is enough to build domain-specific plugins (e.g. a `CyberSecurityPlugin`
or `FinancePlugin`) entirely outside of core — core never needs to change to
support them.

## FAQ

**Does KnowlifiJS call any external APIs / LLMs?**
No. Everything runs locally using deterministic heuristics and lexicons.

**Can I use this in the browser?**
Yes — the package has no Node-only dependencies and ships an ESM build.

**Why is confidence always below 1?**
Confidence is intentionally capped (at `0.97`) — the heuristics are
probabilistic, and a perfect score would overstate certainty.

**How do I add a new domain or event type?**
Extend `DOMAIN_LEXICON` (in `src/domains/domainInference.ts`) or
`EVENT_TAXONOMY` (in `src/events/eventDetector.ts`), or — for purely
additive behavior — write a plugin.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

[MIT](./LICENSE)
