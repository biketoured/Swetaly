// The dojo (Edvard, 2026-12-09/10): Anki-style recognition review of every due word. Pure Anki layout,
// no distractions. Five buttons: Igen / Svårt / Bra / Lätt and "Kan redan" (removes the word from the
// dojo and tags it känt). The backlog counter shows only when switched on in Settings.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from './AppContext';
import { dojoQueue } from '../engine/queues';
import { RevealCard } from './answering';
import { TopBar } from './parts';
import type { AppEvent } from '../engine/events';

export function DojoScreen({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  const { content, state, log, now, settings } = useApp();
  const [doneCount, setDoneCount] = useState(0);
  const [last, setLast] = useState<AppEvent[] | null>(null);
  const [turn, setTurn] = useState(0);
  const queue = dojoQueue(content, state, now());
  const wordId = queue[0];
  const w = wordId ? content.words[wordId] : null;
  const answered = (evs: AppEvent[]) => { setLast(evs); setDoneCount(n => n + 1); setTurn(x => x + 1); };
  return (
    <main className="dojo">
      <TopBar title={t('dojo.name')} onLeave={onBack} />
      {settings.backlogCounter && <p className="muted" aria-live="polite">{t('dojo.left', { n: queue.length })} · {t('dojo.doneToday', { n: doneCount })}</p>}
      {w ? (
        <RevealCard key={`${w.id}-${turn}`} word={w} note={state.words.get(w.id)?.note} attempt={turn}
          onRate={async r => answered(await log([{ type: 'answer', wordId: w.id, card: 'recognise', rating: r, source: 'self', where: 'dojo' }]))}
          onKnown={async () => answered(await log([{ type: 'known', wordId: w.id }]))} />
      ) : (
        <div className="card"><p>{doneCount ? t('dojo.finished', { n: doneCount }) : t('dojo.nothingDue')}</p></div>
      )}
      {last && (
        <button type="button" className="link" onClick={async () => { await log(last.map(e => ({ type: 'undo' as const, target: e.id }))); setLast(null); setDoneCount(n => Math.max(0, n - 1)); setTurn(x => x + 1); }}>
          {t('dojo.undo')}
        </button>
      )}
    </main>
  );
}
