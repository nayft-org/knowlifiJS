// Run after building the package: `npm run build && node examples/sports.js`
import { parse } from '../dist/index.js';

const record = {
  event: {
    name: 'Olympics - Quarterfinal',
    location: 'Madison Square Garden, Lafayette',
    result: 'Andre Silva defeated Marcus Lin with a final score of 128-97.',
    date: '02/13/2025',
    venueCapacity: 57006
  }
};

const result = await parse(record);

console.log('Primary subject:', result.knowledge.primarySubject);
console.log('Domain:', result.domain);
console.log('Event:', result.event);
console.log('Entities:', result.knowledge.entities);
console.log('Confidence:', result.confidence);
