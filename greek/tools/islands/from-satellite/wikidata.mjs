// All islands of Greece from Wikidata (CC0): names, position, area, people, Wikipedia pages. node wikidata.mjs <out.json>
import fs from 'node:fs';
const q = `SELECT ?i ?el ?sv ?en ?at ?area ?pop ?links ?enwiki ?svwiki ?elwiki WHERE {
  ?i wdt:P31/wdt:P279* wd:Q23442 ; wdt:P17 wd:Q41 ; wdt:P625 ?at ; wikibase:sitelinks ?links .
  OPTIONAL { ?i rdfs:label ?el FILTER(lang(?el)='el') } OPTIONAL { ?i rdfs:label ?sv FILTER(lang(?sv)='sv') } OPTIONAL { ?i rdfs:label ?en FILTER(lang(?en)='en') }
  OPTIONAL { ?i p:P2046/psn:P2046/wikibase:quantityAmount ?area } OPTIONAL { ?i wdt:P1082 ?pop }
  OPTIONAL { ?enwiki schema:about ?i ; schema:isPartOf <https://en.wikipedia.org/> } OPTIONAL { ?svwiki schema:about ?i ; schema:isPartOf <https://sv.wikipedia.org/> } OPTIONAL { ?elwiki schema:about ?i ; schema:isPartOf <https://el.wikipedia.org/> } }`;
const r = await fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), { headers: { 'user-agent': 'greek-island-list/1.0', accept: 'application/sparql-results+json' }, signal: AbortSignal.timeout(70000) });
if (!r.ok) { console.error('BLOCK: Wikidata answered', r.status, (await r.text()).slice(0, 200)); process.exit(1); }
const by = new Map();
for (const b of (await r.json()).results.bindings) { const v = k => b[k]?.value, id = v('i').split('/').pop(), [, lo, la] = v('at').match(/Point\(([-\d.]+) ([-\d.]+)\)/), o = by.get(id) ?? { id, el: v('el'), sv: v('sv'), en: v('en'), at: [+(+la).toFixed(4), +(+lo).toFixed(4)], km2: 0, pop: 0, links: +v('links'), enwiki: v('enwiki'), svwiki: v('svwiki'), elwiki: v('elwiki') };
  o.km2 = Math.max(o.km2, v('area') ? +(v('area') / 1e6).toFixed(2) : 0); o.pop = Math.max(o.pop, +(v('pop') ?? 0)); by.set(id, o); }
const all = [...by.values()].sort((a, b) => b.links - a.links); fs.writeFileSync(process.argv[2], JSON.stringify(all, null, 1));
console.log(all.length, 'islands;', all.filter(x => x.km2 >= 1).length, 'with an area of 1 km2 or more;', all.filter(x => x.pop > 0).length, 'with people');
