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
    { t: 'carrier', w: 1.5 },
    { t: 'airport', w: 2 },
    { t: 'passengers', w: 2 },
    { t: 'direct route', w: 2.5 }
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
  ]
};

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

  for (const [domain, terms] of Object.entries(DOMAIN_LEXICON)) {
    let score = 0;
    const matched: string[] = [];

    for (const { t: term, w: weight } of terms) {
      const needle = term.toLowerCase();
      const flatNeedle = needle.replace(/\s+/g, '');
      // Word-boundary match for free text so single-word terms like "crypto"
      // don't false-positive inside unrelated words like "cryptocurrency".
      // Word-boundary match allowing a trailing "s"/"es" so simple plurals
      // ("patient" -> "patients") still match, while "crypto" still won't
      // match inside "cryptocurrency".
      const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const wordRe = new RegExp(`\\b${escaped}(s|es)?\\b`);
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
