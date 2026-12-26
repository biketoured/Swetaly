// The lesson-end screen: the back of the book cover (Edvard, 2026-12-20/21). book.ts turns the
// book over to it (showBack); then the numbers count up, the skills web grows from where it was before the lesson to
// where it is now, and the pizzas fill to their share. Growth this lesson shows as a green (+n). A practice replay
// shows its own score and everything else as it stands, without (+n).
// Drawn in a portal on top of the lesson, the size of the book; the lesson under it is inert while it shows.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Trans, useTranslation } from 'react-i18next';
import { CONFIG } from '../engine/config';
import { SKILL_KEYS, type Snapshot } from '../engine/summary';
import { BackupLine } from './BackupLine';
import { backGone, fullBox, px, showBack } from './book';
import { topWordsText } from './dojoNote';
import { OvenLine } from './PizzeriaScreen';

const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
const animates = () => typeof Element.prototype.animate === 'function' && !calm();

/** 0 → 1 over `ms` once `go` is true (1 at once without motion). */
function useProgress(go: boolean, ms = 1100, delay = 0): number {
  const [k, setK] = useState(() => (animates() ? 0 : 1));
  useEffect(() => {
    if (!go || !animates()) return;   // without motion k starts at 1
    let raf = 0; const t0 = performance.now() + delay;
    const step = (t: number) => { const x = Math.max(0, Math.min(1, (t - t0) / ms)); setK(1 - Math.pow(1 - x, 3)); if (x < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [go, ms, delay]);
  return k;
}

const round = (x: number) => Math.round(x);
const Plus = ({ n }: { n: number }) => (n > 0 ? <span className="plus">(+{n})</span> : null);

/** The skills web: six spokes, rings at 25/50/75/100 %, the shape before the lesson dashed, today's filled. */
export function Web({ before, after, k }: { before: Snapshot['skills']; after: Snapshot['skills']; k: number }) {
  const { t } = useTranslation();
  const R = 74, C = 150, n = SKILL_KEYS.length;
  const pt = (i: number, v: number) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [C + Math.cos(a) * R * v / 100, C + Math.sin(a) * R * v / 100]; };
  const poly = (vals: number[]) => vals.map((v, i) => pt(i, v).map(x => x.toFixed(1)).join(',')).join(' ');
  const b = SKILL_KEYS.map(s => before[s]), a = SKILL_KEYS.map(s => after[s]);
  const now = a.map((v, i) => b[i] + (v - b[i]) * k);
  const label = SKILL_KEYS.map(s => `${t(`end.skill.${s}`)} ${round(after[s])} %`).join(', ');
  return (
    <svg className="web" viewBox="0 0 300 300" role="img" aria-label={t('end.webLabel', { list: label })}>
      {[25, 50, 75, 100].map(r => <polygon key={r} className="ring" points={poly(SKILL_KEYS.map(() => r))} />)}
      {SKILL_KEYS.map((_, i) => { const [x, y] = pt(i, 100); return <line key={i} className="spoke" x1={C} y1={C} x2={x.toFixed(1)} y2={y.toFixed(1)} />; })}
      <polygon className="before" points={poly(b)} />
      <polygon className="after" points={poly(now)} />
      {SKILL_KEYS.map((s, i) => {
        const [x, y] = pt(i, 124); const anchor = Math.abs(x - C) < 4 ? 'middle' : x > C ? 'start' : 'end';
        return (
          <g key={s} aria-hidden="true">
            <text className="lab" x={x.toFixed(1)} y={(y - 6).toFixed(1)} textAnchor={anchor}>{t(`end.skill.${s}`)}</text>
            <text className="val" x={x.toFixed(1)} y={(y + 12).toFixed(1)} textAnchor={anchor}>{round(now[i])}{' '}%
              {round(after[s]) - round(before[s]) > 0 && <tspan className="plus" dx="4">(+{round(after[s]) - round(before[s])})</tspan>}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** A pizza chart: the share of the commonest words in colour, the rest a pale ghost. */
export function Pizza({ n, label, k = 1, small = false }: { n: number; label: string; k?: number; small?: boolean }) {
  return <div className={`pz${small ? ' mini' : ''}`} style={{ ['--p' as string]: (100 * n / CONFIG.topWords) * k }} role="img" aria-label={label} />;
}

export function EndBack({ lessonId, label, title, practice, score, right, total, pass, before, after, onClose, onRetry }: {
  lessonId: string; label: string; title: string; practice: boolean;
  /** weighted first-try score, 0–1 */
  score: number; right: number; total: number; pass: boolean;
  /** the numbers before the lesson (null for a practice replay: no growth shown) */
  before: Snapshot | null; after: Snapshot;
  onClose: () => void; onRetry: () => void;
}) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const was = before ?? after;
  useLayoutEffect(() => {
    const el = ref.current!;
    Object.assign(el.style, px(fullBox()), { visibility: 'hidden' });
    const main = document.querySelector('main');
    main?.setAttribute('inert', '');
    let alive = true;
    void showBack(lessonId, el).then(() => { if (!alive) return; setShown(true); el.querySelector<HTMLElement>('.inner')?.focus({ preventScroll: true }); });
    return () => { alive = false; main?.removeAttribute('inert'); backGone(); };
  }, [lessonId]);
  const k = useProgress(shown);
  const kWeb = useProgress(shown, 1100, 300);
  const points = round(score * 100);
  const words = (key: 'met' | 'known') => after.top[key] - was.top[key];
  const pizza = (key: 'met' | 'known'): ReactNode => (
    <figure className="pizza">
      <Pizza n={was.top[key] + words(key) * k} k={1} label={t('end.pizzaLabel', { label: t(`end.${key}`), n: after.top[key], top: topWordsText() })} />
      <figcaption><b>{round(was.top[key] + words(key) * k)}</b> <Plus n={words(key)} /><br />{t(`end.${key}`)}</figcaption>
    </figure>
  );
  return createPortal(
    <div ref={ref} className="book-back" role="dialog" aria-modal="true" aria-labelledby="end-title">
      <div className="inner" tabIndex={-1}>
        <div className="num" lang="it">{label} · finita</div>
        <h2 className="ttl" id="end-title">{title}</h2>
        <div className="score"><b>{round(points * k)}</b><span>{t('end.points')}</span></div>
        <p className="small">{t('end.firstTry', { right, total })}</p>
        {practice ? <p className="small">{t('lesson.practiceDone')}</p>
          : !pass && <p className="warnline">{t('lesson.notPassed', { pct: Math.round(CONFIG.passMark * 100) })}</p>}
        <div className="rule" aria-hidden="true">❦</div>
        <h3>{t('end.skills')}</h3>
        <Web before={was.skills} after={after.skills} k={kWeb} />
        <div className="rule" aria-hidden="true">❦</div>
        <h3>{t('end.words')}</h3>
        <div className="pizzas">{pizza('met')}{pizza('known')}</div>
        <p className="small">{t('end.ofTop', { n: topWordsText() })}</p>
        <div className="rule" aria-hidden="true">❦</div>
        <h3>{t('end.reading')}</h3>
        <p><Trans i18nKey="end.share" values={{ met: round(after.share.met), known: round(after.share.known) }} components={{ b: <b /> }} /></p>
        <OvenLine />
        <BackupLine />
        <div className="btns">
          {!practice && !pass
            ? <><button type="button" className="close" onClick={onRetry}>{t('lesson.retry')}</button><button type="button" className="again" onClick={onClose}>{t('end.close')}</button></>
            : <><button type="button" className="close" onClick={onClose}>{t('end.close')}</button><button type="button" className="again" onClick={onRetry}>{t('end.again')}</button></>}
        </div>
      </div>
    </div>,
    document.body,
  );
}
