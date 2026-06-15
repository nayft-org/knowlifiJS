import type { SentimentResult, SentimentSummary } from '../types/index.js';

// Small, generic polarity lexicon. Not domain-specific - these are words
// that signal "things are going up/well" vs "things are going down/badly"
// across almost any kind of news text.
export const POSITIVE_WORDS = [
  'rose',
  'rises',
  'rising',
  'gain',
  'gains',
  'gained',
  'surge',
  'surged',
  'surges',
  'rebound',
  'rebounds',
  'rebounded',
  'jump',
  'jumped',
  'jumps',
  'soar',
  'soared',
  'grow',
  'grows',
  'growth',
  'record',
  'boost',
  'boosted',
  'improve',
  'improved',
  'improvement',
  'win',
  'wins',
  'won',
  'victory',
  'approve',
  'approved',
  'approval',
  'launch',
  'launched',
  'expand',
  'expanded',
  'expansion',
  'strong',
  'stabiliz',
  'recover',
  'recovered',
  'recovery',
  'profit',
  'success',
  'successful',
  'award',
  'awarded',
  'upgrade',
  'upgraded'
];

export const NEGATIVE_WORDS = [
  'fall',
  'falls',
  'fell',
  'falling',
  'decline',
  'declined',
  'declines',
  'drop',
  'dropped',
  'drops',
  'slid',
  'slide',
  'plunge',
  'plunged',
  'plummet',
  'plummeted',
  'down',
  'loss',
  'losses',
  'lost',
  'lose',
  'weak',
  'weaken',
  'weakened',
  'cut',
  'cuts',
  'breach',
  'breached',
  'attack',
  'attacked',
  'ransomware',
  'lawsuit',
  'sued',
  'sue',
  'cancel',
  'cancelled',
  'canceled',
  'cancellation',
  'fail',
  'failed',
  'failure',
  'crash',
  'crashed',
  'delay',
  'delayed',
  'dismiss',
  'dismissed',
  'shrink',
  'shrank',
  'shrunk',
  'recession',
  'deficit'
];

const POS_RE = new RegExp(`\\b(${POSITIVE_WORDS.join('|')})\\w*\\b`, 'gi');
const NEG_RE = new RegExp(`\\b(${NEGATIVE_WORDS.join('|')})\\w*\\b`, 'gi');

/**
 * Returns a simple polarity assessment of a piece of text:
 *  - polarity: 'positive' | 'negative' | 'neutral'
 *  - score: (#positive - #negative) / (#positive + #negative), in [-1, 1]
 *  - positiveMatches / negativeMatches: the words that drove the score
 */
export function analyzeSentiment(text: string | null | undefined): SentimentResult {
  if (!text || typeof text !== 'string') {
    return { polarity: 'neutral', score: 0, positiveMatches: [], negativeMatches: [] };
  }

  const positiveMatches = (text.match(POS_RE) || []).map((w) => w.toLowerCase());
  const negativeMatches = (text.match(NEG_RE) || []).map((w) => w.toLowerCase());

  const pos = positiveMatches.length;
  const neg = negativeMatches.length;
  const total = pos + neg;

  if (total === 0) {
    return { polarity: 'neutral', score: 0, positiveMatches, negativeMatches };
  }

  const score = (pos - neg) / total;
  let polarity: SentimentResult['polarity'] = 'neutral';
  if (score > 0.15) polarity = 'positive';
  else if (score < -0.15) polarity = 'negative';

  return { polarity, score, positiveMatches, negativeMatches };
}

/**
 * Wraps `analyzeSentiment` with explainability fields for public exposure:
 *  - `confidence`: grows with the number of sentiment-bearing words found.
 *  - `reasoning`: human-readable trail of which words drove the polarity.
 */
export function buildSentimentSummary(text: string | null | undefined): SentimentSummary {
  const result = analyzeSentiment(text);
  const total = result.positiveMatches.length + result.negativeMatches.length;

  if (total === 0) {
    return { ...result, confidence: 0, reasoning: ['No sentiment-bearing language detected.'] };
  }

  const confidence = Math.round(Math.min(0.95, 0.4 + total * 0.1) * 100) / 100;
  const reasoning: string[] = [];
  if (result.positiveMatches.length) {
    reasoning.push(`Positive words: ${result.positiveMatches.join(', ')}`);
  }
  if (result.negativeMatches.length) {
    reasoning.push(`Negative words: ${result.negativeMatches.join(', ')}`);
  }

  return { ...result, confidence, reasoning };
}
