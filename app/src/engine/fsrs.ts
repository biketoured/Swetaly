// The only module that talks to ts-fsrs. Everything else uses these four functions, so a library update
// (v6 marks next()/retrievability() as deprecated in favour of a new scheduler API) touches only this file.
import { fsrs, generatorParameters, createEmptyCard, State, type Card } from 'ts-fsrs';
import { CONFIG } from './config';
import type { Rating } from './events';

export type { Card };
export { State };

const scheduler = fsrs(generatorParameters({
  request_retention: CONFIG.requestRetention,
  enable_fuzz: false,       // deterministic: replaying the same log always gives the same schedule
  enable_short_term: true,  // learning steps in minutes, as in Anki (an "Igen" in the dojo comes back the same session)
}));

export function newCard(now: number): Card { return createEmptyCard(new Date(now)); }

export function review(card: Card, now: number, rating: Rating): Card {
  return scheduler.next(card, new Date(now), rating).card;
}

// Grammar points: one grade per review (engine/grammar.ts), so no learning steps in minutes; every interval is whole days.
const grammarScheduler = fsrs(generatorParameters({
  request_retention: CONFIG.requestRetention, enable_fuzz: false, enable_short_term: true, learning_steps: [], relearning_steps: [],
}));

export function reviewGrammar(card: Card, now: number, rating: Rating): Card {
  return grammarScheduler.next(card, new Date(now), rating).card;
}

/** Predicted chance (0–1) of remembering the card now; 0 for a card never reviewed. */
export function recall(card: Card, now: number): number {
  if (card.state === State.New) return 0;
  return scheduler.retrievability(card, new Date(now)) as unknown as number;
}
