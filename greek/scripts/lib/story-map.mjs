// Where the stories take place: turns content/map/stories.json (edited by hand) into map positions, and checks it.
import { px } from './map-frame.mjs';

/** The corners of a region's closed paths ("Mx y l dx dy …z"), as flat lists x, y, x, y … */
export function corners(d) {
  return (d.match(/M[^z]*z/g) ?? []).map(part => {
    const n = part.match(/-?\d*\.?\d+/g).map(Number), out = [n[0], n[1]];
    for (let i = 2; i + 1 < n.length; i += 2) out.push(out.at(-2) + n[i], out.at(-1) + n[i + 1]);
    return out;
  });
}
const inside = (g, x, y) => {
  let c = false;
  for (let i = 0, j = g.length - 2; i < g.length; j = i, i += 2) if ((g[i + 1] > y) !== (g[j + 1] > y) && x < (g[j] - g[i]) * (y - g[i + 1]) / (g[j + 1] - g[i + 1]) + g[i]) c = !c;
  return c;
};

/** The region (id) a point lies in. A harbour may fall a little outside the drawn coast, so up to 5 km from land counts too. */
export function regionAt(map, x, y) {
  let best = null, least = 5;
  for (const r of map.regions) for (const g of [...corners(r.d), ...r.islands.flatMap(i => map.islands[i])]) {
    if (inside(g, x, y)) return r.id;
    for (let i = 0; i < g.length; i += 2) { const d = Math.hypot(g[i] - x, g[i + 1] - y); if (d < least) { least = d; best = r.id; } }
  }
  return best;
}

/**
 * raw = the parsed stories.json; chapters = lesson id → number of chapters; map = greece.json ({regions, islands}).
 * errors: something in the file is wrong. missing: chapters no story in the file mentions ("L001.2").
 */
export function storyMap(raw, chapters, map) {
  const errors = [], used = new Set(), places = {}, num = id => Number(String(id).slice(1));
  for (const [key, p] of Object.entries(raw.places ?? {})) {
    const [la, lo] = p.at ?? [];
    if (!p.name || !Number.isFinite(la) || !Number.isFinite(lo)) { errors.push(`place "${key}" needs name and at: [latitude, longitude]`); continue; }
    const [x, y] = px(la, lo), region = regionAt(map, x, y);
    if (!region) { errors.push(`place "${key}" is not on Greek land`); continue; }
    places[key] = { name: p.name, x: +x.toFixed(1), y: +y.toFixed(1), region, ...(p.approx ? { approx: true } : {}) };
  }
  const stories = (raw.stories ?? []).map(s => {
    let last = 0;
    const visits = (s.visits ?? []).flatMap(([where, place]) => {
      const [id, ch] = String(where).split('.'), n = chapters.get(id);
      if (!n || (ch && !(+ch >= 1 && +ch <= n))) { errors.push(`${s.id}: ${where} does not exist`); return []; }
      if (!places[place]) { errors.push(`${s.id}: ${where} is at an unknown place "${place}"`); return []; }
      if (num(id) < last) errors.push(`${s.id}: ${where} is out of order`);
      last = num(id);
      for (let c = ch ? +ch : 1; c <= (ch ? +ch : n); c++) used.add(`${id}.${c}`);
      return [{ lesson: id, chapter: ch ? +ch : null, place }];
    });
    if (s.goal && (!places[s.goal[0]] || !chapters.has(s.goal[1]))) errors.push(`${s.id}: goal ${s.goal.join(', ')} does not exist`);
    return { id: s.id, name: s.name, letter: s.letter, ...(s.goal ? { goal: { place: s.goal[0], from: s.goal[1] } } : {}), visits };
  });
  const missing = [...chapters].flatMap(([id, n]) => Array.from({ length: n }, (_, i) => `${id}.${i + 1}`)).filter(c => !used.has(c));
  return { places, stories, errors, missing };
}
