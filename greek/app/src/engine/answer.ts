// Answer checking for typed answers (translation, dictation), rewritten for Greek from the Italian app's answer.ts.
// Pure functions, no DOM.
//
// Order: empty / Latin letters → exact → "also accepted" → the item's common errors → accent-only difference
// → misspelled letters → wrong.
//
// Kind to accents and to spelling (Edvard, 2026-12-28):
// - A missing accent is always right with a slip, also in πώς, πού and ή. Accents alone never make an answer wrong. An
//   apostrophe typed as an accent (Πω'ς) counts as the accent.
// - Letters, over the whole answer: one wrong is right with a slip, two are "almost", three or more are wrong. A word spelled
//   by ear is never worse than "almost", however many letters differ. A missing or extra space counts as a letter.
// - Still wrong: another Greek form (έχει / έχεις), a final -ς left out, and any wrong letter in a word under 4 letters.
//
// What is different from Italian:
// - ς and σ are the same letter, and · is punctuation.
// - Nearly every Greek word carries an accent, so a missing or misplaced one is a forgiven slip, unless the learner writes
//   an accent that makes another word (πού for που, ποτέ for πότε): then "almost". Everything after that step ignores accents.
// - Several letters share a sound (η ι υ ει οι, ο ω, ε αι, double consonants).
// - A final -ς is grammar (case, person), so a missing one is never a typo.
// - Latin letters only = the wrong keyboard: nothing is graded, the learner is told to switch.

export type Result =
  | 'exact' | 'accepted-variant' | 'accent-mild' | 'typo'
  | 'accent-meaning' | 'sound' | 'typos' | 'hard' | 'hint'
  | 'wrong' | 'empty' | 'latin';
export type Grade = 'ok' | 'almost' | 'wrong' | 'empty';

export interface CommonErrorLike { it: string; result?: string | null; feedback?: string }
export interface CheckItem { it: string | null; accept?: string[]; common_errors?: CommonErrorLike[] }
export interface CheckResult { result: Result; grade: Grade; error?: CommonErrorLike }

/** One-syllable words whose accent makes another word (without accents, ς as σ): η/ή, που/πού, πως/πώς. */
const SHORT_PAIRS = new Set(['η', 'που', 'πωσ']);
/** Longer words that mean something else with the accent on another syllable: πότε/ποτέ, άλλα/αλλά, δουλειά/δουλεία … */
const MOVED_PAIRS = new Set(['ποτε', 'αλλα', 'δουλεια', 'ωμοσ', 'θεα', 'ματια', 'φορα', 'νομοσ', 'χαλι', 'τζαμι', 'γεροσ']);

const GREEK = /\p{Script=Greek}/u;
const LATIN = /[a-zåäö]/i;

export function norm(s: string | null | undefined): string {
  return String(s ?? '')
    .replace(/[΄´]([αεηιουω])/giu, '$1\u0301')       // a loose accent typed before its vowel
    .normalize('NFC')
    .replace(/[’‘`´΄]/g, "'")
    .toLowerCase()
    .replace(/ς/g, 'σ')
    .replace(/[.,!?¿¡;:·"«»“”„()[\]…–—]/g, ' ')
    .replace(/(^|\s)-+|-+(\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Typed with the Latin keyboard (kalimera): the learner should switch keyboard, not be marked wrong. */
export const isLatinOnly = (s: string): boolean => LATIN.test(s) && !GREEK.test(s);

export const stripAccents = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC');
/** Without apostrophes: on a phone they are often typed as accents, and σ' / απ' are understood without them. */
const unquote = (s: string): string => s.replace(/'/g, '').replace(/\s+/g, ' ').trim();
const hasAccent = (s: string): boolean => stripAccents(s) !== s;
const words = (s: string): string[] => (s ? s.split(' ') : []);

/**
 * How a word sounds, as a key: two spellings with the same key are read the same way (καλημέρα = καλιμαίρα). For
 * norm()ed text; the place of the stress is left out. Two vowel letters are two sounds when the first has the accent
 * or the second has two dots (τσάι, Μαΐου), so those are kept apart.
 */
export function soundKey(s: string): string {
  return stripAccents(s
    .replace(/([άέήόύ])([ιυ])/g, '$1|$2')
    .replace(/[ϊΐϋΰ]/g, '|ι'))
    .replace(/ου/g, 'U').replace(/αι/g, 'ε').replace(/[εου]ι/g, 'ι')
    .replace(/([αεη])υ(?=[θκξπστφχψ]|\s|$)/g, '$1φ').replace(/([αεη])υ/g, '$1β')
    .replace(/[ηυ]/g, 'ι').replace(/ω/g, 'ο')
    .replace(/\|/g, '')
    .replace(/([βκλμνπρστ])\1/g, '$1').replace(/γγ/g, 'γκ')
    .replace(/ζ(?=[βγδμν])/g, 'σ');                  // κόσμος is said "kozmos"
}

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
  // a word with no accent at all is not another word, only a word without its accent (Edvard, 2026-12-28)
  const meaning = diffs.some(([typed]) => hasAccent(typed) && (SHORT_PAIRS.has(stripAccents(typed)) || MOVED_PAIRS.has(stripAccents(typed))));
  return meaning ? 'accent-meaning' : 'accent-mild';
}

/** Every Greek form of the dictionary, as the checker compares them (no accents, ς as σ). */
export const formSet = (forms: string[]): Set<string> => new Set(forms.map(f => stripAccents(norm(f))));

/** αι ει οι ου as one letter each, so that "πεδί" for παιδί is one wrong letter, not two. */
const pairsAsOne = (s: string): string => s.replace(/ου/g, 'U').replace(/αι/g, 'A').replace(/ει/g, 'E').replace(/οι/g, 'O');
const sigmas = (s: string): number => s.split('σ').length;

/** Wrong letters in one word (accents ignored), or null when it is not a misspelling but another word or form.
 *  `almost`: spelled by ear, but as another form (φίλη / φίλοι) or in a short word (κε / και), so never quite right. */
function wordMisses(typedWord: string, wantedWord: string, knownForms?: Set<string>): { n: number; byEar: boolean; almost: boolean } | null {
  const typed = stripAccents(typedWord), wanted = stripAccents(wantedWord), n = editDistance(typed, wanted);
  if (n === 0) return { n, byEar: true, almost: false };
  const known = !!knownForms?.has(typed);
  if (soundKey(typedWord) === soundKey(wantedWord)) {
    return { n: Math.min(n, editDistance(pairsAsOne(typed), pairsAsOne(wanted))), byEar: true, almost: known || Math.min(typed.length, wanted.length) < 4 };
  }
  if (known || wanted.length < 4) return null;
  if (typed + 'σ' === wanted || wanted + 'σ' === typed) return null;
  if (n > 1 && typed.endsWith('σ') !== wanted.endsWith('σ') && sigmas(typed) !== sigmas(wanted)) return null;   // the ending as well
  return { n, byEar: false, almost: false };
}

function spellingResult(input: string, target: string, knownForms?: Set<string>): Result | null {
  const a = words(input), b = words(target);
  if (a.length !== b.length) {                       // only the spaces differ (γειασου)
    const bare = (s: string) => stripAccents(s).replace(/ /g, ''), n = Math.abs(a.length - b.length);
    if (bare(input) !== bare(target) || n > 2) return null;
    const other = a.map(stripAccents).filter(w => !b.map(stripAccents).includes(w));
    return n === 1 && !other.every(w => knownForms?.has(w)) ? 'typo' : 'typos';
  }
  let n = 0, byEar = true, almost = false;
  for (let i = 0; i < a.length; i++) {
    const m = wordMisses(a[i], b[i], knownForms);
    if (!m) return null;
    n += m.n; byEar &&= m.byEar; almost ||= m.almost;
  }
  if (n === 1 && !almost) return 'typo';
  return byEar ? 'sound' : n <= 2 ? 'typos' : null;
}

export function gradeOf(result: string): Grade {
  if (['exact', 'accepted-variant', 'accent-mild', 'typo'].includes(result)) return 'ok';
  if (['accent-meaning', 'sound', 'typos', 'hard', 'hint'].includes(result)) return 'almost';
  if (result === 'empty' || result === 'latin') return 'empty';
  return 'wrong';
}

/** Right, but with a forgiven slip (shown light green, not dark green; Edvard 2026-12-10). */
export const isSlip = (result: string | null | undefined): boolean => result === 'typo' || result === 'accent-mild';

/** Checks a typed answer against an item ({it, accept, common_errors}); knownForms = formSet(content.forms). */
export function checkTyped(input: string, item: CheckItem, knownForms?: Set<string>): CheckResult {
  const n = norm(input);
  if (!n) return { result: 'empty', grade: 'empty' };
  const targets = [item.it ?? '', ...(item.accept ?? [])].map(norm);
  if (n === targets[0]) return { result: 'exact', grade: 'ok' };
  if (targets.slice(1).includes(n)) return { result: 'accepted-variant', grade: 'ok' };
  if (isLatinOnly(n) && GREEK.test(targets[0])) return { result: 'latin', grade: 'empty' };
  const plain = (s: string) => stripAccents(unquote(s)), typed = unquote(n);
  const ce = (item.common_errors ?? []).find(c => norm(c.it) === n) ?? (item.common_errors ?? []).find(c => plain(norm(c.it)) === plain(n));
  if (ce && !targets.some(t => plain(t) === plain(n))) {
    const result = (ce.result ?? 'wrong') as Result;
    return { result, grade: gradeOf(result), error: ce };
  }
  for (const t of targets) {
    const result = accentResult(typed, unquote(t));
    if (result) return { result, grade: gradeOf(result) };
  }
  const found = targets.map(t => spellingResult(typed, unquote(t), knownForms)).filter(r => r !== null);
  const result = found.find(r => gradeOf(r) === 'ok') ?? found[0] ?? 'wrong';   // the kindest of the accepted answers
  return { result, grade: gradeOf(result) };
}

/** An answer typed after a clue counts as Svårt at best (Edvard, 2026-12-11: C6). */
export const withHint = (r: CheckResult, hint: number): CheckResult =>
  hint > 0 && r.grade === 'ok' ? { ...r, result: 'hint', grade: 'almost' } : r;

/**
 * Whether one word's form appears in what the learner typed (compared by sound: accents and spelling by ear ignored).
 * Used to grade each linked word of a sentence answer on its own (docs/app-build-plan.md).
 */
export function containsForm(input: string, forms: string[]): boolean {
  // tokens with elision split off: "απ' το" → ["απ'", "το"]
  const toks = (s: string) => norm(s).replace(/'/g, "' ").split(/\s+/).filter(Boolean).map(soundKey);
  // and once with the apostrophes away, for those typed as accents (λε'νε)
  return [toks(input), toks(unquote(norm(input)))].some(typed => forms.some(f => {
    const ft = toks(f);
    if (ft.length === 0) return false;
    for (let i = 0; i + ft.length <= typed.length; i++) if (ft.every((t, j) => typed[i + j] === t)) return true;
    return false;
  }));
}

// Swedish labels shown to the learner (moved to i18n with the screens).
export const LABELS: Record<Result, string> = {
  'exact': 'Rätt!',
  'accepted-variant': 'Rätt! (också godkänt)',
  'accent-mild': 'Rätt, men titta på accenten.',
  'accent-meaning': 'Nästan: accenten ändrar betydelsen.',
  'sound': 'Nästan: det låter rätt men stavas annorlunda.',
  'typo': 'Rätt, med ett litet stavfel.',
  'typos': 'Nästan: ett par stavfel.',
  'hard': 'Nästan.',
  'hint': 'Rätt, med ledtråd.',
  'wrong': 'Inte riktigt.',
  'empty': 'Skriv ett svar först.',
  'latin': 'Det där är latinska bokstäver. Byt till det grekiska tangentbordet.',
};
