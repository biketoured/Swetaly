// The clue ("Ledtråd") for a typed answer: letters and underscores, shown in grey in the empty field
// (Edvard, 2026-12-11: C6). Pure. Each function returns the clues in order, one per tap.
//   1st tap: the first letter of each word:  Θ___ __ κ___
//   2nd tap: the first word as well:         Θέλω __ κ___
// An article is never shown: it is the thing a Swede gets wrong (gender and case), so it is always "__".

const ARTICLES = new Set(['ο', 'η', 'το', 'οι', 'τα', 'τον', 'την', 'τη', 'του', 'της', 'των', 'τους', 'τις', 'ένας', 'έναν', 'ένα', 'μία', 'μια', 'μίαν', 'μιαν']);
/** σε joined with an article (στο, στην, στους): the length would give the article away. */
const JOINED = /^στ(ο|ον|η|ην|α|ου|ης|ων|ους|ις)$/;
const WORD = /(\p{L}+)(['’]?)/gu;

const blanks = (n: number) => '_'.repeat(n);
const isArticle = (w: string) => ARTICLES.has(w.toLowerCase());
const isJoined = (w: string) => JOINED.test(w.toLowerCase());
const bare = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC');

/** The first letter and a line per missing letter; a word of one letter would be the answer, so it is just a line. */
function firstLetter(w: string): string {
  const l = [...w];
  return l.length === 1 ? '_' : l[0] + blanks(l.length - 1);
}

function mask(text: string, shown: number): string {
  let i = -1;
  return text.replace(WORD, (_, w: string, apostrophe: string) => {
    i++;
    if (isArticle(w)) return '__' + (apostrophe ? ' ' : '');
    if (i === shown) return w + apostrophe;
    return (isJoined(w) ? w[0] + '__' : firstLetter(w)) + apostrophe;
  });
}

/** Clues for a word or a sentence. */
export function typedHints(answer: string): string[] {
  const text = answer.normalize('NFC');
  const words = [...text.matchAll(WORD)].map(m => m[1]);
  if (!words.length) return [];
  const first = mask(text, -1);
  let second = first;
  if (words.length === 1 && !isArticle(words[0])) {
    // one word alone: half of it, or the clue would be the answer
    second = text.replace(WORD, (_, w: string, a: string) => {
      const l = [...w], n = Math.floor(l.length / 2);
      return l.slice(0, n).join('') + blanks(l.length - n) + a;
    });
    if (words[0].length < 4) second = first;
  } else {
    const k = words.findIndex(w => !isArticle(w) && !isJoined(w));
    if (k >= 0) second = mask(text, k);
  }
  return second === first ? [first] : [first, second];
}

/** Present-tense endings by the ending of the dictionary form (the "I" form), longest first: εγώ … αυτοί. */
const ENDINGS: [string, string[]][] = [
  ['ομαι', ['ομαι', 'εσαι', 'εται', 'όμαστε', 'εστε', 'ονται']],
  ['άω', ['άω', 'άς', 'άει', 'άμε', 'άτε', 'άνε']],
  ['ώ', ['ώ', 'είς', 'εί', 'ούμε', 'είτε', 'ούν']],
  ['ω', ['ω', 'εις', 'ει', 'ουμε', 'ετε', 'ουν']],
];

/** The clue for a verb form: the ending if the form is regular (___εις), else the first letter (ε_____). */
export function verbHints(answer: string, dictionaryForm: string, tense: string | undefined, person: number | undefined): string[] {
  const text = answer.normalize('NFC'), lemma = dictionaryForm.normalize('NFC');
  if (tense === 'present' && person !== undefined) {
    const cls = ENDINGS.find(([end]) => lemma.endsWith(end));
    if (cls) {
      const stem = lemma.slice(0, -cls[0].length), end = cls[1][person];
      // compared without accents: the stem loses its accent when the ending takes it (έρχομαι, ερχόμαστε)
      if (bare(stem + end) === bare(text)) return [blanks([...stem].length) + text.slice(stem.length)];
    }
  }
  return [firstLetter(text)];
}

/** What a screen reader says: "Θ… … κ…" instead of a row of underscores. */
export const spokenHint = (hint: string): string => hint.replace(/_+/g, '…');
