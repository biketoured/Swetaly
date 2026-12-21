// The dojo (Edvard, 2026-12-09/10): Anki-style recognition review of every due word. Pure Anki layout,
// no distractions. Five buttons: Igen / Svårt / Bra / Lätt and "Kan redan" (removes the word from the
// dojo and tags it känt). The backlog counter shows only when switched on in Settings.
// "Ångra" steps back one card at a time, back to the first card of this visit (Edvard, 2026-12-12);
// the undone card comes back first so it can be rated again.
// The three-card rule (Edvard, 2026-12-12): the three cards after the one shown are fixed (engine/queues.ts, lockedQueue).
// Leaving after at least one answer shows the known words of the commonest words, with this visit's growth (dojoNote.ts).
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from './AppContext';
import { dojoQueue, hiddenPool, lockedQueue, moreWords, nextAhead } from '../engine/queues';
import { CONFIG } from '../engine/config';
import { RevealCard } from './answering';
import { TopBar } from './parts';
import type { AppEvent } from '../engine/events';
import { snapshot } from '../engine/summary';
import { showDojoNote } from './dojoNote';

export function DojoScreen({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  const { content, state, log, now, settings } = useApp();
  const [doneCount, setDoneCount] = useState(0);
  const [history, setHistory] = useState<AppEvent[][]>([]);   // this visit's steps, newest last
  // the known words of the commonest words when the visit began, and now; shown on leaving (the browser's back too)
  const [startKnown] = useState(() => snapshot(content, state).top.known);
  const latest = useRef({ known: startKnown, steps: 0 });
  const knownNow = snapshot(content, state).top.known;
  useEffect(() => { latest.current = { known: knownNow, steps: history.length }; }, [knownNow, history.length]);
  useEffect(() => () => { if (latest.current.steps > 0) showDojoNote(latest.current.known, latest.current.known - startKnown); }, [startKnown]);
  const [turn, setTurn] = useState(0);
  // the card shown and the three locked behind it, fixed when it was shown
  const [order, setOrder] = useState<string[]>(() => dojoQueue(content, state, now()).slice(0, 1 + CONFIG.lockAhead));
  const queue = lockedQueue(dojoQueue(content, state, now()), order);
  const wordId = queue[0];
  const w = wordId ? content.words[wordId] : null;
  const answered = (evs: AppEvent[]) => { setHistory(h => [...h, evs]); setOrder(nextAhead(queue)); setDoneCount(n => n + 1); setTurn(x => x + 1); };
  const undo = async () => {
    const evs = history.at(-1);
    if (!evs) return;
    await log(evs.map(e => ({ type: 'undo' as const, target: e.id })));
    const back = evs.find(e => e.type === 'answer' || e.type === 'known');
    setHistory(h => h.slice(0, -1));
    setOrder(back && 'wordId' in back ? [back.wordId, ...queue.slice(0, CONFIG.lockAhead)] : queue.slice(0, 1 + CONFIG.lockAhead));
    if (back) setDoneCount(n => Math.max(0, n - 1));
    setTurn(x => x + 1);
  };
  const more = moreWords(content, state, now());
  // The highest number of due words that still allows adding: due < 15% of the words with a card.
  const limit = Math.max(0, Math.ceil(CONFIG.moreWords.maxDueShare * more.cards) - 1);
  const addWord = async () => {
    const pool = hiddenPool(content, state);
    if (!pool.length || !more.allowed) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];   // fully random (Edvard, 2026-12-10)
    const evs = await log([{ type: 'add', wordId: pick }]);
    setOrder(queue.slice(0, 1 + CONFIG.lockAhead));   // the added word waits behind the card shown and the next three
    setHistory(h => [...h, evs]);
    setTurn(x => x + 1);
  };
  return (
    <main className="dojo">
      <h1 className="sronly">{t('dojo.name')}</h1>   {/* the word dojo's heading for screen readers (audit 2026-12-20) */}
      <TopBar title={t('dojo.name')} onLeave={onBack} />
      {settings.backlogCounter && <p className="muted" aria-live="polite">{t('dojo.left', { n: queue.length })} · {t('dojo.doneToday', { n: doneCount })}</p>}
      {w ? (
        <RevealCard key={`${w.id}-${turn}`} word={w} note={state.words.get(w.id)?.note} attempt={turn}
          onRate={async r => answered(await log([{ type: 'answer', wordId: w.id, card: 'recognise', rating: r, source: 'self', where: 'dojo' }]))}
          onKnown={async () => answered(await log([{ type: 'known', wordId: w.id }]))} />
      ) : (
        <div className="card"><p>{doneCount ? t('dojo.finished', { n: doneCount }) : t('dojo.nothingDue')}</p></div>
      )}
      {history.length > 0 && (
        <button type="button" className="link" onClick={() => void undo()}>{t('dojo.undo')}</button>
      )}
      <section className="more" aria-label={t('dojo.moreTitle')}>
        <button type="button" disabled={!more.allowed} onClick={() => void addWord()}>{t('dojo.more')}</button>
        <p className="muted">
          {more.pool === 0 ? t('dojo.moreEmpty')
            : more.allowed ? t('dojo.moreHelp', { n: more.pool })
            : t('dojo.moreBlocked', { due: more.due, days: CONFIG.moreWords.windowDays, limit })}
        </p>
      </section>
    </main>
  );
}
