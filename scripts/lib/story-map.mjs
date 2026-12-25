// Where the stories take place: turns content/map/stories.json (edited by hand) into map positions, and checks it.
// Used by the app's content build and by the map mockup (tools/map-mockup/build-stories.mjs).
import { px, utm, sweden } from './map-frame.mjs';

/** The region (id) a point lies in, or undefined at sea or abroad. Regions are closed paths of straight lines. */
export function regionAt(regions, x, y) {
  return regions.find(r => {
    let inside = false;
    for (const part of r.d.split('Z').filter(Boolean)) {
      const q = part.slice(1).split('L').map(s => s.split(' ').map(Number));
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y) !== (q[j][1] > y) && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
    }
    return inside;
  })?.id;
}

/**
 * raw = the parsed stories.json; chapters = lesson id → number of chapters; regions = [{id, d}].
 * errors: something in the file is wrong. missing: chapters no story in the file mentions ("L029.1").
 */
export function storyMap(raw, chapters, regions) {
  const errors = [], used = new Set(), places = {}, num = id => Number(String(id).slice(1));
  for (const [key, p] of Object.entries(raw.places ?? {})) {
    const [la, lo] = p.at ?? [];
    if (!p.name || !Number.isFinite(la) || !Number.isFinite(lo)) { errors.push(`place "${key}" needs name and at: [latitude, longitude]`); continue; }
    const abroad = la > 50, [x, y] = abroad ? sweden(la, lo) : px(utm(lo, la)), region = abroad ? null : regionAt(regions, x, y);
    if (!abroad && !region) { errors.push(`place "${key}" is not on Italian land`); continue; }
    places[key] = { name: p.name, x: +x.toFixed(1), y: +y.toFixed(1), ...(abroad ? { abroad: true } : { region }), ...(p.approx ? { approx: true } : {}) };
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
    return { id: s.id, name: s.name, letter: s.letter, ...(s.loose ? { loose: true } : {}), ...(s.goal ? { goal: { place: s.goal[0], from: s.goal[1] } } : {}), visits };
  });
  const missing = [...chapters].flatMap(([id, n]) => Array.from({ length: n }, (_, i) => `${id}.${i + 1}`)).filter(c => !used.has(c));
  return { places, stories, errors, missing };
}
