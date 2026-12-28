// Hand-drawn answer marks (Edvard, 2026-12-17 sample "Prov: handritade svar"; built into the app 2026-12-20): as a
// teacher's pen, a check or a cross, an ink underline and a circle round the letters that matter are drawn once, in
// about half a second. They replace the ring, the shake and the ✓ ✗ characters. Every path has pathLength 1, so one
// CSS animation (style.css, "Hand-drawn marks") draws any of them from start to end; with "reduce motion" they fade in.
import { Fragment, type ReactNode } from 'react';
import { stripAccents } from '../engine/answer';

export function Check({ late }: { late?: boolean }) {
  return <svg className={`hd hd-mark hd-check${late ? ' d1' : ''}`} viewBox="0 0 40 32" aria-hidden="true"><path pathLength={1} d="M5 17 C8 19 11 22 14 27 C19 17 26 9 36 4" /></svg>;
}

export function Cross() {
  return (
    <svg className="hd hd-mark hd-cross" viewBox="0 0 40 32" aria-hidden="true">
      <path pathLength={1} d="M9 6 C15 12 22 20 30 27" />
      <path className="d1" pathLength={1} d="M31 5 C24 12 16 20 10 27" />
    </svg>
  );
}

export function Under({ children, delay = 'd1' }: { children: ReactNode; delay?: string }) {
  return (
    <span className="hd-under">{children}
      <svg className="hd" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path className={delay} pathLength={1} d="M2 6 C25 3 55 8 98 4" /></svg>
    </span>
  );
}

export function Circled({ children }: { children: ReactNode }) {
  return (
    <span className="hd-circle">{children}
      <svg className="hd" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
        <path className="d1 slow" pathLength={1} d="M62 7 C30 2 4 14 6 32 C8 52 50 60 82 48 C102 38 98 12 70 6 C58 4 46 6 38 10" />
      </svg>
    </span>
  );
}

const END = /[\s.,!?;:·¡¿…]+$/;

/**
 * The letters of `correct` that the learner got wrong, as [start, end) pairs in `correct`, one circle each: the two texts are
 * laid side by side with as few changes as possible (case, end punctuation and typed apostrophes ignored). Wrong letters are
 * circled; accents only when every letter is right. A doubled letter is circled whole (θάλασα → θάλα(σσ)α), and an extra letter
 * shows as a circle round its neighbours. Null when there is nothing to circle or too much of it (then the answer is underlined).
 */
export function differing(given: string, correct: string): [number, number][] | null {
  const plain = (s: string) => s.normalize('NFC').replace(END, '').toLowerCase().replace(/ς/g, 'σ');
  const g = plain(given).replace(/['’‘`´΄]/g, ''), c = plain(correct);
  if (!g || g === c) return null;
  const ACCENT = 0.01, change = (x: string, y: string) => (x === y ? 0 : stripAccents(x) === stripAccents(y) ? ACCENT : 1);
  const d = Array.from({ length: g.length + 1 }, (_row, i) => Array.from({ length: c.length + 1 }, (_cell, j) => (i ? (j ? 0 : i) : j)));
  for (let i = 1; i <= g.length; i++) for (let j = 1; j <= c.length; j++) {
    d[i][j] = Math.min(d[i - 1][j - 1] + change(g[i - 1], c[j - 1]), d[i - 1][j] + 1, d[i][j - 1] + (/['’]/.test(c[j - 1]) ? ACCENT : 1));
  }
  const letters = new Set<number>(), accents = new Set<number>();
  for (let i = g.length, j = c.length; i > 0 || j > 0;) {
    const cost = i && j ? change(g[i - 1], c[j - 1]) : 2;
    if (i && j && d[i][j] === d[i - 1][j - 1] + cost) { i--; j--; if (cost) (cost === 1 ? letters : accents).add(j); }
    else if (j && d[i][j] !== d[i - 1]?.[j] + 1) { j--; if (c[j] === ' ') { letters.add(j - 1).add(j).add(j + 1); } else (/['’]/.test(c[j]) ? accents : letters).add(j); }
    else { i--; if (j && c[j - 1] !== ' ') letters.add(j - 1); if (j < c.length && c[j] !== ' ' && c[j - 1] !== g[i]) letters.add(j); }
  }
  const spans: [number, number][] = [];
  for (const k of [...(letters.size ? letters : accents)].sort((x, y) => x - y)) {
    const last = spans.at(-1);
    if (last && last[1] === k) last[1]++; else spans.push([k, k + 1]);
  }
  if (!spans.length || spans.length > 3 || spans.some(([a, b]) => b - a > 3)) return null;
  if (spans.length === 1 && spans[0][1] - spans[0][0] === 1) {
    const [a, b] = spans[0];
    if (c[a - 1] === c[a]) spans[0][0]--; else if (c[b] === c[a]) spans[0][1]++;   // the second σ of θάλασσα: circle both
  }
  return spans;
}

/** The right answer with its hand-drawn mark: the differing letters circled (slips and "almost"), or underlined. */
export function MarkedAnswer({ answer, given, circle }: { answer: string; given?: string; circle: boolean }) {
  const spans = circle && given ? differing(given, answer) : null;
  if (!spans) return <Under>{answer}</Under>;
  return <>{spans.map(([a, b], i) => <Fragment key={a}>{answer.slice(i ? spans[i - 1][1] : 0, a)}<Circled>{answer.slice(a, b)}</Circled></Fragment>)}{answer.slice(spans.at(-1)![1])}</>;
}
