// Run after building the package: `npm run build && node examples/legal.js`
import { parse } from '../dist/index.js';

const record = {
  case: {
    referenceId: 'CASE-NY-2026-68482',
    court: 'District Court for the Los Angeles County',
    details: {
      description:
        'Plaintiff Vantix Corp filed suit against Oceanic Carriers Ltd. alleging fraud related to a $320M merger agreement.',
      outcome: 'dismissed'
    },
    filedOn: '2026-10-27',
    parties: {
      plaintiff: 'Vantix Corp',
      defendant: 'Oceanic Carriers Ltd.'
    }
  }
};

const result = await parse(record);

console.log('Primary subject:', result.knowledge.primarySubject);
console.log('Domain:', result.domain);
console.log('Event:', result.event);
console.log('Entities:', result.knowledge.entities);
console.log('Validation:', result.validation);
console.log('Confidence:', result.confidence);
