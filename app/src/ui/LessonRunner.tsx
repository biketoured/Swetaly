// One lesson, step by step (docs/architecture.md §4, the flow first tested in the learner test view, deleted 2026-12-12):
// scene → "Tidigare…" (D3) → chapter → grammar part → exercises (per chapter) → old words and grammar due (5 in all)
// → word round → dessert → ending lines (D1) → end: the back of the book cover (EndBack.tsx: weighted score, pass at
// 60 %, skills web, words; Edvard 2026-12-21).
// Every answer is logged at once, so leaving in the middle keeps what was answered.
// A replay of a passed lesson is practice: logged with practice=true, never fed to FSRS (Edvard, 2026-12-10).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Chapter, Drill, Exercise, Lesson, Line } from '../content/types';
import type { AppEvent, Rating } from '../engine/events';
import { checkTyped, LABELS, withHint, type Result } from '../engine/answer';
import { exerciseEvents, gridGrade, type BlankOutcome, type ExerciseOutcome } from '../engine/grade';
import { typedHints } from '../engine/hint';
import { shuffle } from '../engine/shuffle';
import { lessonMix, type ReviewItem } from '../engine/queues';
import { snapshot, weightedScore } from '../engine/summary';
import { CONFIG } from '../engine/config';
import { useApp } from './AppContext';
import { Feedback, GridAnswer, RevealCard, TypedAnswer, type FbGrade } from './answering';
import { GrammarView, NoteBox, PlayButton, Rich, TopBar } from './parts';
import { DrillView } from './DrillView';
import { ProduceCard } from './ProduceCard';
import { TapScope, type Tapped } from './TapBar';
import { useTap } from './tapContext';
import { say, stopSpeech } from './speech';
import { scrollTop } from './designMode';
import { Check, Cross } from './marks';
import { EndBack } from './EndBack';
import { bookInfo } from './book';

type Step =
  | { k: 'scene'; seg: number }
  | { k: 'previously'; seg: number }
  | { k: 'chapter'; ch: Chapter; n: number; seg: number }
  | { k: 'grammar'; part: number; skip: Set<string>; seg: number }
  | { k: 'ex'; e: Exercise; attempt: number; seg: number }
  | { k: 'review-intro'; seg: number }
  | { k: 'review'; item: ReviewItem; attempt: number; seg: number }
  | { k: 'drill'; drill: Drill; seg: number }
  | { k: 'vocab-intro'; seg: number }
  | { k: 'vocab'; wordId: string; attempt: number; seg: number }
  | { k: 'dessert'; seg: number }
  | { k: 'ending'; seg: number }
  | { k: 'end'; seg: number };

const SUPPORTED = new Set(['choice', 'gap', 'translate', 'dictation', 'speak', 'verb-grid']);

/** The task steps, shown as paper sheets on a pile ("lägg ett blad", Edvard: picked 2026-12-19, built 2026-12-20):
 *  a new sheet is laid on top, the old one sinks into the pile. Only between tasks, never on the reading steps. */
const SHEET_STEPS = new Set<Step['k']>(['ex', 'review', 'drill', 'vocab']);

/** The sheet being left sinks into the pile: a copy of it, fixed where it was on screen, behind the page's content,
 *  fades and settles while the next sheet is laid on top. Nothing happens without the Web Animations API (tests, very
 *  old browsers) or with "reduce motion". */
function layAside(): void {
  const old = document.querySelector<HTMLElement>('.pile > .sheet');
  if (!old || typeof old.animate !== 'function' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const r = old.getBoundingClientRect();
  const ghost = old.cloneNode(true) as HTMLElement;
  old.querySelectorAll('input').forEach((el, i) => { const c = ghost.querySelectorAll('input')[i]; if (c) c.value = el.value; });
  ghost.classList.add('ghost'); ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true;
  Object.assign(ghost.style, { position: 'fixed', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, margin: '0' });
  document.body.append(ghost);
  const done = () => ghost.remove();
  ghost.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'rotate(1.2deg) translate(3px, 4px)' }],
    { duration: 420, easing: 'ease-in', fill: 'forwards' }).finished.then(done, done);
}

export function buildSteps(L: Lesson, reviews: ReviewItem[], drills: Drill[] = []): Step[] {
  const steps: Step[] = [];
  let seg = 0;
  steps.push({ k: 'scene', seg: seg++ });
  if (L.previously?.length) steps.push({ k: 'previously', seg: seg++ });
  const chIds = new Set(L.chapters.map(c => c.id));
  L.chapters.forEach((ch, i) => {
    steps.push({ k: 'chapter', ch, n: i + 1, seg });
    // grammar part i+1 after chapter i; specials go with part 1; notes shown with the chapter are skipped
    const skip = new Set(ch.notes.map(n => n.id));
    const hasPart = L.grammar.some(g => g.blocks.some(b => (b.part ?? 1) === i + 1 && !(b.type === 'note' && b.id && skip.has(b.id))));
    if (hasPart || (i === 0 && L.specials.length)) steps.push({ k: 'grammar', part: i + 1, skip, seg });
    L.exercises
      .filter(e => SUPPORTED.has(e.type) && (e.after === ch.id || (i === L.chapters.length - 1 && !chIds.has(e.after))))
      .forEach(e => steps.push({ k: 'ex', e, attempt: 1, seg }));
    seg++;
  });
  if (reviews.length || drills.length) {
    steps.push({ k: 'review-intro', seg });
    reviews.forEach(item => steps.push({ k: 'review', item, attempt: 1, seg }));
    drills.forEach(drill => steps.push({ k: 'drill', drill, seg }));
    seg++;
  }
  if (L.newWords.length) {
    steps.push({ k: 'vocab-intro', seg });
    L.newWords.forEach(wordId => steps.push({ k: 'vocab', wordId, attempt: 1, seg }));
    seg++;
  }
  if (L.dessert) steps.push({ k: 'dessert', seg: seg++ });
  if (L.ending?.length) steps.push({ k: 'ending', seg: seg++ });
  steps.push({ k: 'end', seg: seg++ });
  return steps;
}

/** Rough minutes for the Today card: exercise times (et, seconds) + reading + reviews + word round. */
export function lessonMinutes(L: Lesson): number {
  const s = L.exercises.reduce((n, e) => n + (e.et ?? 20), 0)
    + L.chapters.length * 90 + L.newWords.length * 15 + CONFIG.lessonReviews.max * 20;
  return Math.max(1, Math.round(s / 60));
}

interface Scored { exerciseId: string; attempt: number; grade: FbGrade; ids: string[] }

/** `startAt` (design page only): open at the first step of a kind, e.g. "chapter", "grammar", "vocab", "dessert", "ex-choice". */
export function LessonRunner({ lesson: L, onLeave, onRetry, startAt }: { lesson: Lesson; onLeave: () => void; onRetry: () => void; startAt?: string }) {
  const { t } = useTranslation();
  const { content, state, log, now } = useApp();
  const practice = useMemo(() => state.lessons.get(L.id)?.passed ?? false, [L.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [steps, setSteps] = useState<Step[]>(() => {
    if (practice) return buildSteps(L, []);
    const mix = lessonMix(L, content, state, now());
    return buildSteps(L, mix.words, mix.drills);
  });
  const [pos, setPos] = useState(() => startAt ? Math.max(0, steps.findIndex(s => s.k === startAt || (s.k === 'ex' && 'ex-' + s.e.type === startAt))) : 0);
  const [viewKey, setViewKey] = useState(0);
  const tapApi = useTap();   // the app's one tap bar (2026-12-12)
  const scored = useRef<Scored[]>([]);
  const started = useRef<number | null>(null);
  const finished = useRef(false);
  // the lesson-end numbers as they stood when the lesson opened (none for a practice replay, which grows nothing)
  const [before] = useState(() => (practice ? null : snapshot(content, state)));
  const knownForms = useMemo(() => new Set(content.forms), [content]);
  // the words this lesson is about: underlined in the story (Edvard, 2026-12-12); other words can still be tapped
  const focus = useMemo(() => new Set([...L.newWords, ...L.hiddenWords]), [L]);

  const step = steps[pos];
  const next = () => { if (SHEET_STEPS.has(step.k)) layAside(); stopSpeech(); tapApi?.close(); setPos(p => Math.min(p + 1, steps.length - 1)); setViewKey(k => k + 1); scrollTop(); };
  // A wrong exercise comes back at the end of its part. A word card answered "Igen" comes back after the next three
  // cards (the three-card rule, Edvard, 2026-12-12), or at the end of the part if fewer are left.
  const requeue = (s: Step & { attempt: number }, card = false) => {
    if (s.attempt >= CONFIG.maxAttempts) return;
    setSteps(prev => {
      let last = pos;
      for (let i = pos + 1; i < prev.length; i++) if (prev[i].seg === s.seg) last = i;
      if (card) last = Math.min(last, pos + CONFIG.lockAhead);
      const copy = [...prev];
      copy.splice(last + 1, 0, { ...s, attempt: s.attempt + 1 } as Step);
      return copy;
    });
  };

  const start = async () => {
    started.current = now();
    await log([{ type: 'lesson-start', lessonId: L.id, practice }]);
    next();
  };

  // the first-try results, each with its task's weight (1 unless the lesson file says 2 or 3)
  const firstTry = () => scored.current.filter(s => s.attempt === 1)
    .map(s => ({ grade: s.grade, weight: L.exercises.find(x => x.id === s.exerciseId)?.weight ?? 1 }));
  const finish = async () => {
    if (finished.current) return;
    finished.current = true;
    const first = firstTry();
    const right = first.filter(s => s.grade === 'ok').length;
    const minutes = started.current ? Math.round((now() - started.current) / 6000) / 10 : 0;
    await log([{ type: 'lesson-finish', lessonId: L.id, practice, firstTryRight: right, firstTryChecked: first.length, minutes, score: weightedScore(first) }]);
  };

  const progress = pos / Math.max(1, steps.length - 1);
  const top = <TopBar title={`${L.id} · ${L.theme}`} progress={progress} onLeave={() => { stopSpeech(); onLeave(); }} />;

  let body: React.ReactNode = null;
  switch (step.k) {
    case 'scene':
      body = (
        <>
          <h1>{L.theme}</h1>
          {practice && <div className="infobox">{t('lesson.practice')}</div>}
          {L.scene && <div className="scene">{L.scene}</div>}
          {L.status !== 'done' && <p className="muted">{t('lesson.draft')}</p>}
          <button type="button" className="primary" onClick={() => void start()}>{t('lesson.start')}</button>
        </>
      );
      break;
    case 'previously':
      body = <PreviouslyView lines={L.previously ?? []} onTap={x => tapApi?.tap(x)} onNext={next} />;
      break;
    case 'chapter':
      body = <ChapterView ch={step.ch} n={step.n} lessonId={L.id} focus={focus} onTap={x => tapApi?.tap(x)} onNext={next} />;
      break;
    case 'grammar':
      body = (
        <>
          <h2>{t('lesson.grammar')}</h2>
          {L.grammar.map(g => <GrammarView key={g.id} g={g} part={step.part} skip={step.skip} />)}
          {step.part === 1 && L.specials.map(n => <NoteBox key={n.id} n={n} />)}
          <button type="button" className="primary" onClick={next}>{t('common.continue')}</button>
        </>
      );
      break;
    case 'ex':
      body = (
        <ExerciseView key={viewKey} e={step.e} attempt={step.attempt} knownForms={knownForms}
          onAnswer={async out => {
            const evs = await log(exerciseEvents(L.id, step.e, out, content, practice, (id, card) => (state.words.get(id)?.[card]?.reps ?? 0) > 0));
            if (step.e.checked) scored.current.push({ exerciseId: step.e.id, attempt: step.attempt, grade: out.grade, ids: evs.map(e => e.id) });
            return evs;
          }}
          onOverride={async evs => {
            await log(evs.filter(e => e.type === 'answer' || e.type === 'exercise').map(e => ({ type: 'override' as const, target: e.id })));
            const s = scored.current.find(x => x.ids.includes(evs[0]?.id)); if (s) s.grade = evs.some(e => 'hint' in e && e.hint) ? 'almost' : 'ok';   // with a clue: Svårt at best
          }}
          onUndo={async evs => {
            await log(evs.map(e => ({ type: 'undo' as const, target: e.id })));
            scored.current = scored.current.filter(x => !x.ids.includes(evs[0]?.id));
            setViewKey(k => k + 1);
          }}
          onNext={(grade, overridden) => { if (grade === 'wrong' && !overridden) requeue(step); next(); }}
          onSkip={next}
          onSaid={async () => {   // a spoken line, self-reported: counts for the Speaking spoke only (no word memory, no pass mark)
            await log([{ type: 'exercise', lessonId: L.id, exerciseId: step.e.id, attempt: step.attempt, grade: 'ok', result: 'said', practice }]);
            next();
          }}
        />
      );
      break;
    case 'review-intro':
      body = <><h2>{t('lesson.reviewTitle')}</h2><p>{t('lesson.reviewIntro')}</p><button type="button" className="primary" onClick={next}>{t('common.start')}</button></>;
      break;
    case 'review': {
      const w = content.words[step.item.wordId];
      body = step.item.card === 'recognise'
        ? <RevealCard key={viewKey} word={w} note={state.words.get(w.id)?.note} attempt={step.attempt} onRate={async r => {
            await log([{ type: 'answer', wordId: w.id, card: 'recognise', rating: r, source: 'self', where: 'review', lessonId: L.id, practice }]);
            if (r === 1) requeue(step, true);
            next();
          }} />
        : <ProduceCard key={viewKey} wordId={w.id} where="review" lessonId={L.id} practice={practice}
            onNext={wrong => { if (wrong) requeue(step, true); next(); }}
            onUndone={() => setViewKey(k => k + 1)} />;   // "Ångra" in a lesson's writing review too (Edvard, 2026-12-12)
      if (step.attempt > 1) body = <><div className="kind">{t('ex.again')}</div>{body}</>;
      break;
    }
    case 'drill':
      body = <DrillView key={viewKey} drill={step.drill} where="review" lessonId={L.id} practice={practice} onNext={next} onUndone={() => setViewKey(k => k + 1)} />;
      break;
    case 'vocab-intro':
      body = <><h2>{t('lesson.vocabTitle')}</h2><p>{t('lesson.vocabIntro')}</p><button type="button" className="primary" onClick={next}>{t('common.start')}</button></>;
      break;
    case 'vocab': {
      const w = content.words[step.wordId];
      body = (
        <>
          <h2 className="kind">{t('lesson.word')}{step.attempt > 1 ? ` · ${t('ex.again')}` : ''}</h2>
          <RevealCard key={viewKey} word={w} note={state.words.get(w.id)?.note} attempt={step.attempt} onRate={async (r: Rating) => {
            await log([{ type: 'answer', wordId: w.id, card: 'recognise', rating: r, source: 'self', where: 'lesson', lessonId: L.id, practice }]);
            if (r === 1) requeue(step, true);
            next();
          }} />
        </>
      );
      break;
    }
    case 'dessert':
      body = (
        <>
          <h2 className="center">{t('lesson.dessert')}</h2>
          <div className="dessert">{L.dessert!.title && <><b><Rich text={L.dessert!.title} /></b><br /></>}<Rich text={L.dessert!.text} /></div>
          <button type="button" className="primary" onClick={next}>{t('common.continue')}</button>
        </>
      );
      break;
    case 'ending':
      body = (
        <>
          <StoryLines lines={L.ending ?? []} lessonId={L.id} focus={focus} onTap={x => tapApi?.tap(x)} />
          <button type="button" className="primary" onClick={next}>{t('common.continue')}</button>
        </>
      );
      break;
    case 'end':
      // scored is final when the end step renders (the step change itself causes this render)
      // eslint-disable-next-line react/refs
      body = <EndStep lesson={L} practice={practice} first={firstTry()} before={before} after={snapshot(content, state)} onFinish={finish} onLeave={onLeave} onRetry={onRetry} />;
      break;
  }

  return (
    <main>
      <TapScope lessonId={L.id}>
        {top}
        {SHEET_STEPS.has(step.k) ? <div className="pile"><div key={viewKey} className="sheet">{body}</div></div> : body}
      </TapScope>
    </main>
  );
}

/** "Tidigare…" (D3, Edvard 2026-12-12): up to three lines from earlier lessons, narration and dialogue, read aloud once
 *  at the start (narration with the Swedish voice); skip any time. */
function PreviouslyView({ lines, onTap, onNext }: { lines: (Line & { lessonId: string })[]; onTap: (t: Tapped) => void; onNext: () => void }) {
  const { t } = useTranslation();
  const play = useCallback(() => {
    let i = 0;
    const go = () => {
      if (i >= lines.length) return;
      const l = lines[i++];
      if (l.action) say(l.action, { lang: 'sv', onEnd: go }); else say(l.it ?? '', { onEnd: go });
    };
    go();
  }, [lines]);
  useEffect(() => { play(); return () => stopSpeech(); }, [play]);
  return (
    <>
      <h2>{t('lesson.previously')}</h2>
      <p className="muted">{t('lesson.previouslyHint')}</p>
      <div className="previously"><StoryLines lines={lines} lessonId={lines[0]?.lessonId ?? ''} focus={new Set()} onTap={onTap} /></div>
      <div className="row">
        <button type="button" onClick={play}>{t('lesson.playAgain')}</button>
        <button type="button" className="primary" onClick={onNext}>{t('common.continue')}</button>
      </div>
    </>
  );
}

/** A part of a line, with today's grammar (F3) wrapped in .gm; `off` = where the part starts in the line. */
function withGrammar(text: string, off: number, gm?: [number, number][]): React.ReactNode {
  if (!gm?.length) return text;
  const out: React.ReactNode[] = [];
  let i = 0;
  for (const [a, b] of gm) {
    const s = Math.max(a - off, i), e = Math.min(b - off, text.length);
    if (e <= s) continue;
    if (s > i) out.push(text.slice(i, s));
    out.push(<span key={s} className="gm">{text.slice(s, e)}</span>);
    i = e;
  }
  if (i === 0) return text;
  if (i < text.length) out.push(text.slice(i));
  return out;
}

/** Story lines: speaker, audio, tappable words, today's grammar marked, Ordagrant and the Swedish on demand. Also used by Arkiv.
 *  Layout (Edvard, 2026-12-14): one grid; the first column holds the speaker's name as the play button
 *  (a box like the sv button, ▶ under the name), the second the Italian, the third the sv button; narration across the
 *  whole width. Stacked when the column is narrow (style.css). A short Italian narration line (Edvard, 2026-12-26) has no
 *  speaker: only ▶ in the first column, and the narration's dark grey. */
export function StoryLines({ lines, lessonId, focus, onTap }: { lines: Line[]; lessonId: string; focus: Set<string>; onTap: (t: Tapped) => void }) {
  const { t } = useTranslation();
  const { content, settings } = useApp();
  const marked = (g: string) => (content.glossary[g]?.ids ?? []).some(id => focus.has(id));
  const [showSv, setShowSv] = useState<Set<string>>(new Set());
  return (
    <div className="storywrap"><div className="story">
      {lines.map(l => l.action ? <p key={l.id} className="action">{l.action}</p> : (
        <div key={l.id} id={`line-${l.id}`} className={l.who ? 'line' : 'line nar'}>
          <button type="button" className="who speak play" aria-label={`${t('common.listen')}: ${l.who ?? t('lesson.narrator')}`} onClick={() => say(l.it!)}>
            {l.who && <span className="nm">{l.who}</span>}<span className="pl" aria-hidden="true">▶</span>
          </button>
          <div className="txt">
            <div className="it" lang="it">
              {(() => {
                let off = 0;
                return (l.parts ?? [{ t: l.it! }]).map((p, i) => {
                  const at = off; off += p.t.length;
                  const text = withGrammar(p.t, at, l.gm);
                  return p.g
                    ? <span key={i} className={marked(p.g) ? 'w' : 'w plain'} role="button" tabIndex={0} onClick={() => onTap({ key: p.g!, text: p.t, lessonId })}
                        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap({ key: p.g!, text: p.t, lessonId }); } }}>{text}</span>
                    : <span key={i}>{text}</span>;
                });
              })()}
            </div>
            {settings.showCl && l.cl && <div className="cl">{l.cl}</div>}
            {showSv.has(l.id) && <div className="sv">{l.sv}</div>}
          </div>
          <span className="btns">
            <button type="button" className="small" aria-pressed={showSv.has(l.id)} aria-label={t('lesson.showSv')}
              onClick={() => setShowSv(s => { const n = new Set(s); if (n.has(l.id)) n.delete(l.id); else n.add(l.id); return n; })}>sv</button>
          </span>
        </div>
      ))}
    </div></div>
  );
}

/** The emblem in the ornament above each chapter. One for all lessons for now; later perhaps one per region,
 *  an easter egg for the map of Italy (Edvard, 2026-12-14; memory/todo.md). */
export const CHAPTER_EMBLEM = '❦';

/** A chapter's heading in the book style (Edvard, 2026-12-14): an ornament, "Capitolo n" and the title, centred. Also used by Arkiv. */
export function ChapterHead({ n, title, emblem = CHAPTER_EMBLEM }: { n: number; title: string; emblem?: string }) {
  const { t } = useTranslation();
  return (
    <>
      <div className="ornament" aria-hidden="true"><span>{emblem}</span></div>
      <div className="chapno" lang="it">{t('lesson.chapterNo', { n })}</div>
      <h2 className="chaptitle">{title}</h2>
    </>
  );
}

function ChapterView({ ch, n, lessonId, focus, onTap, onNext }: { ch: Chapter; n: number; lessonId: string; focus: Set<string>; onTap: (t: Tapped) => void; onNext: () => void }) {
  const { t } = useTranslation();
  const { settings, setSettings } = useApp();
  return (
    <>
      <ChapterHead n={n} title={ch.title} />
      <div className="chaphead">
        <p className="muted">{t('lesson.tapHint')}</p>
        {ch.lines.some(l => l.cl) && (
          <button type="button" className="small" aria-pressed={settings.showCl} onClick={() => void setSettings({ showCl: !settings.showCl })}>{t('lesson.cl')}</button>
        )}
      </div>
      {ch.lines.some(l => l.gm?.length) && <p className="muted">{t('lesson.gmHint')}</p>}
      <StoryLines lines={ch.lines} lessonId={lessonId} focus={focus} onTap={onTap} />
      {ch.notes.length > 0 && <><h3>{t('lesson.goodToKnow')}</h3>{ch.notes.map(note => <NoteBox key={note.id} n={note} />)}</>}
      <button type="button" className="primary" onClick={onNext}>{t('common.continue')}</button>
    </>
  );
}

interface Answered { grade: FbGrade; result: string; given?: string; feedback?: string; notes: Exercise['notes']; evs: AppEvent[] }

function ExerciseView({ e, attempt, knownForms, onAnswer, onOverride, onUndo, onNext, onSkip, onSaid }: {
  e: Exercise; attempt: number; knownForms: Set<string>;
  onAnswer: (o: ExerciseOutcome) => Promise<AppEvent[]>;
  onOverride: (evs: AppEvent[]) => Promise<void>;
  onUndo: (evs: AppEvent[]) => Promise<void>;
  onNext: (grade: FbGrade, overridden: boolean) => void;
  onSkip: () => void;
  onSaid: () => void;
}) {
  const { t } = useTranslation();
  const [opts] = useState(() => shuffle(e.options.map((o, i) => ({ ...o, i }))));
  const [chosen, setChosen] = useState<number | null>(null);
  const [answered, setAnswered] = useState<Answered | null>(null);
  const [overridden, setOverridden] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const busy = useRef(false);

  const answer = async (grade: FbGrade, result: string, given: string | undefined, feedback: string | undefined, notes: Exercise['notes'], blanks?: BlankOutcome[], hint = 0) => {
    if (busy.current) return; busy.current = true;
    const evs = await onAnswer({ grade, attempt, result, given, blanks, hint });
    setAnswered({ grade, result, given, feedback, notes, evs });
  };

  const kind = <h2 className="kind">{t(`ex.kind.${e.type}`)}{attempt > 1 ? ` · ${t('ex.again')}` : ''}</h2>;
  const label = (a: Answered) => a.grade === 'dont-know' ? t('ex.hereIsAnswer') : (LABELS[a.result as Result] ?? (a.grade === 'ok' ? LABELS.exact : LABELS.wrong));
  const fb = answered && (
    <Feedback grade={answered.grade} result={answered.result} label={label(answered)} overridden={overridden}
      answer={answered.grade === 'ok' && answered.result === 'exact' && e.type !== 'gap' ? null : e.correct} given={answered.given}
      feedback={answered.feedback}
      onOverride={async () => { setOverridden(true); await onOverride(answered.evs); }}
      onUndo={() => void onUndo(answered.evs)}
      onNext={() => onNext(answered.grade, overridden)}>
      {answered.notes.length > 0 && (answered.grade === 'ok'
        ? <details><summary>{t('lesson.goodToKnow')}</summary>{answered.notes.map(n => <NoteBox key={n.id} n={n} />)}</details>
        : answered.notes.map(n => <NoteBox key={n.id} n={n} />))}
    </Feedback>
  );

  if (e.type === 'choice' || e.type === 'gap') {
    const right = e.options.find(o => o.correct);
    return (
      <>
        {kind}
        {e.prompt && <p className="prompt">{e.prompt}</p>}
        {e.context && <p className="muted">{e.context}</p>}
        {e.it && (e.type === 'gap'
          ? <p className="gapline" lang="it">{e.it.split('___').map((p, i, arr) => <span key={i}>{p}{i < arr.length - 1 && <span className="blank" aria-label={t('ex.gap')} />}</span>)}</p>
          : <p className="gapline" lang="it">{e.it}</p>)}
        {opts.map(o => {
          const isRight = answered && o.correct, isWrong = answered && chosen === o.i && !o.correct;
          return (
            <button type="button" key={o.i} lang="it" disabled={!!answered} className={`opt${isRight ? ' right' : ''}${isWrong ? ' chosen-wrong' : ''}`}
              aria-label={isRight ? `${o.it} – ${t('ex.rightAnswer')}` : isWrong ? `${o.it} – ${t('ex.yourWrong')}` : undefined}
              onClick={() => { setChosen(o.i); void answer(o.correct ? 'ok' : 'wrong', o.correct ? 'exact' : 'wrong', o.it, o.feedback, [...o.notes, ...e.notes]); }}>
              {isRight && <Check />}{isWrong && <Cross />}{o.it}
            </button>
          );
        })}
        {!right && <p className="muted">{t('ex.noRightOption')}</p>}
        {fb}
      </>
    );
  }
  if (e.type === 'translate' || e.type === 'dictation') {
    return (
      <>
        {kind}
        {e.type === 'translate'
          ? <><p className="prompt">{e.sv}</p>{e.hint && <p className="muted"><Rich text={e.hint} /></p>}</>
          : <div className="row"><PlayButton text={e.it ?? ''} /><PlayButton text={e.it ?? ''} slow /></div>}
        <TypedAnswer disabled={!!answered} emptyMessage={LABELS.empty} hints={typedHints(e.it ?? '')}
          onSubmit={(text, hint) => {
            const r = withHint(checkTyped(text, e, knownForms), hint);
            if (r.grade === 'empty') return false;
            void answer(r.grade, r.result, text, r.error?.feedback, [...((r.error as { notes?: Exercise['notes'] })?.notes ?? []), ...e.notes], undefined, hint);
            return true;
          }}
          onDontKnow={text => void answer('dont-know', 'dont-know', text, undefined, e.notes)} />
        {fb}
        <AutoSay text={e.type === 'dictation' ? e.it : null} />
      </>
    );
  }
  if (e.type === 'verb-grid' && e.grid) {
    return (
      <>
        {kind}
        <GridAnswer grid={e.grid} e={e} knownForms={knownForms} disabled={!!answered}
          onSubmit={blanks => {
            const grade = gridGrade(blanks);
            const worst = blanks.find(b => b.grade === grade)!;
            const fbText = blanks.map(b => e.common_errors.find(c => c.it.toLowerCase() === b.given.trim().toLowerCase())?.feedback).find(Boolean);
            void answer(grade, worst.result, blanks.map(b => b.given).join(', '), fbText, e.notes, blanks);
          }}
          onDontKnow={() => void answer('dont-know', 'dont-know', undefined, undefined, e.notes)} />
        {fb}
      </>
    );
  }
  // speak: speech recognition is postponed (Edvard, 2026-12-10); listen and repeat, self-reported, no FSRS
  return (
    <>
      {kind}
      <p className="prompt">{e.sv}</p>
      {(e.mode === 'repeat' || revealed) ? (
        <>
          <p className="big" lang="it">{e.it}</p>
          <div className="row"><PlayButton text={e.it ?? ''} /></div>
          <p className="muted">{t('ex.speakHint')}</p>
          <div className="row"><button type="button" onClick={onSkip}>{t('ex.skip')}</button><button type="button" className="solid" onClick={onSaid}>{t('ex.said')}</button></div>
        </>
      ) : (
        <>
          <p className="muted">{t('ex.speakRecall')}</p>
          <button type="button" className="primary" onClick={() => { setRevealed(true); say(e.it ?? ''); }}>{t('ex.showAnswer')}</button>
          <div className="row"><button type="button" onClick={onSkip}>{t('ex.skipCantSpeak')}</button></div>
        </>
      )}
      <AutoSay text={e.mode === 'repeat' ? e.it : null} />
    </>
  );
}

/** Says the text once when it appears (an effect, not a side effect during render: React may render twice). */
function AutoSay({ text }: { text: string | null }) {
  useEffect(() => {
    if (!text) return;
    const id = setTimeout(() => say(text), 0);
    return () => clearTimeout(id);
  }, [text]);
  return null;
}

/** The end of a lesson: logs the result once, then shows the back of the book cover. */
function EndStep({ lesson: L, practice, first, before, after, onFinish, onLeave, onRetry }: {
  lesson: Lesson; practice: boolean; first: { grade: string; weight: number }[];
  before: ReturnType<typeof snapshot> | null; after: ReturnType<typeof snapshot>;
  onFinish: () => Promise<void>; onLeave: () => void; onRetry: () => void;
}) {
  const { t } = useTranslation();
  // Log the result once when the end screen appears (onFinish itself also guards against a second call).
  useEffect(() => { void onFinish(); }, [onFinish]);
  const score = weightedScore(first);
  const n = /^L(\d+)$/.exec(L.id)?.[1];
  const label = bookInfo(L.id)?.label ?? (n ? t('book.lesson', { n: Number(n) }) : L.id);
  return (
    <>
      <h2>{t('lesson.done')}</h2>
      <EndBack lessonId={L.id} label={label} title={L.theme} practice={practice} score={score}
        right={first.filter(s => s.grade === 'ok').length} total={first.length} pass={score >= CONFIG.passMark}
        before={before} after={after} onClose={onLeave} onRetry={onRetry} />
    </>
  );
}
