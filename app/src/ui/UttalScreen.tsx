// The Uttalsdojo (Edvard, 2026-12-17; plan in proposals/italian-sounds.md). One phonetic letter per lesson, in the
// lessons' style and in four steps: the sound and how mouth and tongue make it; where else it occurs (Swedish, English,
// other languages); the words to hear and repeat; then an Anki-style test, one word at a time. A word's score is the
// average of the voice rating (the phone's speech recognition, only after a yes) and the learner's own Svårt / Bra /
// Lätt. A lesson at 80 or more is done for good; below that it shows "Öva igen" (engine/uttal.ts, CONFIG.uttal).
// No "Ångra" here, as in the grammar dojo.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from './AppContext';
import type { UttalLesson } from '../content/types';
import { CONFIG } from '../engine/config';
import { heardRight, lessonScore, openUttal, TRIES, uttalStatus, voiceScore, wordScore } from '../engine/uttal';
import { PlayButton, Rich, TopBar } from './parts';
import { listen, recognitionAvailable, say, stopSpeech } from './speech';
import { OvenLine } from './PizzeriaScreen';
import { scrollTop } from './designMode';

type Self = 2 | 3 | 4;
interface Result { it: string; voice: number | null; self: Self; heard?: string }

/** The list of sound lessons, in order; each opens once the one before has been done. */
export function UttalScreen({ go, onBack }: { go: (hash: string) => void; onBack: () => void }) {
  const { t } = useTranslation();
  const { content, state } = useApp();
  const all = content.uttal ?? [];
  const open = new Set(openUttal(content, state).map(l => l.id));
  return (
    <main>
      <TopBar title={t('uttal.name')} onLeave={onBack} />
      <h1>{t('uttal.name')}</h1>
      <p className="muted">{t('uttal.intro')}</p>
      {all.length === 0 && <p className="muted">{t('uttal.none')}</p>}
      {all.map(l => {
        const st = uttalStatus(state, l.id);
        return (
          <button type="button" key={l.id} className="dojorow" disabled={!open.has(l.id)} onClick={() => go(`#/uttal/${l.id}`)}>
            <span className="tile-label"><span className="ipa">[{l.sound}]</span> <Rich text={l.title} speak={false} /></span>
            <span className={st === 'again' ? 'waiting' : 'muted'}>{open.has(l.id) ? t(`uttal.status.${st}`) : t('uttal.locked')}</span>
          </button>
        );
      })}
    </main>
  );
}

/** One sound lesson, from the sound to the score. */
export function UttalRunner({ lesson, onLeave, onRetry }: { lesson: UttalLesson; onLeave: () => void; onRetry: () => void }) {
  const { t } = useTranslation();
  const { settings, setSettings } = useApp();
  const canHear = recognitionAvailable();
  // Fixed when the lesson starts, so answering the question doesn't move the steps.
  const [askFirst] = useState(() => canHear && settings.uttalVoice === 'ask');
  const [step, setStep] = useState(0);
  const [results, setResults] = useState<Result[]>([]);
  const intro = askFirst ? 4 : 3;
  const total = intro + lesson.words.length;
  const next = () => { stopSpeech(); setStep(s => s + 1); scrollTop(); };
  const voiceOn = canHear && settings.uttalVoice === 'on';
  const go = <button type="button" className="primary" onClick={next}>{t('common.continue')}</button>;

  let body;
  if (step === 0) body = (
    <>
      <h2><Rich text={lesson.title} /></h2>
      <p className="ipa big">[{lesson.sound}]</p>
      <p><Rich text={lesson.theory} /></p>
      <h3>{t('uttal.mouth')}</h3>
      <p><Rich text={lesson.mouth} /></p>
      <h3>{t('uttal.spelling')}</h3>
      <p><Rich text={lesson.spelling} /></p>
      {go}
    </>
  );
  else if (step === 1) body = (
    <>
      <h2>{t('uttal.othersTitle')}</h2>
      {lesson.others.map(o => <p key={o.lang}><b>{o.lang}:</b> <Rich text={o.text} /></p>)}
      {go}
    </>
  );
  else if (step === 2) body = <WordList lesson={lesson} next={go} />;
  else if (askFirst && step === 3) body = (
    <>
      <h2>{t('uttal.consentTitle')}</h2>
      <p>{t('uttal.consentText')}</p>
      <p className="muted">{t('uttal.privacy')}</p>
      <button type="button" className="primary" onClick={() => { void setSettings({ uttalVoice: 'on' }); next(); }}>{t('uttal.consentYes')}</button>
      <button type="button" onClick={() => { void setSettings({ uttalVoice: 'off' }); next(); }}>{t('uttal.consentNo')}</button>
    </>
  );
  else if (step < total) {
    const i = step - intro;
    body = <TestCard key={i} w={lesson.words[i]} n={i + 1} total={lesson.words.length} voiceOn={voiceOn}
      onDone={r => { setResults(rs => [...rs, r]); next(); }} />;
  } else body = <UttalEnd lesson={lesson} results={results} onLeave={onLeave} onRetry={onRetry} />;

  return (
    <main className="uttal">
      <TopBar title={t('uttal.name')} progress={Math.min(1, step / total)} onLeave={onLeave} />
      {body}
    </main>
  );
}

/** The words to hear and repeat; the course's words the learner has met are marked. */
function WordList({ lesson, next }: { lesson: UttalLesson; next: ReactNode }) {
  const { t } = useTranslation();
  const { state } = useApp();
  const met = (id?: string) => { const w = id ? state.words.get(id) : undefined; return !!w && (w.metAt !== null || w.knownTag); };
  return (
    <>
      <h2>{t('uttal.wordsTitle')}</h2>
      <p className="muted">{t('uttal.wordsHelp')}</p>
      <ul className="uttalwords">
        {lesson.words.map(w => (
          <li key={w.it}>
            <span className="itw" lang="it">{w.it}</span>
            <PlayButton text={w.it} /><PlayButton text={w.it} slow />
            <span className="sv"><Rich text={w.sv} speak={false} /></span>
            {met(w.word) && <span className="tag done">{t('uttal.known')}</span>}
          </li>
        ))}
      </ul>
      {next}
    </>
  );
}

/** One word: hear it, say it (the phone listens, up to TRIES times), then rate yourself. */
function TestCard({ w, n, total, voiceOn, onDone }: {
  w: UttalLesson['words'][number]; n: number; total: number; voiceOn: boolean; onDone: (r: Result) => void;
}) {
  const { t } = useTranslation();
  const [tries, setTries] = useState(0);
  const [rightAt, setRightAt] = useState<1 | 2 | null>(null);
  const [heard, setHeard] = useState<string | undefined>();
  const [listening, setListening] = useState(false);
  const [nothing, setNothing] = useState(false);
  const [voiceOff, setVoiceOff] = useState<null | 'denied' | 'broken' | 'skipped'>(null);
  // Says the word once when the card appears (an effect: React may render twice).
  useEffect(() => { const id = setTimeout(() => say(w.it), 0); return () => clearTimeout(id); }, [w.it]);
  const useVoice = voiceOn && !voiceOff;
  const voiceDone = !useVoice || rightAt !== null || tries >= TRIES;
  const speak = async () => {
    setListening(true); setNothing(false);
    const h = await listen();
    setListening(false);
    if ('alts' in h) {
      const k = tries + 1;
      setTries(k); setHeard(h.alts[0]);
      if (heardRight(h.alts, w.it)) setRightAt(k === 1 ? 1 : 2);
    } else if (h.error === 'no-speech') setNothing(true);   // doesn't use up a try
    else setVoiceOff(h.error === 'not-allowed' ? 'denied' : 'broken');
  };
  const rate = (self: Self) => onDone({ it: w.it, voice: useVoice ? voiceScore(rightAt) : null, self, ...(heard !== undefined && useVoice ? { heard } : {}) });
  return (
    <div className="reveal">
      <p className="muted">{t('uttal.testOf', { n, total })}</p>
      <p className="big" lang="it">{w.it}</p>
      <p className="prompt"><Rich text={w.sv} speak={false} /></p>
      <div className="row"><PlayButton text={w.it} /><PlayButton text={w.it} slow /></div>
      {!useVoice && <p className="muted">{t('uttal.sayAloud')}</p>}
      {useVoice && !voiceDone && (
        <>
          <button type="button" className="primary" disabled={listening} onClick={() => void speak()}>
            {listening ? t('uttal.listening') : tries ? t('uttal.tryAgain') : t('uttal.speak')}
          </button>
          <button type="button" className="link" onClick={() => setVoiceOff('skipped')}>{t('uttal.skipMic')}</button>
        </>
      )}
      {useVoice && heard !== undefined && (
        <p role="status" className={`infobox ${rightAt ? 'ok' : 'warn'}`}>{rightAt ? '✓ ' : ''}{t('uttal.heard', { text: heard })}</p>
      )}
      {useVoice && nothing && <p role="status" className="muted">{t('uttal.heardNothing')}</p>}
      {voiceOff === 'denied' && <p className="muted">{t('uttal.micDenied')}</p>}
      {voiceOff === 'broken' && <p className="muted">{t('uttal.micBroken')}</p>}
      {voiceDone && (
        <>
          <p className="muted">{t('uttal.how')}</p>
          <div className="row rate">
            {([2, 3, 4] as Self[]).map(r => <button type="button" key={r} className={`r${r}`} onClick={() => rate(r)}>{t(`rate.r${r}`)}</button>)}
          </div>
        </>
      )}
    </div>
  );
}

/** The score, logged once; at the pass mark the lesson is done for good. */
function UttalEnd({ lesson, results, onLeave, onRetry }: { lesson: UttalLesson; results: Result[]; onLeave: () => void; onRetry: () => void }) {
  const { t } = useTranslation();
  const { log } = useApp();
  const score = lessonScore(results);
  const logged = useRef(false);
  useEffect(() => {
    if (logged.current) return;
    logged.current = true;
    void log([{ type: 'uttal', lessonId: lesson.id, score, words: results }]);
  }, [log, lesson.id, score, results]);
  const pass = score >= CONFIG.uttal.pass;
  const weak = results.filter(r => wordScore(r.voice, r.self) < CONFIG.uttal.pass).map(r => r.it);
  return (
    <>
      <h2>{t('uttal.done')}</h2>
      <p>{t('uttal.score', { score })}</p>
      {pass ? <div className="infobox ok">✓ {t('uttal.passed')}</div>
        : <div className="infobox warn">{t('uttal.notPassed', { pass: CONFIG.uttal.pass })}</div>}
      <OvenLine />
      {weak.length > 0 && <p>{t('uttal.practise')} <span lang="it" className="itw">{weak.join(', ')}</span></p>}
      {!pass && <button type="button" className="primary" onClick={onRetry}>{t('uttal.retry')}</button>}
      <button type="button" className={pass ? 'primary' : ''} onClick={onLeave}>{t('uttal.toList')}</button>
    </>
  );
}
