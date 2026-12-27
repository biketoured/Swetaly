// The grammar dojo (docs/grammar-dojo.md; Edvard, 2026-12-10/11): the grammar points that are due, mixed, one
// sentence at a time. A point with a miss comes back the next day with another sentence.
// The three-card rule (Edvard, 2026-12-12): the three points after the one asked are fixed (lockedQueue).
// No "Ångra" here (Edvard, 2026-12-12: only lessons and the word dojo have it); "Jag hade rätt" stays.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from './AppContext';
import { duePoints, drillFor, openDrills } from '../engine/grammar';
import { lockedQueue, nextAhead } from '../engine/queues';
import { DrillView } from './DrillView';
import { Rich, TopBar } from './parts';
import { DojoWind } from './ship/WindLine';
import { stopSpeech } from './speech';
import { scrollTop } from './designMode';

export function GrammarDojoScreen({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  const { content, state, now } = useApp();
  // The question stays the same while it is answered (the log changes under it), until "Fortsätt".
  const [ahead, setAhead] = useState<string[]>(() => nextAhead(duePoints(content, state, now())));
  const [drill, setDrill] = useState(() => drillFor(content, state, duePoints(content, state, now())[0]));
  const [turn, setTurn] = useState(0);
  const [done, setDone] = useState(0);
  const next = () => {
    stopSpeech();
    const q = lockedQueue(duePoints(content, state, now()), ahead);
    setDrill(drillFor(content, state, q[0]));
    setAhead(nextAhead(q));
    setDone(n => n + 1); setTurn(x => x + 1);
    scrollTop();
  };
  const open = [...openDrills(content, state).keys()];
  return (
    <main className="dojo">
      <TopBar title={t('grammarDojo.name')} onLeave={onBack} />
      {drill ? (
        <DrillView key={`${drill.id}-${turn}`} drill={drill} where="dojo" onNext={next} />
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
      <DojoWind end={!drill} />
    </main>
  );
}
