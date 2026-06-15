# knowlifijs

## 0.2.0

Stabilization and production-readiness release. No new runtime
dependencies; the library remains deterministic, schema-agnostic and
zero-dependency.

### Added

- **Security limits**: `ParserLimits` (`maxDepth`, `maxLeaves`,
  `maxArrayItems`, `maxPayloadSizeBytes`, default 2MB) bound recursive
  schema scanning. Limits are never enforced by throwing — exceeding one
  appends a warning (`max_depth_exceeded`, `max_leaves_exceeded`,
  `max_array_items_exceeded`, `payload_size_exceeded`) to
  `result.validation.warnings` and sets `validation.passed = false`.
- **Circular reference detection**: a `WeakSet`-based check during schema
  scanning detects self-referential objects/arrays and records a
  `circular_reference_detected` warning instead of looping forever.
- **Output modes**: `ParserOptions.outputMode` (`'full' | 'slim'`, default
  `'slim'`). Slim mode omits `source.originalSchema` to reduce memory
  footprint; `detectedSchema` is always present.
- **New domain coverage**: `space`, `renewable_energy`, `manufacturing`,
  `logistics`, `transportation`, `aviation`, `maritime` added to
  `DOMAIN_LEXICON` with weighted, reasoning-trail-producing evidence.
- **Event signatures**: every result now includes a deterministic
  `eventSignature` (e.g. `"funding_round:openai:microsoft"`), built from the
  event type and primary entities, for future semantic deduplication. New
  `buildEventSignature()` export.
- **Public sentiment layer**: `result.sentiment` (polarity, score, matches,
  `confidence`, `reasoning`), enabled by default via
  `ParserOptions.includeSentiment` (default `true`). New
  `buildSentimentSummary()` export.
- **Confidence breakdown**: `result.confidenceBreakdown` exposes the
  weighted contribution of each signal (schema, domain, event, entity) plus
  consistency/validation penalties and the final `overall` score. New
  `computeConfidenceBreakdown()` export.
- **Feed adapters**: `parseJsonFeed()` (JSON Feed) and `parseRssFeed()`
  (RSS 2.0 XML, dependency-free) convert common feed formats into records
  ready for `parse()`/`parseAll()`.
- Expanded test suite (125 tests, 99%+ statement coverage) covering
  security limits, new domains, sentiment, event signatures and adapters.
  See `benchmarks/REPORT.md` for before/after performance numbers.

### Changed

- `DOMAIN_LEXICON.airline`: the generic `carrier` term's weight was reduced
  from `1.5` to `0.5` (it was overloaded across airline/logistics/telecom),
  and airline-specific terms (`airliner`, `aircraft`, `tarmac`) were added.
- `inferDomain()`: a lone match scoring below `1` now falls back to
  `general` (with the near-miss surfaced in `reasoning`) instead of
  overfitting on a single weakly-weighted keyword.
- `KnowledgeResult.source.originalSchema` is now optional and omitted by
  default (see **Migration Notes**).
- Domain inference regexes are precompiled at module load; entity
  occurrence counting and source-record validation avoid redundant
  per-record work (see `benchmarks/REPORT.md`).

### Fixed

- "NASA Mission" records no longer misclassify as `airline` — now correctly
  detected as `space`.
- "Green Hydrogen" records no longer misclassify as `agriculture` — now
  correctly detected as `renewable_energy`.
- "DHL Shipment" records no longer misclassify as `airline` — now correctly
  detected as `logistics`.

### Security

- Added recursion-depth, leaf-count, array-size and payload-size limits to
  schema scanning (defaults: depth 20, leaves 500, array items 100, payload
  2MB).
- Added circular-reference detection via `WeakSet` tracking during
  traversal.
- All limits degrade gracefully (warnings only) — the parser never throws
  on hostile or malformed input.

### Migration Notes

- **Default output is now slim.** `source.originalSchema` is omitted by
  default. To restore the 0.1.0 behavior of always including the original
  record, pass `outputMode: 'full'`:

  ```ts
  const result = await parse(record, { outputMode: 'full' });
  ```

- New fields `eventSignature`, `sentiment` and `confidenceBreakdown` are
  additive and present on every result (set `includeSentiment: false` to
  omit `sentiment`). Existing code that doesn't read these fields is
  unaffected.
- `result.validation.warnings` may now also contain safety-limit warnings
  (`max_depth_exceeded`, `max_leaves_exceeded`, `max_array_items_exceeded`,
  `circular_reference_detected`, `payload_size_exceeded`). If you treat
  `validation.passed === false` as fatal, review whether these new warnings
  should be handled differently from content-quality warnings.
- `computeOverallConfidence()` remains available and behaves the same; new
  code should prefer `computeConfidenceBreakdown()` for explainability.

## 0.1.0

### Minor Changes

- Initial public release of KnowlifiJS: schema discovery, dynamic field
  detection, entity extraction, domain inference, event classification,
  consistency checking, validation and confidence scoring, packaged as a
  dual ESM/CJS TypeScript library with a `parse()` function and `Parser`
  class plus a plugin API.

> Subsequent releases are generated automatically by
> [Changesets](https://github.com/changesets/changesets) — run
> `npm run changeset` to add an entry for your change.
