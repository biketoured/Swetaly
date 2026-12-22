// The pizza collection (Edvard, 2026-12-22): 24 real pizzas drawn in the style of his pizza.png (a flat
// "line-and-colour" icon: thick navy outlines, an orange crust with a cream rim, melted yellow cheese with pale
// highlights, flat toppings with one highlight each, dark dots and strokes as seasoning). Only the toppings change.
// Each pizza is an SVG built from shapes, placed with a seeded random generator, so the same id always draws the same
// pizza. Facts are drafts: each needs a source before it ships (content/checks-pending.md).

const OUT = '#05063c';           // pizza.png's outline: near-black navy
const C = {
  crust: '#ff9e22', crustLight: '#ffe59a', rim: '#ffe08f',
  cheese: '#ffc20e', cheeseLight: '#fff7a3', cheeseWhite: '#fffdf2', bianca: '#fff1c2',
  sauce: '#f4602a', sauceDark: '#d9461c',
  red: '#e4003f', redLight: '#ff6b8a', green: '#7ae284', greenDark: '#3f9a50', leaf: '#56c26a',
};
const f = p => p.map(v => v.toFixed(1)).join(',');
const hash = s => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 2166136261);
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

/** a smooth closed path through points (Catmull-Rom as cubic Béziers) */
function closed(pts) {
  const n = pts.length; let d = `M${f(pts[0])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += `C${f([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${f([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${f(p2)}`;
  }
  return d + 'Z';
}
/** a wobbly circle: radius R, wobble amp, n points */
function wobPts(R, amp, n, rand, cx = 60, cy = 60) {
  const ph = rand() * 6.3, pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, r = R + amp * (0.6 * Math.sin(a * 3 + ph) + (rand() - 0.5)); pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return pts;
}
function wob(R, amp, n, rand, cx = 60, cy = 60) { return closed(wobPts(R, amp, n, rand, cx, cy)); }
/** the same smooth curve as closed(pts), as a dense polyline (k points per segment) */
function dense(pts, k = 6) {
  const n = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    for (let j = 0; j < k; j++) { const t = j / k, u = 1 - t;
      out.push([0, 1].map(d => u * u * u * p1[d] + 3 * u * u * t * c1[d] + 3 * u * t * t * c2[d] + t * t * t * p2[d])); }
  }
  return out;
}
/** a hand-drawn, broken outline along a closed curve: strokes of varying length and width with gaps (pizza.png's
 *  inner lines come and go); cover is the share of the curve drawn */
function broken(pts, rand, cover = 0.6, w = [1.3, 2.1], col = OUT) {
  const D = dense(pts, 8), n = D.length; let i = Math.floor(rand() * n), done = 0, s = '';
  while (done < n) {
    const run = 14 + Math.floor(rand() * 30), gap = Math.max(2, Math.round(run * (1 - cover) / cover * (0.5 + rand())));
    const seg = Array.from({ length: Math.min(run, n - done) + 1 }, (_, j) => D[(i + j) % n]);
    s += `<path d="M${seg.map(f).join('L')}" fill="none" stroke="${col}" stroke-width="${(w[0] + rand() * (w[1] - w[0])).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    i = (i + run + gap) % n; done += run + gap;
  }
  return s;
}
const g = (x, y, a, body, k = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})${k !== 1 ? ` scale(${k.toFixed(2)})` : ''}">${body}</g>`;
const st = (w = 1.8) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// ---- toppings: each draws at (0,0); size about 6–8 units on a 120 pizza ----
const T = {
  salame: r => `<circle r="7" fill="${C.red}" ${st(2)}/><path d="M-4.3,-2.6 A5 5 0 0 1 0.8,-4.8" fill="none" stroke="${C.redLight}" stroke-width="1.6" stroke-linecap="round"/>`,
  salamePiccante: r => `<circle r="6.6" fill="#c8002f" ${st(2)}/><path d="M-4,-2.4 A4.6 4.6 0 0 1 0.6,-4.4" fill="none" stroke="${C.redLight}" stroke-width="1.5" stroke-linecap="round"/><circle cx="2" cy="1.5" r=".8" fill="${OUT}"/><circle cx="-1.5" cy="2.4" r=".8" fill="${OUT}"/>`,
  chili: r => `<path d="M-2,-.8 L2,-1.2 L1.2,1.2 Z" fill="${C.red}" ${st(1)}/>`,
  oliveBlack: r => `<circle r="4" fill="#2b2d4a" ${st(2)}/><circle r="1.5" fill="#fffbe0"/>`,
  oliveGreen: r => `<circle r="4.2" fill="${C.green}" ${st(2)}/><circle r="1.5" fill="${OUT}"/>`,
  basil: r => `<path d="M0,-6.5 C5,-3.5 4.6,3 0,6.5 C-4.6,3 -5,-3.5 0,-6.5Z" fill="${C.leaf}" ${st(1.7)}/><path d="M0,-4.5 L0,4.5" stroke="${OUT}" stroke-width="1" stroke-linecap="round"/>`,
  mushroom: r => `<path d="M-6.5,0.5 C-6.5,-6.5 6.5,-6.5 6.5,0.5 Z M-2.2,0.5 L-2.6,5.5 L2.6,5.5 L2.2,0.5" fill="#f3e2c2" ${st(1.7)}/><path d="M-4,-1.4 L4,-1.4" stroke="#c9a77a" stroke-width="1.2" stroke-linecap="round"/>`,
  // ham (Edvard 2026-12-22: redesign): a cut slice, roughly square, a pale band of fat along its top edge, one corner curled
  ham: r => { const j = () => (r() - .5) * 2.2, a = [-6 + j(), -5 + j()], b = [6 + j(), -5.4 + j()], c = [5.8 + j(), 5.2 + j()], d = [-5.8 + j(), 5.4 + j()];
    const m = (p, q, ox, oy) => f([(p[0] + q[0]) / 2 + ox, (p[1] + q[1]) / 2 + oy]);
    const body = `M${f(a)} Q${m(a, b, 0, -1.2)} ${f(b)} Q${m(b, c, 1, 0)} ${f(c)} Q${m(c, d, 0, 1.2)} ${f(d)} Q${m(d, a, -1, 0)} ${f(a)}Z`;
    const fat = `M${f(a)} Q${m(a, b, 0, -1.2)} ${f(b)} L${f([b[0] - .3, b[1] + 2.4])} Q${m(a, b, 0, 1.2)} ${f([a[0] + .3, a[1] + 2.4])}Z`;
    return `<path d="${body}" fill="#f58aa0"/><path d="${fat}" fill="#ffe2e8"/><path d="M${f([a[0] + .3, a[1] + 2.4])} Q${m(a, b, 0, 1.2)} ${f([b[0] - .3, b[1] + 2.4])}" fill="none" stroke="#d9607a" stroke-width=".9"/>`
      + `<path d="M-3.2,.6 Q-.6,-.6 2,1" fill="none" stroke="#ffbccb" stroke-width="1.4" stroke-linecap="round"/><path d="M-2.6,3.2 Q0,2.4 1.6,3.4" fill="none" stroke="#e66f89" stroke-width="1" stroke-linecap="round"/>`
      + `<path d="${body}" fill="none" ${st(1.8)}/>`; },
  crudo: r => `<path d="M-8,-2 C-5,-5 -2,1 1,-2 C4,-5 6,0 8,-2 L8,2 C6,4 4,-1 1,2 C-2,5 -5,-1 -8,2 Z" fill="#f06d7d" ${st(1.6)}/><path d="M-7,1.2 C-5,-.8 -2,3 1,.6 C3.6,-1.4 5.6,2 7.4,.8" fill="none" stroke="#ffd6dc" stroke-width="1.1" stroke-linecap="round"/>`,
  artichoke: r => `<path d="M0,6.5 L-5.5,-3 Q0,-7.5 5.5,-3 Z" fill="#a6d46a" ${st(1.7)}/><path d="M0,5 L-2.6,-3.4 M0,5 L2.6,-3.4" stroke="${OUT}" stroke-width="1" stroke-linecap="round"/>`,
  anchovy: r => `<path d="M-8,0 Q0,-3.6 8,0 Q0,1.8 -8,0Z" fill="#9aa0b4" ${st(1.5)}/><path d="M-5,-.5 Q0,-2 5,-.5" fill="none" stroke="#d4d8e6" stroke-width=".9"/>`,
  caper: r => `<circle r="2" fill="#6fbf4a" ${st(1.3)}/>`,
  garlic: r => `<ellipse rx="2.6" ry="1.7" fill="#fffbe8" ${st(1.3)}/>`,
  dot: r => `<circle r=".9" fill="${OUT}"/>`,
  greenDot: r => `<circle r="1" fill="${C.greenDark}"/>`,
  stroke: r => `<path d="M-2.2,0 Q0,-1.6 2.2,0" fill="none" stroke="${OUT}" stroke-width="1.3" stroke-linecap="round"/>`,
  mozzarella: r => `<path d="${blobPath(7, r)}" fill="${C.cheeseWhite}" ${st(1.8)}/><path d="M-3.5,-2.5 Q-1,-4 1.5,-3" fill="none" stroke="#fff7a3" stroke-width="1.4" stroke-linecap="round"/>`,
  bufala: r => `<path d="${blobPath(8.4, r)}" fill="${C.cheeseWhite}" ${st(1.9)}/><path d="M-4,-3 Q-1,-5 2,-4" fill="none" stroke="#ece6cf" stroke-width="1.4" stroke-linecap="round"/>`,
  gorgonzola: r => `<path d="${blobPath(6.4, r)}" fill="#f7f4e6" ${st(1.8)}/><circle cx="-2" cy="-1" r="1" fill="#5a78b8"/><circle cx="1.8" cy="1.4" r=".9" fill="#5a78b8"/><circle cx="1" cy="-2.4" r=".7" fill="#5a78b8"/>`,
  fontina: r => `<path d="${blobPath(6.2, r)}" fill="#ffe27a" ${st(1.8)}/>`,
  provola: r => `<path d="${blobPath(6.6, r)}" fill="#fff4cf" ${st(1.8)}/><path d="M-3,-2 Q0,-3.6 2.8,-2.2" fill="none" stroke="#e6c88a" stroke-width="1.3" stroke-linecap="round"/>`,
  parmigiano: r => `<path d="M-3.6,1.8 L-1,-3.2 L3.8,-1 L2,2.6 Z" fill="#fff1b8" ${st(1.3)}/>`,
  ricotta: r => `<path d="M-3.4,2 L-1.6,-3 L3.4,-1.6 L1.4,2.8 Z" fill="#ffffff" ${st(1.3)}/>`,
  pear: r => `<path d="M-6.5,3 Q0,-7.5 6.5,3 Q0,-.5 -6.5,3Z" fill="#f2f08a" ${st(1.7)}/><path d="M-5,1.6 Q0,-5.6 5,1.6" fill="none" stroke="#9ccf4a" stroke-width="1.1"/>`,
  walnut: r => `<path d="${blobPath(3.6, r)}" fill="#a8672e" ${st(1.5)}/><path d="M0,-2.6 L0,2.6" stroke="${OUT}" stroke-width=".9"/>`,
  tuna: r => `<path d="${blobPath(4.6, r)}" fill="#e2b48a" ${st(1.6)}/><path d="M-2.4,0 Q0,-1.6 2.4,0" fill="none" stroke="#b7895f" stroke-width="1"/>`,
  onion: r => `<path d="M-7,1.5 A7 7 0 0 1 7,1.5 L4.6,1.5 A4.6 4.6 0 0 0 -4.6,1.5 Z" fill="#c25aa8" ${st(1.5)}/>`,
  mussel: r => `<ellipse rx="5.6" ry="3.4" fill="#2b2d4a" ${st(1.8)}/><ellipse rx="3.4" ry="1.7" fill="#ff9a3c"/>`,
  clam: r => `<path d="M-5.6,2.6 Q0,-8 5.6,2.6 Q0,4.4 -5.6,2.6Z" fill="#f3e2c2" ${st(1.6)}/><path d="M0,2.8 L0,-3.4 M-2.6,2.6 L-1.4,-2.4 M2.6,2.6 L1.4,-2.4" stroke="#c9a77a" stroke-width=".9"/>`,
  shrimp: r => `<path d="M-5,-3 C2,-6 7,0 2,5" fill="none" stroke="${OUT}" stroke-width="6" stroke-linecap="round"/><path d="M-5,-3 C2,-6 7,0 2,5" fill="none" stroke="#ff8a5c" stroke-width="3.6" stroke-linecap="round"/><path d="M2,5 L-1.5,6.4 L.8,3.4" fill="#ff8a5c" ${st(1.1)}/>`,
  potato: r => `<circle r="6" fill="#ffe9a0" ${st(1.8)}/><path d="M-3.6,-2.4 Q-1,-4 2,-3.4" fill="none" stroke="#e8b85a" stroke-width="1.3" stroke-linecap="round"/>`,
  rosemary: r => `<path d="M-7,0 L7,0" stroke="${OUT}" stroke-width="1.1" stroke-linecap="round"/>${[-5, -2.5, 0, 2.5, 5].map(x => `<path d="M${x},0 L${x + 1.6},-2.6 M${x},0 L${x + 1.6},2.6" stroke="#2f7a3f" stroke-width="1.4" stroke-linecap="round"/>`).join('')}`,
  rucola: r => `<path d="M-7,0 L-5,-3 L-3.5,-1 L-2,-4 L0,-1.4 L1.6,-4.2 L3,-1.2 L5,-3.4 L7,0 L5,2.4 L2.6,1.2 L.6,3.4 L-1.4,1.4 L-3.6,3.2 L-5,1.2 Z" fill="#5cc35a" ${st(1.4)}/>`,
  bresaola: r => `<circle r="6.8" fill="#b3203c" ${st(2)}/><path d="M-4,-2.4 A4.6 4.6 0 0 1 .6,-4.6" fill="none" stroke="#e0566e" stroke-width="1.4" stroke-linecap="round"/>`,
  mortadella: r => `<circle r="8.4" fill="#ffb3c1" ${st(2)}/><circle cx="-3" cy="-2" r=".9" fill="#fff"/><circle cx="2.4" cy="2.6" r="1" fill="#fff"/><circle cx="3" cy="-3" r=".8" fill="#fff"/><circle cx="-1" cy="3" r="1" fill="#7cc24a"/><circle cx="1" cy="-.6" r=".9" fill="#7cc24a"/>`,
  pistachio: r => `<path d="M-1.6,-1 L1.2,-1.6 L1.6,1 L-1,1.6 Z" fill="#9ee06a" ${st(1)}/>`,
  stracciatella: r => `<path d="${blobPath(6, r)}" fill="${C.cheeseWhite}" ${st(1.6)}/>`,
  eggplant: r => `<circle r="6.8" fill="#5c2f6e" ${st(1.9)}/><circle r="5" fill="#fbe7b0"/><circle cx="-1.6" cy="-1" r=".7" fill="#c9a77a"/><circle cx="1.4" cy="1.2" r=".7" fill="#c9a77a"/>`,
  guanciale: r => `<rect x="-2.8" y="-2.8" width="5.6" height="5.6" rx="1.2" fill="#ffd9cf" ${st(1.5)}/><path d="M-2,0 L2,0" stroke="#f08a96" stroke-width="1.2" stroke-linecap="round"/>`,
  egg: r => `<path d="${blobPath(10.5, r)}" fill="${C.cheeseWhite}" ${st(2)}/><circle r="4.8" fill="#ffb00c" ${st(1.8)}/><path d="M-2.6,-1.6 A2.8 2.8 0 0 1 0,-3" fill="none" stroke="#ffe27a" stroke-width="1.3" stroke-linecap="round"/>`,
  wurstel: r => `<circle r="5" fill="#e8826a" ${st(1.8)}/><circle r="2.7" fill="#f4a68e"/>`,
  fries: r => `<rect x="-1.5" y="-6" width="3" height="12" rx="1" fill="#ffd23c" ${st(1.4)}/>`,
  pineapple: r => `<path d="M-5,3.4 L-3,-3.6 L3,-3.6 L5,3.4 Z" fill="#fff6a8" ${st(1.7)}/><path d="M-1,-2 L-1.6,2.4 M1.4,-2 L2,2.4" stroke="#e0b520" stroke-width="1" stroke-linecap="round"/>`,
  zucchini: r => `<circle r="5.4" fill="#4fae4a" ${st(1.8)}/><circle r="3.9" fill="#eef8c4"/>`,
  pepperRed: r => `<path d="M-6,2 Q0,-5 6,2" fill="none" stroke="${OUT}" stroke-width="5.6" stroke-linecap="round"/><path d="M-6,2 Q0,-5 6,2" fill="none" stroke="#ff4a3a" stroke-width="3.2" stroke-linecap="round"/>`,
  pepperYellow: r => `<path d="M-6,2 Q0,-5 6,2" fill="none" stroke="${OUT}" stroke-width="5.6" stroke-linecap="round"/><path d="M-6,2 Q0,-5 6,2" fill="none" stroke="#ffd23c" stroke-width="3.2" stroke-linecap="round"/>`,
  sausage: r => `<path d="${blobPath(3.9, r)}" fill="#b06a45" ${st(1.6)}/><path d="M-1.6,-1.4 Q0,-2.2 1.4,-1.4" fill="none" stroke="#d99a72" stroke-width="1" stroke-linecap="round"/>`,
  friarielli: r => `<path d="M-6.5,0 C-4,-5 3,-5 6.5,-1 C3,4 -4,4.5 -6.5,0Z" fill="#2f8f45" ${st(1.6)}/><path d="M-5,0 Q0,-1.2 5,-1" fill="none" stroke="${OUT}" stroke-width="1"/>`,
  pomodorino: r => `<circle r="4.8" fill="#ff4a3a" ${st(1.8)}/><circle r="2.6" fill="#ffb09a"/><circle cx="-.9" cy=".2" r=".6" fill="#fff3a0"/><circle cx=".9" cy="-.4" r=".6" fill="#fff3a0"/>`,
  banana: r => `<circle r="4.8" fill="#fff2b0" ${st(1.7)}/><circle r="1.6" fill="none" stroke="#d9b84a" stroke-width="1"/>`,
  peanut: r => `<path d="M-2.6,0 C-2.6,-2.2 -.6,-2.2 0,-1 C.6,-2.2 2.6,-2.2 2.6,0 C2.6,2.2 .6,2.2 0,1 C-.6,2.2 -2.6,2.2 -2.6,0Z" fill="#d9a05a" ${st(1.1)}/>`,
  curry: r => `<circle r="1.1" fill="#d98a0c"/>`,
  nduja: r => `<path d="${blobPath(4.6, r)}" fill="#c8361f" ${st(1.6)}/><path d="M-1.8,-1.6 Q0,-2.6 1.8,-1.6" fill="none" stroke="#ff7a52" stroke-width="1" stroke-linecap="round"/>`,
  mince: r => `<path d="${blobPath(3.2, r)}" fill="#7a4a30" ${st(1.4)}/>`,
  jalapeno: r => `<circle r="4.4" fill="#3f9a3c" ${st(1.6)}/><circle r="2.9" fill="#bfe08a"/><circle cx="-.9" cy="-.6" r=".6" fill="#fffbe0"/><circle cx=".9" cy=".6" r=".6" fill="#fffbe0"/>`,
  fillet: r => `<ellipse rx="6.6" ry="5" fill="#d9a47c" ${st(1.8)}/><ellipse rx="4.2" ry="3" fill="#f0c9a6"/>`,
  salt: r => `<rect x="-1" y="-1" width="2" height="2" fill="#ffffff" stroke="${OUT}" stroke-width=".6"/>`,
  // kebab (Edvard 2026-12-22: redesign): a thin shaving off the spit, curled, browned, charred along its lower edge
  kebab: r => { const k = 0.85 + r() * 0.3, x = v => (v * k).toFixed(1);
    return `<path d="M${x(-6)},-.4 C${x(-3)},-3.8 ${x(3)},-4 ${x(6)},-1.4 C${x(6.8)},-.4 ${x(6.2)},1 ${x(5)},.9 C${x(2.4)},-.9 ${x(-2.4)},-.5 ${x(-5)},2 C${x(-6.2)},2.6 ${x(-6.8)},.6 ${x(-6)},-.4Z" fill="#bf7a40" ${st(1.5)}/>`
      + `<path d="M${x(5)},.9 C${x(2.4)},-.9 ${x(-2.4)},-.5 ${x(-5)},2" fill="none" stroke="#7a3a16" stroke-width="1.2" stroke-linecap="round"/>`
      + `<path d="M${x(-4)},-1 C${x(-1.6)},-2.8 ${x(1.6)},-3 ${x(4)},-1.8" fill="none" stroke="#e8aa70" stroke-width="1.1" stroke-linecap="round"/>`
      + `<circle cx="${x(-1)}" cy="-1.3" r=".5" fill="#5c2a10"/><circle cx="${x(2.2)}" cy="-1.6" r=".5" fill="#5c2a10"/>`; },
  // new for the regional pizzas (2026-12-22)
  scarola: r => { const pts = []; for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * Math.PI, rr = (i % 2 ? 0.8 : 1) * (0.92 + r() * 0.16); pts.push([8 * rr * Math.cos(a), 4.6 * rr * Math.sin(a)]); }
    return `<path d="${closed(pts)}" fill="#a8dc6a" ${st(1.4)}/><path d="M-6.4,.3 Q0,-.8 6.6,0" fill="none" stroke="#eef9cf" stroke-width="1.6" stroke-linecap="round"/><path d="M-2,0 L-3.4,-2.6 M2,-.2 L3.4,-2.8 M0,0 L1,2.6" fill="none" stroke="#6faa40" stroke-width=".9" stroke-linecap="round"/>`; },
  tuma: r => `<rect x="-3.4" y="-3.4" width="6.8" height="6.8" rx="1.5" fill="#fffaee" ${st(1.6)}/><path d="M-2,-1.8 L1.4,-1.8" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round"/>`,
  // zucchini flower, opened flat on the pizza: a fan of five rounded petals from a green calyx
  fiore: r => { const pts = [[-6, -1.6]]; for (let i = 0; i <= 10; i++) { const t = -1 + i / 5, rr = i % 2 ? 7.4 : 10.6; pts.push([-6 + rr * Math.cos(t * .95), rr * Math.sin(t * .95)]); } pts.push([-6, 1.6]);
    const veins = [-.8, -.4, 0, .4, .8].map(t => `M-5,0 L${f([-6 + 9.4 * Math.cos(t * .95), 9.4 * Math.sin(t * .95)])}`).join(' ');
    return `<g transform="scale(1.3)"><path d="${closed(pts)}" fill="#ffbe1f" ${st(1.5)}/><path d="${veins}" fill="none" stroke="#ec8a0a" stroke-width="1" stroke-linecap="round"/><path d="M-3,-3.4 Q.6,-5.6 3,-6" fill="none" stroke="#ffe48f" stroke-width="1.2" stroke-linecap="round"/>`
      + `<path d="M-7.6,-2 L-4.4,0 L-7.6,2Z" fill="#5aa84a" ${st(1)}/><path d="M-7.6,0 L-10,-.3" stroke="#3f8a3a" stroke-width="2" stroke-linecap="round"/></g>`; },
  burrata: r => `<g transform="scale(1.3)"><path d="M3,2 C8,0 13,5 10,10 C7,13.6 0,12.4 -1,8.4Z" fill="#fbf4e4" ${st(1.5)}/><path d="${blobPath(12, r)}" fill="#fffefa" ${st(2)}/>`
    + `<path d="M1.4,1 C6,-.4 9,4 7,7.6 C4.8,10.6 -1.4,9.6 -1.6,5.4 C-1.6,3 -.6,1.4 1.4,1Z" fill="#f7eedb" ${st(1.4)}/><path d="M.6,4 Q2.6,3 4.6,4.6 M.8,6.6 Q3,5.8 5.4,7" fill="none" stroke="#ddcca8" stroke-width=".9" stroke-linecap="round"/>`
    + `<path d="M-8,-3 A8.6 8.6 0 0 1 -2.4,-8.8" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/><path d="M-2.4,-11.6 Q-1,-15 0,-12.6 Q1,-15 2.4,-11.6" fill="#fffefa" ${st(1.4)}/></g>`,
  radicchio: r => `<path d="M-9,0 C-6,-4.4 4,-5 9,-1.2 C9.6,-.4 9.6,.6 9,1.2 C4,4.6 -6,4.2 -9,0Z" fill="#a81d4a" ${st(1.6)}/><path d="M-8,0 C-3,-.8 3,-.8 8.4,0" fill="none" stroke="#fff2f5" stroke-width="2.2" stroke-linecap="round"/><path d="M-3,-.4 L-1.4,-3 M2,-.6 L3.6,-3 M0,0 L1.4,2.6" fill="none" stroke="#ffd6e0" stroke-width=".9" stroke-linecap="round"/>`,
  corn: r => `<path d="M-1.6,-1.3 Q0,-2.2 1.6,-1.3 L1.3,1.5 Q0,2.2 -1.3,1.5Z" fill="#ffd93a" ${st(1)}/>`,
  pesto: r => `<path d="${blobPath(5.6, r)}" fill="#5aa83c" ${st(1.5)}/><circle cx="-1.6" cy="-1" r=".8" fill="#2f6e2a"/><circle cx="2" cy="1" r=".8" fill="#2f6e2a"/><circle cx="-.4" cy="2.4" r=".6" fill="#2f6e2a"/><path d="M-3,-2.6 Q-1.2,-3.8 1,-3.4" fill="none" stroke="#a6dc78" stroke-width="1.1" stroke-linecap="round"/>`,
  pinolo: r => `<ellipse rx="1.7" ry="1" fill="#fff0c8" ${st(.9)}/>`,
  // new for the pizzas from other countries (2026-12-22)
  reblochon: r => `<path d="M-7,2.6 A7 7 0 0 1 7,2.6 Z" fill="#fff3d2" ${st(1.7)}/><path d="M-5.4,1.2 A5.6 5.6 0 0 1 5.4,1.2" fill="none" stroke="#e8b46a" stroke-width="1.6"/><path d="M-3,-.4 Q0,-2.4 2.6,-.8" fill="none" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round"/>`,
  onionWhite: r => `<path d="M-7,1.5 A7 7 0 0 1 7,1.5 L4.6,1.5 A4.6 4.6 0 0 0 -4.6,1.5 Z" fill="#f6ecc0" ${st(1.5)}/>`,
  merguez: r => `<rect x="-6" y="-2.3" width="12" height="4.6" rx="2.3" fill="#b8402a" ${st(1.6)}/><path d="M-3,-2 L-4,2 M0,-2 L-1,2 M3,-2 L2,2" stroke="#6e1e12" stroke-width=".9" stroke-linecap="round"/><path d="M-4.4,-1 L3.6,-1" stroke="#e8785a" stroke-width=".8" stroke-linecap="round"/>`,
  pepperGreen: r => `<path d="M-6,2 Q0,-5 6,2" fill="none" stroke="${OUT}" stroke-width="5.6" stroke-linecap="round"/><path d="M-6,2 Q0,-5 6,2" fill="none" stroke="#5cc04a" stroke-width="3.2" stroke-linecap="round"/>`,
  chevre: r => `<circle r="5.8" fill="#fffdf6" ${st(1.8)}/><circle r="4.4" fill="none" stroke="#e6e0cc" stroke-width="1"/><path d="M-3.4,-1.8 A3.6 3.6 0 0 1 -.6,-3.6" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round"/>`,
  pepperoni: r => `<circle r="5.4" fill="#d6342a" ${st(1.8)}/><circle r="4" fill="none" stroke="#a51f18" stroke-width="1.2"/><path d="M-3,-1.8 A3.2 3.2 0 0 1 -.4,-3.2" fill="none" stroke="#ff7a68" stroke-width="1.2" stroke-linecap="round"/><circle cx="1.6" cy="1.2" r=".6" fill="#8a1a12"/>`,
  chickenBuffalo: r => `<path d="${blobPath(4.8, r)}" fill="#ee6a24" ${st(1.6)}/><circle cx="-1.4" cy="-.6" r=".6" fill="#a83a12"/><circle cx="1.6" cy="1" r=".6" fill="#a83a12"/><path d="M-2.2,-2 Q0,-3 2,-2" fill="none" stroke="#ffa068" stroke-width="1" stroke-linecap="round"/>`,
  chicken: r => `<path d="${blobPath(5, r)}" fill="#f2d3a0" ${st(1.6)}/><path d="M-3,-1 L1,-2.6 M-2.6,1.6 L2.4,-.4" stroke="#b88450" stroke-width="1" stroke-linecap="round"/>`,
  tikka: r => `<path d="${blobPath(4.8, r)}" fill="#e05a2a" ${st(1.6)}/><path d="M-2.4,-.4 L1.8,-2" stroke="#7a2410" stroke-width="1.1" stroke-linecap="round"/><circle cx="1.4" cy="1.6" r=".6" fill="#ffd27a"/>`,
  bacon: r => `<path d="M-7,-1.8 C-4,-3.6 -2,0 1,-1.8 C3.6,-3.4 5.6,-.6 7,-1.8 L7,1.8 C5.6,3 3.6,.2 1,1.8 C-2,3.6 -4,0 -7,1.8 Z" fill="#e05a5e" ${st(1.5)}/><path d="M-6.4,0 C-4,-1.6 -2,1.6 1,0 C3.4,-1.4 5,1.2 6.6,0" fill="none" stroke="#ffe0d8" stroke-width="1.3" stroke-linecap="round"/>`,
  feta: r => `<path d="M-3.6,-3.2 L3.2,-3.6 L3.6,3.2 L-3.2,3.6 Z" fill="#ffffff" ${st(1.5)}/><circle cx="-1.2" cy="-.8" r=".5" fill="#e6e0cc"/><circle cx="1.4" cy="1.2" r=".5" fill="#e6e0cc"/>`,
  kulen: r => `<circle r="6" fill="#b3261a" ${st(1.9)}/><circle cx="-2.2" cy="-1.4" r=".8" fill="#ffe8d8"/><circle cx="1.8" cy="-2.2" r=".7" fill="#ffe8d8"/><circle cx="2.2" cy="1.8" r=".8" fill="#ffe8d8"/><circle cx="-1.4" cy="2.4" r=".7" fill="#ffe8d8"/><circle cx=".2" cy=".2" r=".6" fill="#ffe8d8"/>`,
  sudzuk: r => `<circle r="4.8" fill="#8e2a1c" ${st(1.8)}/><circle cx="-1.6" cy="-1" r=".6" fill="#f2c8b0"/><circle cx="1.4" cy="-1.6" r=".5" fill="#f2c8b0"/><circle cx="1.2" cy="1.6" r=".6" fill="#f2c8b0"/><path d="M-3,-1.6 A3.2 3.2 0 0 1 -1,-3.2" fill="none" stroke="#c8584a" stroke-width="1" stroke-linecap="round"/>`,
  suhoMeso: r => `<path d="M-7,-1 C-5,-4.6 4,-4.8 7,-1.4 C6,1.6 6.4,2.6 3,3.6 C-1,4.6 -6,3 -7,-1Z" fill="#7e1e24" ${st(1.6)}/><path d="M-4.6,-1.4 C-2,-2.8 2,-2.8 4.6,-1.6" fill="none" stroke="#c0505a" stroke-width="1.1" stroke-linecap="round"/>`,
  kajmak: r => `<path d="${blobPath(5.6, r)}" fill="#fff6e0" ${st(1.5)}/><path d="M-2.6,-1.6 Q0,-3 2.4,-1.8" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round"/>`,
  pastor: r => `<path d="M-5.4,-3 L4.6,-3.8 L5.6,2.6 L-4.6,3.6 Z" fill="#e8662a" ${st(1.6)}/><path d="M-3.6,-1.4 L3.4,-2 M-3.2,1.4 L3.8,.8" stroke="#a83a14" stroke-width="1" stroke-linecap="round"/>`,
  chorizo: r => `<path d="${blobPath(4.8, r)}" fill="#c8442a" ${st(1.6)}/><circle cx="-1.2" cy="-.8" r=".8" fill="#ff9a6a"/><circle cx="1.4" cy="1.2" r=".6" fill="#8a2410"/>`,
  cilantro: r => `<path d="M-2.2,0 a1.3 1.3 0 1 1 2.2,-1.2 a1.3 1.3 0 1 1 2.2,1.2 a1.3 1.3 0 1 1 -2.2,1.4 a1.3 1.3 0 1 1 -2.2,-1.4Z" fill="#4fae4a" stroke="${OUT}" stroke-width=".8"/>`,
  // new for the third round of countries (2026-12-22)
  teriyaki: r => `<path d="${blobPath(5, r)}" fill="#a8582a" ${st(1.6)}/><path d="M-2.6,-1.8 Q0,-3.2 2.4,-2" fill="none" stroke="#e8a060" stroke-width="1.3" stroke-linecap="round"/><path d="M-1.6,1.2 L2,.4" stroke="#6a3014" stroke-width=".9" stroke-linecap="round"/>`,
  nori: r => `<rect x="-3.2" y="-.7" width="6.4" height="1.4" rx=".4" fill="#1e3a2a" stroke="${OUT}" stroke-width=".5"/>`,
  bulgogi: r => `<path d="M-7,-.6 C-4,-3.4 -1,1 2,-1.6 C4,-3.2 6,-1.6 7,-2 L6.4,1 C5,2 3.4,.4 1.6,1.6 C-1.4,3.6 -4,0 -6.8,2.2 Z" fill="#8a4a2a" ${st(1.4)}/><path d="M-5,-.4 C-3,-1.8 -1,.8 1.6,-.6" fill="none" stroke="#c88a5a" stroke-width="1" stroke-linecap="round"/>`,
  // goguma: a chunk of Korean sweet potato, pale gold inside, its purple skin along one side
  goguma: r => `<path d="M-5.6,-1.4 C-5,-4.6 4.6,-5 5.6,-1.6 L5,3.6 C1.6,5 -2,5 -5,3.6 Z" fill="#ffd45a" ${st(1.6)}/><path d="M-5.2,-1.6 C-4.4,-4 4.2,-4.4 5.2,-1.8" fill="none" stroke="#8a2f62" stroke-width="2.2" stroke-linecap="round"/><path d="M-2.6,.6 Q0,-.6 2.4,.4" fill="none" stroke="#fff0b0" stroke-width="1.1" stroke-linecap="round"/>`,
  kalbas: r => `<circle r="6.2" fill="#f4a0a8" ${st(1.9)}/><circle cx="-2" cy="-1.6" r=".6" fill="#ffffff"/><circle cx="2" cy="1.4" r=".6" fill="#ffffff"/><path d="M-3.8,-2.2 A4.4 4.4 0 0 1 -.8,-4.2" fill="none" stroke="#ffd0d6" stroke-width="1.2" stroke-linecap="round"/>`,
  kielbasa: r => `<circle r="5.6" fill="#c8705a" ${st(1.9)}/><circle r="4" fill="#e8a08a"/><circle cx="-1.4" cy="-.8" r=".6" fill="#ffe8e0"/><circle cx="1.4" cy="1" r=".6" fill="#ffe8e0"/><circle cx=".6" cy="-1.8" r=".5" fill="#a04a3a"/>`,
  pickle: r => `<circle r="5" fill="#7aa83a" ${st(1.8)}/><circle r="3.6" fill="#d8e89a"/><circle cx="-1.2" cy="0" r=".55" fill="#7aa83a"/><circle cx="1.2" cy="0" r=".55" fill="#7aa83a"/><circle cx="0" cy="-1.2" r=".55" fill="#7aa83a"/><circle cx="0" cy="1.2" r=".55" fill="#7aa83a"/>`,
  paneer: r => `<rect x="-3.6" y="-3.6" width="7.2" height="7.2" rx="1.2" fill="#fffaf0" ${st(1.6)}/><path d="M-2.4,-1 L1,-2.4 M-1.6,1.8 L2.4,.2" stroke="#c87a3a" stroke-width="1.1" stroke-linecap="round"/>`,
  calabresa: r => `<circle r="5.6" fill="#c0402a" ${st(1.9)}/><circle cx="-1.8" cy="-1.4" r=".7" fill="#ffd8c8"/><circle cx="1.8" cy="-.8" r=".6" fill="#ffd8c8"/><circle cx=".4" cy="2" r=".7" fill="#ffd8c8"/><circle cx="-1.4" cy="1.6" r=".4" fill="#7a1a10"/><path d="M-3.4,-2.2 A4 4 0 0 1 -.6,-4" fill="none" stroke="#ff8a6a" stroke-width="1.1" stroke-linecap="round"/>`,
  eggSlice: r => `<ellipse rx="6" ry="4.6" fill="#fffef6" ${st(1.7)}/><ellipse rx="3.2" ry="2.6" fill="#ffc21e" stroke="#e8a00a" stroke-width=".8"/>`,
  // new for the fourth round (2026-12-22)
  reindeer: r => `<path d="M-6.4,-1.4 C-4.6,-4.4 3.6,-4.6 6.4,-1.8 C5.8,1.4 6,2.4 2.8,3.4 C-1,4.4 -5.4,2.6 -6.4,-1.4Z" fill="#6e2a2a" ${st(1.5)}/><path d="M-4.2,-1.6 C-1.8,-2.8 1.8,-2.8 4.2,-1.8" fill="none" stroke="#b0605a" stroke-width="1.1" stroke-linecap="round"/>`,
  chanterelle: r => `<path d="M-1.2,4.6 L-.8,0 C-4.6,-.6 -5.6,-3.4 -4.6,-4.6 C-2,-3.2 2,-3.2 4.6,-4.6 C5.6,-3.4 4.6,-.6 .8,0 L1.2,4.6 Z" fill="#ffad1e" ${st(1.4)}/><path d="M-2.6,-2.6 L-.4,-.4 M2.6,-2.6 L.4,-.4 M0,-3 L0,-.6" stroke="#d97a0a" stroke-width=".8" stroke-linecap="round"/>`,
  tomatoChunk: r => `<path d="${blobPath(4.4, r)}" fill="#d9361e" ${st(1.5)}/><path d="M-2,-1.6 Q0,-2.8 1.8,-1.8" fill="none" stroke="#ff7a5a" stroke-width="1" stroke-linecap="round"/>`,
  feferoni: r => `<path d="M-5,0 C-4,-3 4,-3 5,0 C4,3 -4,3 -5,0Z" fill="#c9e04a" ${st(1.6)}/><circle cx="-1.6" cy="0" r=".8" fill="${OUT}"/><circle cx="1.6" cy="0" r=".8" fill="${OUT}"/>`,
  onionRing: r => `<circle r="5.4" fill="none" stroke="${OUT}" stroke-width="3.8"/><circle r="5.4" fill="none" stroke="#e6c3f0" stroke-width="1.8"/>`,
  // new for the round to 100 (2026-12-22)
  ostrich: r => `<path d="M-6.4,-1.6 C-4.4,-4.6 4.2,-4.6 6.4,-1.8 C6.6,1.8 4,4 0,4.2 C-4,4 -6.6,1.8 -6.4,-1.6Z" fill="#9a2430" ${st(1.6)}/><ellipse cx=".2" cy=".2" rx="3.6" ry="2" fill="#c84a56"/><path d="M-4.2,-1.8 C-2,-3 2,-3 4.2,-2" fill="none" stroke="#e8808a" stroke-width="1" stroke-linecap="round"/>`,
  mango: r => `<rect x="-3.6" y="-3.6" width="7.2" height="7.2" rx="1.6" fill="#ff8a1a" ${st(1.4)}/><path d="M-1.8,-1.6 L1.2,-1.6" stroke="#ffe07a" stroke-width="1.1" stroke-linecap="round"/>`,
  lambSausage: r => `<circle r="5.2" fill="#8e5034" ${st(1.8)}/><circle r="3.8" fill="#bf8460"/><circle cx="-1.2" cy="-.8" r=".5" fill="#5a2c16"/><circle cx="1.4" cy=".9" r=".5" fill="#5a2c16"/><circle cx=".3" cy="-1.8" r=".45" fill="#e8c0a0"/>`,
  asparagus: r => `<path d="M-8,-1.3 L4,-1.3 C6,-1.8 8,-.7 8,0 C8,.7 6,1.8 4,1.3 L-8,1.3 Z" fill="#82bc4a" ${st(1.4)}/><path d="M3.6,-1 L4.6,1 M5.8,-1.1 L6.4,.9 M-1,-1.2 L-.4,0" stroke="#4f8a30" stroke-width=".8" stroke-linecap="round"/><path d="M-6.6,-.4 L2,-.4" stroke="#c6e89a" stroke-width=".8" stroke-linecap="round"/>`,
  ramson: r => `<path d="M-8.4,0 C-4,-3.4 4,-3.4 8.4,0 C4,3.4 -4,3.4 -8.4,0Z" fill="#3f9a3c" ${st(1.4)}/><path d="M-7,0 L7,0" stroke="#a6dc78" stroke-width="1" stroke-linecap="round"/>`,
  cress: r => `<path d="M0,2.2 L0,-.8" stroke="#5aa83c" stroke-width=".9" stroke-linecap="round"/><circle cx="-1.1" cy="-1.3" r="1.1" fill="#9ad866" stroke="${OUT}" stroke-width=".6"/><circle cx="1.1" cy="-1.5" r="1.1" fill="#9ad866" stroke="${OUT}" stroke-width=".6"/>`,
  lettuce: r => `<path d="M-6,0 C-3,-2.6 0,1.6 3,-1 C4.6,-2.2 6,-1 6.4,0" fill="none" stroke="${OUT}" stroke-width="4" stroke-linecap="round"/><path d="M-6,0 C-3,-2.6 0,1.6 3,-1 C4.6,-2.2 6,-1 6.4,0" fill="none" stroke="#8ad65a" stroke-width="2.2" stroke-linecap="round"/>`,
  tacoChip: r => `<path d="M-5,3.4 Q0,-6.4 5,3.4 Q0,2.4 -5,3.4Z" fill="#fff0b0" ${st(1.5)}/><circle cx="-1.2" cy="1" r=".5" fill="#c8862a"/><circle cx="1.2" cy="-.6" r=".5" fill="#c8862a"/><path d="M-2.4,-.6 Q-1,-2.6 0,-3" fill="none" stroke="#ffe48f" stroke-width="1" stroke-linecap="round"/>`,
  // porchetta: a slice of rolled roast pork, the browned skin round it and the herbs rolled inside
  porchetta: r => `<circle r="6.4" fill="#c8743a" ${st(1.9)}/><circle r="4.8" fill="#f7d9c0"/><path d="M-2.6,.2 C-2.6,-2.6 2.4,-2.6 2.2,0 C2,1.8 -.6,1.8 -.4,.2" fill="none" stroke="#5a9a3a" stroke-width="1.1" stroke-linecap="round"/><path d="M-4.4,-2.6 A5.2 5.2 0 0 1 -1.6,-4.6" fill="none" stroke="#f0a868" stroke-width="1.1" stroke-linecap="round"/>`,
  // Margherita sbagliata: a cold tomato purée and a basil cream put on in drops after the oven
  coulis: r => `<path d="${blobPath(4.4, r)}" fill="#e0261a" ${st(1.5)}/><path d="M-1.8,-1.6 Q0,-2.6 1.6,-1.8" fill="none" stroke="#ff8a6a" stroke-width="1" stroke-linecap="round"/>`,
  basilDrop: r => `<path d="${blobPath(3, r)}" fill="#3f9a3c" ${st(1.3)}/><path d="M-1,-1 Q0,-1.6 1,-1.1" fill="none" stroke="#8ad65a" stroke-width=".8" stroke-linecap="round"/>`,
  suya: r => `<path d="${blobPath(5, r)}" fill="#b8542a" ${st(1.6)}/><circle cx="-1.6" cy="-.8" r=".6" fill="#5a1e0a"/><circle cx="1.4" cy="-1.4" r=".5" fill="#5a1e0a"/><circle cx=".8" cy="1.6" r=".6" fill="#5a1e0a"/><circle cx="-.8" cy="1.4" r=".45" fill="#e8a070"/><path d="M-2.6,-2 Q0,-3.2 2.2,-2.2" fill="none" stroke="#e8885a" stroke-width="1" stroke-linecap="round"/>`,
  // boerewors: a piece of the coiled sausage, curved, with coriander seed specks
  boerewors: r => `<path d="M-6,1.6 Q0,-5 6,1.6" fill="none" stroke="${OUT}" stroke-width="6" stroke-linecap="round"/><path d="M-6,1.6 Q0,-5 6,1.6" fill="none" stroke="#8a4428" stroke-width="3.6" stroke-linecap="round"/><path d="M-4,-.4 Q0,-3.6 4,-.4" fill="none" stroke="#c07a52" stroke-width=".9" stroke-linecap="round"/><circle cx="-2" cy="-.6" r=".45" fill="#3a1a0e"/><circle cx="2.4" cy="-.2" r=".45" fill="#3a1a0e"/>`,
  peppadew: r => `<circle r="3.9" fill="#e0203a" ${st(1.6)}/><circle r="1.5" fill="#7a0a1a"/><path d="M-2.6,-1.4 A2.8 2.8 0 0 1 -.6,-2.8" fill="none" stroke="#ff7a8a" stroke-width="1" stroke-linecap="round"/>`,
};
let blobRand = Math.random;
function blobPath(r, rand) { return wob(r, r * 0.22, 7, rand ?? blobRand, 0, 0); }

/** place n points in the disc of radius R, at least minD apart from every point already placed */
function scatter(placed, n, minD, rand, R = 35, sector = null) {
  const out = [];
  for (let k = 0; k < n; k++) {
    for (let tries = 0; tries < 300; tries++) {
      let a = rand() * 2 * Math.PI; if (sector) a = sector[0] + rand() * (sector[1] - sector[0]);
      const r = Math.sqrt(rand()) * R, x = 60 + r * Math.cos(a), y = 60 + r * Math.sin(a);
      if (placed.every(p => Math.hypot(p.x - x, p.y - y) >= Math.max(minD, p.d ?? 0) * (tries > 200 ? 0.7 : 1))) { const p = { x, y, d: minD }; placed.push(p); out.push(p); break; }
    }
  }
  return out;
}

const SIZE = { ostrich: 13, mango: 8, lambSausage: 10, asparagus: 15, ramson: 15, cress: 3.4, lettuce: 12, tacoChip: 10, porchetta: 13, coulis: 9, basilDrop: 6, suya: 10, boerewors: 12, peppadew: 8, nduja: 9, mince: 6, jalapeno: 9, fillet: 13, salt: 2.5, banana: 10, peanut: 5, curry: 2.4, kebab: 12, feferoni: 10, scarola: 16, tuma: 8, fiore: 24, burrata: 34, radicchio: 18, corn: 3.6, pesto: 11, pinolo: 3.4, reblochon: 14, onionWhite: 11, merguez: 12, pepperGreen: 10, chevre: 12, pepperoni: 11, chickenBuffalo: 10, chicken: 10, tikka: 10, bacon: 14, feta: 8, kulen: 12, sudzuk: 10, suhoMeso: 14, kajmak: 11, pastor: 11, chorizo: 10, cilantro: 4.6, teriyaki: 10, nori: 6.5, bulgogi: 13, goguma: 11, kalbas: 12, kielbasa: 11, pickle: 10, paneer: 8, calabresa: 11, eggSlice: 12, reindeer: 13, chanterelle: 10, tomatoChunk: 9, onionRing: 11, salame: 13, salamePiccante: 12, chili: 3, oliveBlack: 8, oliveGreen: 8, basil: 11, mushroom: 12, ham: 12, crudo: 13, artichoke: 11,
  anchovy: 10, caper: 4, garlic: 5, dot: 2.5, greenDot: 2.5, stroke: 4, mozzarella: 13, bufala: 16, gorgonzola: 12, fontina: 12, provola: 12, parmigiano: 7, ricotta: 7,
  pear: 11, walnut: 7, tuna: 9, onion: 11, mussel: 11, clam: 11, shrimp: 12, potato: 12, rosemary: 9, rucola: 11, bresaola: 13, mortadella: 16, pistachio: 3,
  stracciatella: 11, eggplant: 13, guanciale: 7, egg: 20, wurstel: 10, fries: 8, pineapple: 10, zucchini: 10, pepperRed: 10, pepperYellow: 10, sausage: 7,
  friarielli: 12, pomodorino: 9 };
// toppings drawn with a highlight at their top left: round ones are never turned, the others only a little
const LIT_ROUND = new Set(['salame', 'salamePiccante', 'bresaola', 'potato', 'pomodorino', 'wurstel', 'zucchini', 'eggplant', 'oliveBlack', 'oliveGreen', 'jalapeno', 'banana', 'egg', 'mortadella', 'nduja', 'burrata', 'chevre', 'pepperoni', 'kulen', 'sudzuk', 'kalbas', 'kielbasa', 'pickle', 'calabresa', 'eggSlice', 'lambSausage', 'porchetta', 'peppadew']);
const LIT = new Set(['ham', 'mozzarella', 'bufala', 'provola', 'tuna', 'sausage', 'fillet', 'tuma', 'mango']);
const POST = new Set(['rucola', 'crudo', 'bresaola', 'mortadella', 'stracciatella', 'basil', 'egg', 'burrata', 'kajmak', 'cilantro', 'nori', 'ramson', 'cress', 'lettuce', 'tacoChip', 'coulis', 'basilDrop']);
const SMALL = new Set(['salt', 'curry', 'peanut', 'chili', 'dot', 'greenDot', 'stroke', 'caper', 'pistachio', 'garlic', 'corn', 'pinolo', 'cilantro', 'nori', 'cress']);

/** The SVG of one pizza (viewBox 0 0 120 120). */
export function pizzaSvg(p, { cls = '', title = '' } = {}) {
  const rand = rng(hash(p.id)); blobRand = rand;
  if (p.shape === 'calzone') return calzoneSvg(p, rand, cls, title);
  let s = '';
  // Tray pizzas (Edvard 2026-12-22: Messinese and Bianca as squares): the same drawing, every point pushed out from the
  // centre onto a rounded square (a superellipse, n = 5). Placement and spacing are worked out on the round pizza;
  // only the drawn positions move, so the rings of toppings become rounded squares.
  const SQ = p.shape === 'square';
  const sqk = a => SQ ? 1 / Math.pow(Math.pow(Math.abs(Math.cos(a)), 5) + Math.pow(Math.abs(Math.sin(a)), 5), 1 / 5) : 1;
  const mp = (x, y) => { const dx = x - 60, dy = y - 60, k = sqk(Math.atan2(dy, dx)); return [60 + dx * k, 60 + dy * k]; };
  const mpts = pts => pts.map(q => mp(q[0], q[1]));
  const ring = (R, n) => Array.from({ length: n }, (_, i) => [60 + R * Math.cos(i / n * 2 * Math.PI), 60 + R * Math.sin(i / n * 2 * Math.PI)]);
  const arcD = (R, a0, a1) => 'M' + Array.from({ length: 13 }, (_, i) => { const a = (a0 + (a1 - a0) * i / 12) * Math.PI / 180; return f(mp(60 + R * Math.cos(a), 60 + R * Math.sin(a))); }).join('L');
  // Light from the top left, as measured in pizza.png (Edvard 2026-12-22: "better mimic of the shadowing"): the crust
  // pale gold at the top left (#f8c768) and deep orange at the bottom right (#f6861c); its inner lip a muted tan
  // (#e3c790); the top darkens toward the edge into an orange band just inside the crust (#e58022); lighter spots
  // gather in the middle. Gradient ids are per pizza; copies of one pizza share identical definitions.
  const id = 'pz-' + p.id;
  const edge = { cheese: ['#ffd84a', '#ffc20e', '#f4a520', '#e5801f'], sauce: ['#fa7a40', '#f4602a', '#e04c20', '#c43a16'], bianca: ['#fffbea', '#fff1c2', '#f3dca2', '#e3bf7c'] }[p.base];
  const cr = { fried: ['#ffdc8c', '#f2a23a', '#d26e16'], rye: ['#c99a62', '#a26a3a', '#7a4a26'], frico: ['#e0904a', '#b8602a', '#7e3812'], malt: ['#ecae62', '#c87a36', '#9a5420'] }[p.crust ?? (p.fried ? 'fried' : '')]
    ?? ['#ffcf72', '#ffa53a', '#f2801a'];   // montanara fried; Poro on rye; Detroit's edge of caramelised cheese; Quad City's malted dough
  // Chicago deep dish: a tall crust, so the top sits further in. Billys (noRim): no raised edge, the top runs almost to the side.
  const K = p.deep ? 0.86 : p.noRim ? 1.17 : 1;
  s += `<defs><linearGradient id="${id}-crust" x1="0.15" y1="0.1" x2="0.85" y2="0.9"><stop offset="0" stop-color="${cr[0]}"/><stop offset=".45" stop-color="${cr[1]}"/><stop offset="1" stop-color="${cr[2]}"/></linearGradient>
    <linearGradient id="${id}-rim" x1="0.15" y1="0.1" x2="0.85" y2="0.9"><stop offset="0" stop-color="#f3d6a0"/><stop offset="1" stop-color="#d9b47c"/></linearGradient>
    <radialGradient id="${id}-top" cx=".46" cy=".44" r=".56"><stop offset="0" stop-color="${edge[0]}"/><stop offset=".55" stop-color="${edge[1]}"/><stop offset=".86" stop-color="${edge[2]}"/><stop offset="1" stop-color="${edge[3]}"/></radialGradient></defs>`;
  // crust: the gradient ring, a pale highlight along the lit top-left, a faint shade along the bottom right, texture strokes
  s += SQ ? `<path d="${closed(mpts(ring(57, 40)))}" fill="url(#${id}-crust)" ${st(2.2)}/>` : `<circle cx="60" cy="60" r="57" fill="url(#${id}-crust)" ${st(2.2)}/>`;
  s += `<path d="${SQ ? arcD(51, -161.6, -72.6) : 'M12,44 A51 51 0 0 1 76,9'}" fill="none" stroke="#fff0b8" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>`;
  s += `<path d="${SQ ? arcD(51, -66.3, -34.3) : 'M82,10 A51 51 0 0 1 104,30'}" fill="none" stroke="#fff0b8" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>`;
  s += `<path d="${SQ ? arcD(52, 13.5, 85.6) : 'M110,72 A52 52 0 0 1 64,112'}" fill="none" stroke="#c85f10" stroke-width="2.2" stroke-linecap="round" opacity=".45"/>`;
  for (let i = 0; i < 6; i++) { const a = rand() * 2 * Math.PI, r = 52.5 + rand() * 1.5, [tx, ty] = mp(60 + r * Math.cos(a), 60 + r * Math.sin(a)); s += g(tx, ty, a * 180 / Math.PI + 90, `<path d="M-2.4,0 L2.4,0" stroke="${OUT}" stroke-width="1.4" stroke-linecap="round"/>`); }
  if (p.fried) for (let i = 0; i < 9; i++) { const a = rand() * 6.3, r = 51 + rand() * 3;   // bubbles from the fryer
    s += `<circle cx="${(60 + r * Math.cos(a)).toFixed(1)}" cy="${(60 + r * Math.sin(a)).toFixed(1)}" r="${(1.2 + rand()).toFixed(1)}" fill="#ffe7a8" stroke="${OUT}" stroke-width=".9"/>`; }
  // The crust's inner lip, then the top. Edvard 2026-12-22: "make the border between crust and inner crust less strict,
  // like pizza.png": no closed outlines here; broken hand-drawn strokes instead, a band of sauce that shows between the
  // top and the lip in places, and the top running over the lip here and there.
  const lip = mpts(wobPts(49.5 * K, 1.4, SQ ? 32 : 22, rand)), band = mpts(wobPts(46.6 * K, SQ ? 1.8 : 2.6, SQ ? 24 : 15, rand)), top = mpts(wobPts(44.5 * K, SQ ? 2.2 : 3.4, SQ ? 24 : 13, rand));
  const rimSvg = `<path d="${closed(lip)}" fill="url(#${id}-rim)"/>` + broken(lip, rand, 0.72, [1.2, 2])
    + `<path d="${closed(band)}" fill="${{ cheese: '#ef6a2a', sauce: '#c43a16', bianca: '#e0b672' }[p.base]}"/>` + broken(band, rand, 0.25, [1, 1.5]);
  if (!p.noRim) s += rimSvg;   // built either way, so the random sequence (and every pizza drawn before) stays the same
  for (let i = 0; i < 5; i++) { const a = (i + rand() * .6) / 5 * 2 * Math.PI, [x, y] = mp(60 + 46.5 * K * Math.cos(a), 60 + 46.5 * K * Math.sin(a));
    const tongue = wobPts(2.6 + rand() * 1.8, .8, 7, rand, x, y);
    s += `<path d="${closed(tongue)}" fill="${edge[2]}"/>${broken(tongue, rand, .5, [1, 1.4])}`; }
  s += `<path d="${closed(top)}" fill="url(#${id}-top)"/>` + broken(top, rand, 0.78, [1.4, 2.2]);
  // lighter spots, most of them in the middle, some outlined as in pizza.png; a few small bright highlights
  const spot = { cheese: ['#fff7a3', '#ffffb8'], sauce: ['#ff8a55', '#ff9a66'], bianca: ['#fffdf2', '#ffffff'] }[p.base];
  for (let i = 0; i < 11; i++) {
    const a = rand() * 6.3, r = Math.pow(rand(), 1.6) * 30, [x, y] = mp(60 + r * Math.cos(a), 60 + r * Math.sin(a));
    s += `<path d="${wob(3.5 + rand() * 6, 2, 7, rand, x, y)}" fill="${spot[i % 2]}"${p.base === 'cheese' && rand() < 0.45 ? ` ${st(1.1)}` : ''} opacity="${p.base === 'sauce' ? .55 : 1}"/>`;
  }
  for (let i = 0; i < 5; i++) { const a = rand() * 6.3, r = Math.pow(rand(), 1.4) * 26, [hx, hy] = mp(60 + r * Math.cos(a), 60 + r * Math.sin(a)); s += `<ellipse cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" rx="${(1.2 + rand() * 1.6).toFixed(1)}" ry="${(.7 + rand() * .8).toFixed(1)}" fill="#ffffff" opacity=".75" transform="rotate(-35 ${hx.toFixed(1)} ${hy.toFixed(1)})"/>`; }
  if (p.base === 'sauce') for (let i = 0; i < 4; i++) { const a = rand() * 6.3, r = 8 + rand() * 28; s += `<path d="${wob(3 + rand() * 4, 1.5, 7, rand, 60 + r * Math.cos(a), 60 + r * Math.sin(a))}" fill="${C.sauceDark}" opacity=".5"/>`; }
  // toppings, arranged as a pizzaiolo lays them (Edvard 2026-12-22: "less random, a little more arranged"): the big
  // ones on even rings round the centre, the kinds taking turns; a slight wobble keeps it hand-made. Small bits sit
  // in the gaps between the rings; sauce swirls evenly near the edge. Quattro stagioni / formaggi: one kind per quarter.
  // Baked in, not pasted (Edvard 2026-12-22): under each big topping a darker "seat" where it sank into the melt; over
  // some of them small dabs of cheese, sauce or cream that break the outline, as if the top ran over it; sizes vary a
  // little. Toppings put on after the oven (POST) get no melt.
  const placed = [], parts = [], seats = [], melts = [];
  const seatCol = { cheese: '#e89a00', sauce: '#b8361a', bianca: '#e2c98a' }[p.base], meltCols = { cheese: [C.cheese, C.cheeseLight], sauce: [C.sauce, C.sauce], bianca: [C.bianca, '#fff9e0'] }[p.base];
  const put = (kind, x, y, rot = LIT_ROUND.has(kind) ? 0 : LIT.has(kind) ? (rand() - .5) * 50 : rand() * 360) => {
    const small = SMALL.has(kind), k = small ? 1 : 0.9 + rand() * 0.2, r = (SIZE[kind] ?? 8) / 2 * k;
    placed.push({ x, y, d: SIZE[kind] ?? 8 });
    [x, y] = mp(x, y);
    parts.push([small ? 1 : 0, g(x, y, rot, T[kind](rand), k)]);
    if (small) return;
    seats.push(`<path d="${wob(r + 1.4, 0.8, 7, rand, x + 0.9, y + 1.3)}" fill="${seatCol}" opacity=".45"/>`);
    if (POST.has(kind)) return;
    const dabs = rand() < 0.75 ? 1 + Math.floor(rand() * 2) : 0;
    for (let i = 0; i < dabs; i++) {
      const t = rand() * 2 * Math.PI, d = r * (0.78 + rand() * 0.2);
      melts.push(`<path d="${wob(1.9 + rand() * 1.3, 0.5, 6, rand, x + d * Math.cos(t), y + d * Math.sin(t))}" fill="${meltCols[i % 2]}"/>`);
    }
  };
  const big = p.toppings.filter(t => !SMALL.has(t[0])), small = p.toppings.filter(t => SMALL.has(t[0]));
  if (p.center) { put(p.center, 60, 60, 0); }
  const quarters = big.some(t => t[2] !== undefined);
  if (quarters) {
    for (const [kind, n, q] of big) {
      const rings = [[15, Math.max(1, Math.round(n / 3))], [31, n - Math.max(1, Math.round(n / 3))]];
      for (const [r, k] of rings) for (let i = 0; i < k; i++) {
        const t = (q + (i + 0.5) / k) * Math.PI / 2 + (rand() - .5) * .12;
        put(kind, 60 + (r + (rand() - .5) * 2) * Math.cos(t), 60 + (r + (rand() - .5) * 2) * Math.sin(t));
      }
    }
  } else {
    // the kinds interleaved: item k of a kind with n items sits at (k + ½) / n of the sequence
    const seq = big.filter(t => t[0] !== p.center).flatMap(([kind, n]) => Array.from({ length: n }, (_, k) => ({ kind, at: (k + 0.5) / n })))
      .sort((x, y) => x.at - y.at).map(x => x.kind);
    const N = seq.length;
    // ring sizes: up to 7 on one ring; up to 13: one in the middle and a ring; up to 19: middle, 6 inside, the rest outside; then three rings
    const plan = p.center ? (N <= 12 ? [[31, N]] : [[22, 6], [36, N - 6]])
      : N <= 7 ? [[25, N]] : N <= 13 ? [[0, 1], [29, N - 1]] : N <= 19 ? [[0, 1], [16, 6], [32, N - 7]]
      : [[0, 1], [13, 6], [25, 10], [36, N - 17]];
    let i = 0;
    for (const [r, k] of plan) {
      const off = rand() * 2 * Math.PI;
      for (let j = 0; j < k && i < N; j++, i++) {
        if (r === 0) { put(seq[i], 60 + (rand() - .5) * 2, 60 + (rand() - .5) * 2); continue; }
        const t = off + j / k * 2 * Math.PI + (rand() - .5) * .14, rr = r + (rand() - .5) * 2.4;
        put(seq[i], 60 + rr * Math.cos(t), 60 + rr * Math.sin(t));
      }
    }
  }
  const mpP = pt => { const [x, y] = mp(pt.x, pt.y); return { x, y }; };
  function pool(pt, fill, L, W, extra = '') {
    const th = rand() * Math.PI, pts = [];
    for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * Math.PI, wv = 1 + (rand() - .5) * .35, lx = L * Math.cos(a) * wv, ly = W * Math.sin(a) * wv + Math.sin(lx * .5) * 1.2;
      pts.push([pt.x + lx * Math.cos(th) - ly * Math.sin(th), pt.y + lx * Math.sin(th) + ly * Math.cos(th)]); }
    const D = dense(pts, 6), lit = D.map(q => (q[0] - pt.x) + (q[1] - pt.y) > 0.4), k0 = lit.findIndex((v, j) => v && !lit[(j - 1 + D.length) % D.length]);
    let line = []; if (k0 >= 0) for (let j = 0; j < D.length && lit[(k0 + j) % D.length]; j++) line.push(D[(k0 + j) % D.length]);
    return `<path d="${closed(pts)}" fill="${fill}"${extra}/>` + (line.length > 2 ? `<path d="M${line.map(f).join('L')}" fill="none" stroke="${OUT}" stroke-width="${(1.1 + rand() * .5).toFixed(1)}" stroke-linecap="round"/>` : '');
  }
  // tomato showing through the cheese: flat patches near the edge, evenly spread, under the toppings (Edvard 2026-12-22:
  // the curly sauce swirls copied from pizza.png looked like curled-up shrimp)
  const patches = [], dabs = [];
  if (p.base === 'cheese' && !p.noSwirl) {
    const off = rand() * 6.3;
    for (let j = 0; j < 4; j++) { const t = off + j * Math.PI / 2 + (rand() - .5) * .4, r = (31 + rand() * 6) * K, x = 60 + r * Math.cos(t), y = 60 + r * Math.sin(t);
      patches.push(pool(mpP({ x, y }), p.patch ?? '#e8482a', 7 + rand() * 3, 3 + rand() * 1.2)); }   // under the toppings, so they may peek out around one
  }
  // grandma pie: the sauce goes on last, in dabs all over the cheese (a sunflower spiral spreads them evenly); drawn over
  // the melt streams, since nothing melts over them
  for (let j = 0; j < (p.dabs ?? 0); j++) { const t = j * 2.4, r = Math.sqrt((j + .5) / p.dabs) * 36 * K;
    dabs.push(pool(mpP({ x: 60 + r * Math.cos(t), y: 60 + r * Math.sin(t) }), '#e8482a', 8.5 + rand() * 2.5, 4.4 + rand())); }
  // small bits in the gaps: on rings between the big ones, skipping places that are taken
  for (const [kind, n] of small) {
    const radii = [24, 39, 9, 31, 17], cands = [];
    for (const r of radii) { const k = Math.max(4, Math.round(r / 3)), off = rand() * 6.3; for (let j = 0; j < k; j++) cands.push([r, off + j / k * 2 * Math.PI]); }
    let got = 0;
    for (const [r, t] of cands.sort(() => rand() - .5)) {
      if (got >= n) break;
      const x = 60 + r * Math.cos(t), y = 60 + r * Math.sin(t);
      if (placed.every(q => Math.hypot(q.x - x, q.y - y) >= ((q.d ?? 8) + (SIZE[kind] ?? 3)) / 2 + 0.5)) { put(kind, x, y); got++; }
    }
  }
  // melt streams (Edvard 2026-12-22: "add more outlined melt streams"): in the free places, long pale pools of melted
  // cheese with a dark line on their shaded (bottom-right) side, and loose curly lines as in pizza.png. They lie
  // under the toppings.
  const streams = [];
  for (const pt of scatter(placed, { sauce: 5, cheese: 8, bianca: 5 }[p.base], 7, rand, 37 * K)) streams.push(pool(mpP(pt), spot[0], 4.5 + rand() * 3.5, 1.8 + rand() * 1.2, p.base === 'sauce' ? ' opacity=".7"' : ''));
  for (const pt of scatter(placed, p.base === 'bianca' ? 3 : 4, 5.5, rand, 38 * K)) {
    const a = rand() * 360, c = rand() < .5 ? 'M-4,1.6 C-3,-2.4 2,-2.8 3.4,-.4 C4.2,1 2.6,2.4 1.4,1.2' : 'M-4.4,1 C-2,-2 0,2.4 2.2,-.6 C3,-1.6 4.2,-1.2 4.4,0';
    streams.push(g(...mp(pt.x, pt.y), a, `<path d="${c}" fill="none" stroke="${OUT}" stroke-width="1.25" stroke-linecap="round"/>`));
  }
  // seasoning as in pizza.png: dark dots and short strokes
  const extra = [];
  for (const pt of scatter(placed, 18, 2.5, rand, 40 * K)) extra.push(g(...mp(pt.x, pt.y), rand() * 360, rand() < 0.55 ? T.dot() : T.stroke()));
  let finish = '';
  if (p.stripes) { const d = [0, 1].map(i => { const x = 46 + i * 28; return `M${x},20 C${x - 5},44 ${x + 5},76 ${x},100`; }).join(' ');
    finish += `<g clip-path="url(#top-${p.id})"><path d="${d}" fill="none" stroke="${OUT}" stroke-width="7.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#d9461c" stroke-width="5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#f47a4a" stroke-width="1.2" stroke-linecap="round" transform="translate(-1 0)"/></g>`; }
  if (p.squares) { let d = ''; for (const v of [36, 52, 68, 84]) d += `M${v},14 L${v},106 M14,${v} L106,${v} `;
    finish += `<path d="${d}" fill="none" stroke="${OUT}" stroke-width="1.1" opacity=".55" clip-path="url(#top-${p.id})"/>`; }
  if (p.strips) { let d = ''; for (const v of [32, 46, 60, 74, 88]) d += `M${v},12 L${v},108 `;   // Quad City: cut in strips with scissors
    finish += `<path d="${d}" fill="none" stroke="${OUT}" stroke-width="1.2" opacity=".6" clip-path="url(#top-${p.id})"/>`; }
  let drizzle = '';
  if (p.drizzle) {   // sauce from a squeeze bottle: four thin wavy lines across, at a slant, with room between them
    let d = '';
    for (let i = 0; i < 4; i++) { const y = 33 + i * 18 + (rand() - .5) * 3, x0 = 26 + rand() * 6, x1 = 94 - rand() * 6, w = (x1 - x0) / 4;
      d += `M${x0.toFixed(1)},${y.toFixed(1)}`; for (let k = 1; k <= 4; k++) d += ` Q${(x0 + (k - .5) * w).toFixed(1)},${(y + (k % 2 ? -3 : 3)).toFixed(1)} ${(x0 + k * w).toFixed(1)},${y.toFixed(1)}`; }
    const t = `transform="rotate(-24 60 60)"`, col = p.drizzle === true ? '#fffdf2' : p.drizzle;
    drizzle = `<g clip-path="url(#top-${p.id})"><path d="${d}" ${t} fill="none" stroke="${OUT}" stroke-width="2.6" stroke-linecap="round"/><path d="${d}" ${t} fill="none" stroke="${col}" stroke-width="1.3" stroke-linecap="round"/></g>`; }
  s += `<clipPath id="top-${p.id}">${SQ ? `<path d="${closed(mpts(ring(44 * K, 32)))}"/>` : `<circle cx="60" cy="60" r="${(44 * K).toFixed(1)}"/>`}</clipPath>`;
  s += patches.join('') + streams.join('') + dabs.join('') + seats.join('') + parts.filter(x => !x[0]).map(x => x[1]).join('') + melts.join('') + parts.filter(x => x[0]).map(x => x[1]).join('') + finish + drizzle + extra.join('');
  return `<svg class="${cls}" viewBox="0 0 120 120" role="img" aria-label="${title || p.name}"><title>${title || p.name}</title>${s}</svg>`;
}

function calzoneSvg(p, rand, cls, title) {
  // a folded pizza seen from above: a half-moon, the straight fold below, the curved edge crimped; a little tear
  // shows the filling (tomato and cheese); basil and seasoning on top
  const arc = (r, a0, a1) => `M${60 + r * Math.cos(a0)},${78 + r * Math.sin(a0)} A${r} ${r} 0 0 1 ${60 + r * Math.cos(a1)},${78 + r * Math.sin(a1)}`;
  let s = `<defs><linearGradient id="pz-calzone-crust" x1="0.15" y1="0.1" x2="0.85" y2="0.9"><stop offset="0" stop-color="#ffcf72"/><stop offset=".45" stop-color="#ffa53a"/><stop offset="1" stop-color="#f2801a"/></linearGradient></defs>`;
  s += `<path d="M8,80 A52 52 0 0 1 112,80 Q60,90 8,80 Z" fill="url(#pz-calzone-crust)" ${st(2.6)}/>`;
  s += `<path d="${arc(46, Math.PI * 1.08, Math.PI * 1.62)}" fill="none" stroke="${C.crustLight}" stroke-width="3" stroke-linecap="round"/>`;
  for (let i = 0; i <= 12; i++) { const t = Math.PI * (1.04 + i * 0.92 / 12), x = 60 + 49 * Math.cos(t), y = 78 + 49 * Math.sin(t);
    s += g(x, y, t * 180 / Math.PI, `<path d="M-2.6,0 L2.6,0" stroke="${OUT}" stroke-width="1.5" stroke-linecap="round"/>`); }
  s += `<path d="M16,79 Q60,87 104,79" fill="none" stroke="${C.crustLight}" stroke-width="2.2" stroke-linecap="round"/>`;
  if (p.burger) {   // Calskrove: a wider tear shows a burger (bun, lettuce, patty, cheese) and fries poking out
    s += '<g transform="translate(60 57) scale(1.4) translate(-60 -57)">';
    s += `<path d="M40,56 C44,42 76,42 80,56 C76,68 44,68 40,56 Z" fill="${C.cheeseLight}" ${st(2)}/>`;
    for (const [x, a] of [[47, -30], [52, -12], [69, 14], [74, 32]]) s += g(x, 50, a, `<rect x="-1.6" y="-9" width="3.2" height="10" rx="1" fill="#ffd23c" ${st(1.3)}/>`);
    s += `<path d="M50,52 Q60,44 70,52 Z" fill="#f0b45a" ${st(1.4)}/><path d="M49,53 Q60,50 71,53 Q60,56 49,53" fill="#7ad05a" ${st(1.1)}/><rect x="49" y="54" width="22" height="5" rx="2.4" fill="#7a4022" ${st(1.4)}/><path d="M50,59 L70,59 L66,62 L54,62 Z" fill="#ffd23c" ${st(1)}/><path d="M50,62 Q60,67 70,62 Z" fill="#f0b45a" ${st(1.4)}/></g>`;
  } else s += `<path d="M48,54 C52,46 68,46 72,54 C68,62 52,62 48,54 Z" fill="${C.sauce}" ${st(2)}/><path d="M53,54 C57,50 63,50 67,54 C63,57 57,57 53,54Z" fill="${C.cheeseLight}"/>`;
  if (!p.burger) s += g(34, 66, -25, T.basil()) + g(86, 64, 28, T.basil()) + g(60, 38, 90, T.basil());
  for (const [x, y] of [[28, 54], [92, 50], [46, 72], [74, 72], [60, 66], [40, 44], [80, 42]]) s += g(x, y, rand() * 360, rand() < .5 ? T.dot() : T.stroke());
  return `<svg class="${cls}" viewBox="0 0 120 120" role="img" aria-label="${title || p.name}"><title>${title || p.name}</title>${s}</svg>`;
}

// ---- Italian pizzas. Ingredients [it, sv]; facts in Swedish are DRAFTS to be sourced. ----
const ITALIAN = [
  { id: 'margherita', name: 'Margherita', base: 'sauce', toppings: [['mozzarella', 8], ['basil', 6], ['dot', 6]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['basilico', 'basilika'], ["olio d'oliva", 'olivolja']],
    fact: 'Enligt legenden döptes den efter drottning Margherita i Neapel 1889: tomat, mozzarella och basilika i Italiens färger.' },
  { id: 'marinara', name: 'Marinara', base: 'sauce', toppings: [['garlic', 9], ['greenDot', 16]],
    ing: [['pomodoro', 'tomat'], ['aglio', 'vitlök'], ['origano', 'oregano'], ["olio d'oliva", 'olivolja']],
    fact: 'Ingen fisk och ingen ost. Namnet kommer från sjömännen (i marinai) i Neapel.' },
  { id: 'diavola', name: 'Diavola', base: 'cheese', toppings: [['salamePiccante', 8], ['chili', 10]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['salame piccante', 'stark salami']],
    fact: 'Peperoni betyder paprika på italienska. Vill du ha stark salami ska du be om en diavola, "djävulskan".' },
  { id: 'capricciosa', name: 'Capricciosa', base: 'cheese', toppings: [['ham', 4], ['mushroom', 4], ['artichoke', 4], ['oliveBlack', 5]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['prosciutto cotto', 'kokt skinka'], ['funghi', 'svamp'], ['carciofini', 'små kronärtskockor'], ['olive', 'oliver']],
    fact: 'Capricciosa betyder nyckfull: lite av allt som kocken har hemma.' },
  { id: 'quattro-stagioni', name: 'Quattro stagioni', base: 'cheese', toppings: [['artichoke', 3, 0], ['mushroom', 3, 1], ['ham', 3, 2], ['oliveBlack', 4, 3]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['carciofi', 'kronärtskockor'], ['funghi', 'svamp'], ['prosciutto cotto', 'kokt skinka'], ['olive', 'oliver']],
    fact: 'Fyra årstider på en pizza: varje fjärdedel har sin egen topping.' },
  { id: 'quattro-formaggi', name: 'Quattro formaggi', base: 'bianca', toppings: [['mozzarella', 3, 0], ['gorgonzola', 3, 1], ['fontina', 3, 2], ['parmigiano', 5, 3]],
    ing: [['mozzarella', 'mozzarella'], ['gorgonzola', 'gorgonzola'], ['fontina', 'fontina'], ['parmigiano', 'parmesan']],
    fact: 'Fyra ostar och oftast ingen tomat: en pizza bianca, en vit pizza.' },
  { id: 'napoli', name: 'Napoli', base: 'sauce', toppings: [['mozzarella', 4], ['anchovy', 6], ['caper', 10], ['greenDot', 10]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['acciughe', 'ansjovis'], ['capperi', 'kapris'], ['origano', 'oregano']],
    fact: 'I Rom heter den napoletana, men i Neapel kallas samma pizza romana.' },
  { id: 'prosciutto-funghi', name: 'Prosciutto e funghi', base: 'cheese', toppings: [['ham', 5], ['mushroom', 6]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['prosciutto cotto', 'kokt skinka'], ['funghi', 'svamp']],
    fact: 'Prosciutto cotto är kokt skinka, prosciutto crudo lufttorkad. På pizzan i ugnen hamnar nästan alltid cotto.' },
  { id: 'bufalina', name: 'Bufalina', base: 'sauce', toppings: [['bufala', 5], ['pomodorino', 6], ['basil', 4]],
    ing: [['pomodoro', 'tomat'], ['mozzarella di bufala', 'buffelmozzarella'], ['pomodorini', 'körsbärstomater'], ['basilico', 'basilika']],
    fact: 'Mozzarella di bufala görs av mjölk från vattenbuffel, framför allt i Kampanien runt Neapel.' },
  { id: 'ortolana', name: 'Ortolana', base: 'cheese', toppings: [['eggplant', 4], ['zucchini', 5], ['pepperRed', 3], ['pepperYellow', 3]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['melanzane', 'aubergine'], ['zucchine', 'zucchini'], ['peperoni', 'paprika']],
    fact: "L'ortolano är grönsaksodlaren: pizzan är full av det som växer i trädgårdslandet." },
  { id: 'boscaiola', name: 'Boscaiola', base: 'cheese', toppings: [['mushroom', 6], ['sausage', 8]],
    ing: [['mozzarella', 'mozzarella'], ['funghi', 'svamp'], ['salsiccia', 'färsk korv']],
    fact: 'Il boscaiolo är skogshuggaren: svamp och korv, mat för den som jobbar i skogen.' },
  { id: 'salsiccia-friarielli', name: 'Salsiccia e friarielli', base: 'bianca', toppings: [['provola', 4], ['sausage', 9], ['friarielli', 6]],
    ing: [['provola', 'rökt mozzarella'], ['salsiccia', 'färsk korv'], ['friarielli', 'bittra kålskott']],
    fact: 'Friarielli är Neapels bittra kålskott. Utanför Kampanien är de svåra att få tag på.' },
  { id: 'tonno-cipolla', name: 'Tonno e cipolla', base: 'cheese', toppings: [['tuna', 7], ['onion', 6]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['tonno', 'tonfisk'], ['cipolla rossa', 'rödlök']],
    fact: 'Den röda löken från Tropea i Kalabrien är så söt att den kan ätas rå.' },
  { id: 'frutti-di-mare', name: 'Frutti di mare', base: 'sauce', toppings: [['mussel', 4], ['clam', 4], ['shrimp', 4], ['garlic', 4], ['greenDot', 8]],
    ing: [['pomodoro', 'tomat'], ['cozze', 'blåmusslor'], ['vongole', 'vongole, musslor'], ['gamberi', 'räkor'], ['aglio', 'vitlök'], ['prezzemolo', 'persilja']],
    fact: 'Havets frukter, och ingen ost: många italienare blandar ogärna fisk och ost.' },
  { id: 'patate-rosmarino', name: 'Patate e rosmarino', base: 'bianca', toppings: [['potato', 9], ['rosemary', 6]],
    ing: [['mozzarella', 'mozzarella'], ['patate', 'potatis'], ['rosmarino', 'rosmarin']],
    fact: 'Potatis på pizza är klassiskt i Rom, på pizza al taglio som säljs i bitar efter vikt.' },
  { id: 'crudo-rucola', name: 'Crudo e rucola', base: 'cheese', toppings: [['crudo', 5], ['rucola', 7], ['parmigiano', 5]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['prosciutto crudo', 'lufttorkad skinka'], ['rucola', 'ruccola'], ['parmigiano', 'parmesan']],
    fact: 'Skinkan och ruccolan läggs på efter ugnen, annars blir skinkan torr och ruccolan slokar.' },
  { id: 'bresaola', name: 'Bresaola e rucola', base: 'cheese', toppings: [['bresaola', 6], ['rucola', 6], ['parmigiano', 5]],
    ing: [['mozzarella', 'mozzarella'], ['bresaola', 'lufttorkat nötkött'], ['rucola', 'ruccola'], ['grana', 'hårdost']],
    fact: 'Bresaola är lufttorkat nötkött från Valtellina i Lombardiet, nära gränsen till Schweiz.' },
  { id: 'mortadella-pistacchio', name: 'Mortadella e pistacchio', base: 'bianca', toppings: [['mortadella', 4], ['stracciatella', 4], ['pistachio', 16]],
    ing: [['mortadella', 'mortadella'], ['stracciatella', 'krämig färskost'], ['pistacchio', 'pistaschnötter']],
    fact: 'Mortadellan kommer från Bologna, och i USA har den gett namn åt pålägget bologna.' },
  { id: 'gorgonzola-pere', name: 'Gorgonzola e pere', base: 'bianca', toppings: [['gorgonzola', 4], ['pear', 5], ['walnut', 5]],
    ing: [['mozzarella', 'mozzarella'], ['gorgonzola', 'gorgonzola'], ['pere', 'päron'], ['noci', 'valnötter']],
    fact: 'Ett italienskt ordspråk: "Al contadino non far sapere quanto è buono il formaggio con le pere". Låt inte bonden veta hur gott ost och päron är.' },
  { id: 'norma', name: 'Norma', base: 'sauce', toppings: [['eggplant', 6], ['ricotta', 6], ['basil', 3]],
    ing: [['pomodoro', 'tomat'], ['melanzane fritte', 'friterad aubergine'], ['ricotta salata', 'saltad ricotta'], ['basilico', 'basilika']],
    fact: 'Uppkallad efter operan Norma av Vincenzo Bellini, som kom från Catania på Sicilien.' },
  { id: 'carbonara', name: 'Carbonara', base: 'bianca', center: 'egg', toppings: [['egg', 1], ['guanciale', 10], ['parmigiano', 4], ['dot', 14]],
    ing: [['uovo', 'ägg'], ['guanciale', 'grisens kind, saltad'], ['pecorino', 'fårost'], ['pepe nero', 'svartpeppar']],
    fact: 'Il carbonaro är kolaren. Ingen vet säkert var carbonaran kommer från, men grädde hör inte dit.' },
  { id: 'wurstel-patatine', name: 'Würstel e patatine', base: 'cheese', toppings: [['wurstel', 7], ['fries', 9]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['würstel', 'varmkorv'], ['patatine fritte', 'pommes frites']],
    fact: 'Barnens favorit i Italien: korv och pommes frites, direkt på pizzan.' },
  { id: 'calzone', name: 'Calzone', shape: 'calzone', toppings: [],
    ing: [['ricotta', 'ricotta'], ['mozzarella', 'mozzarella'], ['salame', 'salami'], ['pomodoro', 'tomat']],
    fact: 'Calzone betyder ungefär "stor strumpa": en pizza som viks dubbel innan den bakas.' },
  { id: 'pugliese', name: 'Pugliese', base: 'cheese', toppings: [['onion', 7], ['oliveBlack', 7], ['greenDot', 12]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['cipolla', 'lök'], ['olive nere', 'svarta oliver'], ['origano', 'oregano']],
    fact: 'Från Apulien, klacken på den italienska stöveln, där mycket av Italiens olivolja kommer ifrån.' },
  { id: 'bianca', name: 'Bianca', shape: 'square', base: 'bianca', toppings: [['rosemary', 8], ['salt', 16]],
    ing: [["olio d'oliva", 'olivolja'], ['sale grosso', 'grovt salt'], ['rosmarino', 'rosmarin']],
    fact: 'Romarnas pizza bianca har varken tomat eller ost: bara olja, salt och rosmarin. Den äts gärna till frukost.' },
  { id: 'nduja', name: "'Nduja", base: 'cheese', toppings: [['nduja', 9], ['onion', 5]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ["'nduja", 'stark bredbar salami'], ['cipolla rossa', 'rödlök']],
    fact: "'Nduja är en stark, bredbar korv från Spilinga i Kalabrien. Namnet tros komma från franskans andouille." },
  { id: 'hawaiana', name: 'Hawaiana', base: 'cheese', toppings: [['ham', 5], ['pineapple', 7]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['prosciutto cotto', 'kokt skinka'], ['ananas', 'ananas']],
    fact: 'Uppfunnen i Kanada 1962 av Sam Panopoulos, en grekisk invandrare. Många italienare ryser åt ananas på pizza.' },
  // ---- more, regional ones welcome (Edvard 2026-12-22) ----
  { id: 'siciliana', name: 'Siciliana', base: 'cheese', toppings: [['anchovy', 6], ['oliveBlack', 7], ['caper', 12], ['greenDot', 10]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['acciughe', 'ansjovis'], ['capperi', 'kapris'], ['olive nere', 'svarta oliver'], ['origano', 'oregano']],
    fact: 'UTKAST: Siciliens kapris växer vilt i stenmurarna på öarna Pantelleria och Salina.' },
  { id: 'messinese', name: 'Messinese', shape: 'square', base: 'bianca', toppings: [['scarola', 6], ['tuma', 6], ['pomodorino', 5], ['anchovy', 4], ['dot', 10]],
    ing: [['tuma', 'färsk osaltad ost'], ['scarola', 'endiviasallat'], ['pomodorini', 'körsbärstomater'], ['acciughe', 'ansjovis'], ['pepe nero', 'svartpeppar']],
    fact: 'UTKAST: från Messina på Sicilien, ofta bakad i långpanna som en focaccia. Sallad på pizza låter konstigt, men här bakas den med.' },
  { id: 'montanara', name: 'Montanara', base: 'sauce', fried: true, toppings: [['provola', 4], ['basil', 5], ['parmigiano', 8]],
    ing: [['pomodoro', 'tomat'], ['provola affumicata', 'rökt mozzarella'], ['parmigiano', 'parmesan'], ['basilico', 'basilika']],
    fact: 'UTKAST: montanaran friteras först och gräddas sedan kort i ugnen. Namnet syftar på bergen runt Neapel.' },
  { id: 'mastunicola', name: 'Mastunicola', base: 'bianca', toppings: [['basil', 7], ['parmigiano', 10], ['dot', 16]],
    ing: [['strutto', 'ister'], ['pecorino', 'fårost'], ['basilico', 'basilika'], ['pepe nero', 'svartpeppar']],
    fact: 'UTKAST: kanske Neapels äldsta pizza, från tiden innan tomaten kom till Italien. "Mastu" betyder mästare på napolitanska.' },
  { id: 'bismarck', name: 'Bismarck', base: 'cheese', center: 'egg', toppings: [['egg', 1], ['ham', 7], ['dot', 8]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['prosciutto cotto', 'kokt skinka'], ['uovo', 'ägg']],
    fact: 'UTKAST: uppkallad efter den tyske rikskanslern Otto von Bismarck, som sägs ha velat ha ägg på all mat.' },
  { id: 'burrata', name: 'Burrata', base: 'sauce', center: 'burrata', toppings: [['burrata', 1], ['pomodorino', 7], ['basil', 5]],
    ing: [['pomodoro', 'tomat'], ['burrata', 'gräddfylld mozzarella'], ['pomodorini', 'körsbärstomater'], ['basilico', 'basilika']],
    fact: 'UTKAST: burratan kommer från Andria i Apulien: ett skal av mozzarella fyllt med grädde och ostremsor. Den läggs på efter ugnen.' },
  { id: 'pesto', name: 'Pesto', base: 'bianca', toppings: [['pesto', 7], ['pomodorino', 6], ['pinolo', 12]],
    ing: [['mozzarella', 'mozzarella'], ['pesto alla genovese', 'basilikapesto'], ['pomodorini', 'körsbärstomater'], ['pinoli', 'pinjenötter']],
    fact: 'Pesto kommer från Genua i Ligurien och stöts i mortel: basilika, pinjenötter, vitlök, olja och hårdost. Pestare betyder stöta.' },
  { id: 'fiori-di-zucca', name: 'Fiori di zucca e alici', base: 'bianca', toppings: [['mozzarella', 5], ['fiore', 5], ['anchovy', 5]],
    ing: [['mozzarella', 'mozzarella'], ['fiori di zucca', 'zucchiniblommor'], ['alici', 'ansjovis']],
    fact: 'UTKAST: en romersk klassiker. Zucchiniblommorna plockas samma morgon, för de vissnar på några timmar.' },
  { id: 'radicchio', name: 'Radicchio e gorgonzola', base: 'bianca', toppings: [['radicchio', 6], ['gorgonzola', 4], ['walnut', 5]],
    ing: [['mozzarella', 'mozzarella'], ['radicchio', 'rödcikoria'], ['gorgonzola', 'gorgonzola'], ['noci', 'valnötter']],
    fact: 'UTKAST: den långa radicchion från Treviso skördas på vintern och bleks i mörker, så att bladen blir röda och vita.' },
  { id: 'mimosa', name: 'Mimosa', base: 'bianca', toppings: [['ham', 6], ['mozzarella', 4], ['corn', 16]],
    ing: [['panna', 'grädde'], ['mozzarella', 'mozzarella'], ['prosciutto cotto', 'kokt skinka'], ['mais', 'majs']],
    fact: 'UTKAST: majsen ska påminna om mimosans gula blommor, som italienare ger varandra på kvinnodagen den 8 mars.' },
];

// ---- pizzas from other countries (Edvard 2026-12-22: "quite common in their country of origin"). Picked from delivery-app
// menus, chain sales figures and polls (the to-do item lists the evidence). Clashes: the country that owns a name keeps it,
// so Reine (= Prosciutto e funghi), Spain's Carbonara and the UK doner pizza are left out, and Mexico's Mexicana replaces
// the Swedish one. Albania and Portugal left out: no pizza of their own was found. Ingredients in Italian, as the app teaches.
const WORLD = [
  { id: 'savoyarde', from: 'fr', name: 'Savoyarde', base: 'cheese', noSwirl: true, toppings: [['potato', 7], ['reblochon', 5], ['guanciale', 8], ['onionWhite', 4]],
    ing: [['panna acida', 'crème fraîche'], ['reblochon', 'reblochon (ost från Savojen)'], ['patate', 'potatis'], ['pancetta', 'bacon'], ['cipolla', 'lök']],
    fact: 'UTKAST: tartiflette på pizza, vinterrätten från Alperna i Savojen med potatis, bacon, lök och reblochon.' },
  { id: 'orientale', from: 'fr', name: 'Orientale', base: 'cheese', center: 'egg', toppings: [['egg', 1], ['merguez', 7], ['pepperRed', 3], ['pepperGreen', 3], ['oliveBlack', 5]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'ost'], ['merguez', 'merguez, kryddig korv'], ['peperoni', 'paprika'], ['uovo', 'ägg'], ['olive', 'oliver']],
    fact: 'UTKAST: merguezen är en kryddig korv från Nordafrika som kom till Frankrike med invandrare från Maghreb.' },
  { id: 'chevre-miel', from: 'fr', name: 'Chèvre-miel', base: 'sauce', drizzle: '#f5b52a', toppings: [['chevre', 8], ['walnut', 4], ['greenDot', 10]],
    ing: [['pomodoro', 'tomat'], ['formaggio di capra', 'getost'], ['miele', 'honung'], ['noci', 'valnötter']],
    fact: 'UTKAST: getost och honung, en fransk favorit. Honungen ringlas över när pizzan kommer ut ur ugnen.' },
  { id: 'pepperoni', from: 'us', name: 'Pepperoni', base: 'cheese', toppings: [['pepperoni', 16]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['salame piccante', 'pepperoni, stark salami']],
    fact: 'Amerikanernas favorit enligt flera undersökningar. I Italien betyder peperoni paprika, så be om salame piccante.' },
  { id: 'supreme', from: 'us', name: 'Supreme', base: 'cheese', toppings: [['pepperoni', 6], ['sausage', 6], ['pepperGreen', 3], ['onion', 3], ['mushroom', 3], ['oliveBlack', 4]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['salame piccante', 'pepperoni'], ['salsiccia', 'korv'], ['peperone verde', 'grön paprika'], ['cipolla', 'lök'], ['funghi', 'champinjoner'], ['olive nere', 'svarta oliver']],
    fact: 'UTKAST: lite av allt, kött och grönt på en gång. Den amerikanska kusinen till capricciosan.' },
  { id: 'buffalo-chicken', from: 'us', name: 'Buffalo chicken', base: 'cheese', drizzle: true, patch: '#e8662a', toppings: [['chickenBuffalo', 12], ['onion', 4], ['greenDot', 10]],
    ing: [['mozzarella', 'mozzarella'], ['pollo piccante', 'kyckling i stark sås'], ['salsa ranch', 'ranchdressing'], ['cipolla', 'lök']],
    fact: 'UTKAST: smaken kommer från buffalo wings, kycklingvingar i stark sås från staden Buffalo i delstaten New York.' },
  { id: 'bbq-chicken', from: 'us', name: 'BBQ chicken', base: 'cheese', drizzle: '#7a3418', patch: '#9a4420', toppings: [['chicken', 10], ['onion', 5], ['cilantro', 10]],
    ing: [['salsa barbecue', 'grillsås'], ['mozzarella', 'mozzarella'], ['pollo', 'kyckling'], ['cipolla rossa', 'rödlök'], ['coriandolo', 'koriander']],
    fact: 'UTKAST: grillsås i stället för tomat. Pizzan blev känd genom restaurangkedjan California Pizza Kitchen på 1980-talet.' },
  { id: 'american-hot', from: 'gb', name: 'American Hot', base: 'cheese', toppings: [['pepperoni', 9], ['jalapeno', 5], ['pepperGreen', 4]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['salame piccante', 'pepperoni'], ['jalapeño', 'jalapeño'], ['peperoncini verdi', 'gröna chilifrukter']],
    fact: 'UTKAST: trots namnet en brittisk pizza, en klassiker hos kedjan PizzaExpress som öppnade i London 1965.' },
  { id: 'meat-feast', from: 'gb', name: 'Meat Feast', base: 'cheese', toppings: [['ham', 4], ['pepperoni', 5], ['sausage', 5], ['mince', 8]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['prosciutto cotto', 'skinka'], ['salame piccante', 'pepperoni'], ['salsiccia', 'korv'], ['manzo macinato', 'nötfärs']],
    fact: 'UTKAST: en kötträtt med fyra sorters kött. Hos en brittisk beställningsapp var den den tredje mest beställda pizzan.' },
  { id: 'chicken-tikka', from: 'gb', name: 'Chicken tikka', base: 'cheese', toppings: [['tikka', 9], ['onion', 4], ['pepperGreen', 4], ['cilantro', 8]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['pollo tikka', 'kyckling tikka'], ['cipolla', 'lök'], ['peperone verde', 'grön paprika'], ['coriandolo', 'koriander']],
    fact: 'UTKAST: två brittiska favoriter i ett: pizzan och den indiska restaurangens chicken tikka.' },
  { id: 'tuna-sweetcorn', from: 'gb', name: 'Tuna & sweetcorn', base: 'cheese', toppings: [['tuna', 8], ['onion', 4], ['corn', 22]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['tonno', 'tonfisk'], ['mais', 'majs'], ['cipolla rossa', 'rödlök']],
    fact: 'UTKAST: tonfisk och majs är en brittisk klassiker, också på mackor och i bakad potatis.' },
  { id: 'barbacoa', from: 'es', name: 'Barbacoa', base: 'cheese', drizzle: '#7a3418', patch: '#9a4420', toppings: [['mince', 10], ['bacon', 5], ['chicken', 5], ['onion', 3]],
    ing: [['salsa barbecue', 'grillsås'], ['mozzarella', 'mozzarella'], ['manzo macinato', 'nötfärs'], ['pancetta', 'bacon'], ['pollo', 'kyckling'], ['cipolla', 'lök']],
    fact: 'UTKAST: Spaniens mest sålda pizza hos kedjan Telepizza, som säljer omkring sex miljoner barbacoa om året.' },
  { id: 'marinera', from: 'es', name: 'Marinera', base: 'cheese', toppings: [['tuna', 8], ['onion', 4], ['oliveBlack', 6]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['tonno', 'tonfisk'], ['cipolla', 'lök'], ['olive nere', 'svarta oliver']],
    fact: 'UTKAST: en spansk favorit med tonfisk. Den italienska marinaran har däremot varken fisk eller ost.' },
  { id: 'special-gr', from: 'gr', name: 'Spesial', base: 'cheese', toppings: [['ham', 5], ['bacon', 4], ['mushroom', 5], ['pepperGreen', 4]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['prosciutto cotto', 'skinka'], ['pancetta', 'bacon'], ['funghi', 'champinjoner'], ['peperone verde', 'grön paprika']],
    fact: 'UTKAST: "special" finns på nästan varje grekisk pizzeria och är ofta den som beställs mest.' },
  { id: 'choriatiki', from: 'gr', name: 'Choriatiki', base: 'cheese', toppings: [['feta', 8], ['pomodorino', 5], ['oliveBlack', 6], ['pepperGreen', 3], ['onion', 3], ['greenDot', 12]],
    ing: [['pomodoro', 'tomat'], ['feta', 'fetaost'], ['olive kalamata', 'kalamataoliver'], ['peperone verde', 'grön paprika'], ['cipolla', 'lök'], ['origano', 'oregano']],
    fact: 'UTKAST: byns pizza, med samma saker som i en grekisk sallad: feta, tomat, oliver, paprika och lök.' },
  { id: 'slavonska', from: 'hr', name: 'Slavonska', base: 'cheese', toppings: [['kulen', 7], ['bacon', 4], ['feferoni', 5]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'ost'], ['kulen', 'kulen, stark paprikakorv'], ['pancetta', 'bacon'], ['peperoncini', 'feferoni']],
    fact: 'UTKAST: kulen är en stark, paprikakryddad korv från Slavonien i östra Kroatien. Enligt en kroatisk tidning är nästan var tredje beställd pizza en slavonska.' },
  { id: 'seljacka', from: 'hr', name: 'Seljačka', base: 'cheese', toppings: [['ham', 5], ['bacon', 4], ['mushroom', 5], ['onionWhite', 3]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'ost'], ['prosciutto cotto', 'skinka'], ['pancetta', 'bacon'], ['funghi', 'champinjoner'], ['cipolla', 'lök']],
    fact: 'UTKAST: seljačka betyder bondens: en mättande pizza med skinka, bacon och svamp.' },
  { id: 'sudzuk', from: 'ba', name: 'Sudžuk', base: 'cheese', toppings: [['sudzuk', 10], ['mushroom', 5]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'ost'], ['sucuk', 'sudžuk, kryddig nötkorv'], ['funghi', 'champinjoner']],
    fact: 'UTKAST: sudžuk är en lufttorkad, kryddig korv av nötkött. Ordet kommer från turkiskans sucuk.' },
  { id: 'sarajevska', from: 'ba', name: 'Sarajevska', base: 'cheese', toppings: [['suhoMeso', 6], ['kajmak', 5]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'ost'], ['carne secca', 'suho meso, torkat nötkött'], ['kajmak', 'kajmak, tjock gräddost']],
    fact: 'UTKAST: på pizzerian i Sarajevo läggs ofta torkat kött och kajmak på, en tjock och salt gräddost.' },
  { id: 'all-dressed', from: 'ca', name: 'All-dressed', base: 'cheese', toppings: [['pepperoni', 8], ['mushroom', 5], ['pepperGreen', 4]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['salame piccante', 'pepperoni'], ['funghi', 'champinjoner'], ['peperone verde', 'grön paprika']],
    fact: 'UTKAST: Québecs klassiker, "toute garnie" på franska. I Montréal läggs toppingen ofta under osten.' },
  { id: 'canadian', from: 'ca', name: 'Canadian', base: 'cheese', toppings: [['pepperoni', 7], ['bacon', 4], ['mushroom', 5]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'mozzarella'], ['salame piccante', 'pepperoni'], ['pancetta', 'bacon'], ['funghi', 'champinjoner']],
    fact: 'UTKAST: pepperoni, bacon och svamp. Kanada har också gett världen hawaiipizzan, uppfunnen i Ontario 1962.' },
  { id: 'al-pastor', from: 'mx', name: 'Al pastor', base: 'cheese', toppings: [['pastor', 9], ['pineapple', 5], ['onionWhite', 3], ['cilantro', 10]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'ost'], ['maiale al pastor', 'marinerat fläsk'], ['ananas', 'ananas'], ['cipolla', 'lök'], ['coriandolo', 'koriander']],
    fact: 'UTKAST: som tacos al pastor: fläsk marinerat i chili, grillat på spett med ananas. Spettet kom till Mexiko med libanesiska invandrare.' },
  { id: 'mexicana', from: 'mx', name: 'Mexicana', base: 'cheese', toppings: [['chorizo', 10], ['jalapeno', 6], ['onionWhite', 4]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'ost'], ['chorizo', 'chorizo'], ['jalapeño', 'jalapeño'], ['cipolla', 'lök']],
    fact: 'UTKAST: i Mexiko betyder pizza mexicana chorizo, jalapeño och lök. Den svenska mexicanan med köttfärs finns inte där.' },
];

// ---- third round (Edvard 2026-12-22: "make it 70 … polish, czech, swiss, iranian, indian, japanese, korean, and norwegian
// … up to 80"). Czechia and Switzerland left out: their delivery data shows only Italian pizzas on top. Brazil and Argentina
// fill the rest: their delivery-app rankings are the clearest of any country searched. ----
const WORLD2 = [
  { id: 'mayo-jaga', from: 'jp', name: 'Mayo jaga', base: 'cheese', noSwirl: true, drizzle: true, toppings: [['potato', 8], ['guanciale', 8], ['corn', 18], ['greenDot', 8]],
    ing: [['patate', 'potatis'], ['maionese', 'majonnäs'], ['mais', 'majs'], ['pancetta', 'bacon'], ['mozzarella', 'ost']],
    fact: 'UTKAST: mayo jaga betyder majonnäs och potatis (jagaimo). I Japan är det nästan lika vanligt som pepperoni i USA.' },
  { id: 'teriyaki-chicken', from: 'jp', name: 'Teriyaki chicken', base: 'cheese', noSwirl: true, drizzle: true, toppings: [['teriyaki', 10], ['onionWhite', 3], ['corn', 12], ['nori', 14]],
    ing: [['pollo teriyaki', 'kyckling i teriyakisås'], ['maionese', 'majonnäs'], ['cipolla', 'lök'], ['mais', 'majs'], ['alga nori', 'noritång'], ['mozzarella', 'ost']],
    fact: 'UTKAST: söt teriyakikyckling med majonnäs och strimlad noritång, en av Japans mest älskade pizzor.' },
  { id: 'bulgogi', from: 'kr', name: 'Bulgogi', base: 'cheese', toppings: [['bulgogi', 9], ['onion', 3], ['pepperGreen', 3], ['mushroom', 4]],
    ing: [['manzo bulgogi', 'marinerat nötkött'], ['cipolla', 'lök'], ['peperone verde', 'grön paprika'], ['funghi', 'champinjoner'], ['mozzarella', 'ost']],
    fact: 'UTKAST: bulgogi betyder eldkött: tunna skivor nötkött i söt soja- och päronmarinad, grillade.' },
  { id: 'goguma', from: 'kr', name: 'Goguma (sötpotatis)', base: 'cheese', noSwirl: true, toppings: [['goguma', 8], ['corn', 14], ['onionWhite', 3]],
    ing: [['purè di patate dolci', 'sötpotatismos'], ['mais', 'majs'], ['cipolla', 'lök'], ['mozzarella', 'ost']],
    fact: 'UTKAST: sötpotatismos på pizza, och ofta i kanten också. Pizza Hut Korea gjorde den populär 2003.' },
  { id: 'paneer', from: 'in', name: 'Paneer', base: 'cheese', toppings: [['paneer', 9], ['pepperGreen', 4], ['pepperRed', 3], ['greenDot', 10]],
    ing: [['paneer', 'paneer, indisk färskost'], ['peperone', 'paprika'], ['paprika piccante', 'stark paprika'], ['mozzarella', 'ost']],
    fact: 'UTKAST: paneer är en färsk ost som inte smälter. I Indien är fyra av fem pizzor som beställs vegetariska.' },
  { id: 'farmhouse', from: 'in', name: 'Farmhouse', base: 'cheese', toppings: [['onion', 4], ['pepperGreen', 4], ['pomodorino', 5], ['mushroom', 5]],
    ing: [['cipolla', 'lök'], ['peperone verde', 'grön paprika'], ['pomodoro', 'tomat'], ['funghi', 'champinjoner'], ['mozzarella', 'ost']],
    fact: 'UTKAST: bondgårdens pizza, full av grönsaker. En av de mest sålda i Indien, där de flesta pizzor är vegetariska.' },
  { id: 'makhloot', from: 'ir', name: 'Makhloot', base: 'cheese', toppings: [['kalbas', 6], ['mince', 8], ['mushroom', 4], ['pepperGreen', 3], ['onion', 3]],
    ing: [['salsiccia', 'korv (kalbas)'], ['manzo macinato', 'nötfärs'], ['funghi', 'champinjoner'], ['peperone verde', 'grön paprika'], ['cipolla', 'lök'], ['mozzarella', 'ost']],
    fact: 'UTKAST: makhloot betyder blandad. Den finns på nästan varje pizzeria i Iran, med extra mycket ost.' },
  { id: 'wiejska', from: 'pl', name: 'Wiejska', base: 'cheese', toppings: [['kielbasa', 7], ['pickle', 6], ['onion', 3]],
    ing: [['salsiccia polacca', 'kiełbasa, polsk korv'], ['cetrioli sottaceto', 'saltgurka'], ['cipolla', 'lök'], ['mozzarella', 'ost']],
    fact: 'UTKAST: wiejska betyder byns. Polsk korv och inlagd gurka, och i Polen äts pizza ofta med ketchup eller vitlökssås.' },
  { id: 'grandiosa', from: 'no', name: 'Grandiosa', base: 'cheese', toppings: [['mince', 14], ['pepperRed', 6]],
    ing: [['carne', 'kött'], ['peperone rosso', 'röd paprika'], ['jarlsberg', 'jarlsbergost'], ['pomodoro', 'tomat']],
    fact: 'UTKAST: en fryst pizza som kallas Norges inofficiella nationalrätt. Hälften av alla frysta pizzor som norrmän äter är Grandiosa.' },
  { id: 'calabresa', from: 'br', name: 'Calabresa', base: 'cheese', noSwirl: true, toppings: [['calabresa', 10], ['onionWhite', 5], ['oliveGreen', 5], ['greenDot', 10]],
    ing: [['salsiccia calabrese', 'calabresa, rökt korv'], ['cipolla', 'lök'], ['olive verdi', 'gröna oliver'], ['origano', 'oregano'], ['mozzarella', 'ost']],
    fact: 'UTKAST: Brasiliens mest beställda pizza, ungefär var tredje pizza på landets pizzerior. São Paulo bakar fler pizzor än nästan någon stad i världen.' },
  { id: 'frango-catupiry', from: 'br', name: 'Frango com catupiry', base: 'cheese', noSwirl: true, toppings: [['chicken', 10], ['kajmak', 6], ['greenDot', 10]],
    ing: [['pollo sfilacciato', 'strimlad kyckling'], ['catupiry', 'catupiry, krämig färskost'], ['origano', 'oregano'], ['mozzarella', 'ost']],
    fact: 'UTKAST: catupiry är en krämig brasiliansk färskost. Kyckling med catupiry är Brasiliens näst mest beställda pizza.' },
  { id: 'portuguesa', from: 'br', name: 'Portuguesa', base: 'cheese', toppings: [['ham', 5], ['eggSlice', 5], ['onionWhite', 3], ['oliveBlack', 5], ['pepperGreen', 3]],
    ing: [['prosciutto cotto', 'skinka'], ['uova sode', 'kokta ägg'], ['cipolla', 'lök'], ['olive', 'oliver'], ['peperone verde', 'grön paprika'], ['mozzarella', 'ost']],
    fact: 'UTKAST: trots namnet en brasiliansk pizza; i Portugal är den nästan okänd.' },
  { id: 'fugazzeta', from: 'ar', name: 'Fugazzeta', base: 'cheese', noSwirl: true, toppings: [['onionWhite', 16], ['greenDot', 12]],
    ing: [['cipolla', 'lök'], ['mozzarella', 'ost'], ['origano', 'oregano']],
    fact: 'UTKAST: ost och massor av lök, ingen tomat. Uppfunnen i Buenos Aires av sonen till en invandrare från Genua.' },
];

// ---- fourth round (Edvard 2026-12-22: "Poro, Finnish berlusconi pizza. Carlskrove, the Skellefteå hamburger and fries
// pizza and perhaps some american types. Add the ones that are reasonable."). The American ones are regional styles,
// told apart by how they are baked: a deep crust, a square pan with a crisp cheese edge, a white clam pie, squares. ----
const WORLD3 = [
  { id: 'poro', from: 'fi', name: 'Poro (Berlusconi)', base: 'cheese', crust: 'rye', toppings: [['reindeer', 7], ['chanterelle', 7], ['onion', 4]],
    ing: [['impasto di segale', 'rågdeg'], ['pomodoro', 'tomat'], ['renna affumicata', 'rökt ren'], ['finferli', 'kantareller'], ['cipolla rossa', 'rödlök'], ['mozzarella', 'ost']],
    fact: 'UTKAST: Silvio Berlusconi hånade finsk mat 2005. Kedjan Kotipizza svarade med en pizza döpt efter honom, som 2008 vann en pizzatävling i New York. Nu heter den Poro, ren på finska.' },
  { id: 'calskrove', from: 'se', name: 'Calskrove', shape: 'calzone', burger: true, toppings: [],
    ing: [['hamburger', 'hamburgare'], ['patatine fritte', 'pommes frites'], ['formaggio', 'ost'], ['insalata', 'sallad'], ['salsa', 'dressing']],
    fact: 'UTKAST: en hel hamburgermåltid, med hamburgare och pommes frites, inbakad i en calzone. Uppfunnen på restaurang Tre Kronor i Skellefteå.' },
  { id: 'chicago', from: 'us', name: 'Chicago deep dish', base: 'sauce', deep: true, toppings: [['tomatoChunk', 10], ['parmigiano', 8], ['greenDot', 12]],
    ing: [['impasto alto', 'hög deg'], ['mozzarella', 'mozzarella'], ['salsiccia', 'korv'], ['pomodoro a pezzi', 'krossad tomat'], ['parmigiano', 'parmesan']],
    fact: 'UTKAST: bakas i en djup form som en paj: osten och korven underst, tomatsåsen överst. Pizzeria Uno i Chicago sägs ha skapat den på 1940-talet.' },
  { id: 'detroit', from: 'us', name: 'Detroit-style', shape: 'square', crust: 'frico', base: 'cheese', noSwirl: true, stripes: true, toppings: [['pepperoni', 12]],
    ing: [['pomodoro', 'tomatsås'], ['formaggio brick', 'brickost'], ['salame piccante', 'pepperoni']],
    fact: 'UTKAST: bakas i en fyrkantig stålform. Osten läggs ända ut till kanten och bränns knaprig, och såsen hälls i två ränder ovanpå.' },
  { id: 'white-clam', from: 'us', name: 'White clam pie', base: 'bianca', toppings: [['clam', 9], ['garlic', 10], ['parmigiano', 5], ['greenDot', 14]],
    ing: [['vongole', 'musslor'], ['aglio', 'vitlök'], ['origano', 'oregano'], ['pecorino', 'fårost'], ["olio d'oliva", 'olivolja']],
    fact: 'UTKAST: New Havens berömda pizza, från Frank Pepe\'s som öppnade 1925. Musslor och vitlök, men varken tomat eller mozzarella.' },
  { id: 'st-louis', from: 'us', name: 'St. Louis-style', base: 'cheese', squares: true, toppings: [['greenDot', 26], ['dot', 6]],
    ing: [['impasto sottile', 'tunn deg utan jäst'], ['pomodoro', 'tomat'], ['provel', 'provel (cheddar, schweizerost, provolone)'], ['origano', 'oregano']],
    fact: 'UTKAST: tunn som ett knäckebröd och skuren i rutor. Osten provel, en blandning av cheddar, schweizerost och provolone, finns sedan 1947.' },
];

// ---- the round to 100 (Edvard 2026-12-22: "some more Swedish staples, some more eastern european, some more american …
// Billy's pan pizzas … Azteca … any African country … prize-winning pizzas"). Eastern Europe beyond Hungary turned up
// nothing of its own (Serbia's most ordered is Capricciosa); Tropicana and Pompei repeat Africana and Bussola. ----
const WORLD4 = [
  { id: 'azteca', from: 'se', name: 'Azteca', base: 'cheese', drizzle: '#c8361f', toppings: [['mince', 12], ['jalapeno', 6], ['onion', 3]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'ost'], ['manzo macinato', 'köttfärs'], ['jalapeño', 'jalapeño'], ['salsa taco', 'tacosås']],
    fact: 'UTKAST: köttfärs, jalapeño och stark tacosås. Toppingen skiftar mellan pizzerior: på en del menyer är det skinka i stället för färs.' },
  { id: 'billys', from: 'se', name: 'Billys Pan Pizza', shape: 'square', noRim: true, base: 'cheese', toppings: [['guanciale', 18]],
    ing: [['pomodoro', 'tomat'], ['formaggio', 'ost'], ['carne di maiale', 'griskött']],
    fact: 'UTKAST: en fyrkantig fryspizza utan kant från Dafgårds i Källby, som värms på några minuter i mikron. Ost och små bitar griskött.' },
  { id: 'bolognese', from: 'se', name: 'Bolognese', base: 'cheese', toppings: [['mince', 16], ['onion', 5]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'ost'], ['manzo macinato', 'köttfärs'], ['cipolla', 'lök']],
    fact: 'UTKAST: köttfärs och lök, som en köttfärssås på pizza. I Bologna heter såsen ragù, och på pizza lägger man den sällan.' },
  { id: 'strutspizza', from: 'se', name: 'Strutspizza', base: 'cheese', toppings: [['ostrich', 7], ['mango', 8], ['chili', 10], ['cilantro', 10]],
    ing: [['impasto di farro', 'surdeg av dinkel'], ['pomodoro al coriandolo', 'tomatsås med koriander'], ['struzzo', 'strutsfilé'], ['mango', 'mango'], ['peperoncino rosso', 'röd chili'], ['coriandolo', 'koriander']],
    fact: 'UTKAST: vann det första Pizza-SM 2009. Hassan Saroe från Pizzapalatset i Kalmar lade marinerad strutsfilé, mango och röd chili på en surdeg av dinkel.' },
  { id: 'estate', from: 'se', name: 'Estate', base: 'bianca', drizzle: '#fff1a0', toppings: [['lambSausage', 5], ['bacon', 3], ['asparagus', 4], ['onionWhite', 3], ['ramson', 3], ['cress', 14]],
    ing: [['mozzarella', 'mozzarella'], ["salsiccia d'agnello", 'lammkorv'], ['pancetta affumicata', 'rökt sidfläsk'], ['asparagi', 'sparris'], ['cipolla al forno', 'ugnsbakad lök'], ['aglio orsino', 'ramslök'], ['crema al limone', 'citronkräm'], ['crescione', 'krasse']],
    fact: 'UTKAST: vann Pizza-SM 2018. Amir Bozaghian från Vezzo i Umeå ville att den skulle smaka som en måltid ute i trädgården. Estate betyder sommar.' },
  { id: 'songoku', from: 'hu', name: 'Songoku', base: 'cheese', toppings: [['ham', 5], ['mushroom', 5], ['corn', 18]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'ost'], ['prosciutto cotto', 'skinka'], ['funghi', 'svamp'], ['mais', 'majs']],
    fact: 'UTKAST: sonka, gomba, kukorica: skinka, svamp och majs på ungerska. Namnet leker med Son Goku från Dragon Ball. Den sägs ha skapats på pizzerian Don Pepe.' },
  { id: 'magyaros', from: 'hu', name: 'Magyaros', base: 'cheese', toppings: [['calabresa', 6], ['bacon', 4], ['onion', 4], ['feferoni', 5]],
    ing: [['pomodoro', 'tomat'], ['formaggio', 'ost'], ['salsiccia ungherese', 'kolbász, paprikakorv'], ['lardo affumicato', 'szalonna, rökt fläsk'], ['cipolla rossa', 'rödlök'], ['peperone piccante', 'stark spetspaprika']],
    fact: 'UTKAST: magyaros betyder på ungerskt vis: paprikakorv, rökt fläsk, lök och stark spetspaprika.' },
  { id: 'grandma', from: 'us', name: 'Grandma pie', shape: 'square', base: 'cheese', noSwirl: true, dabs: 9, toppings: [['basil', 5], ['garlic', 8], ['greenDot', 10]],
    ing: [['impasto sottile', 'tunn deg i plåt'], ['mozzarella', 'mozzarella'], ['pomodoro', 'tomat'], ['aglio', 'vitlök'], ['basilico', 'basilika']],
    fact: 'UTKAST: en tunn plåtpizza från Long Island: osten först, sedan tomaten i klickar ovanpå. Som den farmor bakade hemma, därav namnet.' },
  { id: 'taco', from: 'us', name: 'Taco pizza', base: 'cheese', patch: '#8a5a32', toppings: [['mince', 10], ['tomatoChunk', 6], ['lettuce', 6], ['tacoChip', 6]],
    ing: [['fagioli refritos', 'bönröra'], ['manzo macinato', 'köttfärs'], ['cheddar', 'cheddar'], ['lattuga', 'sallad'], ['pomodoro', 'tomat'], ['tortilla chips', 'tacochips']],
    fact: 'UTKAST: tacos på pizza, från Happy Joe\'s i Davenport i Iowa 1974. Salladen och chipsen läggs på efter ugnen.' },
  { id: 'quad-city', from: 'us', name: 'Quad City-style', base: 'cheese', crust: 'malt', strips: true, toppings: [['sausage', 20]],
    ing: [['impasto al malto', 'deg med malt'], ['salsa piccante', 'stark tomatsås'], ['salsiccia al finocchio', 'korv med fänkål'], ['mozzarella', 'mozzarella']],
    fact: 'UTKAST: från fyra städer vid Mississippifloden. Degen har malt, korven ligger under osten och pizzan klipps i remsor med sax.' },
  { id: 'mee-maw', from: 'us', name: 'Mee Maw', shape: 'square', base: 'cheese', toppings: [['friarielli', 6], ['porchetta', 5], ['bacon', 4], ['parmigiano', 8]],
    ing: [['cime di rapa', 'rovblast'], ['porchetta', 'porchetta, rullad helstekt gris'], ['pancetta al pepe', 'pepparbacon'], ['pecorino al tartufo', 'tryffelpecorino'], ['pomodoro', 'tomat']],
    fact: 'UTKAST: utsedd till USA:s bästa pizza på världsmästerskapen i Parma 2019. Eric von Hansen i Pittsburgh döpte den efter sin nonna, som kom från Italien, och hämtade ingredienserna i Italien.' },
  { id: 'margherita-sbagliata', from: 'it', name: 'Margherita sbagliata', base: 'bianca', toppings: [['coulis', 8], ['basilDrop', 8]],
    ing: [['mozzarella', 'mozzarella'], ['passata di pomodoro', 'tomatpuré'], ['riduzione di basilico', 'basilikakräm'], ["olio d'oliva", 'olivolja']],
    fact: 'UTKAST: "den felaktiga margheritan" av Franco Pepe i Caiazzo: osten bakas, tomaten och basilikan läggs på kalla efteråt. Hans pizzeria blev etta på listan 50 Top Pizza 2018.' },
  { id: 'chicken-suya', from: 'ng', name: 'Chicken suya', base: 'cheese', toppings: [['suya', 10], ['onion', 4], ['pepperRed', 3], ['pepperGreen', 3]],
    ing: [['pollo suya', 'kyckling med suya-krydda'], ['cipolla', 'lök'], ['peperone', 'paprika'], ['mozzarella', 'ost'], ['pomodoro', 'tomat']],
    fact: 'UTKAST: suya är grillspett från norra Nigeria, kryddade med yaji: malda jordnötter och chili. På pizzan blir det kyckling suya.' },
  { id: 'boerewors', from: 'za', name: 'Boerewors', base: 'cheese', toppings: [['boerewors', 7], ['onion', 4], ['peppadew', 7]],
    ing: [['boerewors', 'boerewors, kryddig korv'], ['cipolla', 'lök'], ['peppadew', 'peppadew, söt chilifrukt'], ['mozzarella', 'ost'], ['pomodoro', 'tomat']],
    fact: 'UTKAST: boerewors betyder bondekorv på afrikaans, kryddad med koriander och grillad på braai, den sydafrikanska grillen. Peppadew är en söt och lite stark sydafrikansk chilifrukt.' },
];

// ---- Edvard's five samples (2026-12-22): Swedish pizzeria classics and Margherita. The toppings of La Mafia and Kebab
// vary between pizzerias: these are one common version each (Claude's choice, for Edvard to correct). ----
const SWEDISH = [
  { id: 'la-mafia', name: 'La Mafia', base: 'cheese', toppings: [['salame', 6], ['onionRing', 3], ['pepperRed', 3], ['oliveBlack', 6], ['garlic', 6]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'ost'], ['salame', 'salami'], ['cipolla', 'lök'], ['peperoni', 'paprika'], ['olive', 'oliver'], ['aglio', 'vitlök']],
    fact: 'UTKAST: en svensk pizzeriaklassiker; vad som ligger på varierar mellan pizzerior.' },
  { id: 'vesuvio', name: 'Vesuvio', base: 'cheese', toppings: [['ham', 12]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'ost'], ['prosciutto cotto', 'skinka']],
    fact: 'UTKAST: uppkallad efter vulkanen Vesuvius vid Neapel. I Sverige är det skinkpizzan; i Italien finns knappt någon pizza med det namnet.' },
  { id: 'hawaii', name: 'Hawaii', base: 'cheese', toppings: [['ham', 7], ['pineapple', 9]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'ost'], ['prosciutto cotto', 'skinka'], ['ananas', 'ananas']],
    fact: 'Uppfunnen i Kanada 1962 av Sam Panopoulos, en grekisk invandrare. Många italienare ryser åt ananas på pizza.' },
  { id: 'kebab', name: 'Kebab', base: 'cheese', drizzle: true, toppings: [['kebab', 15], ['onion', 5], ['feferoni', 5]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'ost'], ['carne di kebab', 'kebabkött'], ['cipolla', 'lök'], ['peperoncini', 'feferoni'], ['salsa allo yogurt', 'kebabsås']],
    fact: 'UTKAST: kebabpizzan är en svensk uppfinning från 1990-talet och finns knappt i Italien.' },
  { id: 'opera', name: 'Opera', base: 'cheese', toppings: [['ham', 6], ['tuna', 7]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'ost'], ['prosciutto cotto', 'skinka'], ['tonno', 'tonfisk']],
    fact: 'UTKAST: skinka och tonfisk, en svensk pizzeriaklassiker. Varför den heter Opera vet nog ingen.' },
  { id: 'flaskfile', name: 'Fläskfilé', base: 'cheese', drizzle: '#ffd23c', toppings: [['fillet', 8], ['onion', 4], ['mushroom', 4]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'ost'], ['filetto di maiale', 'fläskfilé'], ['salsa bernese', 'bearnaisesås'], ['cipolla', 'lök'], ['funghi', 'champinjoner']],
    fact: 'UTKAST: pizza med fläskfilé och bearnaisesås är en svensk uppfinning som få italienare har smakat.' },
  { id: 'bussola', name: 'Bussola', base: 'cheese', toppings: [['ham', 6], ['shrimp', 6]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'ost'], ['prosciutto cotto', 'skinka'], ['gamberetti', 'räkor']],
    fact: 'UTKAST: la bussola betyder kompassen. Skinka och räkor är en svensk kombination.' },
  { id: 'africana', name: 'Africana', base: 'cheese', toppings: [['ham', 5], ['banana', 6], ['pineapple', 5], ['peanut', 8], ['curry', 14]],
    ing: [['pomodoro', 'tomat'], ['mozzarella', 'ost'], ['prosciutto cotto', 'skinka'], ['banana', 'banan'], ['ananas', 'ananas'], ['curry', 'curry'], ['arachidi', 'jordnötter']],
    fact: 'UTKAST: banan och curry på pizza är svenskt; i Italien skulle få beställa den.' },
];
// Edvard 2026-12-22: a mix, Italian first; where a Swedish menu uses an Italian name for other toppings (Capricciosa,
// Quattro stagioni, Marinara, Calzone), the Italian version is used. 18 Italian + 6 Swedish-only names.
const ORDER_OLD = ['margherita', 'marinara', 'diavola', 'capricciosa', 'quattro-stagioni', 'quattro-formaggi', 'napoli', 'ortolana',
  'salsiccia-friarielli', 'frutti-di-mare', 'patate-rosmarino', 'crudo-rucola', 'mortadella-pistacchio', 'gorgonzola-pere', 'norma',
  'carbonara', 'wurstel-patatine', 'calzone', 'vesuvio', 'hawaii', 'kebab', 'la-mafia', 'bussola', 'africana'];
const all = [...ITALIAN, ...SWEDISH, ...WORLD, ...WORLD2, ...WORLD3, ...WORLD4], byId = new Map(all.map(p => [p.id, p]));
for (const p of ITALIAN) p.from = 'it';
for (const p of SWEDISH) p.from = 'se';
// Edvard 2026-12-22: "make as many as you found": every pizza drawn is in the collection, Italian first
const ORDER = [...ORDER_OLD.filter(id => byId.get(id).from === 'it'), 'prosciutto-funghi', 'bufalina', 'boscaiola', 'tonno-cipolla', 'bresaola',
  'pugliese', 'bianca', 'nduja', 'siciliana', 'bismarck', 'montanara', 'mastunicola', 'burrata', 'pesto', 'messinese',
  'fiori-di-zucca', 'radicchio', 'mimosa', 'margherita-sbagliata', ...ORDER_OLD.filter(id => byId.get(id).from === 'se'), 'opera', 'flaskfile',
  'azteca', 'bolognese', 'billys', 'strutspizza', 'estate', ...WORLD.map(p => p.id), ...WORLD2.map(p => p.id), ...WORLD3.map(p => p.id),
  'songoku', 'magyaros', 'grandma', 'taco', 'quad-city', 'mee-maw', 'chicken-suya', 'boerewors'];
export const PIZZAS = ORDER.map(id => byId.get(id));
/** where a pizza comes from, as the card says it */
export const FROM = { it: 'italiensk', se: 'svensk', fr: 'fransk', us: 'amerikansk', gb: 'brittisk', es: 'spansk', gr: 'grekisk', hr: 'kroatisk', ba: 'bosnisk', ca: 'kanadensisk', mx: 'mexikansk', br: 'brasiliansk', ar: 'argentinsk',
  jp: 'japansk', kr: 'koreansk', in: 'indisk', ir: 'iransk', pl: 'polsk', no: 'norsk', fi: 'finsk', hu: 'ungersk', ng: 'nigeriansk', za: 'sydafrikansk' };
/** drawn and written, waiting for when the collection grows */
export const LATER = all.filter(p => !ORDER.includes(p.id) && p.id !== 'hawaiana');
export const SAMPLES = ['margherita', 'la-mafia', 'vesuvio', 'hawaii', 'kebab'].map(id => byId.get(id));
