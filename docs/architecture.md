# Architecture

KnowlifiJS is organized as a pipeline of independent, composable modules.
Each phase consumes the output of the previous one and can be imported and
used on its own.

```text
JSON record
   │
   ▼
scanSchema()          (src/core/scanner)     — flatten into typed paths/leaves
   │
   ▼
detectFields()        (src/core/extractor)   — find title, description, entity candidates, dates
   │
   ▼
extractEntities()     (src/entities)         — type + score entities
   │
   ▼
buildKnowledge()       (src/core/extractor)   — primarySubject, keywords, textSummary
   │
   ├─▶ inferDomain()      (src/domains)          — domain + confidence + reasoning
   ├─▶ detectEvent()      (src/events)           — event category/type + confidence + reasoning
   ├─▶ checkConsistency() (src/core/validator)   — headline/summary/event contradiction check
   └─▶ validate()         (src/core/validator)   — integrity warnings
   │
   ▼
computeOverallConfidence() (src/core/confidence) — combine all signals into one score
   │
   ▼
KnowledgeResult
```

`src/core/parser/parser.ts` (`parseRecord` / `parseDocument`) wires the
pipeline together. `src/core/parser/ParserClass.ts` wraps it in the
`Parser` class and `parse()` convenience function, and is where the plugin
hooks (`setup` / `afterParse`) run.

See [CONTRIBUTING.md](../CONTRIBUTING.md) for how to extend each phase.
