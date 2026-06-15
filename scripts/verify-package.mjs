#!/usr/bin/env node
/**
 * Sanity-checks the built package before publishing:
 *  - dist/ contains ESM, CJS and type declaration entry points
 *  - both module formats can be loaded and expose the expected API
 *
 * Run with: node scripts/verify-package.mjs (after `npm run build`)
 */
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const require = createRequire(import.meta.url);

const REQUIRED_FILES = ['dist/index.js', 'dist/index.cjs', 'dist/index.d.ts'];
const REQUIRED_EXPORTS = ['parse', 'Parser', 'parseRecord', 'parseDocument'];

let ok = true;

for (const file of REQUIRED_FILES) {
  const path = join(ROOT, file);
  if (!existsSync(path)) {
    console.error(`✗ missing ${file} — did you run "npm run build"?`);
    ok = false;
  } else {
    console.log(`✓ ${file} exists`);
  }
}

if (ok) {
  const esm = await import(join(ROOT, 'dist/index.js'));
  const cjs = require(join(ROOT, 'dist/index.cjs'));

  for (const name of REQUIRED_EXPORTS) {
    if (typeof esm[name] !== 'function') {
      console.error(`✗ ESM build is missing export "${name}"`);
      ok = false;
    }
    if (typeof cjs[name] !== 'function') {
      console.error(`✗ CJS build is missing export "${name}"`);
      ok = false;
    }
  }

  if (ok) console.log(`✓ ESM and CJS builds export: ${REQUIRED_EXPORTS.join(', ')}`);
}

if (!ok) {
  process.exitCode = 1;
} else {
  console.log('\nPackage looks release-ready.');
}
