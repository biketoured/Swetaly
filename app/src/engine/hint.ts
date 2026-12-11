// The clue ("Ledtråd") for a typed answer: letters and underscores, shown in grey in the empty field
// (Edvard, 2026-12-11: C6). Pure. Each function returns the clues in order, one per tap.
//   1st tap: the first letter of each word:  V_____ __ p_____
//   2nd tap: the first word as well:         Vorrei __ p_____
// An article is never shown (the panel's teacher): it is the thing a Swede gets wrong, so it is always "__".

const ARTICLES = new Set(['il', 'lo', 'la', 'l', 'i', 'gli', 'le', 'un', 'uno', 'una']);
/** di, a, da, in, su joined with an article (della, al, nei): the length would give the article away. */
const JOINED = /^(de|a|da|ne|su)(l|llo|lla|ll|i|gli|lle)$/;
const WORD = /(\p{L}+)(['’]?)/gu;

const blanks = (n: number) => '_'.repeat(n);
const isArticle = (w: string) => ARTICLES.has(w.toLowerCase());
const isJoined = (w: string) => JOINED.test(w.toLowerCase());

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
  const words = [...answer.matchAll(WORD)].map(m => m[1]);
  if (!words.length) return [];
  const first = mask(answer, -1);
  let second = first;
  if (words.length === 1 && !isArticle(words[0])) {
    // one word alone: half of it, or the clue would be the answer
    second = answer.replace(WORD, (_, w: string, a: string) => {
      const l = [...w], n = Math.floor(l.length / 2);
      return l.slice(0, n).join('') + blanks(l.length - n) + a;
    });
    if (words[0].length < 4) second = first;
  } else {
    const k = words.findIndex(w => !isArticle(w) && !isJoined(w));
    if (k >= 0) second = mask(answer, k);
  }
  return second === first ? [first] : [first, second];
}

const ENDINGS: Record<string, string[]> = {
  are: ['o', 'i', 'a', 'iamo', 'ate', 'ano'],
  ere: ['o', 'i', 'e', 'iamo', 'ete', 'ono'],
  ire: ['o', 'i', 'e', 'iamo', 'ite', 'ono'],
};

/** The clue for a verb form: the ending if the form is regular (_____a), else the first letter (h_). */
export function verbHints(answer: string, infinitive: string, tense: string | undefined, person: number | undefined): string[] {
  const end = tense === 'presente' && person !== undefined ? ENDINGS[infinitive.slice(-3)]?.[person] : undefined;
  if (end) {
    let stem = infinitive.slice(0, -3);
    if (stem.endsWith('i') && end.startsWith('i')) stem = stem.slice(0, -1);   // studiare: studi-, tu studi
    if (stem + end === answer.toLowerCase()) return [blanks([...stem].length) + end];
  }
  return [firstLetter(answer)];
}

/** What a screen reader says: "V… … p…" instead of a row of underscores. */
export const spokenHint = (hint: string): string => hint.replace(/_+/g, '…');
