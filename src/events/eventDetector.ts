import type { EventResult } from '../types/index.js';

// Hierarchical, generic event taxonomy. Categories group related subtypes;
// each subtype carries regex patterns that, when found in text, vote for
// it. Nothing here is tied to a specific dataset/domain - "Investment" and
// "Security" vocabulary is just English vocabulary that happens to recur in
// those kinds of stories.
export const EVENT_TAXONOMY: Record<string, Record<string, RegExp[]>> = {
  Investment: {
    'Funding Round': [/\bfunding round\b/i, /\bseries [a-e]\b/i, /\braised \$/i, /\bseed round\b/i],
    'Venture Investment': [/\bventure capital\b/i, /\bvc funding\b/i, /\bvc\b/i],
    'Angel Investment': [/\bangel\b/i]
  },
  Corporate: {
    Acquisition: [/\bacquir(?:ed|es|ing)\b/i, /\bacquisition\b/i],
    Merger: [/\bmerg(?:ed|er|ing)\b/i],
    Partnership: [/\bpartnership\b/i, /\bpartnered\b/i, /\bjoint venture\b/i]
  },
  Legal: {
    Lawsuit: [
      /\blawsuit\b/i,
      /\bsued\b/i,
      /\bfiled suit\b/i,
      /\bclass action\b/i,
      /\bcomplaint\b/i
    ],
    Settlement: [/\bsettlement\b/i, /\bsettled\b/i],
    Ruling: [/\bruling\b/i, /\bverdict\b/i, /\bdismissed\b/i, /\bindictment\b/i]
  },
  Security: {
    Ransomware: [/\bransomware\b/i],
    Breach: [/\bbreach(?:ed|es)?\b/i, /\bcompromis(?:ed|e)\b/i, /\bexfiltrat/i],
    DDoS: [/\bdenial-of-service\b/i, /\bddos\b/i],
    Phishing: [/\bphishing\b/i]
  },
  Market: {
    'Price Increase': [
      /\brose\b/i,
      /\bjump(?:ed|s|ing)?\b/i,
      /\bsurg(?:ed|e|es)\b/i,
      /\bgain(?:ed|s|ing)\b/i,
      /\brebound(?:ed|s)?\b/i
    ],
    'Price Decrease': [
      /\bdrop(?:ped|s|ping)\b/i,
      /\bslid\b/i,
      /\bdeclin(?:ed|e|es)\b/i,
      /\bfell\b/i,
      /\bplunge(?:d)?\b/i
    ]
  },
  Operations: {
    Expansion: [/\bexpan(?:ded|sion|ds|ding)\b/i, /\breopen(?:ed|ing)\b/i],
    Completion: [/\bcomplet(?:ed|ion|es)\b/i, /\bgroundbreaking\b/i, /\bfinal inspection\b/i],
    Cancellation: [/\bcancel(?:l?ed|s|ling)?\b/i]
  },
  Regulatory: {
    Approval: [/\bapprov(?:ed|al|es|ing)\b/i],
    Filing: [/\bfiled\b/i, /\bfiling\b/i],
    Award: [/\baward(?:ed|s)?\b/i]
  },
  Competition: {
    Win: [/\bwon\b/i, /\bdefeat(?:ed|s)?\b/i, /\bbeat\b/i, /\bvictory\b/i],
    Loss: [/\blost\b/i, /\bdefeated by\b/i]
  }
};

interface BestMatch extends EventResult {
  matches: number;
}

/**
 * Scans text against the taxonomy and returns the best matching
 * category/subtype pair, a confidence score, and a reasoning trail of the
 * phrases that triggered the match.
 */
export function detectEvent(text: string | null | undefined): EventResult {
  if (!text || typeof text !== 'string') {
    return { category: 'unknown', type: 'unknown', confidence: 0, reasoning: [] };
  }

  let best: BestMatch = {
    category: 'unknown',
    type: 'unknown',
    confidence: 0,
    reasoning: [],
    matches: 0
  };

  for (const [category, subtypes] of Object.entries(EVENT_TAXONOMY)) {
    for (const [type, patterns] of Object.entries(subtypes)) {
      const hits: string[] = [];
      for (const pattern of patterns) {
        const m = text.match(pattern);
        if (m) hits.push(m[0]);
      }
      if (hits.length === 0) continue;

      // Confidence grows with how many distinct patterns for this subtype
      // matched, but never reaches 1 - text can always be ambiguous.
      const confidence = Math.round(Math.min(0.95, 0.5 + 0.2 * hits.length) * 100) / 100;

      if (
        hits.length > best.matches ||
        (hits.length === best.matches && confidence > best.confidence)
      ) {
        best = {
          category,
          type,
          confidence,
          reasoning: hits.map((h) => `Detected phrase "${h}" -> ${category}/${type}`),
          matches: hits.length
        };
      }
    }
  }

  const { matches: _matches, ...result } = best;
  return result;
}
