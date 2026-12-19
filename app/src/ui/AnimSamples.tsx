// Animation samples on the design page (Edvard, 2026-12-17): two picture-free styles to choose from before anything
// went into the app (both are built in since 2026-12-20: marks.tsx, and the sheets in LessonRunner). (1) Hand-drawn marks on the four answer tiers: a pen-stroke check or cross, an ink underline, a
// circle around the letters that matter. (2) Paper-like motion between task cards: a new sheet laid on the pile, or a
// page turned. Kept to compare with "Som nu"; the CSS is under "Hand-drawn marks" and "Animation samples" in style.css.
// "Lugn version" shows what someone with the phone's reduce-motion setting would get (on by default when it is set).
import { useState } from 'react';
import { Check, Circled, Cross, Under } from './marks';

const calmByDefault = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

function Calm({ calm, setCalm }: { calm: boolean; setCalm: (c: boolean) => void }) {
  return <label className="anim-calmtoggle"><input type="checkbox" checked={calm} onChange={e => setCalm(e.target.checked)} /> Lugn version (som med "minska rörelse")</label>;
}

/** The four tiers as in the frame "Svar: de fyra färgnivåerna", with hand-drawn marks in place of ✓ ✗, the ring and the shake. */
export function HandDrawnSample() {
  const [run, setRun] = useState(0);
  const [calm, setCalm] = useState(calmByDefault);
  return (
    <main className={calm ? 'anim-calm' : ''}>
      <h2>Handritade svar</h2>
      <p className="muted">Som en lärares penna: bocken, krysset och strecken ritas fram på en halv sekund, en gång. Ingen ring och inget skak.</p>
      <div className="row"><button type="button" className="primary" onClick={() => setRun(r => r + 1)}>Spela igen</button></div>
      <Calm calm={calm} setCalm={setCalm} />
      <div key={run}>
        <div className="fb ok hd-box" role="status">
          <div className="label"><Check /> Rätt!</div>
          <div className="answer"><Under><span lang="it">Sono svedese.</span></Under></div>
        </div>
        <div className="fb ok slip hd-box" role="status">
          <div className="label"><Check /> Rätt, med ett litet stavfel</div>
          <div className="answer"><span lang="it">Sono sved<Circled>e</Circled>se.</span></div>
          <p className="muted">Du skrev <i>svedse</i>: ringen visar bokstaven som saknades.</p>
        </div>
        <div className="fb almost hd-box" role="status">
          <div className="label">Nästan</div>
          <div className="answer"><span lang="it">no<Circled>nn</Circled>a</span></div>
          <p>Dubbelt n: <b><i>nonna</i></b> (mormor). <b><i>Nona</i></b> betyder den nionde.</p>
        </div>
        <div className="fb wrong hd-box" role="status">
          <div className="label"><Cross /> Inte riktigt</div>
          <div className="answer"><span lang="it"><Under delay="d2">Non</Under> sono tedesco.</span></div>
          <p><b><i>Non</i></b> står före verbet: <b><i>non sono</i></b>.</p>
        </div>
      </div>
    </main>
  );
}

const SHEETS = [
  { kind: 'Översätt', text: 'Jag är svensk.' },
  { kind: 'Välj rätt ord', text: 'Il gatto ___ nero. (è / ha)' },
  { kind: 'Lyssna och skriv', text: '🔊 Tryck för att höra meningen.' },
];
type Turn = 'nu' | 'lagg' | 'vand';
const TURNS: [Turn, string, string][] = [
  ['nu', 'Som nu', 'nästa kort byts in direkt'],
  ['lagg', 'Lägg ett blad', 'ett nytt papper läggs ovanpå högen'],
  ['vand', 'Vänd blad', 'kortet vänds som en boksida'],
];

/** Moving between task cards: the card you leave and the one you get, in three ways. */
export function PaperSample() {
  const [turn, setTurn] = useState<Turn>('lagg');
  const [calm, setCalm] = useState(calmByDefault);
  const [at, setAt] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [n, setN] = useState(0); // a new key per step, so the entering card's animation starts again
  const next = () => { setLeaving(turn === 'nu' ? null : at); setAt(a => (a + 1) % SHEETS.length); setN(k => k + 1); };
  const sheet = (i: number, cls: string, key: string, onEnd?: () => void) => (
    <div key={key} className={`anim-sheet ${cls}`} onAnimationEnd={onEnd}>
      <div className="muted">{SHEETS[i].kind} · kort {i + 1} av {SHEETS.length}</div>
      <p className="big">{SHEETS[i].text}</p>
    </div>
  );
  return (
    <main className={calm ? 'anim-calm' : ''}>
      <h2>Papperskänsla</h2>
      <p className="muted">Bara mellan uppgifterna, aldrig medan du läser eller skriver. Under en halv sekund.</p>
      <fieldset className="anim-turns">
        <legend>Byte av kort</legend>
        {TURNS.map(([v, name, what]) => (
          <label key={v}><input type="radio" name="anim-turn" checked={turn === v} onChange={() => { setTurn(v); setLeaving(null); }} /> {name} <span className="muted">({what})</span></label>
        ))}
      </fieldset>
      <Calm calm={calm} setCalm={setCalm} />
      <div className={`anim-pile turn-${turn}`}>
        {turn !== 'nu' && <div className="anim-sheet under" aria-hidden="true" />}
        {leaving !== null && sheet(leaving, 'out', `out-${n}`, () => setLeaving(null))}
        {sheet(at, n > 0 ? 'in' : '', `in-${n}`)}
      </div>
      <div className="row"><button type="button" className="primary" onClick={next}>Nästa kort</button></div>
    </main>
  );
}
