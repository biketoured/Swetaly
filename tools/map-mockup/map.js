// The map mockup: four base maps (regions, population, elevation, free zoom), layers of places, and a "find it" exercise. Data: map-data.js (build.mjs), pictures in img/ (build-images.mjs).
(function () {
  const M = window.ITALY, ST = window.STORIES, [W, H] = M.box, $ = id => document.getElementById(id), svg = $('map'), q = new URLSearchParams(location.search);
  const SV = { 1: 'Piemonte', 2: 'Aostadalen', 3: 'Lombardiet', 4: 'Trentino-Sydtyrolen', 5: 'Veneto', 6: 'Friuli-Venezia Giulia', 7: 'Ligurien', 8: 'Emilia-Romagna', 9: 'Toscana', 10: 'Umbrien', 11: 'Marche', 12: 'Lazio', 13: 'Abruzzo', 14: 'Molise', 15: 'Kampanien', 16: 'Apulien', 17: 'Basilicata', 18: 'Kalabrien', 19: 'Sicilien', 20: 'Sardinien' };
  const BASES = { reg: 'Regioner', folk: 'Befolkning', hojd: 'Höjd', fri: 'Utforska' }, LAYERS = { namn: 'Namn', stad: 'Städer', mat: 'Mat', vin: 'Vin', ost: 'Ost', dryck: 'Dryck', pasta: 'Pasta', se: 'Sevärt', story: 'Story' }, LOOKS = { akvarell: 'Akvarell', karta: 'Karta', kvall: 'Kväll' };
  const LEAD = { reg: 'Tryck på en region för att komma närmare.', folk: 'Ju starkare färg, desto tätare bor folk. Tryck på en region.', hojd: 'Berg, kullar och slätter. Tryck på en region för att komma närmare.', fri: 'Dra, nyp eller tryck på + och − för att röra dig fritt.' }, NEAREST = 110; // Utforska never shows less than 110 km across
  const nr = n => Math.round(n).toLocaleString('sv-SE');
  const reg = new Map(M.regions.map(r => [r.id, r])), tint = {};
  for (const r of [...M.regions].sort((a, b) => b.nb.length - a.nb.length)) { const taken = r.nb.map(n => tint[n]); tint[r.id] = [0, 1, 2, 3, 4].map(i => (i + r.id) % 5).find(i => !taken.includes(i)); } // neighbours never share a colour
  let base = BASES[q.get('base')] ? q.get('base') : 'reg', layer = LAYERS[q.get('layer')] ? q.get('layer') : 'stad', look = LOOKS[q.get('look')] ? q.get('look') : 'akvarell', zoom = null, box = [0, 0, W, H], ask = null, raf = 0, shown = '';
  const free = () => base === 'fri', relief = () => base === 'hojd' || base === 'fri';

  svg.innerHTML = `<defs><radialGradient id="sea"><stop offset="0" stop-color="var(--sea2)"/><stop offset="1" stop-color="var(--sea)"/></radialGradient><clipPath id="italy">${M.regions.map(r => `<path d="${r.d}"/>`).join('')}</clipPath></defs>
<rect x="-600" y="-600" width="${W + 1200}" height="${H + 1200}" fill="url(#sea)"/><path d="${M.others}" fill="var(--other)" stroke="var(--other)" stroke-width="4"/>
<g id="coast" fill="none" stroke="var(--coast)" opacity=".55">${M.regions.map(r => `<path d="${r.d}"/>`).join('')}</g><g id="pics" pointer-events="none"></g><g id="shade" fill="#101a26" pointer-events="none"><rect width="${W}" height="${H}" style="opacity:var(--shade)"/><path d="${M.others}" style="opacity:var(--shade2)"/></g>
<g id="regs">${M.regions.map(r => `<path class="reg" tabindex="0" role="button" aria-label="${r.name}" data-r="${r.id}" d="${r.d}" fill="var(--l${tint[r.id]})"/>`).join('')}</g>
<path id="prov" d="${M.provinces}" fill="none" stroke="var(--border)" stroke-dasharray="3 3" pointer-events="none" opacity="0"/>
<g fill="none" stroke="var(--water)" stroke-linecap="round" pointer-events="none">${M.rivers.map(r => `<path class="riv" data-w="${r.rank < 7 ? 1.3 : .8}" d="${r.d}"/>`).join('')}</g>
<g fill="var(--water)" pointer-events="none">${M.lakes.map(l => `<path d="${l.d}"/>`).join('')}</g>
<g id="roads" fill="none" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"><path id="rd2" d="${M.roads.main}" stroke="var(--road2)"/><path id="rd1e" d="${M.roads.motorway}" stroke="var(--roadedge)"/><path id="rd1" d="${M.roads.motorway}" stroke="var(--road)"/></g><g id="inset" pointer-events="none"><rect x="${M.sweden.x}" y="${M.sweden.y}" width="${M.sweden.w}" height="${M.sweden.h}" rx="10" fill="var(--sea)" stroke="var(--stone)" stroke-width="2"/><path id="se" d="${M.sweden.d}" fill="var(--blank)" stroke="var(--coast)" stroke-width="1"/></g><g id="marks"></g>`;

  const k = () => box[2] / (svg.clientWidth || 390); // map units (km) per screen pixel
  const wide = m => m.replace('Trentino-Alto Adige', 'Trentino-A. A.').replace('Friuli-Venezia Giulia', 'Friuli-V. G.');
  // which places the chosen layer shows. Towns: the 20 largest, or in one region its largest ones and its capital
  function places() { if (layer === 'namn' || layer === 'story') return []; if (layer !== 'stad') return M.places[layer].filter(p => !zoom || p.region === zoom); if (free() && !ask) return M.cities.filter(c => c.pop >= (box[2] > 800 ? M.cities[19].pop : box[2] > 450 ? 100000 : 50000) || c.capital || box[2] < 330); return zoom ? M.cities.filter(c => c.region === zoom).filter((c, i) => i < 8 || c.capital) : M.cities.slice(0, 20); }
  const short = p => layer === 'stad' || layer === 'se' ? p.name : p.what.split(/[,(]/)[0].trim();

  // labels: placed one by one, most important first; a label that would cover another one is left out
  const ruler = document.createElement('canvas').getContext('2d'), widths = new Map(); document.fonts?.ready.then(() => { widths.clear(); marks(); });
  const wide100 = t => { if (!widths.has(t)) { ruler.font = "600 100px 'EB Garamond', Georgia, serif"; widths.set(t, ruler.measureText(t).width / 100); } return widths.get(t); };
  function marks() {
    const u = k(), hide = !!ask, taken = []; let pins = '', text = ''; const out = p => p.x < box[0] || p.x > box[0] + box[2] || p.y < box[1] || p.y > box[1] + box[3];
    const free4 = b => b[0] >= box[0] + 2 * u && b[2] <= box[0] + box[2] - 2 * u && b[1] >= box[1] + 2 * u && b[3] <= box[1] + box[3] - 2 * u && !taken.some(t => t[0] < b[2] && t[2] > b[0] && t[1] < b[3] && t[3] > b[1]);
    const label = (p, t, { size = 14, cls = '', sides = 'rltb', gap = 7, force, extra = 1 } = {}) => { const w = wide100(t) * size * extra * u, h = size * u, o = gap * u; for (const s of sides) { const x = s === 'r' ? p.x + o : s === 'l' ? p.x - o - w : p.x - w / 2, y = s === 't' ? p.y - o - h : s === 'b' ? p.y + o : p.y - h / 2, b = [x, y, x + w, y + h]; if (!force && !free4(b)) continue; taken.push(b); text += `<text class="lab ${cls}" x="${x.toFixed(2)}" y="${(y + h * .8).toFixed(2)}" font-size="${(size * u).toFixed(3)}" stroke-width="${(3.5 * u).toFixed(3)}">${t}</text>`; return true; } return false; };
    const keep = (p, r) => taken.push([p.x - r * u, p.y - r * u, p.x + r * u, p.y + r * u]);
    if (free()) { const [x, y, w, h] = box; taken.push([x, y, x + 125 * u, y + 34 * u], [x + w - 62 * u, y + h - 108 * u, x + w, y + h]); if (w < W - 1) taken.push([x, y + h - 60 * u, x + 128 * u, y + h]); } // under the scale and the buttons
    const tell = layer === 'story', been = tell ? new Set(told().map(v => v.r)) : null; $('inset').style.display = tell ? '' : 'none'; $('frame').classList.toggle('paint', tell);
    svg.querySelectorAll('.reg').forEach(e => e.classList.toggle('blank', tell && !been.has(+e.dataset.r)));
    $('se').style.fill = been?.has('se') ? 'var(--l3)' : '';
    if (tell) { pins += tale(u, label, keep); const w = M.sweden; if (!who && box[2] > 900) label({ x: w.x + 8 * u, y: w.y + w.h - 10 * u }, 'Sverige', { cls: 'sea', size: 13, sides: 'r', gap: 0 }); taken.push([w.x, w.y, w.x + w.w, w.y + w.h]); }
    const list = (ask ? pool() : places()).filter(p => p.x && !out(p)), far = !zoom && box[2] > 600;
    if ((layer !== 'namn' && layer !== 'story') || ask) for (const p of list) { const r = layer === 'stad' ? (p.pop > 500000 ? 5 : p.pop > 150000 ? 4 : 3) : 4.5; keep(p, r); if (p.flag && !hide) pins += `<circle class="area2" cx="${p.x}" cy="${p.y}" r="${10 * u}"/>`; pins += `<circle class="pin" cx="${p.x}" cy="${p.y}" r="${r * u}" stroke-width="${1.5 * u}"/>`; }
    if (!hide) {
      if (layer === 'namn' && !relief()) for (const r of M.regions) { if ((zoom && zoom !== r.id) || (!zoom && r.km2 < 9500)) continue; label({ x: r.c[0], y: r.c[1] }, zoom ? r.name : wide(r.name), { size: zoom ? 20 : 12, sides: 'c', force: !zoom }); }
      for (const p of list) label(p, short(p) + (p.flag === 'omtvistat' ? ' ?' : ''), { size: far ? (p.pop > 500000 ? 15 : 13) : zoom ? 16 : 14.5 });
      if (free() || (relief() && layer === 'namn')) { const T = M.topo;
        for (const p of T.areas) if (!out(p)) label(p, p.name, { cls: 'area', size: far ? 11 : 14, sides: 'c', extra: 1.3 });
        for (const p of T.seas) if (!out(p)) label(p, p.name, { cls: 'sea', size: 14, sides: 'c' });
        for (const p of [...T.peaks, ...(far ? [] : T.passes)].sort((a, b) => b.h - a.h)) if (!out(p)) { const g = 4.5 * u; if (!label(p, far ? p.name : `${p.name} ${nr(p.h)}`, { size: 12, sides: 'rltb' })) continue; keep(p, 5); pins += `<path class="peak" stroke-width="${u}" d="M${p.x} ${p.y - g}l${g} ${1.7 * g}h${-2 * g}z"/>`; }
        for (const p of T.islands) if (!out(p)) label(p, p.name, { cls: 'sea', size: 12, sides: 'rlbt', gap: 9 });
        if (free() && layer !== 'stad' && !far) for (const p of M.cities) { if (out(p) || (p.pop < 150000 && box[2] > 330 && !p.capital) || taken.length > 90) continue; if (label(p, p.name, { size: 12 })) { keep(p, 3); pins += `<circle cx="${p.x}" cy="${p.y}" r="${2.5 * u}" fill="var(--ink)" stroke="var(--halo)" stroke-width="${u}" pointer-events="none"/>`; } } }
    }
    $('marks').innerHTML = pins + text;
    svg.querySelectorAll('.reg').forEach(e => { const id = +e.dataset.r; e.setAttribute('stroke-width', (id === zoom ? 2.2 : free() ? .8 : 1.1) * u); e.classList.toggle('on', id === zoom); e.classList.toggle('dim', !!zoom && id !== zoom); });
    $('coast').setAttribute('stroke-width', 2 * u); const thick = far ? 1 : 1.8; svg.querySelectorAll('.riv').forEach(e => e.setAttribute('stroke-width', e.dataset.w * u * thick));
    $('prov').setAttribute('stroke-width', .9 * u); $('prov').setAttribute('opacity', zoom ? .7 : 0);
    $('roads').style.display = free() ? '' : 'none'; $('rd2').style.display = box[2] > 600 ? 'none' : ''; $('rd2').setAttribute('stroke-width', 1.1 * u); $('rd1').setAttribute('stroke-width', (far ? 1 : 2) * u); $('rd1e').setAttribute('stroke-width', (far ? 2 : 4) * u);
    if (free()) { const km = [200, 100, 50, 25, 20].find(n => n / u < 110) || 10; $('scale').textContent = km + ' km'; $('scale').style.width = km / u + 'px'; $('back').hidden = box[2] > W - 1; $('in').disabled = box[2] <= NEAREST + .5; $('out').disabled = box[2] > W - 1; }
    pictures();
  }
  // the layer Story. All stories: a region gets its colour and a seal (the middle of its emblem) once a story has been there; closer in, one ring per place with its number of chapters.
  // One person: their journey as a dotted trail that fades backwards, never more than LEGS legs. The slider sets how far the learner has read.
  const nrOf = id => +id.slice(1, 4), order = Object.keys(ST.lessons).sort((a, b) => nrOf(a) - nrOf(b)), LEGS = 4, CLOSE = 500; let till = order.length - 1, nodes = [], who = null;
  const EMB = ['', 'piemonte', 'aosta', 'lombardia', 'trentino', 'veneto', 'friuli', 'liguria', 'emilia', 'toscana', 'umbria', 'marche', 'lazio', 'abruzzo', 'molise', 'campania', 'puglia', 'basilicata', 'calabria', 'sicilia', 'sardegna'], picture = id => window.EMBLEMS.find(e => e.id === id).svg;
  svg.querySelector('defs').insertAdjacentHTML('beforeend', ['hotel', ...EMB.slice(1)].map(id => `<symbol id="em-${id}" viewBox="40 0 40 40">${picture(id).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</symbol>`).join(''));
  const seen = v => nrOf(v[0]) <= nrOf(order[till]);
  const told = () => ST.stories.flatMap(s => s.visits.filter(seen).map(v => ({ s, l: v[0], key: v[1], p: ST.places[v[1]], r: ST.places[v[1]].abroad ? 'se' : ST.places[v[1]].region }))); // every visit the learner has read about
  const seal = r => r === 12 && told().every(v => v.r !== 12 || v.s.id === 'hotel') ? 'hotel' : EMB[r]; // Lazio is Hotel Amor's until another story goes there
  const chapters = vs => new Set(vs.flatMap(v => { const [id, c] = v.l.split('.'); return c ? [v.l] : ST.lessons[id].chapters.map((_, i) => id + '.' + (i + 1)); })).size; // two people in the same chapter count once
  const group = (vs, by) => { const m = new Map(); for (const v of vs) (m.get(v[by]) ?? m.set(v[by], []).get(v[by])).push(v); return [...m]; };
  const apart = (ps, gap) => { for (let i = 0; i < 80; i++) for (let a = 0; a < ps.length; a++) for (let b = a + 1; b < ps.length; b++) { const A = ps[a], B = ps[b]; let dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy); if (d >= gap) continue; const m = (gap - d) / 2; if (d < 1e-6) { dx = Math.cos(a * 2 + b); dy = Math.sin(a * 2 + b); d = 1; } A.x -= dx / d * m; A.y -= dy / d * m; B.x += dx / d * m; B.y += dy / d * m; } return ps; };
  const place = p => p.name.replace(', Roma', '');
  const journey = () => { const vs = told().filter(v => v.s === who), side = vs.at(-1).p.abroad, way = vs.filter((v, i) => v.key !== vs[i - 1]?.key && !v.p.abroad === !side).map(v => v.p), goal = who.goal && nrOf(who.goal[1]) <= nrOf(order[till]) && !way.includes(ST.places[who.goal[0]]) ? ST.places[who.goal[0]] : null; return { vs, way, goal }; };
  function tale(u, label, keep) { const n1 = v => v.toFixed(1), ink = s => `var(--${s.id})`; let out = '';
    if (who) { const { way: P, goal } = journey(), n = P.length, last = P[n - 1], other = [...new Set([...P].reverse())].filter(p => p !== last), dot = (p, r, o) => `<g class="dot" opacity="${o}"><circle cx="${n1(p.x)}" cy="${n1(p.y)}" r="${r * u}" fill="${ink(who)}" stroke="var(--halo)" stroke-width="${1.5 * u}"/>${r > 7 ? `<text x="${n1(p.x)}" y="${n1(p.y + r * .5 * u)}" font-size="${r * 1.45 * u}">${who.letter}</text>` : ''}</g>`;
      if (!who.loose) for (let i = Math.max(0, n - 1 - LEGS); i < n - 1; i++) { const a = P[i - 1] ?? P[i], b = P[i], c = P[i + 1], d = P[i + 2] ?? c, t = (i % 2 ? -1 : 1) * .07, sx = (c.y - b.y) * t, sy = (c.x - b.x) * t; out += `<path class="route" d="M${n1(b.x)} ${n1(b.y)}C${n1(b.x + (c.x - a.x) / 6 - sx)} ${n1(b.y + (c.y - a.y) / 6 + sy)} ${n1(c.x - (d.x - b.x) / 6 - sx)} ${n1(c.y - (d.y - b.y) / 6 + sy)} ${n1(c.x)} ${n1(c.y)}" stroke="${ink(who)}" stroke-width="${2.8 * u}" stroke-dasharray="${.1 * u} ${6 * u}" opacity="${.95 - (n - 2 - i) * .2}"/>`; }
      keep(last, 13); other.forEach(p => keep(p, who.loose ? 9 : 5));
      if (goal) { let dx = goal.x - last.x, dy = goal.y - last.y; if (last.abroad) { dx = -.35; dy = 1; } const L = Math.hypot(dx, dy); dx /= L; dy /= L; const at = (r, w = 0) => n1(last.x + (dx * r - dy * w) * u) + ' ' + n1(last.y + (dy * r + dx * w) * u); out += `<path class="route" d="M${at(17)}L${at(38)}M${at(31, -6)}L${at(38)}L${at(31, 6)}" stroke="${ink(who)}" stroke-width="${2.4 * u}"/>`; keep({ x: last.x + dx * 28 * u, y: last.y + dy * 28 * u }, 9); label({ x: last.x + dx * 42 * u, y: last.y + dy * 42 * u }, 'mot ' + goal.name, { gap: 6, cls: 'guess' }); }
      label(last, place(last), { size: 17, gap: 16, cls: last.approx ? 'guess' : '' });
      for (const p of other) { out += dot(p, who.loose ? 9 : 4.5, who.loose ? 1 : .8); label(p, place(p), { gap: who.loose ? 13 : 8, cls: p.approx ? 'guess' : '' }); }
      nodes = [last, ...other].map(p => ({ x: p.x, y: p.y, places: [p] })); return out + (who.loose ? '' : `<circle class="now" cx="${n1(last.x)}" cy="${n1(last.y)}" r="${11 * u}" fill="${ink(who)}"/>`) + dot(last, who.loose ? 9 : 11, 1); }
    const vs = told(); if (!zoom && !(free() && box[2] <= CLOSE)) { nodes = apart(group(vs, 'r').map(([r]) => ({ x: r === 'se' ? M.sweden.x + M.sweden.w / 2 : reg.get(r).c[0], y: r === 'se' ? M.sweden.y + M.sweden.h * .5 : reg.get(r).c[1], r })), 31 * u); nodes.forEach(p => keep(p, 15));
      return nodes.map(p => `<g class="seal"><circle cx="${n1(p.x)}" cy="${n1(p.y)}" r="${14.5 * u}" stroke-width="${1.2 * u}"/>${p.r === 'se' ? `<text x="${n1(p.x)}" y="${n1(p.y + 6 * u)}" font-size="${19 * u}">❦</text>` : `<use href="#em-${seal(p.r)}" x="${n1(p.x - 11 * u)}" y="${n1(p.y - 11 * u)}" width="${22 * u}" height="${22 * u}"/>`}</g>`).join(''); }
    const r = 12 * u, L = 2 * Math.PI * r; nodes = apart(group(vs.filter(v => !zoom || v.r === zoom), 'key').map(([, v]) => ({ x: v[0].p.x, y: v[0].p.y, places: [v[0].p], v })), 29 * u); nodes.forEach(p => keep(p, 15));
    for (const p of nodes) { const ss = [...new Set(p.v.map(v => v.s))], part = L / ss.length; label(p, place(p.places[0]), { size: 16, gap: 18, cls: p.places[0].approx ? 'guess' : '' }); out += `<g class="ring"><circle cx="${n1(p.x)}" cy="${n1(p.y)}" r="${14.5 * u}" fill="var(--paper)"/>${ss.map((s, i) => `<circle cx="${n1(p.x)}" cy="${n1(p.y)}" r="${r}" fill="none" stroke="${ink(s)}" stroke-width="${3.4 * u}" stroke-dasharray="${part - (ss.length > 1 ? 2.5 * u : 0)} ${L}" stroke-dashoffset="${-part * i}"/>`).join('')}<text x="${n1(p.x)}" y="${n1(p.y + 5 * u)}" font-size="${15 * u}">${chapters(p.v)}</text></g>`; } return out; }
  const badge = s => `<span class="badge" style="background:var(--${s.id})" aria-hidden="true">${s.letter}</span>`;
  const visits = has => ST.stories.filter(s => !who || s === who).flatMap(s => { const by = new Map(); for (const v of s.visits) if (seen(v) && has(ST.places[v[1]])) (by.get(v[1]) ?? by.set(v[1], []).get(v[1])).push(v[0]); return [...by].map(([p, ls]) => `<li>${badge(s)}<span><b>${s.name}, ${ST.places[p].name}</b>${ST.places[p].approx ? ' <span class="muted">(ungefär)</span>' : ''}${ls.map(l => { const [id, ch] = l.split('.'), L = ST.lessons[id]; return `<br>${id} <span lang="it">${ch ? L.chapters[ch - 1] : L.title}</span>`; }).join('')}</span></li>`).concat(s.goal && has(ST.places[s.goal[0]]) && nrOf(s.goal[1]) <= nrOf(order[till]) ? [`<li>${badge(s)}<span><b>${s.name}</b> är på väg till ${ST.places[s.goal[0]].name}.</span></li>`] : []); }).join('');
  $('till').max = order.length - 1; $('till').value = till;
  function story() { $('story').hidden = layer !== 'story'; $('quiz').hidden = layer === 'story'; const on = new Set(told().map(v => v.s)); $('chips').innerHTML = `<button class="chip" data-s="" aria-pressed="${!who}">Alla</button>` + ST.stories.filter(s => on.has(s)).map(s => `<button class="chip" data-s="${s.id}" aria-pressed="${s === who}">${badge(s)}${s.name}</button>`).join(''); $('upto').textContent = `Till och med ${order[till]}: ${ST.lessons[order[till]].title}`; }
  const fit = (ps, least, pad) => { const xs = ps.map(p => p.x), ys = ps.map(p => p.y), w = Math.min(W, Math.max(least, (Math.max(...xs) - Math.min(...xs)) * pad, (Math.max(...ys) - Math.min(...ys)) * pad * W / H)), h = w * H / W, b = [(Math.min(...xs) + Math.max(...xs) - w) / 2, (Math.min(...ys) + Math.max(...ys) - h) / 2, w, h]; return free() ? clamp(b) : b; };
  const north = () => { const w = M.sweden.w + 8, h = w * H / W, b = [M.sweden.x - 4, M.sweden.y + (M.sweden.h - h) / 2, w, h]; return free() ? clamp(b) : b; };
  function follow(s, now) { who = s; zoom = null; $('back').hidden = false; story(); const { way } = journey(); view(way[0].abroad ? north() : fit(way, 170, 1.5), now); info(); }
  $('chips').onclick = e => { const b = e.target.closest('button'); if (!b) return; b.dataset.s ? follow(ST.stories.find(s => s.id === b.dataset.s)) : go(null); $('chips').querySelector(`[data-s="${b.dataset.s}"]`).focus(); };
  $('till').oninput = e => { till = +e.target.value; if (who && !told().some(v => v.s === who)) go(null, true); else if (who) follow(who, true); else { story(); if (zoom) go(zoom, true); else { marks(); info(); } } };

  // the pictures under the map: one for the whole of Italy, and close up the sharp pieces that are in view
  function pictures() { const want = []; if (base === 'folk') want.push(['people-' + (look === 'kvall' ? 'dark' : 'light'), 0, 0, W, H]); if (relief()) { want.push(['relief', 0, 0, W, H]); if (box[2] < 620) for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { const x = c * W / 4, y = r * H / 5; if (x < box[0] + box[2] && x + W / 4 > box[0] && y < box[1] + box[3] && y + H / 5 > box[1]) want.push([`relief-${r}${c}`, x, y, W / 4 + (c < 3 ? .25 : 0), H / 5 + (r < 4 ? .25 : 0)]); } }
    const now = base + look + want.map(p => p[0]); if (now === shown) return; shown = now; const have = new Map([...$('pics').children].map(e => [e.dataset.p, e]));
    for (const [n, x, y, w, h] of want) if (!have.delete(n)) { const e = document.createElementNS('http://www.w3.org/2000/svg', 'image'); e.dataset.p = n; for (const [a, v] of Object.entries({ href: `img/${n}.webp`, x, y, width: w, height: h, preserveAspectRatio: 'none' })) e.setAttribute(a, v); $('pics').append(e); } have.forEach((e, n) => { if (!n.startsWith('relief-') || !relief()) e.remove(); });
    base === 'folk' ? $('pics').setAttribute('clip-path', 'url(#italy)') : $('pics').removeAttribute('clip-path'); }
  const clamp = ([x, y, w]) => { w = Math.max(NEAREST, Math.min(W, w)); const h = w * H / W; return [Math.max(0, Math.min(W - w, x)), Math.max(0, Math.min(H - h, y)), w, h]; };
  const set = b => { box = b; svg.setAttribute('viewBox', b.map(v => v.toFixed(2)).join(' ')); marks(); };
  function view(to, now) { cancelAnimationFrame(raf); const from = box.slice(); if (now || matchMedia('(prefers-reduced-motion: reduce)').matches) return set(to); let t0 = null;
    const f = n => { t0 ??= n; const x = Math.min(1, (n - t0) / 550), e = 1 - (1 - x) ** 3; set(from.map((v, i) => v + (to[i] - v) * e)); if (x < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
  function go(id, now) { zoom = id; if (who) { who = null; story(); } $('back').hidden = !id; if (!id) view([0, 0, W, H], now); else if (id === 'se') view(north(), now); else { const near = layer === 'story' ? told().filter(v => v.r === id).map(v => v.p) : []; if (near.length) view(fit(near, 130, 1.6), now); // Story: close in on the stops
    else { const [x0, x1, y0, y1] = reg.get(id).b, s = Math.max((x1 - x0) / W, (y1 - y0) / H) * 1.3; view([(x0 + x1) / 2 - W * s / 2, (y0 + y1) / 2 - H * s / 2, W * s, H * s], now); } } info(); }
  const about = r => `<p class="muted">${SV[r.id] !== r.name ? SV[r.id] + '. ' : ''}${nr(r.pop)} invånare, ${nr(r.pop / r.istat)} per km².</p>`;
  const line = p => layer === 'stad' ? `<span lang="it">${p.name}</span>, ${nr(p.pop)}${p.capital ? ' (regionens huvudort)' : ''}` : `<b ${layer === 'se' ? '' : 'lang="it"'}>${p.what}</b>: <span lang="it">${p.name}</span>${p.flag === 'trakt' ? ' med omnejd' : ''}${p.flag === 'omtvistat' ? '. <span class="muted">Omtvistat.</span>' : ''}${p.note ? ` <span class="muted">${p.note}</span>` : ''}`;
  function info(p, r = reg.get(zoom)) { if (ask) return; const el = $('info'), draft = LAYERS[layer] && !['namn', 'stad', 'story'].includes(layer);
    if (layer === 'story') { if (p?.places) { el.innerHTML = `<h2>${p.places[0].name}</h2><ul class="stops">${visits(x => x === p.places[0])}</ul>`; return; }
      if (who) { const { vs, way, goal } = journey(); el.innerHTML = `<h2>${who.name}</h2><p>${who.loose ? 'Korta historier, var och en för sig.' : `Senast: ${way.at(-1).name}.${goal ? ` På väg till ${goal.name}.` : ''}`}</p><ul class="trip">${[...vs].reverse().map(v => { const [id, c] = v.l.split('.'), L = ST.lessons[id]; return `<li>${id} <span lang="it">${c ? L.chapters[c - 1] : L.title}</span> <span class="muted">${v.p.name}</span></li>`; }).join('')}</ul>`; return; }
      const se = p === 'se' || zoom === 'se'; if (r || se) { const v = visits(x => se ? x.abroad : x.region === r.id); el.innerHTML = (v && !se ? `<div class="emb">${picture(seal(r.id))}</div>` : '') + (se ? '<h2>Sverige</h2>' : `<h2 lang="it">${r.name}</h2>`) + (v ? `<ul class="stops">${v}</ul>` : '<p class="muted">Ingen berättelse har varit här ännu.</p>'); return; }
      const n = group(told().filter(v => v.r !== 'se'), 'r').length; el.innerHTML = `<h2>${n} av 20 regioner målade</h2><p>En region får färg när en berättelse har varit där. Tryck på en region, eller följ en person.</p><p class="muted">Kursiva platser är ungefärliga.</p>`; return; }
    if (p) { el.innerHTML = `<h2 lang="it">${short(p)}</h2><p>${line(p)}</p><p class="muted" lang="it">${reg.get(p.region).name}</p>`; return; }
    if (!r) { el.innerHTML = `<h2>Italia</h2><p>${LEAD[base]}</p><p>${nr(M.regions.reduce((a, x) => a + x.pop, 0))} invånare i 20 regioner.${layer === 'stad' && !free() ? ' Prickarna är de 20 största städerna.' : ''}${draft ? ' <span class="muted">Exempel (utkast). Ljus ring: hör till en trakt, inte en enda ort. Frågetecken: omtvistat.</span>' : ''}</p>`; return; }
    const ps = free() ? [] : places(); el.innerHTML = `<h2 lang="it">${r.name}</h2>${about(r)}` + (layer === 'namn' || free() ? '' : ps.length ? `<ul>${ps.map(x => `<li>${line(x)}</li>`).join('')}</ul>` : `<p class="muted">Inget här ännu i lagret ${LAYERS[layer]}.</p>`); }
  function legend() { const a = v => (225 / 255 * Math.max(0, v) ** 1.15).toFixed(2), c = look === 'kvall' ? '255,196,92' : '166,50,28';
    $('legend').innerHTML = base === 'folk' ? `<i style="background:linear-gradient(90deg,${[0, .25, .5, .75, 1].map(v => `rgba(${c},${a(v)})`)}),var(--flat)"></i><div><span>25</span><span>300</span><span>4 000 invånare per km²</span></div>` : relief() ? `<i style="background:linear-gradient(90deg,#9eba88,#b2c892,#cdd39e,#e2d3a0,#d1b280,#b48f69,#a89282,#cdc7c2,#fafafa)${look === 'kvall' ? ';filter:brightness(.55)' : ''}"></i><div><span>0</span><span>600</span><span>1 700</span><span>3 300 m</span></div>` : ''; }
  function setBase(v) { base = v; zoom = null; $('frame').classList.toggle('see', v !== 'reg'); $('frame').classList.toggle('free', free()); $('zoom').hidden = $('scale').hidden = !free(); $('shade').style.display = relief() ? '' : 'none'; svg.querySelectorAll('.reg').forEach(e => e.style.fill = v === 'folk' ? 'transparent' : ''); $('flat')?.remove();
    if (v === 'folk') { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.id = 'flat'; g.setAttribute('fill', 'var(--flat)'); g.innerHTML = M.regions.map(r => `<path d="${r.d}"/>`).join(''); $('pics').before(g); } legend(); }

  // Utforska: drag with one finger or the mouse, pinch with two, wheel, buttons or arrow keys
  const fingers = new Map(); let moved = false, start = null; const at = (x, y) => { const r = svg.getBoundingClientRect(); return [(x - r.left) / r.width, (y - r.top) / r.height]; };
  const near = (f, cx = .5, cy = .5, now) => { const w = Math.max(NEAREST, Math.min(W, box[2] * f)), g = w / box[2]; view(clamp([box[0] + box[2] * cx * (1 - g), box[1] + box[3] * cy * (1 - g), w]), now); };
  const grip = () => { const p = [...fingers.values()], c = [p.reduce((a, b) => a + b[0], 0) / p.length, p.reduce((a, b) => a + b[1], 0) / p.length]; return { c, d: p.length > 1 ? Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) : 0, n: p.length }; };
  const begin = () => { start = fingers.size ? { ...grip(), box: box.slice() } : null; };
  svg.addEventListener('pointerdown', e => { if (!free() || e.button) return; if (!fingers.size) moved = false; cancelAnimationFrame(raf); fingers.set(e.pointerId, [e.clientX, e.clientY]); begin(); });
  svg.addEventListener('pointermove', e => { if (!start || !fingers.has(e.pointerId)) return; fingers.set(e.pointerId, [e.clientX, e.clientY]); const g = grip(); if (!moved) { if (Math.hypot(g.c[0] - start.c[0], g.c[1] - start.c[1]) < 6 && Math.abs(g.d - start.d) < 6) return; moved = true; for (const id of fingers.keys()) try { svg.setPointerCapture(id); } catch { /* already lifted */ } }
    const [sx, sy] = at(...start.c), [cx, cy] = at(...g.c), w = Math.max(NEAREST, Math.min(W, start.box[2] * (g.d && start.d ? start.d / g.d : 1))), h = w * H / W, b = clamp([start.box[0] + sx * start.box[2] - cx * w, start.box[1] + sy * start.box[3] - cy * h, w]); cancelAnimationFrame(raf); raf = requestAnimationFrame(() => set(b)); });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (fingers.delete(e.pointerId)) { begin(); if (start && moved) start.box = box.slice(); if (!fingers.size) setTimeout(() => { moved = false; }); } });
  svg.addEventListener('wheel', e => { if (!free()) return; e.preventDefault(); near(1.0015 ** Math.max(-200, Math.min(200, e.deltaY * (e.deltaMode ? 30 : 1))), ...at(e.clientX, e.clientY), true); }, { passive: false });
  $('in').onclick = () => near(.6); $('out').onclick = () => near(1 / .6);

  // the exercise: the names disappear and one is asked for; the nearest place to the tap counts, so small pins are easy to hit
  let score = [0, 0], last = ''; const pool = () => layer === 'namn' ? M.regions : layer === 'stad' ? M.cities.slice(0, 20) : M.places[layer].filter(p => p.flag !== 'omtvistat'); // a disputed origin is never asked for
  function question() { zoom = null; $('back').hidden = true; clear(); const all = pool(); let p; do p = all[Math.floor(Math.random() * all.length)]; while (p.name === last); last = p.name; ask = { ...p, tries: 0 }; view([0, 0, W, H]);
    $('info').innerHTML = `<p>${p.what && layer !== 'se' ? 'Varifrån kommer' : 'Var ligger'}</p><h2 lang="it">${p.what && layer !== 'se' ? p.what : p.name}?</h2>${layer === 'se' ? `<p>${p.what}</p>` : ''}<p class="muted">${score[1] ? `${score[0]} av ${score[1]} rätt på första försöket.` : 'Tryck på kartan.'}</p>`; $('quiz').textContent = 'Sluta öva'; }
  const clear = () => svg.querySelectorAll('.hit').forEach(e => e.classList.remove('hit'));
  function answer(name) { if (ask.done) return; const ok = name === ask.name; ask.tries++;
    if (ok) { ask.done = true; score[1]++; if (ask.tries === 1) score[0]++; const r = layer === 'namn' ? M.regions.find(x => x.name === name).id : ask.region; svg.querySelector(`[data-r="${r}"]`).classList.add('hit');
      $('info').innerHTML = `<p class="right">✓ Rätt!</p><h2 lang="it">${name}</h2>${layer === 'namn' ? '' : `<p lang="it">${reg.get(r).name}</p>`}<button class="main" id="nextq">Nästa</button>`; $('nextq').onclick = question; }
    else { let p = $('info').querySelector('.wrong'); if (!p) $('info').append(p = Object.assign(document.createElement('p'), { className: 'wrong' })); p.textContent = `✗ Det där är ${name}. Försök igen.`; } }
  function tap(e) { if (moved) return; const el = e.target.closest('.reg'), id = el ? +el.dataset.r : 0, key = e.type === 'keydown', close = (list, px) => { if (key) return; const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), n = list.map(p => [Math.hypot(p.x - pt.x, p.y - pt.y), p]).sort((a, b) => a[0] - b[0])[0]; return n && n[0] < px * k() ? n[1] : undefined; };
    if (!ask && layer === 'story') { const n = close(nodes, 22); if (n?.places) { info(n); return; } if (n) { if (!free()) go(n.r); else if (n.r === 'se') { view(north()); info('se'); } else info(null, reg.get(n.r)); return; } if (who && !key) return; }
    if (!ask) { if (free()) { const p = close(places(), 20); if (p) info(p); else if (id) info(null, reg.get(id)); } else if (id) go(id === zoom ? null : id); return; }
    if (layer === 'namn') { if (id) answer(reg.get(id).name); return; }
    if (key) { const p = pool().filter(x => x.region === id); if (p.length) answer((p.find(x => x.name === ask.name) || p[0]).name); return; }
    const p = close(pool(), 40); if (p) answer(p.name); }
  svg.addEventListener('click', tap); svg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(e); } if (e.key === 'Escape' && !ask) go(null); const a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (a && free()) { e.preventDefault(); view(clamp([box[0] + a[0] * box[2] * .2, box[1] + a[1] * box[3] * .2, box[2]])); } if (free() && (e.key === '+' || e.key === '-')) near(e.key === '+' ? .6 : 1 / .6); });
  $('back').onclick = () => go(null);
  const stop = () => { ask = null; score = [0, 0]; clear(); $('quiz').textContent = 'Öva: hitta på kartan'; };
  $('quiz').onclick = () => { if (ask) { stop(); go(null); } else question(); };
  const buttons = (el, all, get, set) => { el.innerHTML = Object.entries(all).map(([id, t]) => `<button data-v="${id}">${t}</button>`).join(''); const mark = () => el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === get())); el.onclick = e => { const b = e.target.closest('button'); if (b) { set(b.dataset.v); mark(); } }; mark(); };
  buttons($('bases'), BASES, () => base, v => { const was = ask; if (was) stop(); const s = who; setBase(v); if (s) { follow(s); return; } go(null); if (was) question(); });
  buttons($('layers'), LAYERS, () => layer, v => { const was = ask; const from = layer; if (from === 'story' && v !== 'story' && (who || zoom === 'se')) { layer = v; go(null); story(); return; } layer = v; story(); if (!was && zoom && (v === 'story') !== (from === 'story')) go(zoom); else if (was) { stop(); if (v === 'story') go(null); else question(); } else { marks(); info(); } });
  const setLook = v => { look = v; document.documentElement.dataset.look = v; legend(); }; buttons($('looks'), LOOKS, () => look, v => { setLook(v); marks(); }); setLook(look); setBase(base); story();
  // the tour: a fingertip plays real taps on the page, so what it shows is what the page does. Any real tap ends it.
  const wait = ms => new Promise(r => setTimeout(r, ms)), slow = q.has('fast') ? .02 : 1; let touring = 0;
  async function tour() {
    const me = ++touring, finger = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'finger' })), say = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'say' }));
    const end = () => { if (touring === me) touring++; finger.remove(); say.remove(); $('demo').textContent = 'Visa hur det fungerar'; }; $('demo').textContent = 'Stoppa visningen';
    const alive = () => touring === me, log = window.TOUR = [];
    const town = n => { const t = pool().find(x => x.name === n), p = new DOMPoint(t.x, t.y).matrixTransform(svg.getScreenCTM()); return [p.x, p.y]; }, region = n => { const c = M.regions.find(r => r.name === n).c, p = new DOMPoint(...c).matrixTransform(svg.getScreenCTM()); return [p.x, p.y]; };
    const mid = el => { const b = el.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, btn = v => mid(document.querySelector(`[data-v="${v}"]`));
    const step = async (text, where, pause = 1900) => { if (!alive()) return; say.textContent = text; await wait(500 * slow); if (!alive()) return; const [x, y] = where(); finger.style.transform = `translate(${x}px,${y}px)`; await wait(900 * slow); if (!alive()) return;
      finger.classList.add('press'); const el = document.elementFromPoint(x, y); el?.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: x, clientY: y })); await wait(250 * slow); finger.classList.remove('press'); await wait(pause * slow + (slow < 1 ? 600 : 0)); log.push([text, $('info').innerText.replace(/\n+/g, ' | ')]); };
    if (ask) stop(); go(null, true); $('bases').scrollIntoView({ block: 'start' }); await wait(300);
    await step('Regionerna, och vad som finns i dem. Här: städerna.', () => btn('stad'), 900);
    await step('Tryck på en region, så kommer du närmare.', () => region('Toscana'));
    await step('Byt lager: vilken pasta kommer härifrån?', () => btn('pasta'), 2600);
    await step('Tillbaka till hela Italien.', () => mid($('back')), 900);
    await step('Befolkning: var bor folk tätast?', () => btn('folk'), 2600);
    await step('Höjd: Alperna, Apenninerna och Poslätten.', () => btn('hojd'), 900);
    await step('Bergens namn.', () => btn('namn'), 2600);
    await step('Utforska: här rör du dig fritt.', () => btn('fri'));
    await step('Zooma in …', () => mid($('in')), 900);
    await step('… och mer: vägar, städer och toppar.', () => mid($('in')), 2600);
    await step('Ostarna.', () => btn('ost'), 2600);
    await step('Tillbaka till regionerna …', () => btn('reg'), 900);
    await step('Story: var berättelserna utspelar sig.', () => btn('story'), 2600);
    await step('Kring Verona möts Axel, Jacob och Julian.', () => region('Veneto'), 2600);
    await step('Eller följ en person.', () => { const c = $('chips').querySelector('[data-s="axel"]'); c.scrollIntoView({ block: 'nearest' }); return mid(c); }, 2600);
    await step('Tillbaka igen …', () => mid($('back')), 900);
    await step('… och städerna, för att öva.', () => btn('stad'), 900);
    await step('Nu försvinner namnen, och du ska hitta en stad.', () => mid($('quiz')), 2000);
    const wrong = () => ask.name === 'Napoli' ? 'Bari' : 'Napoli';
    await step('Fel stad? Kartan säger vad du tryckte på.', () => town(wrong()), 2600);
    await step('Rätt! Regionen lyser upp.', () => town(ask.name), 2600);
    if (alive()) { stop(); go(null); say.textContent = 'Nu är det din tur.'; await wait(1800 * slow); } if (alive()) end();
  }
  $('demo').onclick = () => { if (document.getElementById('finger')) { touring++; $('finger').remove(); $('say').remove(); $('demo').textContent = 'Visa hur det fungerar'; } else tour(); };
  addEventListener('pointerdown', e => { if (e.isTrusted && $('finger') && !e.target.closest('#demo')) { touring++; $('finger').remove(); $('say').remove(); $('demo').textContent = 'Visa hur det fungerar'; } });
  if (q.has('till')) { till = +q.get('till'); $('till').value = till; story(); } go(q.get('r') === 'se' ? 'se' : +q.get('r') || null, true); { const s = layer === 'story' && ST.stories.find(s => s.id === q.get('who')); if (s) follow(s, true); } if (q.has('quiz') && layer !== 'story') question(); if (q.has('tour')) tour(); addEventListener('resize', marks);
})();
