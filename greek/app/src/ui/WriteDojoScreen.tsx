// The writing dojo (Edvard, 2026-12-11): Swedish → Greek, typed, at most 15 different words a day. Words come here
// when the learner recognises them well (engine/queues.ts, writeQueue). The other dojo asks Greek → Swedish.
// The three-card rule (Edvard, 2026-12-12): the three words after the one shown are fixed (lockedQueue).
// No "Ångra" here (Edvard, 2026-12-12: only lessons and the word dojo have it); "Jag hade rätt" stays.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CONFIG } from '../engine/config';
import { lockedQueue, nextAhead, writeQueue } from '../engine/queues';
import { useApp } from './AppContext';
import { ProduceCard } from './ProduceCard';
import { TopBar } from './parts';
import { DojoWind } from './ship/WindLine';
import { stopSpeech } from './speech';
import { scrollTop } from './designMode';

export function WriteDojoScreen({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  const { content, state, now, settings } = useApp();
  const { queue, today } = writeQueue(content, state, now());
  // The word stays the same while it is answered (the log changes under it), until "Fortsätt".
  const [wordId, setWordId] = useState<string | null>(() => queue[0] ?? null);
  const [ahead, setAhead] = useState<string[]>(() => nextAhead(queue));   // the three words locked behind it
  const [turn, setTurn] = useState(0);
  const next = () => {
    stopSpeech();
    const q = lockedQueue(queue, ahead);
    setWordId(q[0] ?? null);
    setAhead(nextAhead(q));
    setTurn(x => x + 1);
    scrollTop();
  };
  const full = today >= CONFIG.writeDojo.perDay;
  return (
    <main className="dojo">
      <TopBar title={t('writeDojo.name')} onLeave={onBack} />
      {settings.backlogCounter && <p className="muted">{t('dojo.left', { n: queue.length })}</p>}
      {wordId ? (
        <ProduceCard key={`${wordId}-${turn}`} wordId={wordId} where="dojo" onNext={next} />
      ) : (
        <div className="card"><p>{full ? t('writeDojo.full', { n: CONFIG.writeDojo.perDay }) : today ? t('writeDojo.finished', { n: today }) : t('writeDojo.nothingDue')}</p></div>
      )}
      <DojoWind end={!wordId} />
    </main>
  );
}
