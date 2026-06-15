// Run after building the package: `npm run build && node examples/crypto.js`
import { parse } from '../dist/index.js';

const record = {
  headline: 'ETH Stabilizes as network upgrade unfolds',
  body: 'ETH saw significant market activity today following a network upgrade event. Analysts at Pinnacle Mutual noted the price moved 15% within 9 hours, with trading volume reaching $1779M across major exchanges.',
  createdAt: 'Tue, 24 Nov 2026 00:00:00 GMT',
  asset: 'ETH',
  eventType: 'network_upgrade',
  id: 'CRYPTO-671858',
  source: 'CoinDesk',
  priceChangePercent: -3,
  metadata: {
    volumeUSD: 1039042955,
    exchange: 'Binance'
  }
};

const result = await parse(record);

console.log('Primary subject:', result.knowledge.primarySubject);
console.log('Domain:', result.domain);
console.log('Event:', result.event);
console.log('Entities:', result.knowledge.entities);
console.log('Confidence:', result.confidence);
console.log('Reasoning (domain):', result.reasoning.domain);
