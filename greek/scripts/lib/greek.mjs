// Greek letters and accents: how a word is looked up, and what a misspelt one looks like. Pure functions.
// The learner can't see a mistake in the Greek, so the checker looks for the ones a computer can find (rules.mjs):
// a Latin letter that looks Greek (o, A, v), a missing accent, an accent on a word that never has one.

const PLAIN = { ά: 'α', έ: 'ε', ή: 'η', ί: 'ι', ό: 'ο', ύ: 'υ', ώ: 'ω', ΐ: 'ϊ', ΰ: 'ϋ' };
const ACCENTED = /[άέήίόύώΐΰ]/g;

/** Lower case, one kind of apostrophe, letters and accents joined. Never changes the length of NFC text. */
export function normalise(text) {
  return String(text).normalize('NFC').replace(/[’‘`´]/g, "'").toLowerCase();
}

/** Without accents; the two dots (ϊ, ϋ) stay, because they are part of the spelling. */
export const plain = t => t.replace(ACCENTED, c => PLAIN[c]);
export const accents = t => (t.match(ACCENTED) ?? []).length;

/** "το όνομά μου": a word gets a second accent before μου, σου … It is looked up without it (όνομα). */
function oneAccent(t) {
  if (accents(t) < 2) return t;
  const i = [...t.matchAll(ACCENTED)].at(-1).index;
  return t.slice(0, i) + PLAIN[t[i]] + t.slice(i + 1);
}

const CAPS = /^\p{Lu}{2,}$/u;
/**
 * One word as the index knows it. `caps` (index.caps) finds a word in capitals, which are written without accents
 * (a sign: ΕΞΟΔΟΣ → έξοδος). The result has as many letters as `raw`.
 */
export function wordKey(raw, caps) {
  const t = oneAccent(normalise(raw).replace(/^'+/, ''));
  return caps && CAPS.test(raw) ? caps.get(t) ?? t : t;
}

/**
 * The vowel sounds of a lower-case word, in order: [{text, accent}]. Two letters are one sound (ου, αι, ει, οι, υι,
 * αυ, ευ), unless the first has the accent or the second has two dots (τσάι, Μαΐου).
 */
export function vowels(word) {
  return [...word.matchAll(/ο[υύ]|[αεου][ιί]|[αεη][υύ]|[αεηιουωάέήίόύώϊϋΐΰ]/g)].map(m => ({ text: m[0], at: m.index, end: m.index + m[0].length, accent: accents(m[0]) > 0 }));
}

/** One-syllable words that do have an accent, because without it they are other words. */
const SHORT_WITH_ACCENT = new Set(['ή', 'πού', 'πώς']);

/**
 * What is wrong with the accent of one word, or null. Every word with two or more syllables has one accent; words of
 * one syllable have none. An unstressed ι-sound before a vowel often makes one syllable with it (γεια, για, ποιος),
 * so those are never called a miss.
 */
export function accentProblem(raw) {
  if (CAPS.test(raw)) return null;
  const w = normalise(raw).replace(/^'+/, ''), v = vowels(w);
  const n = accents(w);
  if (n > 2 || (n === 2 && v.length < 3)) return 'has too many accents';
  if (n === 0) {
    const syllables = v.filter((x, i) => !(i + 1 < v.length && /^(ι|υ|ει|οι|υι)$/.test(x.text) && v[i + 1].at === x.end)).length;
    return syllables > 1 ? 'has no accent' : null;
  }
  return v.length === 1 && !SHORT_WITH_ACCENT.has(w) && !w.includes("'") ? 'has an accent, but only one syllable' : null;
}

/** A word with both Greek and Latin letters: nearly always a look-alike from the wrong keyboard. */
export const mixedLetters = raw => /\p{Script=Greek}/u.test(raw) && /\p{Script=Latin}/u.test(raw);
export const isGreek = raw => /\p{Script=Greek}/u.test(raw);
export const isLatin = raw => /\p{Script=Latin}/u.test(raw) && !isGreek(raw);
