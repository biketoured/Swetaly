// Checks the colour themes in src/ui/style.css and sea.css: every text colour against every background it is used on.
// Usage: npm run colours (also part of npm run check). Exit 1 names the pairs below 4.5:1 (WCAG AA for text).
import { readFileSync } from 'node:fs';

const css = ['style.css', 'sea.css'].map(f => readFileSync(new URL(`../src/ui/${f}`, import.meta.url), 'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
const vars = body => Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*(#[0-9a-f]{3,6})/gi)].map(m => [m[1], m[2]]));
const root = Object.assign({ '--thing-ink': '#14202b' }, ...[...css.matchAll(/:root\s*\{([^}]*)\}/g)].map(m => vars(m[1])));
const themes = { aigaio: root };
for (const m of css.matchAll(/html\[data-theme="([\w-]+)"\]\s*\{([^}]*)\}/g)) themes[m[1]] = { ...root, ...themes[m[1]], ...vars(m[2]) };
// what both night themes share
for (const m of css.matchAll(/html\[data-theme\$="night"\]\s*\{([^}]*)\}/g)) for (const n of Object.keys(themes)) if (n.endsWith('night')) Object.assign(themes[n], vars(m[1]));

const lum = hex => {
  const h = hex.length === 4 ? [...hex.slice(1)].map(c => c + c).join('') : hex.slice(1);
  const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

/** [text, the backgrounds it stands on] */
const PAIRS = [
  ['--text', ['--bg', '--paper', '--sky-pale', '--ok-bg', '--almost-bg', '--wrong-bg', '--slip-bg']],
  ['--muted', ['--bg', '--paper']], ['--main', ['--bg', '--paper', '--sky-pale']], ['--on-main', ['--main']], ['--on-accent', ['--accent']],
  ['--ok', ['--ok-bg', '--slip-bg', '--paper']], ['--almost', ['--almost-bg', '--paper']], ['--wrong', ['--wrong-bg', '--paper']],
  ['--story-sv', ['--bg', '--paper']], ['--story-cl', ['--bg', '--paper']], ['--prev', ['--bg']], ['--gram', ['--bg', '--paper']], ['--it-blue', ['--bg', '--paper']],
  // the ship and the map: the name in the sky, words on the paper labels (the same dark ink in every theme), names and marks on the map
  ['--text', ['--sky1', '--sky2']], ['--skysub', ['--sky1', '--sky2']], ['--main', ['--sky1']], ['--thing-ink', ['--obj-paper']],
  ['--m-ink', ['--m-halo', '--m-sea', '--m-blank', '--m0', '--m1', '--m2', '--m3', '--m4']], ['--muted', ['--m-halo']], ['--m-seaname', ['--m-sea']], ['--on-st', ['--st-serifos', '--st-olympos']],
];
let bad = 0, low = ['', 99];
for (const [name, v] of Object.entries(themes)) {
  const cover = v['--cover'] ? [['--on-cover', ['--cover']]] : [];
  for (const [fg, bgs] of [...PAIRS, ...cover]) for (const bg of bgs) {
    const r = ratio(v[fg], v[bg]);
    if (r < low[1]) low = [`${name}: ${fg} on ${bg}`, r];
    if (r < 4.5) { bad++; console.error(`✗ ${name}: ${fg} ${v[fg]} on ${bg} ${v[bg]} is ${r.toFixed(2)}:1`); }
  }
}
console.log(`${Object.keys(themes).length} themes checked, ${bad} pairs below 4.5:1. Lowest: ${low[0]} ${low[1].toFixed(2)}:1`);
process.exit(bad ? 1 : 0);
