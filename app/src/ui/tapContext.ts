// Tap-to-know everywhere (Edvard, 2026-12-12): one tap bar for the whole app. Any screen's Italian text
// (stories, notes, grammar, desserts, feedback, word meanings) opens it. Kept apart from TapBar.tsx so
// parts.tsx (Rich) can use it without an import loop. No provider (a bare render in a test) = no tap bar;
// Rich then falls back to tap-to-hear.
import { createContext, useContext } from 'react';
import type { GlossPart } from '../content/types';

export interface Tapped { key: string; text: string; lessonId?: string }

export interface TapApi {
  tap: (t: Tapped) => void;
  close: () => void;
  /** marked text → its words, glossed at build time (content.marks) */
  marks: Record<string, GlossPart[]>;
}

export const TapCtx = createContext<TapApi | null>(null);

export function useTap(): TapApi | null {
  return useContext(TapCtx);
}
