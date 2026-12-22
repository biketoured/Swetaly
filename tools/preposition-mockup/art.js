// The picture cards for place and direction words (chosen by Edvard 2026-12-22): a sheep and a suitcase in an attic, and a farm.
// Two looks: c3 (watercolour) in light themes, c2 (evening) in dark ones. Layouts give positions only and are shared by both.
// FARM.c3.draw(id, {t, still, uid}) returns SVG markup for viewBox 0 0 300 210; t runs 0 to 1 while a direction card moves.
(function () {
  const FY = 184, BEAM = 66, S = 1.1; // S: the sheep is 10 % larger than in version 5
  let K; // the look being drawn
  // FY: attic floor line under the case; BEAM: top of the roof beam
  const r1 = v => Math.round(v * 10) / 10;
  const mix = (a, b, t) => a + (b - a) * t;

  // ---------- shared shapes ----------
  function cloud(cx, cy, rx, ry, n) { // woolly outline
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; p.push([r1(cx + rx * Math.cos(a)), r1(cy + ry * Math.sin(a))]); }
    let d = 'M' + p[0];
    for (let i = 1; i <= n; i++) { const q = p[i % n], o = p[i - 1], r = r1(Math.hypot(q[0] - o[0], q[1] - o[1]) * .62); d += `A${r} ${r} 0 0 1 ${q}`; }
    return d + 'Z';
  }
  const WOOL_SIDE = cloud(-4, -31, 27, 17, 12), WOOL_REAR = cloud(0, -31, 23, 19, 12), WOOL_FRONT = cloud(0, -29, 23, 18, 12);
  const TAIL = 'M-7 -33Q0 -41 7 -33Q8 -22 0 -12Q-8 -22 -7 -33Z';
  const el = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const ell = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="${fill}" ${extra}/>`;
  const rect = (x, y, w, h, fill, extra = '') => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${fill}" ${extra}/>`;
  const line = (d, col, w, extra = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const g = (x, y, inner, s = 1, flip = false, extra = '') => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1((flip ? -s : s) * 100) / 100} ${r1(s * 100) / 100})" ${extra}>${inner}</g>`;

  // stairs: the same on insu and giu
  const ST = { x0: 62, run: 24, rise: 15, n: 8, floor: 198 };
  const stepY = x => ST.floor - ST.rise * Math.max(0, Math.min(ST.n, Math.floor((x - ST.x0) / ST.run) + 1));
  const stairTop = () => { let d = `M${ST.x0} ${ST.floor}`; for (let i = 0; i < ST.n; i++) d += `V${ST.floor - ST.rise * (i + 1)}h${ST.run}`; return d + 'H300'; };

  // fence ring: posts around an ellipse, back half and front half drawn separately
  function fenceGeo(cx, cy, rx, ry) {
    const pt = a => [r1(cx + rx * Math.cos(a)), r1(cy + ry * Math.sin(a))];
    const half = (from, k) => { const a = []; for (let i = 0; i <= k; i++) a.push(pt(from + Math.PI * i / k)); return a; };
    return { back: half(Math.PI, 6), front: half(0, 6) };
  }

  // the speaker's hand, from the bottom edge: fingers hooked toward us (come) or pointing away (go)
  function handShape(kind, p) {
    const edge = `stroke="${p.edge}" stroke-width="${p.ew}" stroke-linejoin="round"`;
    const finger = (d, w) => line(d, p.edge, w + p.ew * 2) + line(d, p.skin, w);
    const cuff = y => rect(-22, y, 44, 60, p.cuff, 'rx="7" ' + edge);
    if (kind === 'hay') { // a fist held out toward the sheep, with a tuft of hay
      const straw = [[-34, -62], [-24, -72], [-46, -48], [-12, -74], [-40, -34], [0, -66], [-28, -52]];
      return '<g transform="rotate(-38)">' + cuff(6) + '</g>'
        + straw.map(([x, y], i) => line(`M-8 -16Q${r1(x * .45)} ${r1(y * .75)} ${x} ${y}`, p.edge, 5 + p.ew) ).join('')
        + straw.map(([x, y], i) => line(`M-8 -16Q${r1(x * .45)} ${r1(y * .75)} ${x} ${y}`, i % 2 ? '#d9b64f' : '#b9c45c', 5)).join('')
        + line('M2 -6L14 8', p.edge, 5 + p.ew) + '<g transform="rotate(-38)">'
        + el('M-20 10Q-26 -8 -18 -20Q-8 -28 6 -26Q22 -24 22 -6Q22 6 18 12Z', p.skin, edge)
        + finger('M-14 -19v9', 9) + finger('M-4 -22v10', 9) + finger('M6 -22v10', 9) + finger('M15 -18v9', 8) + finger('M-20 2Q-12 -4 0 -3', 9) + '</g>';
    }
    // back of the hand, index finger stretched away toward the horizon
    return '<g transform="rotate(-42)">' + cuff(-2) + finger('M-9 -26V-70', 12) + ell(-9, -69, 3.2, 4.5, p.nail)
      + el('M-19 0Q-24 -26 -15 -34H12Q24 -26 19 0Q0 8 -19 0Z', p.skin, edge) + finger('M3 -31v-3', 10) + finger('M13 -27v-3', 9) + finger('M-18 -10Q-26 -26 -10 -28', 9) + '</g>';
  }

  // ---------- skin c: painted attic and mountain meadow ----------
  let U = '';
  const url = n => `url(#${U}${n})`;
  const lg = (n, stops, x2 = 0, y2 = 1) => `<linearGradient id="${U}${n}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}" stop-opacity="${s[2] ?? 1}"/>`).join('')}</linearGradient>`;
  const rg = (n, stops) => `<radialGradient id="${U}${n}">${stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}" stop-opacity="${s[2]}"/>`).join('')}</radialGradient>`;
  const defsC = () => '<defs>'
    + lg('wool', [[0, '#fffefa'], [.55, '#fbf3e1'], [1, '#cdbb9d']])
    + lg('front', [[0, '#b35a39'], [1, '#76331f']]) + lg('top', [[0, '#c67750'], [1, '#d68b60']])
    + rg('shade', [[0, '#3a2414', .55], [.6, '#3a2414', .34], [1, '#3a2414', 0]])
    + rg('glow', [[0, '#fff3c8', .8], [.55, '#fff0bd', .35], [1, '#fff0bd', 0]])
    + lg('wall', [[0, K.wall[0]], [1, K.wall[1]]]) + lg('floor', [[0, K.floor[0]], [1, K.floor[1]]])
    + lg('sky', [[0, K.sky[0]], [1, K.sky[1]]]) + lg('grass', [[0, K.grass[0]], [1, K.grass[1]]]) + lg('pane', [[0, K.pane[0]], [1, K.pane[1]]])
    + '</defs>';
  const legC = (x1, y1, x2, y2, col = '#3b2c24') => line(`M${x1} ${y1}L${x2} ${y2}`, col, 6.2);
  const DARK = '#4a3830';
  const eyeC = (x, y) => ell(x, y, 3.2, 3.2, '#fdf6e8') + ell(x + .5, y, 1.8, 1.8, '#140e0b');
  const curls = d => line(d, '#cfbc9c', 2.2);
  const C = {
    sheep: {
      side(sw, legs) {
        const s = legs === false ? '' : legC(-9, -20, r1(-9 + sw), -1, '#6a5447') + legC(17, -20, r1(17 + sw), -1, '#6a5447') + legC(-19, -20, r1(-19 - sw), 0) + legC(9, -20, r1(9 - sw), 0);
        return s + ell(-32, -36, 7, 7, url('wool')) + el(WOOL_SIDE, url('wool'))
          + curls('M-20 -37q5 -6 10 0M2 -29q5 -6 10 0M-12 -24q4 -5 8 0M-3 -43q4 -5 9 0') + this.head();
      },
      head() {
        return ell(29, -39, 11.5, 14, DARK, 'transform="rotate(-18 29 -39)"') + ell(32, -33, 7, 8, '#5d473c', 'transform="rotate(-18 32 -33)"')
          + ell(15, -43, 10, 5, '#3b2c24', 'transform="rotate(-24 15 -43)"')
          + el('M18 -47q0 -9 9 -7q4 -5 8 0q7 0 3 7q-5 4 -9 0q-5 4 -11 0Z', url('wool')) + eyeC(31.5, -41);
      },
      rear(sw, turn) {
        const hx = turn * 15;
        return legC(-13, -22, -14, r1(-6 - sw), '#6a5447') + legC(13, -22, 14, r1(-6 + sw), '#6a5447') + legC(-9, -20, -10, r1(sw)) + legC(9, -20, 10, r1(-sw))
          + ell(hx - 13, -52, 9, 5, '#3b2c24', `transform="rotate(20 ${hx - 13} -52)"`) + ell(hx + 13, -52, 9, 5, '#3b2c24', `transform="rotate(-20 ${hx + 13} -52)"`)
          + ell(hx, -53, 11.5, 11, DARK) + el(WOOL_REAR, url('wool'))
          + curls('M-15 -38q5 -6 10 0M5 -40q5 -6 10 0M-13 -22q5 -6 10 0M5 -23q5 -6 10 0')
          + el(TAIL, '#fffcf4', 'stroke="#c4b092" stroke-width="1.6" stroke-linejoin="round"');
      },
      front(sw, noLegs) {
        return (noLegs ? '' : legC(-15, -20, -16, -6, '#6a5447') + legC(15, -20, 16, -6, '#6a5447') + legC(-8, -18, -9, r1(Math.min(0, sw))) + legC(8, -18, 9, r1(Math.min(0, -sw))))
          + el(WOOL_FRONT, url('wool')) + curls('M-20 -25q4 -5 9 0M11 -25q4 -5 9 0M-4 -15q4 -5 8 0')
          + ell(-19, -41, 11, 5, '#3b2c24', 'transform="rotate(-22 -19 -41)"') + ell(19, -41, 11, 5, '#3b2c24', 'transform="rotate(22 19 -41)"')
          + ell(0, -34, 14, 17, DARK) + ell(0, -27, 8, 8, '#5d473c')
          + el('M-12 -46q1 -10 9 -7q3 -5 7 0q8 -2 7 7q-6 4 -11 0q-6 4 -12 0Z', url('wool'))
          + eyeC(-5.5, -37) + eyeC(5.5, -37) + line('M-3 -24q3 3 6 0', '#d9a898', 2);
      },
      hoof: (x, y) => line(`M${x - 2} ${y - 5}L${x} ${y + 4}`, '#3b2c24', 7.5) + ell(x + .5, y + 6, 6, 5, '#221813'),
    },
    case: {
      handle: () => line('M-11 -38v-4q0 -4 4 -4h14q4 0 4 4v4', '#35180e', 6),
      front() {
        let s = rect(-52, -54, 104, 54, url('front'), 'rx="6"') + rect(-52, -54, 104, 4, '#dd9468', 'rx="2"');
        for (const x of [-34, 26]) s += rect(x, -54, 8, 54, '#cfa163') + rect(x - 1.5, -38, 11, 10, '#f3d488', 'rx="2"');
        return s + el('M-52 -54h13l-13 13zM52 -54h-13l13 13zM-52 0h13l-13 -13zM52 0h-13l13 -13z', '#48221a') + this.handle();
      },
      closed() { return el('M-52 -52L-43 -68H43L52 -52Z', url('top')) + el('M-34 -53L-29 -68H-22L-26 -53ZM34 -53L29 -68H22L26 -53Z', '#dcb274') + this.front(); },
      back: () => el('M-45 -68L-50 -122q0 -6 6 -6H44q6 0 6 6L45 -68Z', '#8f442a') + el('M-39 -73L-43 -121H43L39 -73Z', '#5c7f70')
        + line('M-22 -118L-20 -76M0 -118V-76M22 -118L20 -76', '#7fa08f', 1.5) + el('M-52 -54L-44 -70H44L52 -54Z', '#2c2019'),
    },
    shadow: (x, y, rx) => ell(x, y, rx * 1.25, rx * .17 + 2, url('shade')),
    shadowOn: (x, y, rx) => ell(x, y, rx, 4, url('shade')),
    attic() {
      const k = K;
      return rect(0, 0, 300, 210, url('wall')) + ell(70, 50, 100, 80, url('glow'), `opacity="${k.glow}"`)
        + el('M0 0H68L0 54Z', k.roof) + el('M300 0H232L300 54Z', k.roof) + el('M68 0H80L0 63V54Z', k.rafter) + el('M232 0H220L300 63V54Z', k.rafter)
        + ell(36, 32, 20, 20, k.rafter) + ell(36, 32, 15, 15, url('pane')) + (k.night ? ell(40, 28, 4.5, 4.5, '#fdf3cf') + ell(30, 36, 1, 1, '#fff') + ell(28, 26, .9, .9, '#fff') : '') + line('M36 17V47M21 32H51', k.rafter, 3)
        + rect(0, 128, 300, 82, url('floor')) + rect(0, 126, 300, 4, k.skirt)
        + line('M118 130L70 210M182 130L230 210M246 130L330 196M54 130L-30 196M150 130V210', k.plank, 1.3)
        + (k.marks ? line('M22 168h26M196 152h18M238 196h24M96 200h20', k.plank, 1.3) : '')
        + (k.strokes ? line('M10 78Q140 62 292 84M6 106Q160 96 296 110', '#fff', 13, 'opacity=".16"') + line('M8 150Q150 142 294 152M4 190Q140 180 296 194', '#8a6238', 10, 'opacity=".07"') : '')
        + ell(150, 176, 150, 46, url('glow'), `opacity="${k.pool}"`)
        + (k.night ? line('M274 0V24', '#2c211f', 2) + ell(274, 40, 52, 52, url('glow')) + el('M266 28H282L284 50H264Z', '#ffd979') + line('M266 28H282M264 50H284M266 28L264 50M282 28L284 50M269 27Q274 19 279 27', '#3a2a22', 2.5) : '');
    },
    beam: (solid) => rect(-4, BEAM, 308, 11, solid ? '#8d6b4a' : K.beam) + rect(-4, BEAM, 308, 3, solid ? '#c9a577' : K.beamHi),
    farm(o) {
      const k = K;
      return rect(0, 0, 300, 210, url('sky')) + (k.night ? ell(236, 74, 70, 44, url('glow')) : '')
        + el('M0 72L24 56L36 62L58 40L70 50L100 26L112 40L122 36L150 64L176 44L188 50L200 40L232 70L256 56L300 68V95H0Z', k.mtn)
        + el('M88 36L100 26L112 40L104 37L98 43ZM190 49L200 40L211 50L202 47Z', k.snow)
        + el('M0 82Q40 62 90 76T190 72T300 72V100H0Z', k.hill)
        + el('M0 88Q70 76 150 86T300 82V210H0Z', url('grass'))
        + (k.strokes ? line('M8 104Q120 94 290 106M6 140Q150 128 294 146M8 186Q150 172 292 190', '#fff', 11, 'opacity=".13"') : ell(214, 96, 90, 16, k.lit, 'opacity=".5"'))
        + (k.marks ? line('M22 150l3-7M28 151l1-6M270 188l3-8M278 189v-6M250 118l2-5M118 104l2-4', '#7f9056', 2) : '')
        + (o.home ? ell(40, 95, 56, 46, url('glow')) : '')
        + (o.bare ? '' : g(52, 112, ell(4, 1, 48, 6, url('shade'))
          + rect(-30, -34, 60, 34, o.home ? '#f3e2bd' : k.hwall) + rect(-30, -34, 60, 7, '#bda888', 'opacity=".55"')
          + rect(16, -55, 8, 15, '#9d7c64')
          + el('M-39 -30L0 -60L39 -30L34 -28L0 -53L-34 -28Z', o.home ? '#8d3f29' : k.hroof2) + el('M-34 -28L0 -54L34 -28Z', o.home ? '#b25a3a' : k.hroof)
          + rect(5, -22, 13, 22, o.home ? '#6d4630' : '#8d735c', 'rx="2"')
          + rect(-23, -25, 18, 15, o.home ? '#ffd24a' : '#e9cf8c', 'rx="1.5"') + line('M-14 -25V-10M-23 -18H-5', '#8a6a4c', 1.5)));
    },
    path: d => el(d, K.path, 'stroke="#b9a97c" stroke-width="2" stroke-linejoin="round"'),
    stairs() {
      let s = ell(180, 198, 140, 10, url('shade')) + el(stairTop() + `V${ST.floor}Z`, K.stair || '#94704f');
      for (let i = 0; i < ST.n; i++) s += rect(ST.x0 + i * ST.run - 1, ST.floor - ST.rise * (i + 1), ST.run + 2, 4.5, '#d3ab7a') + rect(ST.x0 + i * ST.run, ST.floor - ST.rise * (i + 1) + 4.5, ST.run, 3, '#6f5139', 'opacity=".55"');
      return s;
    },
    fence(pts) {
      let s = '';
      for (const h of [8, 19]) { const d = 'M' + pts.map(p => `${p[0]} ${r1(p[1] - h)}`).join('L'); s += line(d, '#6e4c33', 5.5) + line(d, '#b98c60', 2, 'transform="translate(0 -1.5)"'); }
      for (const p of pts) s += ell(p[0] + 5, p[1] + 1, 10, 3, url('shade')) + rect(p[0] - 4, p[1] - 27, 8, 28, '#82593b', 'rx="3"') + rect(p[0] - 4, p[1] - 27, 3, 27, '#b48659', 'rx="1.5"');
      return s;
    },
    arrow(d, head) {
      return line(d, K.halo, 11, 'opacity=".85"') + el(head, K.arrow, `stroke="${K.halo}" stroke-width="3.5" stroke-linejoin="round"`) + line(d, K.arrow, 6);
    },
    hand(kind) {
      return handShape(kind, { skin: '#e6ae86', nail: '#f6d2b6', cuff: '#3f5f55', edge: '#fff4dc', ew: 2.5, fold: '#a5694a' });
    },
    
  };

  // ---------- layouts: positions only ----------
  const sheep = (x, y, o = {}) => ({ k: 'sheep', x, y, view: 'side', ...o, s: (o.s ?? 1) * S });
  const box = (x, y, o = {}) => ({ k: 'case', x, y, ...o });
  const shadow = (x, y, rx) => ({ k: 'shadow', x, y, rx });
  const on = (x, y, rx) => ({ k: 'on', x, y, rx });
  const arrow = (...p) => ({ k: 'arrow', p });
  const stand = (x, y, o = {}) => [shadow(x, y, 32 * (o.s || 1) * S), sheep(x, y, o)];
  const closed = (x, y = FY, z = 1) => [shadow(x + 3 * z, y, 56 * z), box(x, y, { s: z })];
  const attic = items => ({ scene: 'attic', items });
  const farm = (items, o = {}) => ({ scene: 'farm', items, ...o });

  // walking: ghost and arrow only when still
  const walk = (t, still, from, to, o, arr) => {
    const via = o.via, b = (i) => via ? (1 - t) ** 2 * from[i] + 2 * t * (1 - t) * via[i] + t * t * to[i] : mix(from[i], to[i], t);
    const x = b(0), y = b(1), s = mix(from[2] ?? 1, to[2] ?? 1, t);
    const sw = still ? 0 : 5 * Math.sin(t * Math.PI * 9);
    const out = [];
    if (still) out.push(...(via || o.noGhost ? [] : [sheep(from[0], from[1], { ...o, s: from[2] ?? 1, ghost: true })]), ...arr);
    out.push(...stand(x, y, { ...o, s, sw }));
    return out;
  };

  const fork = () => ({ k: 'path', d: 'M124 210Q132 188 127 174Q110 146 34 116L54 101Q126 122 141 150Q147 128 145 88H155Q153 128 159 150Q174 122 246 101L266 116Q190 146 173 174Q168 188 176 210Z' });
  const straight = () => ({ k: 'path', d: 'M96 210Q134 140 145 86H155Q166 140 204 210Z' });
  const pen = (cx, sheepItems) => {
    const f = fenceGeo(cx, 160, 72, 30);
    return [{ k: 'ground', x: cx, y: 160, rx: 72, ry: 30 }, { k: 'fence', pts: f.back }, ...sheepItems, { k: 'fence', pts: f.front }];
  };
  const stairs = (t, still, up) => {
    const from = up ? 98 : 214, to = up ? 214 : 98, x = mix(from, to, t);
    const o = { onStairs: true, flip: !up, sw: still ? 0 : 4 * Math.sin(t * Math.PI * 9) };
    const out = [{ k: 'stairs' }];
    if (still) out.push(sheep(from, 0, { ...o, ghost: true }), up ? arrow(88, 92, 122, 74, 152, 46) : arrow(168, 42, 142, 54, 122, 82));
    out.push(sheep(x, 0, o));
    return attic(out);
  };

  const layouts = {
    su: () => attic([...closed(150), on(150, FY - 61, 34), sheep(150, FY - 61)]),
    sopra: () => attic([...closed(150), { k: 'beam', solid: true }, on(150, BEAM, 34), sheep(150, BEAM)]),
    sotto: () => attic([shadow(154, FY + 6, 58), sheep(166, FY + 6), box(150, FY - 41), { k: 'head', x: 166, y: FY + 6 }]),
    // face to us, as in version 2: the face and both front hooves over the edge
    dentro: () => attic([shadow(153, FY, 56), box(150, FY, { part: 'back' }), sheep(150, FY - 39, { view: 'front', noLegs: true, s: 1.05 }), box(150, FY, { part: 'front' }),
      { k: 'hoof', x: 127, y: FY - 55 }, { k: 'hoof', x: 174, y: FY - 55 }]),
    dentro2: () => farm(pen(164, stand(162, 174))),
    fuori: () => farm([...pen(214, []), ...stand(64, 176, { flip: true })]),
    davanti: () => attic([...closed(150, FY - 14), ...stand(158, FY + 16)]),
    dietro: () => attic([...stand(192, FY - 36), ...closed(130)]),
    accanto: () => attic([...closed(104), ...stand(210, FY)]),
    sinistra: () => attic([...closed(196), ...stand(90, FY, { flip: true }), arrow(170, 200, 132, 200, 94, 200)]),
    destra: () => attic([...closed(104), ...stand(210, FY), arrow(130, 200, 168, 200, 206, 200)]),
    tra: () => attic([...closed(58, FY, .84), ...closed(242, FY, .84), ...stand(149, FY, { s: .84 })]),
    intorno: () => {
      const at = [[176, 106], [80, 118], [250, 142], [48, 170], [222, 192], [104, 198]];
      const items = [shadow(153, 160, 56), box(150, 160)];
      at.forEach(([x, y], i) => { const it = stand(x, y, { s: .66, flip: x > 150 }); if (i < 2) items.unshift(...it); else items.push(...it); });
      return attic(items);
    },
    vicino: () => attic([...closed(76), ...stand(240, FY)]),
    lontano: () => attic([...stand(240, 139, { s: .5 }), ...closed(62, 198)]),

    verso: (t, s) => attic([...closed(238), ...walk(t, s, [46, FY], [130, FY], {}, [arrow(56, 108, 100, 92, 150, 108)])]),
    via: (t, s) => attic([...closed(60), ...walk(t, s, [160, FY], [246, FY], {}, [arrow(150, 108, 196, 92, 250, 108)])]),
    avanti: (t, s) => attic(walk(t, s, [76, FY], [192, FY], {}, [arrow(108, 106, 160, 106, 228, 106)])),
    indietro: (t, s) => attic(walk(t, s, [224, FY], [108, FY], {}, [arrow(192, 106, 140, 106, 72, 106)])),
    insu: (t, s) => stairs(t, s, true),
    giu: (t, s) => stairs(t, s, false),
    sinistra2: (t, s) => farm([fork(), ...walk(t, s, [150, 206, .92], [66, 126, .74], { view: 'rear', turn: -1, via: [140, 146] }, [arrow(149, 202, 144, 152, 108, 139)])], { bare: true }),
    dritto: (t, s) => farm([fork(), ...walk(t, s, [150, 206, .92], [150, 124, .7], { view: 'rear', turn: 0, via: [150, 169] }, [arrow(150, 202, 150, 172, 150, 146)])], { bare: true }),
    destra2: (t, s) => farm([fork(), ...walk(t, s, [150, 206, .92], [234, 126, .74], { view: 'rear', turn: 1, via: [160, 146] }, [arrow(151, 202, 156, 152, 192, 139)])], { bare: true }),
    casa: (t, s) => farm([{ k: 'path', d: 'M55 111Q76 140 148 152Q226 168 232 210H288Q282 154 170 134Q90 124 70 111Z' },
      ...walk(t, s, [252, 196, 1], [134, 154, .9], { flip: true }, [arrow(206, 126, 162, 98, 100, 96)])], { home: true }),
    diqua: (t, s) => farm([straight(), ...walk(t, s, [150, 112, .5], [128, 186, 1.05], { view: 'front' }, [arrow(74, 96, 56, 126, 62, 172)]),
      { k: 'hand', kind: 'hay', x: 236, y: 196 }], { bare: true }),
    dila: (t, s) => farm([straight(), ...walk(t, s, [146, 192, 1.05], [150, 118, .6], { view: 'rear', turn: 0 }, [arrow(98, 160, 92, 122, 126, 94)]),
      { k: 'hand', kind: 'point', x: 246, y: 196 }], { bare: true }),
  };

  // ---------- drawing ----------
  function drawSheep(P, it) {
    const sw = it.sw || 0;
    let inner;
    if (it.onStairs) { // body tilted along the stairs, legs straight down to the step they stand on
      const ang = -29, rad = ang * Math.PI / 180, dir = it.flip ? -1 : 1; // the stairs slope the same way up and down
      const lift = 3, base = ST.floor - (it.x - ST.x0) * ST.rise / ST.run - lift - 9;
      let legs = '';
      for (const [hx, k] of [[-19, -1], [-9, 1], [9, -1], [17, 1]]) {
        const px = hx * dir * S, c = Math.cos(rad), sn = Math.sin(rad), ly = -20 * S;
        const wx = it.x + px * c - ly * sn, wy = base + px * sn + ly * c, fx = wx + k * sw;
        legs += legC(r1(wx), r1(wy), r1(fx), r1(stepY(fx) - 3));
      }
      inner = legs + `<g transform="translate(${r1(it.x)} ${r1(base)}) rotate(${ang}) scale(${dir * S} ${S})">${P.sheep.side(0, false)}</g>`;
    } else {
      const body = it.view === 'rear' ? P.sheep.rear(sw * .8, it.turn) : it.view === 'front' ? P.sheep.front(sw * .8, it.noLegs)
        : P.sheep.side(sw, !it.noLegs);
      inner = g(it.x, it.y, body, it.s, it.flip);
    }
    return it.ghost ? `<g opacity=".3">${inner}</g>` : inner;
  }
  function drawArrow(P, p) {
    const [x0, y0, cx, cy, x1, y1] = p, a = Math.atan2(y1 - cy, x1 - cx), c = Math.cos(a), s = Math.sin(a);
    const pt = (b, w) => `${r1(x1 - c * b - s * w)} ${r1(y1 - s * b + c * w)}`;
    const bx = r1(x1 - c * 12), by = r1(y1 - s * 12);
    return P.arrow(`M${x0} ${y0}Q${cx} ${cy} ${bx} ${by}`, `M${pt(-4, 0)}L${pt(15, 11)}L${pt(15, -11)}Z`);
  }
  function drawItem(P, it) {
    switch (it.k) {
      case 'sheep': return drawSheep(P, it);
      case 'head': return g(it.x, it.y, P.sheep.head(), S);
      case 'hoof': return P.sheep.hoof(it.x, it.y);
      case 'case': return g(it.x, it.y, it.part === 'back' ? P.case.back() : it.part === 'front' ? P.case.front() : P.case.closed(), it.s || 1);
      case 'shadow': return P.shadow(it.x, it.y, it.rx);
      case 'on': return P.shadowOn(it.x, it.y, it.rx);
      case 'beam': return P.beam(it.solid);
      case 'arrow': return drawArrow(P, it.p);
      case 'stairs': return P.stairs();
      case 'path': return P.path(it.d);
      case 'fence': return P.fence(it.pts);
      case 'ground': return ell(it.x, it.y, it.rx, it.ry, '#c3b083', 'opacity=".75"');
      case 'hand': return g(it.x, it.y, P.hand(it.kind), 1.05);
    }
    return '';
  }

  // ---------- the five looks ----------
  const OUTER = 'M16 9Q84 2 150 6T286 11Q298 58 293 108T288 200Q214 209 150 204T13 200Q3 152 8 102T16 9Z';
  const INNER = 'M24 17Q90 9 152 14T278 18Q289 62 285 108T279 192Q212 200 150 196T22 192Q12 150 17 104T24 17Z';
  const LOOKS = {
    c2: { P: C, name: 'Kväll på gården', idea: 'Skymning och lyktsken: det ljusa fåret lyser mot det mörka.', night: true,
      wall: ['#5d5058', '#83695f'], floor: ['#86644d', '#a57b57'], roof: '#463c46', rafter: '#382f38', skirt: '#4d3d3a', plank: '#6e503d', beam: '#54464a', beamHi: '#6b5a58',
      pane: ['#27395c', '#4c6587'], sky: ['#4f6488', '#f2b98c'], grass: ['#8a9562', '#5f7048'], mtn: '#5f6f8c', snow: '#f3cdb4', hill: '#596f62', lit: '#a3a468', path: '#c9a878',
      hwall: '#c4ab90', hroof: '#7d4a40', hroof2: '#5f372f', stair: '#563c30', arrow: '#ffd66b', halo: '#33251f', glow: .25, pool: .75 },
    c3: { P: C, name: 'Akvarell', idea: 'Som en akvarell i en skissbok: bilden löses upp i kortets papper.', vignette: true, strokes: true,
      wall: ['#ead6ad', '#f4e7cb'], floor: ['#d5ae80', '#e4c69c'], roof: '#d3b68b', rafter: '#b9956a', skirt: '#c49e70', plank: '#c39d70', beam: '#d8bd92', beamHi: '#e6d2ae',
      pane: ['#a9d0e0', '#eef0dc'], sky: ['#b5d8e6', '#f5efdc'], grass: ['#c5d392', '#9db76c'], mtn: '#9dbdcc', snow: '#fdfaf4', hill: '#9cbda4', lit: '#dde6ae', path: '#ecd7a6',
      hwall: '#f1e2c0', hroof: '#cf8f76', hroof2: '#ac6d57', arrow: '#b03a1c', halo: '#fdfaf4', glow: .5, pool: .3 },
  };
  window.FARM = Object.fromEntries(Object.entries(LOOKS).map(([key, look]) => [key, {
    name: look.name, idea: look.idea,
    draw(id, { t = 1, still = true, uid = 'x' } = {}) {
      const P = look.P; K = look; U = uid + '-';
      const l = layouts[id](t, still);
      const bg = l.scene === 'farm' ? P.farm(l) : P.attic() + (l.items.some(i => i.k === 'beam') ? '' : P.beam(false));
      let s = defsC();
      s += look.vignette ? `<clipPath id="${U}o"><path d="${OUTER}"/></clipPath><clipPath id="${U}i"><path d="${INNER}"/></clipPath><g clip-path="${url('o')}" opacity=".45">${bg}</g><g clip-path="${url('i')}">${bg}</g>` : bg;
      for (const it of l.items) { const d = drawItem(P, it); s += look.vignette && ["stairs", "path", "beam"].includes(it.k) ? `<g clip-path="${url("o")}">${d}</g>` : d; } // ground stays inside the painted edge
      return s;
    },
  }]));
})();
