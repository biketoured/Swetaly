// One lesson, step by step (docs/architecture.md §4, the flow tested in tools/learner-test/):
// scene → chapter → grammar part → exercises (per chapter) → old words and grammar due (5 in all) → word round
// → dessert → end (score, pass at 60%, "Gör om lektionen").
// Every answer is logged at once, so leaving in the middle keeps what was answered.
// A replay of a passed lesson is practice: logged with practice=true, never fed to FSRS (Edvard, 2026-12-10).
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Chapter, Drill, Exercise, Lesson } from '../content/types';
import type { AppEvent, Rating } from '../engine/events';
import { checkTyped, LABELS, type Result } from '../engine/answer';
import { exerciseEvents, gridGrade, type BlankOutcome, type ExerciseOutcome } from '../engine/grade';
import { lessonMix, passes, type ReviewItem } from '../engine/queues';
import { CONFIG } from '../engine/config';
import { useApp } from './AppContext';
import { Feedback, GridAnswer, RevealCard, TypedAnswer, type FbGrade } from './answering';
import { GrammarView, NoteBox, PlayButton, Rich, SpeakerIcon, TopBar } from './parts';
import { DrillView } from './DrillView';
import { TapBar, type Tapped } from './TapBar';
import { say, stopSpeech } from './speech';

type Step =
  | { k: 'scene'; seg: number }
  | { k: 'chapter'; ch: Chapter; seg: number }
  | { k: 'grammar'; part: number; skip: Set<string>; seg: number }
  | { k: 'ex'; e: Exercise; attempt: number; seg: number }
  | { k: 'review-intro'; seg: number }
  | { k: 'review'; item: ReviewItem; attempt: number; seg: number }
  | { k: 'drill'; drill: Drill; seg: number }
  | { k: 'vocab-intro'; seg: number }
  | { k: 'vocab'; wordId: string; attempt: number; seg: number }
  | { k: 'dessert'; seg: number }
  | { k: 'end'; seg: number };

const SUPPORTED = new Set(['choice', 'gap', 'translate', 'dictation', 'speak', 'verb-grid']);

export function buildSteps(L: Lesson, reviews: ReviewItem[], drills: Drill[] = []): Step[] {
  const steps: Step[] = [];
  let seg = 0;
  steps.push({ k: 'scene', seg: seg++ });
  const chIds = new Set(L.chapters.map(c => c.id));
  L.chapters.forEach((ch, i) => {
    steps.push({ k: 'chapter', ch, seg });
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

export function LessonRunner({ lesson: L, onLeave, onRetry }: { lesson: Lesson; onLeave: () => void; onRetry: () => void }) {
  const { t } = useTranslation();
  const { content, state, log, now } = useApp();
  const practice = useMemo(() => state.lessons.get(L.id)?.passed ?? false, [L.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [steps, setSteps] = useState<Step[]>(() => {
    if (practice) return buildSteps(L, []);
    const mix = lessonMix(L, content, state, now());
    return buildSteps(L, mix.words, mix.drills);
  });
  const [pos, setPos] = useState(0);
  const [viewKey, setViewKey] = useState(0);
  const [tapped, setTapped] = useState<Tapped | null>(null);
  const scored = useRef<Scored[]>([]);
  const started = useRef<number | null>(null);
  const finished = useRef(false);
  const knownForms = useMemo(() => new Set(content.forms), [content]);

  const step = steps[pos];
  const next = () => { stopSpeech(); setTapped(null); setPos(p => Math.min(p + 1, steps.length - 1)); setViewKey(k => k + 1); window.scrollTo?.(0, 0); };
  const requeue = (s: Step & { attempt: number }) => {
    if (s.attempt >= CONFIG.maxAttempts) return;
    setSteps(prev => {
      let last = pos;
      for (let i = pos + 1; i < prev.length; i++) if (prev[i].seg === s.seg) last = i;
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

  const finish = async () => {
    if (finished.current) return;
    finished.current = true;
    const first = scored.current.filter(s => s.attempt === 1);
    const right = first.filter(s => s.grade === 'ok').length;
    const minutes = started.current ? Math.round((now() - started.current) / 6000) / 10 : 0;
    await log([{ type: 'lesson-finish', lessonId: L.id, practice, firstTryRight: right, firstTryChecked: first.length, minutes }]);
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
    case 'chapter':
      body = <ChapterView ch={step.ch} lessonId={L.id} onTap={setTapped} onNext={next} />;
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
            const s = scored.current.find(x => x.ids.includes(evs[0]?.id)); if (s) s.grade = 'ok';
          }}
          onUndo={async evs => {
            await log(evs.map(e => ({ type: 'undo' as const, target: e.id })));
            scored.current = scored.current.filter(x => !x.ids.includes(evs[0]?.id));
            setViewKey(k => k + 1);
          }}
          onNext={(grade, overridden) => { if (grade === 'wrong' && !overridden) requeue(step); next(); }}
          onSkip={next}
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
            if (r === 1) requeue(step);
            next();
          }} />
        : <ProduceReview key={viewKey} wordId={w.id} attempt={step.attempt} knownForms={knownForms} lessonId={L.id} practice={practice}
            onNext={wrong => { if (wrong) requeue(step); next(); }} />;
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
          <div className="kind">{t('lesson.word')}{step.attempt > 1 ? ` · ${t('ex.again')}` : ''}</div>
          <RevealCard key={viewKey} word={w} note={state.words.get(w.id)?.note} attempt={step.attempt} onRate={async (r: Rating) => {
            await log([{ type: 'answer', wordId: w.id, card: 'recognise', rating: r, source: 'self', where: 'lesson', lessonId: L.id, practice }]);
            if (r === 1) requeue(step);
            next();
          }} />
        </>
      );
      break;
    }
    case 'dessert':
      body = (
        <>
          <h2>{t('lesson.dessert')}</h2>
          <div className="dessert">{L.dessert!.title && <><b><Rich text={L.dessert!.title} /></b><br /></>}<Rich text={L.dessert!.text} /></div>
          <button type="button" className="primary" onClick={next}>{t('common.continue')}</button>
        </>
      );
      break;
    case 'end':
      // scored is final when the end step renders (the step change itself causes this render)
      // eslint-disable-next-line react/refs
      body = <EndView practice={practice} scored={scored.current} onFinish={finish} onLeave={onLeave} onRetry={onRetry} />;
      break;
  }

  return (
    <main>
      {top}
      {body}
      <TapBar tapped={tapped} onClose={() => setTapped(null)} />
    </main>
  );
}

function ChapterView({ ch, lessonId, onTap, onNext }: { ch: Chapter; lessonId: string; onTap: (t: Tapped) => void; onNext: () => void }) {
  const { t } = useTranslation();
  const [showSv, setShowSv] = useState<Set<string>>(new Set());
  const [playing, setPlaying] = useState<number | null>(null);
  const playingRef = useRef(false);
  const lines = ch.lines.filter(l => l.it);
  const playAll = () => {
    if (playingRef.current) { playingRef.current = false; stopSpeech(); setPlaying(null); return; }
    playingRef.current = true;
    const stepTo = (i: number) => {
      if (!playingRef.current || i >= lines.length) { playingRef.current = false; setPlaying(null); return; }
      setPlaying(i);
      document.getElementById(`line-${lines[i].id}`)?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
      say(lines[i].it!, { onEnd: () => setTimeout(() => stepTo(i + 1), 350) });
    };
    stepTo(0);
  };
  return (
    <>
      <h2>{ch.title}</h2>
      <div className="row" style={{ marginTop: 0 }}><button type="button" onClick={playAll}>{playing !== null ? `■ ${t('lesson.stop')}` : <><SpeakerIcon /> {t('lesson.readAll')}</>}</button></div>
      <p className="muted">{t('lesson.tapHint')}</p>
      {ch.lines.map(l => l.action ? <p key={l.id} className="action">{l.action}</p> : (
        <div key={l.id} id={`line-${l.id}`} className={`line${playing !== null && lines[playing]?.id === l.id ? ' playing' : ''}`}>
          <div className="head">
            <span className="who">{l.who}</span>
            <PlayButton text={l.it!} />
            <button type="button" className="small" aria-pressed={showSv.has(l.id)} aria-label={t('lesson.showSv')}
              onClick={() => setShowSv(s => { const n = new Set(s); if (n.has(l.id)) n.delete(l.id); else n.add(l.id); return n; })}>sv</button>
          </div>
          <div className="it" lang="it">
            {(l.parts ?? [{ t: l.it! }]).map((p, i) => p.g
              ? <span key={i} className="w" role="button" tabIndex={0} onClick={() => onTap({ key: p.g!, text: p.t, lessonId })}
                  onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap({ key: p.g!, text: p.t, lessonId }); } }}>{p.t}</span>
              : <span key={i}>{p.t}</span>)}
          </div>
          {showSv.has(l.id) && <div className="sv">{l.sv}</div>}
        </div>
      ))}
      {ch.notes.length > 0 && <><h3>{t('lesson.goodToKnow')}</h3>{ch.notes.map(n => <NoteBox key={n.id} n={n} />)}</>}
      <button type="button" className="primary" onClick={onNext}>{t('common.continue')}</button>
    </>
  );
}

function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

interface Answered { grade: FbGrade; result: string; given?: string; feedback?: string; notes: Exercise['notes']; evs: AppEvent[] }

function ExerciseView({ e, attempt, knownForms, onAnswer, onOverride, onUndo, onNext, onSkip }: {
  e: Exercise; attempt: number; knownForms: Set<string>;
  onAnswer: (o: ExerciseOutcome) => Promise<AppEvent[]>;
  onOverride: (evs: AppEvent[]) => Promise<void>;
  onUndo: (evs: AppEvent[]) => Promise<void>;
  onNext: (grade: FbGrade, overridden: boolean) => void;
  onSkip: () => void;
}) {
  const { t } = useTranslation();
  const [opts] = useState(() => shuffle(e.options.map((o, i) => ({ ...o, i }))));
  const [chosen, setChosen] = useState<number | null>(null);
  const [answered, setAnswered] = useState<Answered | null>(null);
  const [overridden, setOverridden] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const busy = useRef(false);

  const answer = async (grade: FbGrade, result: string, given: string | undefined, feedback: string | undefined, notes: Exercise['notes'], blanks?: BlankOutcome[]) => {
    if (busy.current) return; busy.current = true;
    const evs = await onAnswer({ grade, attempt, result, given, blanks });
    setAnswered({ grade, result, given, feedback, notes, evs });
  };

  const kind = <div className="kind">{t(`ex.kind.${e.type}`)}{attempt > 1 ? ` · ${t('ex.again')}` : ''}</div>;
  const label = (a: Answered) => a.grade === 'dont-know' ? t('ex.hereIsAnswer') : (LABELS[a.result as Result] ?? (a.grade === 'ok' ? LABELS.exact : LABELS.wrong));
  const fb = answered && (
    <Feedback grade={answered.grade} result={answered.result} label={label(answered)} overridden={overridden}
      answer={answered.grade === 'ok' && answered.result === 'exact' && e.type !== 'gap' ? null : e.correct}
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
              {isRight && <span className="mark" aria-hidden="true">✓ </span>}{isWrong && <span className="mark" aria-hidden="true">✗ </span>}{o.it}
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
        <TypedAnswer disabled={!!answered} emptyMessage={LABELS.empty}
          onSubmit={text => {
            const r = checkTyped(text, e, knownForms);
            if (r.grade === 'empty') return false;
            void answer(r.grade, r.result, text, r.error?.feedback, [...((r.error as { notes?: Exercise['notes'] })?.notes ?? []), ...e.notes]);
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
          <div className="row"><button type="button" onClick={onSkip}>{t('ex.skip')}</button><button type="button" className="solid" onClick={onSkip}>{t('ex.said')}</button></div>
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

/** A known word reviewed in production: Swedish → type the Italian (checked by the app). */
function ProduceReview({ wordId, knownForms, lessonId, practice, onNext }: {
  wordId: string; attempt?: number; knownForms: Set<string>; lessonId: string; practice: boolean; onNext: (wrong: boolean) => void;
}) {
  const { t } = useTranslation();
  const { content, log } = useApp();
  const w = content.words[wordId];
  const [res, setRes] = useState<{ grade: FbGrade; result: string; evs: AppEvent[] } | null>(null);
  const [overridden, setOverridden] = useState(false);
  const item = { it: w.it, accept: w.forms };
  const submit = async (text: string, dontKnow: boolean) => {
    if (dontKnow) {
      const evs = await log([{ type: 'dont-know', wordId, card: 'produce', where: 'review', lessonId, practice }]);
      setRes({ grade: 'dont-know', result: 'dont-know', evs });
      return;
    }
    const r = checkTyped(text, item, knownForms);
    const rating: Rating = r.grade === 'ok' ? 3 : r.grade === 'almost' ? 2 : 1;
    const evs = await log([{ type: 'answer', wordId, card: 'produce', rating, source: 'auto', where: 'review', lessonId, practice, result: r.result, given: text }]);
    setRes({ grade: r.grade as FbGrade, result: r.result, evs });
  };
  return (
    <>
      <div className="kind">{t('ex.kind.produce')}</div>
      <p className="prompt"><Rich text={w.sv} /></p>
      <TypedAnswer disabled={!!res} emptyMessage={LABELS.empty}
        onSubmit={text => { if (!text.trim()) return false; void submit(text, false); return true; }}
        onDontKnow={text => void submit(text, true)} />
      {res && (
        <Feedback grade={res.grade} result={res.result} label={res.grade === 'dont-know' ? t('ex.hereIsAnswer') : LABELS[res.result as Result] ?? ''} answer={w.it}
          overridden={overridden}
          onOverride={async () => { setOverridden(true); await log(res.evs.map(e => ({ type: 'override' as const, target: e.id }))); }}
          onNext={() => onNext(res.grade === 'wrong' && !overridden)} />
      )}
    </>
  );
}

function EndView({ practice, scored, onFinish, onLeave, onRetry }: { practice: boolean; scored: Scored[]; onFinish: () => Promise<void>; onLeave: () => void; onRetry: () => void }) {
  const { t } = useTranslation();
  // Log the result once when the end screen appears (onFinish itself also guards against a second call).
  useEffect(() => { void onFinish(); }, [onFinish]);
  const first = scored.filter(s => s.attempt === 1);
  const right = first.filter(s => s.grade === 'ok').length;
  const pass = passes(right, first.length);
  const pct = first.length ? Math.round((100 * right) / first.length) : 100;
  return (
    <>
      <h2>{t('lesson.done')}</h2>
      <p>{t('lesson.score', { right, total: first.length, pct })}</p>
      {practice ? <div className="infobox">{t('lesson.practiceDone')}</div>
        : pass ? <div className="infobox ok">✓ {t('lesson.passed')}</div>
        : <div className="infobox warn">{t('lesson.notPassed', { pct: Math.round(CONFIG.passMark * 100) })}</div>}
      {!practice && !pass && <button type="button" className="primary" onClick={onRetry}>{t('lesson.retry')}</button>}
      <button type="button" className={!practice && !pass ? '' : 'primary'} onClick={onLeave}>{t('lesson.toLessons')}</button>
    </>
  );
}
