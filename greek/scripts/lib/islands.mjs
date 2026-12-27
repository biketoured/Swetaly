// The ship's islands (content/islands.yaml): what must be right for the voyage to work, and the app's copy of the file.
// Used by the checker (every problem blocks) and by the content build (which stops, so the old content.json stays).
const ARTICLES = /^(ο|η|το|οι|τα) \S/;
/** the longest fact that fits the card without scrolling on a small phone */
export const FACT_MAX = 170;

/** Everything wrong with the file, in plain words; [] = fine. Letters and accents are checked by rules.mjs (checkLetters). */
export function voyageProblems(v) {
  const out = [], say = (id, msg) => out.push(`${id}: ${msg}`), list = Array.isArray(v?.islands) ? v.islands : [], legs = Array.isArray(v?.legs) ? v.legs : [];
  if (!v?.start?.it || !v?.start?.sv) say('start', 'needs it and sv (where the voyage begins)');
  if (list.length !== v?.count) say('count', `the file has ${list.length} islands and says count: ${v?.count}`);
  legs.forEach((l, i) => { if (!l.id || !l.it || !l.sv || !l.sea) say(l.id ?? `leg ${i + 1}`, 'a leg needs id, it, sv and sea'); });
  const ids = new Set(), words = new Map(), order = legs.map(l => l.id);
  let leg = 0;
  list.forEach((x, i) => {
    const id = x?.id ?? `island ${i + 1}`;
    if (!/^[a-z]+(-[a-z]+)*$/.test(String(x?.id ?? ''))) say(id, 'the id must be small letters a–z with hyphens (the drawings and the log use it)');
    if (ids.has(x?.id)) say(id, 'is in the list twice');
    ids.add(x?.id);
    if (!ARTICLES.test(String(x?.it ?? ''))) say(id, `the name "${x?.it ?? ''}" must begin with its article (ο, η, το, οι or τα)`);
    if (!x?.sv) say(id, 'has no Swedish name (sv)');
    const at = order.indexOf(x?.leg);
    if (at < 0) say(id, `leg "${x?.leg}" is not one of ${order.join(', ')}`);
    else if (at < leg) say(id, `is on the leg "${x.leg}", but the ship has left it already: the islands of a leg must stand together, in the order of the legs`);
    else leg = at;
    for (const k of ['nm', 'km2', 'top']) if (!(typeof x?.[k] === 'number' && x[k] > 0)) say(id, `${k} must be a number above 0`);
    if (!ARTICLES.test(String(x?.object?.it ?? ''))) say(id, `the object "${x?.object?.it ?? ''}" must begin with its article`);
    if (!x?.object?.sv) say(id, 'the object has no Swedish meaning (object.sv)');
    const w = x?.object?.it;
    if (w && words.has(w)) say(id, `has the same object (${w}) as ${words.get(w)}`);
    words.set(w, id);
    const fact = String(x?.fact ?? '');
    if (!fact.trim()) say(id, 'has no fact');
    if (fact.length > FACT_MAX) say(id, `the fact is ${fact.length} characters; at most ${FACT_MAX} fit the card`);
    if ((fact.match(/\*/g) ?? []).length % 2) say(id, 'the fact has an odd number of * (Greek words are marked *…*)');
    else if (/\p{Script=Greek}/u.test(fact.replace(/\*[^*]*\*/g, ''))) say(id, 'the fact has Greek letters outside *…*');
    const src = Array.isArray(x?.source) ? x.source : [];
    if (!src.length || src.some(s => !/^https:\/\/\S+$/.test(String(s)))) say(id, 'source must list the pages (https://…) the fact was read on');
  });
  for (const l of order) if (!list.some(x => x?.leg === l)) say(l, 'no island is on this leg');
  return out;
}

/** The app's copy: everything the screens show, without the sources. */
export function voyageOut(v) {
  return {
    start: { it: v.start.it, sv: v.start.sv },
    legs: v.legs.map(({ id, it, sv, note, sea }) => ({ id, it, sv, ...(note ? { note } : {}), sea })),
    islands: v.islands.map(({ id, it, sv, leg, nm, km2, top, object, fact }) => ({ id, it, sv, leg, nm, km2, top, object: { it: object.it, sv: object.sv }, fact })),
  };
}
