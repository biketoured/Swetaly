// The map of Italy (#/karta; Edvard, 2026-12-25). Three layers:
//   - Story: a pale sketch that is painted as the learner reads. A region gets its colour and a round seal (the middle of
//     its emblem) once a finished lesson took place there; closer in, a ring per place with its number of chapters. Or
//     one person at a time: a dotted trail of their latest legs. Rules in engine/storymap.ts; a lesson opens in Arkiv.
//   - Namn: the 20 regions. Städer: the 20 largest towns, and more in each region.
// Namn and Städer have an exercise: the names disappear and one is asked for. It is practice only: nothing is logged.
// This file and its data load when the map is first opened (App.tsx); the app keeps them offline like everything else.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../AppContext';
import { TopBar } from '../parts';
import { groupBy, journeyOf, visitsOf, type Area, type Visit } from '../../engine/storymap';
import { ALL, fit, forgetWidths, ITALY, Labeller, REGIONS, regionBox, SWEDEN, TOP_TOWNS, H, W, type Box, type Region } from './geometry';
import { Emblem, emblemOf, ink, names, rings, SealDefs, seals, towns, townsIn, trail, type Hit, type Marks } from './marks';

type Layer = 'story' | 'names' | 'towns';
const LAYERS: Layer[] = ['story', 'names', 'towns'];
interface Ask { name: string; region: number; tries: number; done: boolean; wrong: string | null }
interface Spot { layer: Layer; zoom: Area | null; who: string | null; place: string | null }
const START: Spot = { layer: 'story', zoom: null, who: null, place: null };
/** where the learner was when a lesson was opened from the map, so that Back returns to the same view */
let left: Spot | null = null;
export function forgetSpot(): void { left = null; }

/** The view, moving softly to a new target (at once with "reduce motion", and the first time). */
function useView(target: Box): Box {
  const [box, setBox] = useState(target);
  const now = useRef(target);
  const key = target.join(' ');
  useLayoutEffect(() => {
    const to = key.split(' ').map(Number) as Box, from = now.current;
    const set = (b: Box) => { now.current = b; setBox(b); };
    if (from.every((v, i) => Math.abs(v - to[i]!) < .01)) return;
    if (!window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { set(to); return; }
    let raf = 0, t0: number | null = null;
    const step = (t: number) => {
      t0 ??= t;
      const x = Math.min(1, (t - t0) / 550), e = 1 - (1 - x) ** 3;
      set(x < 1 ? from.map((v, i) => v + (to[i]! - v) * e) as Box : to);
      if (x < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [key]);
  return box;
}

/** The land itself: drawn once, then only the view moves. */
function useLand(painted: Set<Area>, zoom: Area | null, story: boolean, hit: number | null, focusable: boolean) {
  return useMemo(() => (
    <>
      <path className="others" d={ITALY.others} />
      <g className="coast">{ITALY.regions.map(r => <path key={r.id} d={r.d} />)}</g>
      <g className="regs">
        {ITALY.regions.map(r => (
          <path key={r.id} data-r={r.id} d={r.d} role="button" tabIndex={focusable ? 0 : -1} aria-label={r.name}
            className={`reg l${r.tint}${story && !painted.has(r.id) ? ' blank' : ''}${zoom === r.id ? ' on' : ''}${zoom !== null && zoom !== r.id ? ' dim' : ''}${hit === r.id ? ' hit' : ''}`} />
        ))}
      </g>
      <g className="rivers">{ITALY.rivers.map((r, i) => <path key={i} d={r.d} strokeWidth={r.w} />)}</g>
      <g className="lakes">{ITALY.lakes.map((d, i) => <path key={i} d={d} />)}</g>
      {story && <g className="inset"><rect x={ITALY.sweden.x} y={ITALY.sweden.y} width={ITALY.sweden.w} height={ITALY.sweden.h} rx="10" /><path className={painted.has('se') ? 'l3' : 'blank'} d={ITALY.sweden.d} /></g>}
    </>
  ), [painted, zoom, story, hit, focusable]);
}

export default function MapScreen({ go, onBack }: { go: (hash: string) => void; onBack: () => void }) {
  const { t, i18n } = useTranslation();
  const { content, state, settings } = useApp();
  const [spot, setSpot] = useState<Spot>(() => left ?? START);
  useEffect(() => { left = null; }, []);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [score, setScore] = useState<[number, number]>([0, 0]);
  const { layer, place } = spot;

  // ---- what the learner has read
  const visits = useMemo(() => visitsOf(content, state), [content, state]);
  const painted = useMemo(() => new Set(visits.map(v => v.area)), [visits]);
  const people = useMemo(() => groupBy(visits, v => v.story).map(([s]) => s), [visits]);
  const who = layer === 'story' ? people.find(s => s.id === spot.who) ?? null : null;
  const mine = useMemo(() => (who ? visits.filter(v => v.story === who) : visits), [visits, who]);
  const trip = useMemo(() => (who ? journeyOf(content, state, mine) : null), [content, state, mine, who]);
  const zoom = who ? null : spot.zoom;
  const sealIds = useMemo(() => [...painted].filter(a => a !== 'se').map(a => emblemOf(a, visits)), [painted, visits]);

  // ---- the view
  const target = useMemo((): Box => {
    if (trip) return trip.way[0]!.abroad ? SWEDEN : fit(trip.way, 170, 1.5);
    if (zoom === null) return ALL;
    if (zoom === 'se') return SWEDEN;
    const near = layer === 'story' ? visits.filter(v => v.area === zoom).map(v => v.place) : [];
    return near.length ? fit(near, 130, 1.6) : regionBox(REGIONS.get(zoom)!);
  }, [trip, zoom, layer, visits]);
  const box = useView(target);
  const svg = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(0);
  const [fonts, setFonts] = useState(0);
  useLayoutEffect(() => {
    const el = svg.current!, read = () => setWidth(el.clientWidth);
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const o = new ResizeObserver(read);
    o.observe(el);
    return () => o.disconnect();
  }, []);
  useEffect(() => {
    let on = true;
    void document.fonts?.ready.then(() => { if (on) { forgetWidths(); setFonts(n => n + 1); } });
    return () => { on = false; };
  }, []);
  const u = box[2] / (width || 360);

  // ---- the marks and their names
  const { marks, townDots, labels } = useMemo(() => {
    void fonts;
    const L = new Labeller(box, u, settings.fontScale);
    let m: Marks = { shapes: null, hits: [] }, dots = null;
    if (layer === 'story') {
      if (who && trip) m = trail(who, trip, content.map!.places, u, L, p => t('map.towards', { place: p }));
      else if (zoom !== null) m = rings(content, visits, zoom, u, L, (p, n) => t('map.chapters', { place: p, n }));
      else m = seals(visits, u, L, t('map.sweden'));
    } else if (layer === 'names') { if (!ask) names(zoom, L); }
    else dots = towns(ask ? TOP_TOWNS : townsIn(zoom), box, u, L, !!ask);
    return { marks: m, townDots: dots, labels: L.labels };
  }, [box, u, settings.fontScale, layer, who, trip, content, visits, zoom, ask, t, fonts]);
  const land = useLand(painted, zoom, layer === 'story', ask?.done ? ask.region : null, !who);

  // ---- taps
  const show = (to: Partial<Spot>) => setSpot(s => ({ ...s, place: null, ...to }));
  const open = (hit: Hit) => ('area' in hit ? show({ zoom: hit.area }) : show({ place: hit.place }));
  const lastAsked = useRef('');
  const question = useCallback((kind: Layer) => {
    const pool = kind === 'names' ? ITALY.regions.map(r => ({ name: r.name, region: r.id })) : TOP_TOWNS.map(c => ({ name: c.name, region: c.region }));
    const left2 = pool.filter(p => p.name !== lastAsked.current), next = left2[Math.floor(Math.random() * left2.length)]!;
    lastAsked.current = next.name;
    setAsk({ ...next, tries: 0, done: false, wrong: null });
    setSpot(s => ({ ...s, zoom: null, place: null }));
  }, []);
  const answer = (name: string) => {
    if (!ask || ask.done) return;
    const right = name === ask.name;
    if (right) setScore(([ok, n]) => [ok + (ask.tries ? 0 : 1), n + 1]);
    setAsk({ ...ask, tries: ask.tries + 1, done: right, wrong: right ? null : name });
  };
  const stop = () => { setAsk(null); setScore([0, 0]); };
  const tap = (region: number | null, at: { x: number; y: number } | null) => {
    if (ask) {
      if (layer === 'names') { if (region) answer(REGIONS.get(region)!.name); return; }
      // a town: the nearest dot within 40 pixels counts; with the keyboard, the region it lies in
      const near = at ? TOP_TOWNS.map(c => [Math.hypot(c.x - at.x, c.y - at.y), c.name] as const).sort((a, b) => a[0] - b[0])[0]! : null;
      if (near) { if (near[0] < 40 * u) answer(near[1]); return; }
      const inside = TOP_TOWNS.filter(c => c.region === region);
      if (inside.length) answer((inside.find(c => c.name === ask.name) ?? inside[0]!).name);
      return;
    }
    if (region && !who) show({ zoom: spot.zoom === region ? null : region });
  };
  const regionOf = (e: { target: EventTarget }) => Number((e.target as Element).closest?.('[data-r]')?.getAttribute('data-r')) || null;
  const onClick = (e: MouseEvent) => {
    const r = svg.current!.getBoundingClientRect();
    tap(regionOf(e), r.width ? { x: box[0] + (e.clientX - r.left) / r.width * box[2], y: box[1] + (e.clientY - r.top) / r.height * box[3] } : null);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && !ask) { show({ zoom: null, who: null }); return; }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const region = regionOf(e);
    if (region) { e.preventDefault(); tap(region, null); }
  };
  const readLesson = (id: string) => { left = spot; go(`#/arkiv/${id}/karta`); };

  const number = (n: number) => Math.round(n).toLocaleString(i18n.language);
  const about = (r: Region) => {
    const local = t(`map.region.${r.id}`);
    return <p className="muted">{local !== r.name && `${local}. `}{t('map.people', { n: number(r.pop), per: number(r.pop / r.km2) })}</p>;
  };
  const lessonRow = (v: Visit, i: number, withPlace: boolean) => {
    const L = content.lessons.find(l => l.id === v.lesson);
    return (
      <li key={`${v.lesson}.${v.chapter ?? 0}.${i}`}>
        <button type="button" className="link maplesson" onClick={() => readLesson(v.lesson)}>
          {v.lesson} <span lang="it">{v.chapter ? L?.chapters[v.chapter - 1]?.title : L?.theme}</span>
          {withPlace && <span className="muted"> {v.place.name}</span>}
        </button>
      </li>
    );
  };
  const badge = (s: Visit['story']) => <span className="mapbadge" style={{ background: ink(s) }} aria-hidden="true">{s.letter}</span>;
  /** the lessons of these visits, by person and place */
  const byPerson = (list: Visit[]) => groupBy(list, v => v.story).map(([s, vs]) => (
    <section key={s.id} className="mapperson">
      <h3>{badge(s)}{s.name}</h3>
      {groupBy(vs, v => v.key).map(([key, here]) => (
        <div key={key}>
          {(!place || place !== key) && <p className={here[0]!.place.approx ? 'guess' : ''}>{here[0]!.place.name}</p>}
          <ul>{here.map((v, i) => lessonRow(v, i, false))}</ul>
        </div>
      ))}
    </section>
  ));

  // ---- the panel under the map
  let panel;
  if (ask) {
    panel = ask.done
      ? <><p className="mapright">✓ {t('map.right')}</p><h2 lang="it">{ask.name}</h2>{layer === 'towns' && <p lang="it">{REGIONS.get(ask.region)!.name}</p>}<button type="button" className="primary" onClick={() => question(layer)}>{t('map.next')}</button></>
      : <><h2>{t('map.where', { name: ask.name })}</h2><p className="muted">{score[1] ? t('map.score', { ok: score[0], n: score[1] }) : t('map.tapMap')}</p>{ask.wrong && <p className="mapwrong">✗ {t('map.wrong', { name: ask.wrong })}</p>}</>;
  } else if (layer !== 'story') {
    const r = typeof zoom === 'number' ? REGIONS.get(zoom)! : null;
    panel = r
      ? <><h2 lang="it">{r.name}</h2>{about(r)}{layer === 'towns' && <ul>{townsIn(zoom).map(c => <li key={c.name}><span lang="it">{c.name}</span>, {number(c.pop)}{c.capital && ` (${t('map.capital')})`}</li>)}</ul>}</>
      : <><h2>Italia</h2><p>{t(layer === 'names' ? 'map.namesHelp' : 'map.townsHelp')}</p></>;
  } else if (place) {
    const here = mine.filter(v => v.key === place);
    panel = <><h2>{here[0]?.place.name}</h2>{byPerson(here)}</>;
  } else if (who && trip) {
    panel = (
      <>
        <h2>{who.name}</h2>
        <p>{who.loose ? t('map.loose') : <>{t('map.latest', { place: trip.way.at(-1)!.name })}{trip.goal && ` ${t('map.heading', { place: trip.goal.name })}`}</>}</p>
        <ul>{[...mine].reverse().map((v, i) => lessonRow(v, i, true))}</ul>
      </>
    );
  } else if (zoom !== null) {
    const here = visits.filter(v => v.area === zoom);
    panel = <>{here.length > 0 && zoom !== 'se' && <Emblem id={emblemOf(zoom, visits)} />}<h2 lang={zoom === 'se' ? undefined : 'it'}>{zoom === 'se' ? t('map.sweden') : REGIONS.get(zoom)!.name}</h2>{here.length ? byPerson(here) : <p className="muted">{t('map.empty')}</p>}</>;
  } else {
    const n = [...painted].filter(a => a !== 'se').length;
    panel = <><h2>{t('map.painted', { n })}</h2><p>{t(visits.length ? 'map.paintedHelp' : 'map.none')}</p></>;
  }
  const guesses = layer === 'story' && !ask && labels.some(l => l.cls === 'guess');

  return (
    <main className="mapscreen">
      <TopBar title={t('home.map')} onLeave={onBack} />
      <h1>{t('home.map')}</h1>
      <div className="maprow" role="group" aria-label={t('map.show')}>
        {LAYERS.map(l => <button type="button" key={l} className="small" aria-pressed={layer === l} onClick={() => { stop(); setSpot(s => ({ layer: l, who: null, place: null, zoom: s.zoom === 'se' || s.who ? null : s.zoom })); }}>{t(`map.${l}`)}</button>)}
      </div>
      {/* taps are read here, on the frame: a town is found by its distance to the tap, also from the sea beside it. Regions and marks are buttons of their own for the keyboard. */}
      <div className="mapframe" role="presentation" onClick={onClick} onKeyDown={onKey}>
        <svg ref={svg} className={layer === 'story' ? 'paint' : ''} viewBox={box.map(v => v.toFixed(2)).join(' ')} style={{ aspectRatio: `${W} / ${H}` }} role="group" aria-label={t('map.label')}>
          <SealDefs ids={sealIds} />
          {land}
          {townDots}
          {marks.shapes}
          {labels.map(l => <text key={`${l.text} ${l.cls}`} className={`maplabel ${l.cls}`} x={l.x.toFixed(2)} y={l.y.toFixed(2)} fontSize={l.size.toFixed(3)} strokeWidth={(3.5 * u).toFixed(3)}>{l.text}</text>)}
          {marks.hits.map(h => (
            <circle key={h.label} className="maphit" cx={h.x} cy={h.y} r={15 * u} strokeWidth={2.5 * u} role="button" tabIndex={0} aria-label={h.label}
              onClick={e => { e.stopPropagation(); open(h.hit); }} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); open(h.hit); } }} />
          ))}
        </svg>
        {(zoom !== null || who) && !ask && <button type="button" className="small mapback" onClick={() => show({ zoom: null, who: null })}>{t('map.whole')}</button>}
      </div>
      {layer === 'story' && people.length > 0 && (
        <div className="maprow" role="group" aria-label={t('map.follow')}>
          <button type="button" className="small" aria-pressed={!who} onClick={() => show({ who: null, zoom: null })}>{t('map.all')}</button>
          {people.map(s => <button type="button" key={s.id} className="small mapchip" aria-pressed={who === s} onClick={() => show({ who: s.id, zoom: null })}>{badge(s)}{s.name}</button>)}
        </div>
      )}
      <div className="card mappanel" aria-live="polite">{panel}{guesses && <p className="muted">{t('map.approx')}</p>}</div>
      {layer !== 'story' && <button type="button" onClick={() => (ask ? stop() : question(layer))}>{t(ask ? 'map.quizStop' : 'map.quiz')}</button>}
    </main>
  );
}
