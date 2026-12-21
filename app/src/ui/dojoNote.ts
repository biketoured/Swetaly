// Leaving the word dojo (Edvard, 2026-12-20): a short note at the bottom with the known words of the commonest
// Italian words, a small pizza and this visit's growth (+n), as on the lesson-end screen. It slides up, stays about
// three seconds and goes (fades with "reduce motion"). Plain DOM, so it stays while the screen changes under it.
import i18n from '../i18n';
import { CONFIG } from '../engine/config';

export const topWordsText = (): string => CONFIG.topWords.toLocaleString(i18n.language === 'en' ? 'en-GB' : 'sv-SE');

export function showDojoNote(known: number, plus: number): void {
  if (typeof document === 'undefined') return;
  document.querySelector('.dojo-note')?.remove();
  const note = document.createElement('div');
  note.className = 'dojo-note';
  note.setAttribute('role', 'status');
  const pizza = document.createElement('div');
  pizza.className = 'pz mini';
  pizza.setAttribute('aria-hidden', 'true');
  pizza.style.setProperty('--p', String(100 * known / CONFIG.topWords));
  const text = document.createElement('span');
  const n = document.createElement('b'); n.textContent = String(known);
  text.append(n);
  if (plus > 0) { const p = document.createElement('span'); p.className = 'plus'; p.textContent = `(+${plus})`; text.append(' ', p); }
  text.append(' ' + i18n.t('end.dojoNote', { n: topWordsText() }));
  note.append(pizza, text);
  document.body.append(note);
  setTimeout(() => note.remove(), 3400);
}
