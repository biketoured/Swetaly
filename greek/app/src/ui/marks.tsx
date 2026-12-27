// Hand-drawn answer marks (Edvard, 2026-12-17 sample "Prov: handritade svar"; built into the app 2026-12-20): as a
// teacher's pen, a check or a cross, an ink underline and a circle round the letters that matter are drawn once, in
// about half a second. They replace the ring, the shake and the ✓ ✗ characters. Every path has pathLength 1, so one
// CSS animation (style.css, "Hand-drawn marks") draws any of them from start to end; with "reduce motion" they fade in.
import type { ReactNode } from 'react';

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
 * The letters of `correct` that the learner got wrong, as [start, end) in `correct`, for the circle: what is left
 * when the common start and end are taken away (case ignored, end punctuation ignored). A doubled letter is circled
 * whole (nona → no(nn)a). Null when there is nothing to circle, or when more than three letters differ (then the
 * whole answer is underlined instead).
 */
export function differing(given: string, correct: string): [number, number] | null {
  const g = given.replace(END, '').toLowerCase(), c = correct.replace(END, '').toLowerCase();
  if (!g || g === c) return null;
  let p = 0;
  while (p < g.length && p < c.length && g[p] === c[p]) p++;
  let s = 0;
  while (s < g.length - p && s < c.length - p && g[g.length - 1 - s] === c[c.length - 1 - s]) s++;
  let a = p, b = c.length - s;
  if (b <= a || b - a > 3) return null;
  if (b - a === 1 && c[a - 1] === c[a]) a--;          // the second n of nonna: circle both
  else if (b - a === 1 && c[b] === c[a]) b++;
  return [a, b];
}

/** The right answer with its hand-drawn mark: the differing letters circled (slips and "almost"), or underlined. */
export function MarkedAnswer({ answer, given, circle }: { answer: string; given?: string; circle: boolean }) {
  const span = circle && given ? differing(given, answer) : null;
  if (!span) return <Under>{answer}</Under>;
  const [a, b] = span;
  return <>{answer.slice(0, a)}<Circled>{answer.slice(a, b)}</Circled>{answer.slice(b)}</>;
}
