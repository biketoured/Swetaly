// Answer checking for typed answers (translate, dictation): a prototype of docs/architecture.md §5.
// Pure functions, no DOM: runs in the browser (learner test) and in Node (scripts/test/learner.test.mjs).
//
// Order: empty → exact → "also accepted" → the item's common errors → accent-only difference
// → single/double consonant → one-keystroke typo → wrong.
// Not yet as in §5: a typo is only forgiven inside ONE word, and never when the typed word is itself
// a known Italian form (ho/ha, parlo/parla): that is a form error, so it is "wrong".

// Accent pairs where the accent changes the meaning (§5): rated "almost" (Hard), never wrong.
const MEANING_PAIRS = new Set(['e', 'da', 'si', 'la', 'ne', 'se', 'li', 'di', 'te']);

export function norm(s) {
  return String(s ?? '')
    .normalize('NFC')
    .replace(/[’‘`´]/g, "'")
    .toLowerCase()
    .replace(/[.,!?¿¡;:"«»()\[\]…–—]/g, ' ')
    .replace(/(^|\s)-+|-+(\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const stripAccents = s => s.normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC');
// Only consonants: §5 protects caro/carro, fato/fatto; a doubled vowel (Lucaa) is an ordinary typo.
const collapseDoubles = s => s.replace(/([bcdfghjklmnpqrstvwxz])\1/g, '$1');
const words = s => (s ? s.split(' ') : []);

// Damerau–Levenshtein distance (one swap of neighbours counts as 1), capped for speed.
export function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    const cost = a[i - 1] === b[j - 1] ? 0 : 1;
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}

// The word pairs that differ, when both have the same number of words; otherwise null.
function diffWords(a, b) {
  const wa = words(a), wb = words(b);
  if (wa.length !== wb.length) return null;
  return wa.map((w, i) => [w, wb[i]]).filter(([x, y]) => x !== y);
}

function accentResult(input, target) {
  if (stripAccents(input) !== stripAccents(target)) return null;
  const diffs = diffWords(input, target) ?? [];
  const meaning = diffs.some(([x, y]) => MEANING_PAIRS.has(stripAccents(x)) && MEANING_PAIRS.has(stripAccents(y)) && x !== y);
  return meaning ? 'accent-meaning' : 'accent-mild';
}

function typoResult(input, target, knownForms) {
  const diffs = diffWords(input, target);
  if (!diffs || diffs.length !== 1) return null;
  const [typed, wanted] = diffs[0];
  if (wanted.length < 4) return null;                   // short words: every letter matters
  if (knownForms?.has(typed)) return null;              // another real form: a form error, not a typo
  return editDistance(typed, wanted) === 1 ? 'typo' : null;
}

/**
 * Checks a typed answer.
 * @param {string} input what the learner typed
 * @param {{it: string, accept?: string[], common_errors?: object[]}} item the exercise (or {it} for dictation)
 * @param {Set<string>} [knownForms] every Italian word form in the content, normalised
 * @returns {{result: string, grade: 'ok'|'almost'|'wrong'|'empty', error?: object}}
 */
export function checkTyped(input, item, knownForms) {
  const n = norm(input);
  if (!n) return { result: 'empty', grade: 'empty' };
  const targets = [item.it, ...(item.accept ?? [])].map(norm);
  if (n === targets[0]) return { result: 'exact', grade: 'ok' };
  if (targets.slice(1).includes(n)) return { result: 'accepted-variant', grade: 'ok' };
  const ce = (item.common_errors ?? []).find(c => norm(c.it) === n);
  if (ce) {
    const result = ce.result ?? 'wrong';
    return { result, grade: gradeOf(result), error: ce };
  }
  for (const t of targets) { const r = accentResult(n, t); if (r) return { result: r, grade: gradeOf(r) }; }
  for (const t of targets) if (collapseDoubles(n) === collapseDoubles(t)) return { result: 'double', grade: 'almost' };
  for (const t of targets) { const r = typoResult(n, t, knownForms); if (r) return { result: r, grade: 'ok' }; }
  return { result: 'wrong', grade: 'wrong' };
}

export function gradeOf(result) {
  if (['exact', 'accepted-variant', 'accent-mild', 'typo'].includes(result)) return 'ok';
  if (['accent-meaning', 'double', 'hard'].includes(result)) return 'almost';
  return 'wrong';
}

// Swedish labels shown to the learner.
export const LABELS = {
  'exact': 'Rätt!',
  'accepted-variant': 'Rätt! (också godkänt)',
  'accent-mild': 'Rätt, men titta på accenten.',
  'accent-meaning': 'Nästan: accenten ändrar betydelsen.',
  'double': 'Nästan: enkel eller dubbel konsonant ändrar ordet.',
  'typo': 'Rätt, med ett litet stavfel.',
  'hard': 'Nästan.',
  'wrong': 'Inte riktigt.',
  'empty': 'Skriv ett svar först.',
};
