// The view from the ship: the bow, the sea and an island's real skyline on the horizon (skylines.json: four sheets from far to
// near, 390 wide, horizon at y = 100, seen from where the ship comes in; `peiraias` = from the first harbour).
import { useId } from 'react';
import raw from './skylines.json';

const SKY = raw as Record<string, string[]>;
/** the horizon, in the drawing's 390 × 340 units */
const HZ = 124;
function swell(y: number, high: number, long: number): string {
  let d = `M-10 ${y}`;
  for (let x = -10; x < 410; x += long) d += `q${long / 4} ${-high} ${long / 2} 0t${long / 2} 0`;
  return `${d}V345H-10z`;
}
const WAVES = [swell(141, 1.6, 34), swell(163, 2.6, 52), swell(189, 3.6, 78)];
const PLANKS = [-560, -400, -270, -165, -80, -10, 50, 104, 152, 195, 238, 286, 340, 400, 470, 555, 660, 790, 950].map(x => `M195 150L${x} 345`).join('');

function Side() {
  return (
    <>
      <path className="k-in" d="M195 190C146 193 52 230-50 334V400C40 280 128 214 195 205z" />
      <path className="k-line" d="M195 197.5C148 202 66 243-44 362" />
      <path className="k-cap" d="M195 181C140 183 40 218-50 314V336C52 232 146 194 195 191z" />
      <path className="k-edge" d="M195 181.5C140 183.5 40 218.5-50 314.5" />
    </>
  );
}

/** `sailing`: the sail is set and the island is still far off, small on the horizon. */
export function Deck({ island, sailing, empty }: { island: string; sailing: boolean; empty: boolean }) {
  const id = useId(), layers = SKY[island] ?? [];
  return (
    <svg className="deck" viewBox="0 0 390 340" aria-hidden="true">
      <defs>
        <clipPath id={`${id}d`}><path d="M195 203C128 212 44 276-44 395H434C346 276 262 212 195 203z" /></clipPath>
        {/* a skyline wider than the view has straight ends: far off they fade into the haze */}
        <linearGradient id={`${id}h`}><stop offset="0" stopColor="#000" /><stop offset=".16" stopColor="#fff" /><stop offset=".84" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="0" y="-60" width="390" height="180"><rect y="-60" width="390" height="180" fill={`url(#${id}h)`} /></mask>
      </defs>
      <g className="skyl" transform={sailing ? `translate(133 ${HZ}) scale(.42) translate(-195 -100)` : `translate(0 ${HZ - 100})`}>
        <g mask={sailing ? `url(#${id}m)` : undefined}>{layers.map((d, i) => d && <path key={i} className={`s${i}`} d={d} />)}</g>
      </g>
      <rect className="sea1" x="-10" y={HZ} width="410" height="220" />
      {WAVES.map((d, i) => <path key={i} className={`sea${i + 2}`} d={d} />)}
      {sailing && <path className="foam" d="M176 196c-24 2-46 12-66 28 4-16 24-34 66-36zM214 196c24 2 46 12 66 28-4-16-24-34-66-36z" />}
      <path className="spar" d="M191 199l5-4 34-58 3.5 2-31 60-5 6z" />
      {sailing ? (
        <>
          <path className="jib" d="M231 139C240 20 256-120 268-300L520-300C500-120 452 20 404 92 350 124 288 138 231 139z" />
          <path className="fold" d="M262-30C318 0 372 40 418 70M247 60C296 78 344 92 378 106" />
          <path className="sheet" d="M402 92C420 150 420 210 396 262" />
        </>
      ) : (
        <>
          <path className="furl" d="M226 139C229 96 231 70 236 34 240 4 245-60 254-150 260-210 262-240 264-300H275C272-230 268-190 263-140 256-70 252-20 247 30 243 74 241 100 237 139 236 144 227 144 226 139z" />
          <path className="ties" d="M228 116c3 3 8 4 11 3M231 78c3 3 9 4 12 3M235 38c3 3 9 4 12 3M239-4c3 3 9 4 12 3M243-46c3 3 9 4 12 3" />
        </>
      )}
      <path className="stay" d="M231 138C240 20 256-120 268-300" />
      <Side /><g transform="matrix(-1 0 0 1 390 0)"><Side /></g>
      <g clipPath={`url(#${id}d)`}><rect className="k-deck" x="-60" y="196" width="510" height="150" /><path className="k-plank" d={PLANKS} /><path className="k-king" d="M195 196L181 345H209z" /></g>
      <path className="k-edge2" d="M195 204C128 213 44 277-44 396M195 204C262 213 346 277 434 396" /><path className="k-stem" d="M188 180h14l3 25h-20z" />
      {empty && (
        <g transform="translate(195 308)">
          <path className="coil end" d="M24 4c14 2 20 9 12 18" />
          <ellipse className="coil" cy="8" rx="31" ry="13" /><ellipse className="coil top" cy="3" rx="28" ry="11.5" /><ellipse className="coil" cy="-2" rx="24" ry="9.5" /><ellipse className="coil top" cy="-6" rx="20" ry="7.5" /><ellipse className="k-king" cy="-7" rx="10" ry="3.6" />
        </g>
      )}
    </svg>
  );
}
