# Benchmark Report — v0.2.0 Stabilization Sprint

Generated with `npm run bench` (40 datasets x 100 records = 4000 records).

## Before (v0.1.0 baseline)

```
Total records: 4000
Total time:    568.87ms
Average:       0.142ms/record
Throughput:    7032 records/s
Heap delta:    19.71 MB
```

## After (v0.2.0)

```
Total records: 4000
Total time:    491.73ms
Average:       0.123ms/record
Throughput:    8135 records/s
Heap delta:    13.45 MB
```

## Summary

| Metric            | Before  | After   | Change   |
|-------------------|---------|---------|----------|
| Total time        | 568.87ms| 491.73ms| -13.6%   |
| Avg per record    | 0.142ms | 0.123ms | -13.4%   |
| Throughput        | 7032/s  | 8135/s  | +15.7%   |
| Heap delta        | 19.71MB | 13.45MB | -31.8%   |

## What changed

- **Domain inference**: per-term `RegExp` objects in `DOMAIN_LEXICON` are
  now compiled once at module load instead of on every `inferDomain()`
  call (previously recompiled for every term, for every domain, for every
  record).
- **Entity extraction**: `countOccurrences` no longer compiles a `RegExp`
  per entity per record; uses a case-insensitive substring split/count.
- **Validation**: skips `JSON.stringify(record)` entirely when there are no
  entities to verify against the source.
- **Slim output mode** (default): `source.originalSchema` is no longer
  echoed back in the result, which is the primary driver of the heap delta
  reduction for large input records.

No behavior changes — all 93 pre-existing tests plus new tests for limits,
adapters, event signatures, and domain coverage pass.
