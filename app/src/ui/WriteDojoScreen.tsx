// The writing dojo (Edvard, 2026-12-11): Swedish → Italian, typed, at most 15 different words a day. Words come here
// when the learner recognises them well (engine/queues.ts, writeQueue). The other dojo asks Italian → Swedish.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CONFIG } from '../engine/config';
import { writeQueue } from '../engine/queues';
import { useApp } from './AppContext';
import { ProduceCard } from './ProduceCard';
import { TopBar } from './parts';
import { stopSpeech } from './speech';
import { scrollTop } from './designMode';

export function WriteDojoScreen({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  const { content, state, now, settings } = useApp();
  const { queue, today } = writeQueue(content, state, now());
  // The word stays the same while it is answered (the log changes under it), until "Fortsätt".
  const [wordId, setWordId] = useState<string | null>(() => queue[0] ?? null);
  const [turn, setTurn] = useState(0);
  const next = () => {
    stopSpeech();
    setWordId(queue.find(id => id !== wordId) ?? queue[0] ?? null);
    setTurn(x => x + 1);
    scrollTop();
  };
  const full = today >= CONFIG.writeDojo.perDay;
  return (
    <main className="dojo">
      <TopBar title={t('writeDojo.name')} onLeave={onBack} />
      {settings.backlogCounter && <p className="muted">{t('dojo.left', { n: queue.length })}</p>}
      {wordId ? (
        <ProduceCard key={`${wordId}-${turn}`} wordId={wordId} where="dojo" onNext={next} onUndone={() => setTurn(x => x + 1)} />
      ) : (
        <div className="card"><p>{full ? t('writeDojo.full', { n: CONFIG.writeDojo.perDay }) : today ? t('writeDojo.finished', { n: today }) : t('writeDojo.nothingDue')}</p></div>
      )}
    </main>
  );
}
