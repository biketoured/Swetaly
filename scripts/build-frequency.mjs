// Builds two tables from the sources below:
// - content/words/frequency.tsv: the 3 000 commonest Italian dictionary words (lemmas), for choosing words;
// - content/words/word-lemmas.tsv: for each word in our dictionary, its lemma, rank and frequency (the app build reads
//   this one; it warns when a word is missing, and then this script must be run again).
// Each lemma comes with how often it
// occurs, for the lesson-end screen (Edvard, 2026-12-21): the share of a typical text the learner has met / knows,
// and the "1 000 commonest words" pizzas. Run by hand when the sources change; the app build only reads the table.
//
// Sources (downloaded 2026-12-21 into .scratch/freq-dl/, which is not committed; fetch them again with):
//   curl -L -o it_50k.txt https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/it/it_50k.txt
//   curl -L -o morph-it.tgz "https://docs.sslmit.unibo.it/lib/exe/fetch.php?media=resources:morph-it.tgz" && tar -xzf morph-it.tgz
// - FrequencyWords 2018, Italian (Hermit Dave; from OpenSubtitles): the 50 000 commonest word forms with counts.
//   Content licence CC BY-SA 4.0.
// - Morph-it! 0.4.8 (Marco Baroni, Eros Zanchetta): Italian word forms with their lemma. CC BY-SA 2.0 (and LGPL).
// The table is a derived work of both, so it is shared under CC BY-SA 4.0 with credit to both (its header says so),
// and the app credits them under Licenser.
//
// Method: each form's count goes to its lemma(s). A form with several possible lemmas ("la": the article il, the
// pronoun la, the note la) is split in proportion to how often each lemma occurs through forms that are NOT
// ambiguous (one pass), so the article gets most of "la"; a lemma whose citation form it is also gets the form's own count,
// so "latte" stays milk rather than the plural of latta. Articles count as il and un, del/alla … as di/a …. Forms Morph-it doesn't know (names, interjections,
// foreign words, typos) are left out of the ranking but stay in the total, so shares are of all running text.
//
// Usage: node scripts/build-frequency.mjs [folder with it_50k.txt and current_version/morph-it_048.txt]
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadContent } from './lib/content.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = resolve(process.argv[2] ?? join(root, '.scratch/freq-dl'));
const OUT = join(root, 'content/words/frequency.tsv');
const OUT_WORDS = join(root, 'content/words/word-lemmas.tsv');
const KEEP = 3000;
const fail = m => { console.error('✗ ' + m); process.exit(1); };

// 1. Morph-it: form → set of lemmas (the file is Latin-1: form TAB lemma TAB features)
let morph;
try { morph = readFileSync(join(src, 'morphit/current_version/morph-it_048.txt'), 'latin1'); }
catch { try { morph = readFileSync(join(src, 'current_version/morph-it_048.txt'), 'latin1'); } catch { fail(`morph-it_048.txt not found under ${src}`); } }
// Articles as one word each, as learners meet them: every definite article under il, every indefinite under un;
// article + preposition (del, alla, nei …) under its preposition (Morph-it gives them lemmas of their own).
const PREP = [['all', 'a'], ['al', 'a'], ['ai', 'a'], ['agl', 'a'], ['de', 'di'], ['da', 'da'], ['ne', 'in'], ['su', 'su'], ['co', 'con'], ['pe', 'per']];
function articleLemma(form, lemma, feat) {
  if (feat.startsWith('ART-')) return /^(un|uno|una|un')$/.test(form) ? 'un' : 'il';
  if (feat.startsWith('ARTPRE')) return PREP.find(([p]) => form.startsWith(p))?.[1] ?? lemma;
  return lemma;
}
const lemmasOf = new Map();
for (const line of morph.split('\n')) {
  const [form, lemma, feat = ''] = line.split('\t'); if (!form || !lemma) continue;
  const f = form.toLowerCase(), l = articleLemma(f, lemma.toLowerCase(), feat);
  if (!lemmasOf.has(f)) lemmasOf.set(f, new Set());
  lemmasOf.get(f).add(l);
}
if (lemmasOf.size < 100000) fail(`Morph-it looks incomplete (${lemmasOf.size} forms)`);

// 2. FrequencyWords: form count
let freq; try { freq = readFileSync(join(src, 'it_50k.txt'), 'utf8'); } catch { fail(`it_50k.txt not found under ${src}`); }
const rows = freq.split('\n').map(l => l.trim().split(' ')).filter(r => r.length === 2 && /^\d+$/.test(r[1])).map(([f, n]) => [f.toLowerCase(), Number(n)]);
if (rows.length < 40000) fail(`it_50k.txt looks incomplete (${rows.length} rows)`);
const total = rows.reduce((s, [, n]) => s + n, 0);

// 3. lemma counts: unambiguous forms first, then ambiguous ones split by those counts
const count = new Map(); const add = (l, n) => count.set(l, (count.get(l) ?? 0) + n);
let unknown = 0;
for (const [f, n] of rows) { const ls = lemmasOf.get(f); if (!ls) { unknown += n; continue; } if (ls.size === 1) add([...ls][0], n); }
const prior = new Map(count);
for (const [f, n] of rows) {
  const ls = lemmasOf.get(f); if (!ls || ls.size === 1) continue;
  const w = [...ls].map(l => [l, (prior.get(l) ?? 0) + (l === f ? n : 0) + 1]);
  const sum = w.reduce((s, [, x]) => s + x, 0);
  for (const [l, x] of w) add(l, n * x / sum);
}
const all = [...count].sort((a, b) => b[1] - a[1]);
const ranked = all.slice(0, KEEP);
const rankOf = new Map(all.map(([l], i) => [l, i + 1]));

// 4. write: rank, lemma, occurrences per million words of running text
const header = [
  '# The 3 000 commonest Italian dictionary words (lemmas), with occurrences per million words of running text.',
  '# Built by scripts/build-frequency.mjs from FrequencyWords 2018 it_50k (Hermit Dave, from OpenSubtitles; CC BY-SA 4.0)',
  '# and Morph-it! 0.4.8 (Marco Baroni, Eros Zanchetta; CC BY-SA 2.0). This table is shared under CC BY-SA 4.0.',
  `# Total running words counted: ${total}; share in forms Morph-it does not know (names etc.): ${(unknown / total * 100).toFixed(1)} %.`,
  'rank\tlemma\tper_million',
];
writeFileSync(OUT, header.concat(ranked.map(([l, n], i) => `${i + 1}\t${l}\t${(n / total * 1e6).toFixed(1)}`)).join('\n') + '\n');
const top1000 = ranked.slice(0, 1000).reduce((s, [, n]) => s + n, 0) / total * 100;
console.log(`✓ ${OUT}: ${ranked.length} lemmas; the top 1 000 cover ${top1000.toFixed(1)} % of running text; unknown forms ${(unknown / total * 100).toFixed(1)} %`);
console.log('  top 25: ' + ranked.slice(0, 25).map(([l]) => l).join(', '));

// 5. our words → lemma. The head word ("il caffè" → caffè) wins when it is itself a lemma; otherwise the lemma most of
// the word's forms share (faccio → fare, "il, la, l'" → il). Phrases (per favore, come stai?) get none.
const headOf = w => String(w.it).toLowerCase().replace(/[!?¿¡.]/g, '').trim()
  .replace(/^(il|lo|la|i|gli|le|un|uno|una)\s+/, '').replace(/^(l'|un')/, '');
const lines = [], none = [];
for (const w of loadContent(root).words.values()) {
  const head = headOf(w);
  const score = new Map();
  for (const form of new Set([head, ...w.forms])) for (const l of lemmasOf.get(form) ?? []) if (count.has(l)) score.set(l, (score.get(l) ?? 0) + 1);
  if (!score.size) {   // a single word Morph-it lacks (ragù, tiramisù): a row with no rank, so the app build knows it was looked at
    none.push(w.it);
    if (!/[\s,]/.test(head)) lines.push(`${w.id}\t${head}\t-\t0`);
    continue;
  }
  const lemma = score.has(head) ? head : [...score].sort((a, b) => b[1] - a[1] || count.get(b[0]) - count.get(a[0]))[0][0];
  lines.push(`${w.id}\t${lemma}\t${rankOf.get(lemma)}\t${(count.get(lemma) / total * 1e6).toFixed(1)}`);
}
writeFileSync(OUT_WORDS, [
  '# Our dictionary words with their Italian lemma, its rank among all lemmas and occurrences per million words of running text.',
  '# Built by scripts/build-frequency.mjs (sources and licence as in frequency.tsv; CC BY-SA 4.0). Phrases have no row;',
  '# a single word the sources lack has rank - and 0.',
  'id\tlemma\trank\tper_million',
].concat(lines.sort()).join('\n') + '\n');
console.log(`✓ ${OUT_WORDS}: ${lines.length} words with a lemma; ${none.length} without (phrases or forms Morph-it lacks): ${none.join(' | ')}`);
