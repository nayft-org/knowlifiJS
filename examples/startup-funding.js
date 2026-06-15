// Run after building the package: `npm run build && node examples/startup-funding.js`
import { Parser } from '../dist/index.js';

const record = {
  fundingNews:
    'Climate tech startup DataForge has raised $49M in a Series C round led by Khosla Ventures, with participation from Accel and Founders Fund. The company plans to double its engineering headcount.',
  company: 'DataForge',
  amountUSD: 48751756,
  leadInvestor: 'Khosla Ventures'
};

// The Parser class lets you reuse configuration across many records and
// register plugins.
const parser = new Parser({
  detectDomain: true,
  detectEvents: true,
  extractEntities: true
});

const result = await parser.parse(record);

console.log('Primary subject:', result.knowledge.primarySubject);
console.log('Domain:', result.domain);
console.log('Event:', result.event);
console.log('Entities:', result.knowledge.entities);
console.log('Keywords:', result.knowledge.keywords);
console.log('Confidence:', result.confidence);
