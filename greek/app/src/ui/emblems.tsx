// Small line drawings in place of the Italian app's ❦: a boat or a mountain above each chapter (the story's own
// `emblem:` in content/world/<arc>.yaml), and a wave between the parts of the lesson-end screen. They take the text
// colour of where they stand. A new story can get its own drawing: add it here and name it in the world file.
import type { ReactNode } from 'react';

const DRAWINGS: Record<string, ReactNode> = {
  boat: <><path d="M24 4v17M24 6c6 3 9 8 10 13H24M21 9c-4 3-6 7-7 10h7" /><path d="M9 22h30c-1 4-4 6-7 6H16c-4 0-6-2-7-6z" /><path d="M3 32c4-2 7-2 10 0s7 2 11 0 7-2 11 0 7 2 10 0" /></>,
  mountain: <><path d="M3 30L18 8l7 10 5-7 15 19" /><path d="M13 15l5 3 4-4M27 16l4 2 3-3" /><path d="M3 30h42" /></>,
};
export const EMBLEMS = Object.keys(DRAWINGS);

/** The drawing above a chapter; an unknown name falls back to the boat. */
export function Emblem({ kind }: { kind?: string | null }) {
  return <svg className="emblem" viewBox="0 0 48 36" aria-hidden="true">{DRAWINGS[kind ?? ''] ?? DRAWINGS.boat}</svg>;
}

/** A wave: the divider on the back of the book. */
export function Wave() {
  return <svg className="wave" viewBox="0 0 60 12" aria-hidden="true"><path d="M2 7c5-5 9-5 14 0s9 5 14 0 9-5 14 0 9 5 14 0" /></svg>;
}
