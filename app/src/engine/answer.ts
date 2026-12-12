// Answer checking for typed answers (translation, dictation): docs/architecture.md §5.
// Ported unchanged in behaviour from the learner test view's answer.mjs (deleted 2026-12-12; in git history) (Edvard, 2026-12-10: "it works good so far").
// Pure functions, no DOM.
//
// Order: empty → exact → "also accepted" → the item's common errors → accent-only difference
// → single/double consonant → one-keystroke typo → wrong.
// A typo is forgiven only inside ONE word, never in a word under 4 letters, and never when the typed word is
// itself a known Italian form (ho/ha, parlo/parla): that is a form error, so it is "wrong".

export type Result =
  | 'exact' | 'accepted-variant' | 'accent-mild' | 'typo'
  | 'accent-meaning' | 'double' | 'hard' | 'hint'
  | 'wrong' | 'empty';
export type Grade = 'ok' | 'almost' | 'wrong' | 'empty';

export interface CommonErrorLike { it: string; result?: string | null; feedback?: string }
export interface CheckItem { it: string | null; accept?: string[]; common_errors?: CommonErrorLike[] }
export interface CheckResult { result: Result; grade: Grade; error?: CommonErrorLike }

// Accent pairs where the accent changes the meaning (§5): rated "almost" (Hard), never wrong.
const MEANING_PAIRS = new Set(['e', 'da', 'si', 'la', 'ne', 'se', 'li', 'di', 'te']);

export function norm(s: string | null | undefined): string {
  return String(s ?? '')
    .normalize('NFC')
    .replace(/[’‘`´]/g, "'")
    .toLowerCase()
    .replace(/[.,!?¿¡;:"«»()[\]…–—]/g, ' ')
    .replace(/(^|\s)-+|-+(\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const stripAccents = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC');
// Only consonants: §5 protects caro/carro, fato/fatto; a doubled vowel (Lucaa) is an ordinary typo.
const collapseDoubles = (s: string): string => s.replace(/([bcdfghjklmnpqrstvwxz])\1/g, '$1');
const words = (s: string): string[] => (s ? s.split(' ') : []);

/** Damerau–Levenshtein distance (one swap of neighbours counts as 1), capped at 3 for speed. */
export function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    const cost = a[i - 1] === b[j - 1] ? 0 : 1;
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}

function diffWords(a: string, b: string): [string, string][] | null {
  const wa = words(a), wb = words(b);
  if (wa.length !== wb.length) return null;
  return wa.map((w, i) => [w, wb[i]] as [string, string]).filter(([x, y]) => x !== y);
}

function accentResult(input: string, target: string): Result | null {
  if (stripAccents(input) !== stripAccents(target)) return null;
  const diffs = diffWords(input, target) ?? [];
  const meaning = diffs.some(([x, y]) => MEANING_PAIRS.has(stripAccents(x)) && MEANING_PAIRS.has(stripAccents(y)) && x !== y);
  return meaning ? 'accent-meaning' : 'accent-mild';
}

function typoResult(input: string, target: string, knownForms?: Set<string>): Result | null {
  const diffs = diffWords(input, target);
  if (!diffs || diffs.length !== 1) return null;
  const [typed, wanted] = diffs[0];
  if (wanted.length < 4) return null;
  if (knownForms?.has(typed)) return null;
  return editDistance(typed, wanted) === 1 ? 'typo' : null;
}

export function gradeOf(result: string): Grade {
  if (['exact', 'accepted-variant', 'accent-mild', 'typo'].includes(result)) return 'ok';
  if (['accent-meaning', 'double', 'hard', 'hint'].includes(result)) return 'almost';
  if (result === 'empty') return 'empty';
  return 'wrong';
}

/** Right, but with a forgiven slip (shown light green, not dark green; Edvard 2026-12-10). */
export const isSlip = (result: string | null | undefined): boolean => result === 'typo' || result === 'accent-mild';

/** Checks a typed answer against an item ({it, accept, common_errors}); knownForms = every Italian form, normalised. */
export function checkTyped(input: string, item: CheckItem, knownForms?: Set<string>): CheckResult {
  const n = norm(input);
  if (!n) return { result: 'empty', grade: 'empty' };
  const targets = [item.it ?? '', ...(item.accept ?? [])].map(norm);
  if (n === targets[0]) return { result: 'exact', grade: 'ok' };
  if (targets.slice(1).includes(n)) return { result: 'accepted-variant', grade: 'ok' };
  const ce = (item.common_errors ?? []).find(c => norm(c.it) === n);
  if (ce) {
    const result = (ce.result ?? 'wrong') as Result;
    return { result, grade: gradeOf(result), error: ce };
  }
  for (const t of targets) { const r = accentResult(n, t); if (r) return { result: r, grade: gradeOf(r) }; }
  for (const t of targets) if (collapseDoubles(n) === collapseDoubles(t)) return { result: 'double', grade: 'almost' };
  for (const t of targets) { const r = typoResult(n, t, knownForms); if (r) return { result: r, grade: 'ok' }; }
  return { result: 'wrong', grade: 'wrong' };
}

/** An answer typed after a clue counts as Svårt at best (Edvard, 2026-12-11: C6). */
export const withHint = (r: CheckResult, hint: number): CheckResult =>
  hint > 0 && r.grade === 'ok' ? { ...r, result: 'hint', grade: 'almost' } : r;

/**
 * Whether one word's form appears in what the learner typed (accents and double consonants ignored).
 * Used to grade each linked word of a sentence answer on its own (docs/app-build-plan.md).
 */
export function containsForm(input: string, forms: string[]): boolean {
  // tokens with elision split off: "l'acqua" → ["l'", "acqua"]
  const toks = (s: string) => collapseDoubles(stripAccents(norm(s))).replace(/'/g, "' ").split(/\s+/).filter(Boolean);
  const typed = toks(input);
  return forms.some(f => {
    const ft = toks(f);
    if (ft.length === 0) return false;
    for (let i = 0; i + ft.length <= typed.length; i++) if (ft.every((t, j) => typed[i + j] === t)) return true;
    return false;
  });
}

// Swedish labels shown to the learner (moved to i18n with the screens).
export const LABELS: Record<Result, string> = {
  'exact': 'Rätt!',
  'accepted-variant': 'Rätt! (också godkänt)',
  'accent-mild': 'Rätt, men titta på accenten.',
  'accent-meaning': 'Nästan: accenten ändrar betydelsen.',
  'double': 'Nästan: enkel eller dubbel konsonant ändrar ordet.',
  'typo': 'Rätt, med ett litet stavfel.',
  'hard': 'Nästan.',
  'hint': 'Rätt, med ledtråd.',
  'wrong': 'Inte riktigt.',
  'empty': 'Skriv ett svar först.',
};
