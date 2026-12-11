// What the app shows when the learner must write a word in Italian (Swedish → Italian). Edvard, 2026-12-11 (C1).
//
// A word's Swedish meaning often holds the answer: "nog!, det räcker! (*basta, grazie* = nej tack)". So the parts
// with the word's own Italian in them are cut: brackets, and parts between semicolons.
// What can't be cut that way gets a `prompt:` in the dictionary (content/words/a1.yaml). `prompt: false` = never asked.
// How it fails: if the answer still shows, or nothing is left, the build warns and names the word.
import { tokenize } from './content.mjs';

const starred = text => [...text.matchAll(/\*([^*\n]+)\*/g)].map(m => ` ${tokenize(m[1]).join(' ')} `);

/** Whether the Italian in a Swedish text shows one of the word's forms. */
export function leaks(text, forms) {
  const own = forms.map(f => ` ${tokenize(f).join(' ')} `).filter(f => f.trim());
  return starred(text).some(s => own.some(f => s.includes(f)));
}

/** Splits at semicolons outside brackets. */
function parts(text) {
  const out = ['']; let depth = 0;
  for (const c of text) {
    if (c === '(') depth++; else if (c === ')') depth--;
    if (c === ';' && depth === 0) out.push(''); else out[out.length - 1] += c;
  }
  return out;
}

/** The prompt for a word: a text, or null when the word is never asked. */
export function wordPrompt(w, svText, warn = () => {}) {
  if (w.prompt === false) return null;
  const forms = [w.it, ...(w.forms ?? [])];
  let text;
  if (typeof w.prompt === 'string') text = w.prompt;
  else if (!leaks(svText, forms)) text = svText;
  else {
    const noBrackets = svText.replace(/\s*\([^()]*\)/g, m => (leaks(m, forms) ? '' : m));
    text = parts(noBrackets).filter(p => !leaks(p, forms)).map(p => p.trim()).filter(Boolean).join('; ').replace(/[\s;,.:]+$/, '');
  }
  if (!text.trim()) warn(`${w.id}: nothing is left of "${svText}" when the Italian is cut; add prompt: in the dictionary`);
  else if (leaks(text, forms)) warn(`${w.id}: the prompt "${text}" shows the answer`);
  return text.trim() ? text : null;
}
