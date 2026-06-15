import { analyzeSentiment } from '../../utils/sentiment.js';
import type { ConsistencyResult, EventResult } from '../../types/index.js';

// Maps event subtypes to the sentiment polarity they imply, so we can spot
// "headline says up, summary/event says down" type contradictions.
export const EVENT_POLARITY: Record<string, 'positive' | 'negative' | 'neutral'> = {
  'Price Increase': 'positive',
  'Price Decrease': 'negative',
  Expansion: 'positive',
  Completion: 'positive',
  Cancellation: 'negative',
  Breach: 'negative',
  Ransomware: 'negative',
  DDoS: 'negative',
  Phishing: 'negative',
  Lawsuit: 'negative',
  Win: 'positive',
  Loss: 'negative',
  Acquisition: 'neutral',
  Approval: 'positive'
};

export interface CheckConsistencyInput {
  title?: string;
  description?: string;
  event?: Pick<EventResult, 'type'>;
}

/**
 * Compares the sentiment of the title against the sentiment of the
 * description, and against the polarity implied by the detected event, to
 * surface internal contradictions like:
 *   headline: "Funding Surges"   summary: "Funding declined"
 */
export function checkConsistency({
  title = '',
  description = '',
  event = {} as Pick<EventResult, 'type'>
}: CheckConsistencyInput): ConsistencyResult {
  const titleSentiment = analyzeSentiment(title);
  const descSentiment = analyzeSentiment(description);

  // 1. Headline vs. summary sentiment.
  if (
    titleSentiment.polarity !== 'neutral' &&
    descSentiment.polarity !== 'neutral' &&
    titleSentiment.polarity !== descSentiment.polarity
  ) {
    return {
      isContradictory: true,
      reason: 'headline_vs_summary',
      details:
        `Headline reads ${titleSentiment.polarity} (${titleSentiment.positiveMatches.concat(titleSentiment.negativeMatches).join(', ')}), ` +
        `summary reads ${descSentiment.polarity} (${descSentiment.positiveMatches.concat(descSentiment.negativeMatches).join(', ')}).`
    };
  }

  // 2. Headline vs. detected event polarity.
  const eventPolarity = event.type ? EVENT_POLARITY[event.type] : undefined;
  if (
    eventPolarity &&
    eventPolarity !== 'neutral' &&
    titleSentiment.polarity !== 'neutral' &&
    titleSentiment.polarity !== eventPolarity
  ) {
    return {
      isContradictory: true,
      reason: 'headline_vs_event',
      details: `Headline reads ${titleSentiment.polarity}, but detected event "${event.type}" implies ${eventPolarity}.`
    };
  }

  return { isContradictory: false, reason: null, details: null };
}
