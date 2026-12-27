// The print recipe as code: one ink, one tint printed a little out of register, paper. Canvas 96 x 96, ground line y = 86.
// ink(d) line 3 · fine(d) line 2 · solid(d) black · tint(d) the tint block, moved 2.5 right and down · paper(d) covers what is behind
const r1 = v => Math.round(v * 10) / 10;
export const ink = (d, w = 3) => `<path class="i" d="${d}"${w === 3 ? '' : ` style="stroke-width:${w}"`}/>`;
export const fine = d => ink(d, 2);
export const solid = d => `<path class="s" d="${d}"/>`;
export const tint = (d, x = 2.5, y = 2.5) => `<path class="t" d="${d}" transform="translate(${x} ${y})"/>`;
export const paper = d => `<path class="p" d="${d}"/>`;
export const cut = (d, w = 2) => `<path class="c" d="${d}" stroke-width="${w}"/>`;      // a line cut out of the black: paper colour
/** a thing with an outline: tint under, line on top; back = covers what is behind it */
let n = 0; export const start = name => { n = 0; start.name_ = name; };
export const form = (d, back = false) => { if (d.length < 260) return (back ? paper(d) : '') + tint(d) + ink(d); const id = `${start.name_}-${++n}`, u = (c, x = '') => `<use href="#${id}" class="${c}"${x}/>`; return `<defs><path id="${id}" d="${d}"/></defs>` + (back ? u('p') : '') + u('t', ' transform="translate(2.5 2.5)"') + u('i'); };
/** several shapes with ONE outline round them all (a neck and a body): no seam where they meet */
export const union = (...ds) => { const id = `${start.name_}-${++n}`, d = ds.join(''); return `<defs><path id="${id}" d="${d}"/><clipPath id="${id}c"><use href="#${id}"/></clipPath></defs><use href="#${id}" class="t" transform="translate(3.6 3.6)"/><use href="#${id}" class="i" style="stroke-width:5"/><use href="#${id}" class="p"/><g clip-path="url(#${id}c)"><use href="#${id}" class="t" transform="translate(2.5 2.5)"/></g>`; };
/** a soft line through points (Catmull-Rom), as path text */
export const soft = (p, close = false) => { const n = p.length, g = i => close ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]; let d = `M${r1(p[0][0])} ${r1(p[0][1])}`; for (let i = 0; i < (close ? n : n - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(r1).join(' ')}`; } return d + (close ? 'z' : ''); };
/** a body that tapers along a middle line: arms, snakes, trunks, horns. w = widths at the points (any number, spread evenly) */
export const tube = (mid, w) => { const N = Math.max(6, mid.length * 2), pts = [], at = t => { const f = t * (mid.length - 1), i = Math.min(mid.length - 2, Math.floor(f)), u = f - i, g = k => mid[Math.max(0, Math.min(mid.length - 1, k))], [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * u ** 3)); };
  const W = t => { const f = t * (w.length - 1), i = Math.min(w.length - 2, Math.floor(f)); return (w[i] + (w[i + 1] - w[i]) * (f - i)) / 2; }, L = [], R = []; for (let k = 0; k <= N; k++) { const t = k / N, [x, y] = at(t), [x2, y2] = at(Math.min(1, t + .01)), [x1, y1] = at(Math.max(0, t - .01)), l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l, ny = (x2 - x1) / l; L.push([x + nx * W(t), y + ny * W(t)]); R.push([x - nx * W(t), y - ny * W(t)]); }
  return soft([...L, ...R.reverse()], true); };
/** short parallel strokes for the shaded side: from (x, y), n strokes, step (sx, sy), each (dx, dy) long */
export const hatch = (x, y, n, sx, sy, dx, dy, w = 1.8) => ink(Array.from({ length: n }, (_, i) => `M${r1(x + i * sx)} ${r1(y + i * sy)}l${dx} ${dy}`).join(''), w);
export const dot = (x, y, r, c = 's') => `<circle class="${c}" cx="${x}" cy="${y}" r="${r}"/>`;
export const wrap = (body, title) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><title>${title}</title><style>.i,.c{fill:none;stroke-linecap:round;stroke-linejoin:round}.i{stroke:var(--obj-ink,#5f3f26);stroke-width:3}.c{stroke:var(--obj-paper,#fff)}.s{fill:var(--obj-ink,#5f3f26)}.t{fill:var(--obj-tint,#edc98c)}.p{fill:var(--obj-paper,#fff)}</style>${body}</svg>`;
