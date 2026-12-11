// The grammar dojo (docs/grammar-dojo.md; Edvard, 2026-12-10/11): the grammar points that are due, mixed, one
// sentence at a time. A point with a miss comes back the next day with another sentence.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from './AppContext';
import { nextDrill, openDrills } from '../engine/grammar';
import { DrillView } from './DrillView';
import { Rich, TopBar } from './parts';
import { stopSpeech } from './speech';
import { scrollTop } from './designMode';

export function GrammarDojoScreen({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  const { content, state, now } = useApp();
  // The question stays the same while it is answered (the log changes under it), until "Fortsätt".
  const [drill, setDrill] = useState(() => nextDrill(content, state, now()));
  const [turn, setTurn] = useState(0);
  const [done, setDone] = useState(0);
  const next = () => {
    stopSpeech();
    setDrill(nextDrill(content, state, now(), drill?.point ?? null));
    setDone(n => n + 1); setTurn(x => x + 1);
    scrollTop();
  };
  const open = [...openDrills(content, state).keys()];
  return (
    <main className="dojo">
      <TopBar title={t('grammarDojo.name')} onLeave={onBack} />
      {drill ? (
        <DrillView key={`${drill.id}-${turn}`} drill={drill} where="dojo" onNext={next} onUndone={() => setTurn(x => x + 1)} />
      ) : (
        <div className="card">
          <p>{!open.length ? t('grammarDojo.notYet') : done ? t('grammarDojo.finished', { n: done }) : t('grammarDojo.nothingDue')}</p>
          {open.length > 0 && <>
            <p className="muted">{t('grammarDojo.points')}</p>
            <ul>{open.map(id => {
              const g = state.grammar.get(id);
              return <li key={id}><Rich text={content.grammar![id].title} />{g && g.total > 0 && <span className="muted"> · {t('grammarDojo.score', { right: Math.floor(g.right), total: g.total })}</span>}</li>;
            })}</ul>
          </>}
        </div>
      )}
    </main>
  );
}
