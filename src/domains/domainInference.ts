import type { DomainResult, SchemaResult } from '../types/index.js';

// Weighted, generic domain lexicon. Weights reflect how *specific* a term
// is to a domain: generic words ("project", "exchange", "department") get
// low weight so a single stray match can't dominate, while highly specific
// multi-word phrases ("denial-of-service", "series a", "groundbreaking")
// get higher weight. None of this is wired to file names or dataset ids -
// it is purely vocabulary that tends to co-occur with a topic.
export const DOMAIN_LEXICON: Record<string, Array<{ t: string; w: number }>> = {
  crypto: [
    { t: 'blockchain', w: 3 },
    { t: 'cryptocurrency', w: 3 },
    { t: 'token', w: 2 },
    { t: 'wallet', w: 2 },
    { t: 'defi', w: 3 },
    { t: 'trading volume', w: 2 },
    { t: 'network upgrade', w: 3 },
    { t: 'coin', w: 1 },
    { t: 'crypto', w: 2 }
  ],
  healthcare: [
    { t: 'hospital', w: 3 },
    { t: 'patient', w: 3 },
    { t: 'clinic', w: 2 },
    { t: 'icu', w: 3 },
    { t: 'medical center', w: 3 },
    { t: 'nursing', w: 2 },
    { t: 'er wing', w: 3 },
    { t: 'treatment', w: 1 },
    { t: 'urgent care', w: 3 },
    { t: 'telehealth', w: 3 },
    { t: 'emergency department', w: 2.5 },
    { t: 'care network', w: 2.5 },
    { t: 'health network', w: 2 }
  ],
  construction: [
    { t: 'groundbreaking', w: 3 },
    { t: 'contractor', w: 2 },
    { t: 'construction', w: 2 },
    { t: 'overpass', w: 3 },
    { t: 'tunnel', w: 2 },
    { t: 'final inspection', w: 2 },
    { t: 'transit hub', w: 2 }
  ],
  cybersecurity: [
    { t: 'ransomware', w: 3 },
    { t: 'phishing', w: 3 },
    { t: 'denial-of-service', w: 3 },
    { t: 'malware', w: 3 },
    { t: 'data breach', w: 3 },
    { t: 'breach', w: 1.5 },
    { t: 'hacker', w: 2 },
    { t: 'vulnerability', w: 2 },
    { t: 'records affected', w: 2 },
    { t: 'cyberattack', w: 3 }
  ],
  legal: [
    { t: 'plaintiff', w: 3 },
    { t: 'defendant', w: 3 },
    { t: 'lawsuit', w: 3 },
    { t: 'docket', w: 3 },
    { t: 'verdict', w: 2.5 },
    { t: 'litigation', w: 2 },
    { t: 'filed suit', w: 2.5 },
    { t: 'class action', w: 3 },
    { t: 'indictment', w: 3 }
  ],
  sports: [
    { t: 'stadium', w: 2.5 },
    { t: 'championship', w: 2 },
    { t: 'olympics', w: 3 },
    { t: 'final score', w: 3 },
    { t: 'tournament', w: 2 },
    { t: 'venue capacity', w: 2 },
    { t: 'defeated', w: 1.5 },
    { t: 'quarterfinal', w: 2.5 },
    { t: 'transfer', w: 2 },
    { t: 'signing', w: 2 },
    { t: 'club', w: 1.5 },
    { t: 'midfielder', w: 2.5 },
    { t: 'striker', w: 2.5 },
    { t: 'manager', w: 1 },
    { t: 'league', w: 1.5 }
  ],
  airline: [
    { t: 'airline', w: 2.5 },
    { t: 'flights', w: 2 },
    { t: 'flight', w: 1.5 },
    { t: 'carrier', w: 0.5 },
    { t: 'airport', w: 2 },
    { t: 'passengers', w: 2 },
    { t: 'direct route', w: 2.5 },
    { t: 'airliner', w: 2.5 },
    { t: 'aircraft', w: 2.5 },
    { t: 'tarmac', w: 2 }
  ],
  agriculture: [
    { t: 'tonnes', w: 2.5 },
    { t: 'crop', w: 2 },
    { t: 'harvest', w: 2.5 },
    { t: 'agriculture', w: 3 },
    { t: 'wheat', w: 1.5 },
    { t: 'rice', w: 1.5 },
    { t: 'commodity', w: 2 },
    { t: 'farming', w: 2 }
  ],
  stock: [
    { t: 'nasdaq', w: 3 },
    { t: 'nyse', w: 3 },
    { t: 'shares', w: 2 },
    { t: 'analyst', w: 1.5 },
    { t: 'stock', w: 1 },
    { t: 'ticker', w: 2 },
    { t: 's&p 500', w: 3 }
  ],
  venture_capital: [
    { t: 'venture capital', w: 3 },
    { t: 'series a', w: 3 },
    { t: 'series b', w: 3 },
    { t: 'series c', w: 3 },
    { t: 'seed round', w: 3 },
    { t: 'funding round', w: 3 },
    { t: 'lead investor', w: 3 },
    { t: 'valuation', w: 2 },
    { t: 'venture', w: 1.5 },
    { t: 'startup', w: 2 },
    { t: 'vc funding', w: 3 }
  ],
  space: [
    { t: 'nasa', w: 3 },
    { t: 'spacecraft', w: 3 },
    { t: 'satellite', w: 2.5 },
    { t: 'orbit', w: 2.5 },
    { t: 'launch vehicle', w: 3 },
    { t: 'mission control', w: 3 },
    { t: 'rover', w: 2.5 },
    { t: 'astronaut', w: 3 },
    { t: 'rocket', w: 2 },
    { t: 'space station', w: 3 },
    { t: 'lunar', w: 2.5 },
    { t: 'orbital', w: 2 }
  ],
  renewable_energy: [
    { t: 'renewable energy', w: 3 },
    { t: 'solar farm', w: 3 },
    { t: 'wind farm', w: 3 },
    { t: 'green hydrogen', w: 3 },
    { t: 'electrolysis', w: 3 },
    { t: 'carbon emissions', w: 2 },
    { t: 'clean energy', w: 2.5 },
    { t: 'solar panel', w: 2.5 },
    { t: 'wind turbine', w: 2.5 },
    { t: 'photovoltaic', w: 2.5 },
    { t: 'hydrogen', w: 1.5 }
  ],
  manufacturing: [
    { t: 'assembly line', w: 3 },
    { t: 'factory', w: 2 },
    { t: 'production line', w: 2.5 },
    { t: 'manufacturing plant', w: 3 },
    { t: 'output capacity', w: 2 },
    { t: 'manufacturing', w: 2 },
    { t: 'production facility', w: 2.5 },
    { t: 'industrial plant', w: 2.5 },
    { t: 'units produced', w: 2 }
  ],
  logistics: [
    { t: 'shipment', w: 2.5 },
    { t: 'freight', w: 2.5 },
    { t: 'logistics', w: 3 },
    { t: 'warehouse', w: 2 },
    { t: 'parcel', w: 2 },
    { t: 'supply chain', w: 2.5 },
    { t: 'courier', w: 2 },
    { t: 'distribution center', w: 2.5 },
    { t: 'last-mile', w: 2.5 }
  ],
  transportation: [
    { t: 'rail network', w: 2 },
    { t: 'highway', w: 1.5 },
    { t: 'transit system', w: 2.5 },
    { t: 'commuters', w: 2 },
    { t: 'public transport', w: 2.5 },
    { t: 'bus route', w: 2 },
    { t: 'metro line', w: 2.5 }
  ],
  aviation: [
    { t: 'airliner', w: 2.5 },
    { t: 'aircraft', w: 2.5 },
    { t: 'runway', w: 2.5 },
    { t: 'tarmac', w: 2 },
    { t: 'fleet of aircraft', w: 3 },
    { t: 'air traffic control', w: 3 },
    { t: 'jet engine', w: 2.5 },
    { t: 'cockpit', w: 2.5 }
  ],
  maritime: [
    { t: 'vessel', w: 2.5 },
    { t: 'cargo ship', w: 3 },
    { t: 'port authority', w: 2.5 },
    { t: 'shipping lane', w: 2 },
    { t: 'tanker', w: 2.5 },
    { t: 'harbor', w: 2 },
    { t: 'container ship', w: 3 },
    { t: 'maritime', w: 2.5 }
  ]
};

interface CompiledTerm {
  term: string;
  weight: number;
  wordRe: RegExp;
  flatNeedle: string;
}

// Precompute the per-term regexes once at module load instead of on every
// `inferDomain` call (each call previously constructed N regexes per
// domain, for every record).
const COMPILED_LEXICON: Record<string, CompiledTerm[]> = Object.fromEntries(
  Object.entries(DOMAIN_LEXICON).map(([domain, terms]) => [
    domain,
    terms.map(({ t: term, w: weight }) => {
      const needle = term.toLowerCase();
      const flatNeedle = needle.replace(/\s+/g, '');
      // Word-boundary match for free text so single-word terms like "crypto"
      // don't false-positive inside unrelated words like "cryptocurrency".
      // Allow a trailing "s"/"es" so simple plurals ("patient" -> "patients")
      // still match, while "crypto" still won't match inside "cryptocurrency".
      const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const wordRe = new RegExp(`\\b${escaped}(s|es)?\\b`);
      return { term, weight, wordRe, flatNeedle };
    })
  ])
);

export interface InferDomainInput {
  title?: string;
  description?: string;
  keywords?: string[];
  schema?: Pick<SchemaResult, 'paths'>;
}

/**
 * Counts (weighted) occurrences of each domain's vocabulary across several
 * "channels" - title, description, keyword list and schema paths - each
 * channel contributing a different multiplier. Returns the best domain plus
 * full per-domain scores and a reasoning trail of which terms matched where.
 */
export function inferDomain({
  title = '',
  description = '',
  keywords = [],
  schema
}: InferDomainInput): DomainResult {
  const lowerTitle = title.toLowerCase();
  const lowerDesc = description.toLowerCase();
  const lowerKeywords = keywords.join(' ').toLowerCase();
  const lowerPaths = (schema?.paths || []).join(' ').toLowerCase();
  const flatPaths = lowerPaths.replace(/[\s.]+/g, '');

  const scores: Record<string, number> = {};
  const reasons: Record<string, string[]> = {};

  for (const [domain, terms] of Object.entries(COMPILED_LEXICON)) {
    let score = 0;
    const matched: string[] = [];

    for (const { term, weight, wordRe, flatNeedle } of terms) {
      let hitWhere: string | null = null;

      if (wordRe.test(lowerTitle)) {
        score += weight * 2;
        hitWhere = 'title';
      } else if (wordRe.test(lowerDesc)) {
        score += weight * 1.2;
        hitWhere = 'description';
      } else if (wordRe.test(lowerKeywords)) {
        score += weight * 0.8;
        hitWhere = 'keywords';
      } else if (flatPaths.includes(flatNeedle)) {
        score += weight * 1.5;
        hitWhere = 'schema';
      }

      if (hitWhere) matched.push(`"${term}" (${hitWhere}, weight ${weight})`);
    }

    // Direct hint when a schema path mentions the domain name itself
    // (e.g. "incidentReport" -> cybersecurity is NOT this; but
    // "agriUpdate" containing "agri" -> agriculture is).
    const domainStem = domain.split('_')[0] ?? domain;
    if (flatPaths.includes(domainStem) && domainStem.length > 3) {
      score += 3;
      matched.push(`schema path mentions "${domainStem}"`);
    }

    scores[domain] = score;
    reasons[domain] = matched;
  }

  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const [bestDomain, bestScore] = ranked[0] as [string, number];
  const secondScore = ranked[1] ? ranked[1][1] : 0;

  if (bestScore <= 0) {
    return {
      domain: 'general',
      confidence: 0.2,
      reasoning: ['No domain-specific vocabulary matched; defaulting to "general".'],
      scores
    };
  }

  // A lone, weakly-weighted match (e.g. one term scoring < 1 after channel
  // discounting) is more likely to be noise than a genuine signal - fall
  // back to "general" rather than overfitting on a single stray keyword,
  // while still surfacing the near-miss in the reasoning trail.
  if (bestScore < 1) {
    return {
      domain: 'general',
      confidence: 0.25,
      reasoning: [
        `Closest match was "${bestDomain}" but its evidence was too weak (score ${bestScore}); defaulting to "general".`
      ],
      scores
    };
  }

  // Confidence reflects both the absolute strength of the signal and how
  // much it stands out from the runner-up. Smoothing keeps confidence
  // strictly below 1 even with an overwhelming, uncontested signal.
  const confidence =
    Math.round(Math.min(0.95, Math.max(0.3, bestScore / (bestScore + secondScore + 2))) * 100) /
    100;

  const reasoning = (reasons[bestDomain] ?? [])
    .slice(0, 5)
    .map((m) => `Detected ${m} -> "${bestDomain}"`);

  return { domain: bestDomain, confidence, reasoning, scores };
}
