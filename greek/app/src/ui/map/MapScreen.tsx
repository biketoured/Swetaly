// The map of Greece (#/karta; Edvard, 2026-12-27: what the Italian map shows, plus the islands; no animations). Four layers:
//   - Öar: the ship's voyage. The whole of Greece first; a tap opens the sea it is nearest to, and there a tap picks the nearest
//     island (Voyage.tsx draws; #/karta/<island> and #/karta/skepp open the right sea at once).
//   - Story: a pale sketch that is painted as the learner reads: a region gets its colour and its coin once a finished lesson
//     took place there; closer in, a ring per place with its number of chapters; or one person at a time.
//   - Namn: the 13 regions. Städer: the 20 largest towns, and more in each region.
// Öar, Namn and Städer have an exercise: the names disappear and one is asked for. It is practice only: nothing is logged.
// This file and its data load when the map is first opened (App.tsx); the app keeps them offline like everything else.
import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useApp } from '../AppContext';
import { TopBar } from '../parts';
import { groupBy, journeyOf, visitsOf, type Visit } from '../../engine/storymap';
import { Plate, Pencil } from '../ship/art';
import IslandCard from '../ship/IslandCard';
import { bare, useTrip } from '../ship/voyage';
import { useWidth } from '../useWidth';
import { ALL, ATHOS, away, fit, GREECE, LAND, Labeller, nearest, REGIONS, regionAt, regionBox, seaBox, SHAPES, TOP_TOWNS, type Box, type Pt, type Region } from './geometry';
import { Base } from './Base';
import { Coin, CoinDefs, hasCoin, ink, RegionNames, rings, seals, towns, townsIn, trail, type Hit, type Marks } from './marks';
import { insetIn, VoyageLayer } from './Voyage';
import { useFonts } from './useFonts';

type Layer = 'islands' | 'story' | 'names' | 'towns';
interface Ask { layer: Layer; key: string; name: string; region: number; sea: string | null; tries: number; done: boolean; wrong: string | null }
interface Spot { layer: Layer; sea: string | null; pick: string | null; zoom: number | null; who: string | null; place: string | null }
const START: Spot = { layer: 'islands', sea: null, pick: null, zoom: null, who: null, place: null };
/** where the learner was when a lesson was opened from the map, so that Back returns to the same view */
let left: Spot | null = null;
/** islands reached in one sea before the exercise starts there */
const ENOUGH = 3;
const G = { g: <span className="gr" lang="el" /> };
const NOWHERE = { reached: [] as string[], names: new Map<string, string>() };
const r2 = (n: number) => Math.round(n * 100) / 100;

export default function MapScreen({ start, go, onBack }: { start?: string; go: (hash: string) => void; onBack: () => void }) {
  const { t, i18n } = useTranslation();
  const { content, state, settings } = useApp();
  const trip = useTrip(), fonts = useFonts(), land = useId();
  const seaOf = useCallback((id: string | null | undefined): string | null => (id && trip?.byId.has(id) ? trip.legOf(id).sea : null), [trip]);
  const [spot, setSpot] = useState<Spot>(() => {
    if (left) return left;
    if (!trip) return { ...START, layer: 'story' };
    if (start === 'skepp') return { ...START, sea: seaOf(trip.here ?? trip.next) };
    return start && trip.byId.has(start) ? { ...START, sea: seaOf(start), pick: start } : START;
  });
  useEffect(() => { left = null; }, []);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [score, setScore] = useState<[number, number]>([0, 0]);
  const [card, setCard] = useState<string | null>(null);
  const { layer, place, pick } = spot, sea = ask ? ask.sea : spot.sea;

  // ---- the voyage
  const { reached, names } = trip ?? NOWHERE;
  const seas = useMemo(() => new Map(trip?.plan.legs.map(l => [l.sea, l]) ?? []), [trip]);
  const seaNames = useMemo(() => new Map([...seas].map(([id, l]) => [id, l.it])), [seas]);
  const inSea = useCallback((id: string) => trip?.plan.islands.filter(i => trip.legOf(i.id).sea === id) ?? [], [trip]);

  // ---- what the learner has read
  const visits = useMemo(() => visitsOf(content, state), [content, state]);
  const painted = useMemo(() => new Set(visits.map(v => v.place.region)), [visits]);
  const people = useMemo(() => groupBy(visits, v => v.story).map(([s]) => s), [visits]);
  const who = layer === 'story' ? people.find(s => s.id === spot.who) ?? null : null;
  const mine = useMemo(() => (who ? visits.filter(v => v.story === who) : visits), [visits, who]);
  const trip2 = useMemo(() => (who ? journeyOf(content, state, mine) : null), [content, state, mine, who]);
  const zoom = who || layer === 'islands' ? null : spot.zoom;

  // ---- the view
  const box = useMemo((): Box => {
    if (layer === 'islands') return sea ? seaBox(sea) : ALL;
    if (trip2) return fit(trip2.goal ? [...trip2.way, trip2.goal] : trip2.way, 170, 1.5);
    if (zoom === null) return ALL;
    const near = layer === 'story' ? visits.filter(v => v.place.region === zoom).map(v => v.place) : [];
    return near.length ? fit(near, 130, 1.6) : regionBox(REGIONS.get(zoom)!);
  }, [layer, sea, trip2, zoom, visits]);
  const svg = useRef<SVGSVGElement>(null), width = useWidth(svg) || 358, u = box[2] / width;
  const inset = layer === 'islands' ? (!sea ? 'small' : sea === 'dodekanisa' ? 'large' : null) : zoom === null && !who ? 'small' : null;

  // ---- the marks and their names
  const { marks, townDots, labels } = useMemo(() => {
    void fonts;
    const L = new Labeller(box, u, settings.fontScale);
    let m: Marks = { shapes: null, hits: [] }, dots = null;
    if (layer === 'story') {
      if (who && trip2) m = trail(who, trip2, content.map!.places, u, L);
      else if (zoom !== null) m = rings(content, visits, zoom, u, L, (p, n) => t('map.chapters', { place: p, count: n }));
      else m = seals(visits, u);
    } else if (layer === 'towns') dots = towns(ask ? TOP_TOWNS : townsIn(zoom), box, u, L, !!ask);
    return { marks: m, townDots: dots, labels: L.labels };
  }, [box, u, settings.fontScale, layer, who, trip2, content, visits, zoom, ask, t, fonts]);

  // ---- taps
  const show = (to: Partial<Spot>) => setSpot(s => ({ ...s, place: null, pick: null, ...to }));
  const open = (hit: Hit) => ('region' in hit ? show({ zoom: hit.region }) : show({ place: hit.place }));
  const lastAsked = useRef('');
  /** the seas where enough islands are reached for the exercise */
  const known = useMemo(() => [...seas.keys()].filter(id => inSea(id).filter(i => trip?.got.has(i.id)).length >= ENOUGH), [seas, inSea, trip]);
  const question = useCallback((kind: Layer) => {
    const none = { layer: kind, tries: 0, done: false, wrong: null, sea: null, region: 0 };
    const pool: Ask[] = kind === 'names' ? GREECE.regions.filter(r => r.id !== ATHOS).map(r => ({ ...none, key: r.name, name: r.name, region: r.id }))
      : kind === 'towns' ? TOP_TOWNS.map(c => ({ ...none, key: c.name, name: c.name, region: c.region }))
      : known.flatMap(s => inSea(s).filter(i => trip!.got.has(i.id)).map(i => ({ ...none, key: i.id, name: bare(i.it), sea: s })));
    const rest = pool.filter(p => p.key !== lastAsked.current), next = rest[Math.floor(Math.random() * rest.length)];
    if (!next) return;
    lastAsked.current = next.key;
    setAsk(next);
    setSpot(s => ({ ...s, zoom: null, place: null, pick: null, sea: next.sea }));
  }, [known, inSea, trip]);
  const answer = (key: string, name: string) => {
    if (!ask || ask.done) return;
    const right = key === ask.key;
    if (right) setScore(([ok, n]) => [ok + (ask.tries ? 0 : 1), n + 1]);
    setAsk({ ...ask, tries: ask.tries + 1, done: right, wrong: right ? null : name });
  };
  const stop = () => { setAsk(null); setScore([0, 0]); };

  /** a tap in the first layer: the whole of Greece → a sea; a sea → an island */
  const tapSea = (p: Pt) => {
    if (!trip) return;
    const far = inset ? insetIn(box, u, inset === 'large') : null, there = far?.holds(p);
    if (!sea) { const id = there ? 'kastellorizo' : nearest([...trip.byId.keys()].filter(i => !SHAPES.get(i)?.far), p); show({ sea: seaOf(id) }); return; }
    const id = there ? nearest(GREECE.far.ids, far!.back(p)) : nearest([...trip.byId.keys()].filter(i => !SHAPES.get(i)?.far), p, 24 * u);
    if (ask) {
      // islands lie close: a tap within 14 pixels of the one asked for is right, even if another is nearer
      const goal = SHAPES.get(ask.key)!, near = goal.far ? there && away(goal, far!.back(p)) < 14 * u / far!.k : !there && away(goal, p) < 14 * u;
      if (near) answer(ask.key, ask.name); else if (id) answer(id, names.get(id) ?? '');
      return;
    }
    show({ pick: id && seaOf(id) !== sea ? null : id });
  };
  const tapRegion = (region: number | null, at: Pt | null) => {
    if (ask) {
      if (layer === 'names') { if (region) answer(REGIONS.get(region)!.name, REGIONS.get(region)!.name); return; }
      // a town: the nearest dot within 40 pixels counts; with the keyboard, the region it lies in
      const near = at ? TOP_TOWNS.map(c => [Math.hypot(c.x - at.x, c.y - at.y), c.name] as const).sort((a, b) => a[0] - b[0])[0] : null;
      if (near) { if (near[0] < 40 * u) answer(near[1], near[1]); return; }
      const inside = TOP_TOWNS.filter(c => c.region === region), town = inside.find(c => c.name === ask.key) ?? inside[0];
      if (town) answer(town.name, town.name);
      return;
    }
    if (region && !who) show({ zoom: spot.zoom === region ? null : region });
  };
  const regionOf = (e: { target: EventTarget }) => Number((e.target as Element).closest?.('[data-r]')?.getAttribute('data-r')) || null;
  const onClick = (e: MouseEvent) => {
    const r = svg.current!.getBoundingClientRect(), at = r.width ? { x: box[0] + (e.clientX - r.left) / r.width * box[2], y: box[1] + (e.clientY - r.top) / r.height * box[3] } : null;
    if (layer === 'islands') { if (at) tapSea(at); return; }
    // the sea beside a small island counts as its region
    tapRegion(regionOf(e) ?? (at && !(inset && insetIn(box, u, false).holds(at)) ? regionAt(at) : at ? 12 : null), at);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && !ask && !card) { show(pick ? {} : { sea: null, zoom: null, who: null }); return; }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const region = regionOf(e);
    if (region) { e.preventDefault(); tapRegion(region, null); }
  };
  const readLesson = (id: string) => { left = spot; go(`#/arkiv/${id}/karta`); };

  const number = (n: number) => Math.round(n).toLocaleString(i18n.language);
  const about = (r: Region) => <p className="muted">{t(`map.region.${r.id}`)}. {r.id === ATHOS ? t('map.athos') : t('map.people', { n: number(r.pop!), per: number(r.pop! / r.km2!) })}</p>;
  const lessonRow = (v: Visit, i: number, withPlace: boolean) => {
    const L = content.lessons.find(l => l.id === v.lesson);
    return (
      <li key={`${v.lesson}.${v.chapter ?? 0}.${i}`}>
        <button type="button" className="link maplesson" onClick={() => readLesson(v.lesson)}>
          {v.lesson} {v.chapter ? L?.chapters[v.chapter - 1]?.title : L?.theme}
          {withPlace && <span className="muted" lang="el"> {v.place.name}</span>}
        </button>
      </li>
    );
  };
  const badge = (s: Visit['story']) => <span className="mapbadge" style={{ background: ink(s) }} aria-hidden="true">{s.letter}</span>;
  /** the lessons of these visits, by person and place */
  const byPerson = (list: Visit[]) => groupBy(list, v => v.story).map(([s, vs]) => (
    <section key={s.id} className="mapperson">
      <h3>{badge(s)}<span lang="el">{s.name}</span></h3>
      {groupBy(vs, v => v.key).map(([key, here]) => (
        <div key={key}>
          {(!place || place !== key) && <p lang="el" className={here[0].place.approx ? 'guess' : ''}>{here[0].place.name}</p>}
          <ul>{here.map((v, i) => lessonRow(v, i, false))}</ul>
        </div>
      ))}
    </section>
  ));

  // ---- the panel under the map
  let panel;
  const seaChip = (id: string) => { const all = inSea(id), n = all.filter(i => trip!.got.has(i.id)).length; return <button type="button" key={id} className={`small${n ? '' : ' off'}`} onClick={() => show({ sea: id })}><span lang="el">{seaNames.get(id)}</span> <span className="n">{t('ship.of', { n, total: all.length })}</span></button>; };
  if (ask) {
    panel = ask.done
      ? <><p className="mapright">✓ {t('map.right')}</p><h2 lang="el">{ask.name}</h2>{layer === 'towns' && <p lang="el">{REGIONS.get(ask.region)!.name}</p>}{layer === 'names' && <p>{t(`map.region.${ask.region}`)}</p>}<button type="button" className="primary" onClick={() => question(layer)}>{t('map.next')}</button></>
      : <><h2><Trans i18nKey="map.where" values={{ name: ask.name }} components={G} /></h2><p className="muted">{score[1] ? t('map.score', { ok: score[0], n: score[1] }) : t('map.tapMap')}</p>{ask.wrong && <p className="mapwrong">✗ <Trans i18nKey="map.wrong" values={{ name: ask.wrong }} components={G} /></p>}</>;
  } else if (layer === 'islands' && trip) {
    const x = pick ? trip.byId.get(pick) : undefined, leg = sea ? seas.get(sea) : undefined;
    if (x) {
      const got = trip.got.has(x.id), me = SHAPES.get(x.id)!;
      const beside = inSea(sea!).filter(i => i.id !== x.id && SHAPES.get(i.id)!.far === me.far && me.rings.some(r => { for (let k = 0; k < r.length; k += 2) if (away(SHAPES.get(i.id)!, { x: r[k], y: r[k + 1] }) < 9 * u) return true; return false; })).slice(0, 3);
      panel = (
        <>
          <div className="one">
            {got ? <Plate id={x.id} /> : <Pencil id={x.id} />}
            <div><h2 lang="el">{bare(x.it)}</h2><p>{x.sv}. {got ? <Trans i18nKey="map.aboard" values={{ thing: x.object.it }} components={G} /> : t('ship.notYet')}</p></div>
          </div>
          {got && <button type="button" className="wide" onClick={() => setCard(x.id)}>{t('map.openCard')}</button>}
          {beside.length > 0 && <div className="by">{t('map.beside')} {beside.map(i => <button type="button" key={i.id} className="small" lang="el" onClick={() => show({ pick: i.id })}>{bare(i.it)}</button>)}</div>}
        </>
      );
    } else if (leg) {
      const all = inSea(sea!), n = all.filter(i => trip.got.has(i.id)).length;
      panel = <><h2 lang="el">{leg.it}</h2><p>{leg.sv}. {t('map.reached', { n, total: all.length })}</p><div className="seachips">{all.map(i => <button type="button" key={i.id} lang="el" className={`small${trip.got.has(i.id) ? '' : ' off'}`} onClick={() => show({ pick: i.id })}>{bare(i.it)}</button>)}</div></>;
    } else {
      panel = (
        <>
          <h2>{t('map.islandsOf', { n: reached.length, total: trip.plan.islands.length })}</h2>
          <p>{trip.here ? <Trans i18nKey={trip.sailing ? 'map.shipSails' : 'map.shipAt'} values={{ island: names.get(trip.sailing ? trip.next! : trip.here) }} components={G} /> : t('map.shipStart', { place: trip.plan.start.sv })} {t('map.islandsHelp')}</p>
          <div className="seachips">{[...seas.keys()].map(seaChip)}</div>
        </>
      );
    }
  } else if (layer !== 'story') {
    const r = zoom !== null ? REGIONS.get(zoom)! : null;
    panel = r
      ? <><h2 lang="el">{r.name}</h2>{about(r)}{layer === 'towns' && <ul>{townsIn(zoom).map(c => <li key={c.name}><span lang="el">{c.name}</span>, {number(c.pop)}{c.capital && ` (${t('map.capital')})`}</li>)}</ul>}</>
      : <><h2 lang="el">Ελλάδα</h2><p>{t(layer === 'names' ? 'map.namesHelp' : 'map.townsHelp')}</p></>;
  } else if (place) {
    const here = mine.filter(v => v.key === place);
    panel = <><h2 lang="el">{here[0]?.place.name}</h2>{byPerson(here)}</>;
  } else if (who && trip2) {
    panel = (
      <>
        <h2 lang="el">{who.name}</h2>
        <p><Trans i18nKey="map.latest" values={{ place: trip2.way.at(-1)!.name }} components={G} />{trip2.goal && <> <Trans i18nKey="map.heading" values={{ place: trip2.goal.name }} components={G} /></>}</p>
        <ul>{[...mine].reverse().map((v, i) => lessonRow(v, i, true))}</ul>
      </>
    );
  } else if (zoom !== null) {
    const here = visits.filter(v => v.place.region === zoom);
    panel = <>{here.length > 0 && <Coin region={zoom} />}<h2 lang="el">{REGIONS.get(zoom)!.name}</h2>{here.length > 0 && hasCoin(zoom) && <p className="muted">{t(`map.coin.${zoom}`)}</p>}{here.length ? byPerson(here) : <p className="muted">{t('map.empty')}</p>}</>;
  } else {
    panel = <><h2>{t('map.painted', { n: [...painted].filter(r => r !== ATHOS).length })}</h2><p>{t(visits.length ? 'map.paintedHelp' : 'map.none')}</p></>;
  }
  const guesses = layer === 'story' && !ask && labels.some(l => l.cls === 'guess' && content.map && Object.values(content.map.places).some(p => p.approx && p.name === l.text));
  const layers: Layer[] = trip ? ['islands', 'story', 'names', 'towns'] : ['story', 'names', 'towns'];
  const canAsk = layer === 'names' || layer === 'towns' || (layer === 'islands' && known.length > 0);
  const tint = (r: Region) => (layer !== 'story' || painted.has(r.id) ? `t${r.tint}` : 'plain');

  return (
    <main className="mapscreen">
      <TopBar title={t('home.map')} onLeave={onBack} />
      <h1>{t('home.map')}</h1>
      <div className="maprow layers" role="group" aria-label={t('map.show')}>
        {layers.map(l => <button type="button" key={l} className="small" aria-pressed={layer === l} onClick={() => { stop(); setSpot(s => ({ ...START, layer: l, zoom: s.who ? null : s.zoom, sea: s.sea })); }}>{t(`map.${l}`)}</button>)}
      </div>
      {/* taps are read here, on the frame: an island or a town is found by its distance to the tap. Regions and marks are buttons of their own for the keyboard; the islands are in the list below */}
      <div className="mapframe" role="presentation" onClick={onClick} onKeyDown={onKey}>
        <svg ref={svg} className="mp" viewBox={box.map(v => v.toFixed(2)).join(' ')} style={{ aspectRatio: '1' }} role="group" aria-label={t('map.label')}>
          {layer === 'islands' && trip ? (
            <VoyageLayer key={fonts} box={box} u={u} scale={settings.fontScale} reached={reached} next={trip.next} sailing={trip.sailing} names={names} port={trip.plan.start.it}
              show={ask ? 'none' : sea ? 'all' : 'seas'} seas={seaNames} inset={inset} pick={ask ? (ask.done ? ask.key : null) : pick} />
          ) : (
            <>
              <CoinDefs ids={[...painted]} />
              <Base id={land} box={box} u={u} rivers={layer !== 'story'}
                under={GREECE.regions.map(r => <path key={r.id} data-r={r.id} d={LAND.get(r.id)} role="button" tabIndex={who ? -1 : 0} aria-label={r.name} className={`reg ${tint(r)}${ask?.done && ask.region === r.id ? ' hit' : ''}`} />)}
                over={(
                  <>
                    {GREECE.regions.map(r => <path key={r.id} className={`border${layer === 'story' && !painted.has(r.id) ? ' off' : ''}`} d={r.d} strokeWidth={r2((layer === 'story' && !painted.has(r.id) ? 0.8 : 1.3) * u)} />)}
                    <use href={`#${land}`} className={layer === 'story' ? 'pencil' : 'coast'} strokeWidth={r2((layer === 'story' ? 1 : 0.7) * u)} />
                    {zoom !== null && <path className="ring1" d={LAND.get(zoom)} strokeWidth={r2(1.8 * u)} />}
                  </>
                )} />
              {inset && <FarInset box={box} u={u} painted={layer !== 'story' || painted.has(12)} />}
              {layer === 'names' && !ask && <RegionNames zoom={zoom} u={u} scale={settings.fontScale} />}
              {townDots}
              {marks.shapes}
            </>
          )}
          {labels.map(l => <text key={`${l.text} ${l.cls}`} className={`maplabel ${l.cls}`} x={r2(l.x)} y={r2(l.y)} fontSize={r2(l.size)} strokeWidth={r2(3.2 * u)}>{l.text}</text>)}
          {marks.hits.map(h => (
            <circle key={h.label} className="maphit" cx={h.x} cy={h.y} r={18 * u} strokeWidth={2.5 * u} role="button" tabIndex={0} aria-label={h.label}
              onClick={e => { e.stopPropagation(); open(h.hit); }} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); open(h.hit); } }} />
          ))}
        </svg>
      </div>
      {/* under the map, not on it: every corner of Greece has an island somebody looks for */}
      {(sea || zoom !== null || who) && !ask && <div className="maprow"><button type="button" className="small" onClick={() => show({ sea: null, zoom: null, who: null })}>← {t('map.whole')}</button>{sea && pick && <button type="button" className="small" onClick={() => show({})}>← <span lang="el">{seaNames.get(sea)}</span></button>}</div>}
      {layer === 'story' && people.length > 0 && (
        <div className="maprow" role="group" aria-label={t('map.follow')}>
          <button type="button" className="small" aria-pressed={!who} onClick={() => show({ who: null, zoom: null })}>{t('map.all')}</button>
          {people.map(s => <button type="button" key={s.id} className="small mapchip" aria-pressed={who === s} onClick={() => show({ who: s.id, zoom: null })}>{badge(s)}<span lang="el">{s.name}</span></button>)}
        </div>
      )}
      <div className="card mappanel" aria-live={ask ? 'polite' : undefined}>{panel}{guesses && <p className="muted">{t('map.approx')}</p>}</div>
      {canAsk && <button type="button" onClick={() => (ask ? stop() : question(layer))}>{t(ask ? 'map.quizStop' : 'map.quiz')}</button>}
      {card && <IslandCard id={card} onClose={() => setCard(null)} />}
    </main>
  );
}

/** Ro and Kastellorizo in the corner of the other layers. */
function FarInset({ box, u, painted }: { box: Box; u: number; painted: boolean }) {
  const b = insetIn(box, u, false);
  return (
    <g className="inset">
      <rect className="box" x={r2(b.x - 2.5 * u)} y={r2(b.y - 2.5 * u)} width={r2(b.w + 5 * u)} height={r2(b.h + 5 * u)} strokeWidth={r2(u)} />
      <svg x={r2(b.x)} y={r2(b.y)} width={r2(b.w)} height={r2(b.h)} viewBox={`${r2(b.x)} ${r2(b.y)} ${r2(b.w)} ${r2(b.h)}`}>
        <rect className="sea" x={r2(b.x)} y={r2(b.y)} width={r2(b.w)} height={r2(b.h)} />
        <g transform={`translate(${r2(b.ox)} ${r2(b.oy)}) scale(${r2(b.k)})`}><path className="other" d={GREECE.far.land} />{GREECE.far.ids.map(id => <path key={id} className={painted ? 'painted' : 'off'} d={SHAPES.get(id)!.d} strokeWidth={0.9 * u / b.k} />)}</g>
      </svg>
      <rect className="line" x={r2(b.x)} y={r2(b.y)} width={r2(b.w)} height={r2(b.h)} strokeWidth={r2(0.7 * u)} />
    </g>
  );
}
