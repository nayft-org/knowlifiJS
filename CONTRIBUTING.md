# Contributing to KnowlifiJS

Thanks for your interest in improving KnowlifiJS!

## Getting started

```bash
git clone https://github.com/nayft-org/knowlifiJS.git
cd knowlifiJS
npm install
```

Useful scripts:

| Command                     | Description                                |
| --------------------------- | ------------------------------------------ |
| `npm run build`             | Build ESM/CJS bundles + type declarations. |
| `npm test`                  | Run the test suite once.                   |
| `npm run test:watch`        | Run tests in watch mode.                   |
| `npm run test:coverage`     | Run tests with coverage (95% threshold).   |
| `npm run typecheck`         | Type-check the whole project.              |
| `npm run lint` / `lint:fix` | Lint (and auto-fix) with ESLint.           |
| `npm run format`            | Format with Prettier.                      |
| `npm run bench`             | Run the benchmark suite.                   |

## Project structure

```text
src/
├── core/
│   ├── parser/      — parseRecord/parseDocument + Parser class
│   ├── scanner/      — schema discovery (scanSchema)
│   ├── extractor/    — field detection + knowledge building
│   ├── confidence/   — confidence scoring
│   └── validator/    — consistency + validation checks
├── entities/         — entity typing & scoring
├── domains/          — domain inference lexicon
├── events/           — event taxonomy & classification
├── utils/            — shared helpers (sentiment analysis)
├── types/            — public TypeScript types
└── index.ts          — public package entry point
```

## Adding a new domain

Add an entry to `DOMAIN_LEXICON` in `src/domains/domainInference.ts`. Each
term has a `t` (text) and `w` (weight, roughly 1-3 reflecting how specific
the term is). Add unit tests in `tests/unit/domainInference.test.ts` and, if
you have a representative dataset, an integration test in
`tests/integration/datasets.test.ts`.

## Adding a new event type

Add a category/subtype + regex patterns to `EVENT_TAXONOMY` in
`src/events/eventDetector.ts`, and a test case in
`tests/unit/eventDetector.test.ts`.

## Adding a plugin

Plugins implement `KnowlifiPlugin` (`setup` / `afterParse`) and live outside
core — see the [README](./README.md#extensibility) for the contract and an
example.

## Submitting changes

1. Create a branch and make your change.
2. Add/update tests — coverage must stay at or above 95%.
3. Run `npm run lint && npm run typecheck && npm test && npm run build`.
4. Add a changeset describing your change: `npm run changeset`.
5. Open a pull request. CI must pass (lint, typecheck, test, build) on
   Node 18/20/22.

## Code style

- TypeScript, strict mode, no `any`.
- No business-logic changes "for free" in unrelated PRs — keep diffs
  focused.
- Prefer adding to the generic lexicons/taxonomies over hardcoding
  dataset-specific logic.
