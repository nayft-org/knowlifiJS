// Run after building the package: `npm run build && node examples/healthcare.js`
import { parse } from '../dist/index.js';

const record = {
  update: {
    facility: 'Cedar Valley Regional Medical Center',
    notice:
      'Cedar Valley Regional Medical Center announced an expansion of ICU capacity. The change is expected to improve outcomes for critical patients.',
    effectiveDate: '2025-12-28',
    department: 'Cardiology'
  },
  id: 'HC-525146'
};

const result = await parse(record);

console.log('Primary subject:', result.knowledge.primarySubject);
console.log('Domain:', result.domain);
console.log('Event:', result.event);
console.log('Entities:', result.knowledge.entities);
console.log('Confidence:', result.confidence);
