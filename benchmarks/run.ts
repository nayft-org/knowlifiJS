/**
 * Benchmark suite for KnowlifiJS.
 *
 * Measures parse speed, throughput and memory consumption across all
 * datasets in `data/`.
 *
 * Run with: `npm run bench`
 */
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { parseDocument } from '../src/core/parser/parser.js';
import type { JsonValue } from '../src/types/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, '../data');

interface DatasetResult {
  file: string;
  records: number;
  totalMs: number;
  msPerRecord: number;
  recordsPerSecond: number;
}

function loadDataset(file: string): JsonValue[] {
  const json = JSON.parse(readFileSync(join(DATA_DIR, file), 'utf8')) as JsonValue;
  return Array.isArray(json) ? json : [json];
}

function formatBytes(bytes: number): string {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function benchmarkFile(file: string): DatasetResult {
  const records = loadDataset(file);

  // Warm-up run (JIT warm-up, not measured).
  parseDocument(records);

  const start = performance.now();
  parseDocument(records);
  const totalMs = performance.now() - start;

  return {
    file,
    records: records.length,
    totalMs,
    msPerRecord: totalMs / records.length,
    recordsPerSecond: records.length / (totalMs / 1000)
  };
}

function main(): void {
  const files = readdirSync(DATA_DIR)
    .filter((f) => f.endsWith('.json') && f !== 'generate.py')
    .sort();

  console.log('KnowlifiJS Benchmark Report');
  console.log('='.repeat(70));

  const results: DatasetResult[] = [];
  const memBefore = process.memoryUsage().heapUsed;

  for (const file of files) {
    const result = benchmarkFile(file);
    results.push(result);
    console.log(
      `${file.padEnd(28)} records=${String(result.records).padEnd(6)} ` +
        `total=${result.totalMs.toFixed(2)}ms  ` +
        `avg=${result.msPerRecord.toFixed(3)}ms/record  ` +
        `throughput=${result.recordsPerSecond.toFixed(0)} records/s`
    );
  }

  const memAfter = process.memoryUsage().heapUsed;

  const totalRecords = results.reduce((sum, r) => sum + r.records, 0);
  const totalMs = results.reduce((sum, r) => sum + r.totalMs, 0);

  console.log('='.repeat(70));
  console.log(`Total records: ${totalRecords}`);
  console.log(`Total time:    ${totalMs.toFixed(2)}ms`);
  console.log(`Average:       ${(totalMs / totalRecords).toFixed(3)}ms/record`);
  console.log(`Throughput:    ${(totalRecords / (totalMs / 1000)).toFixed(0)} records/s`);
  console.log(`Heap delta:    ${formatBytes(memAfter - memBefore)}`);
}

main();
