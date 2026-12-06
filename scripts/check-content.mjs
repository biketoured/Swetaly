// Content checker. Usage:
//   npm run check:content                 all lessons + curriculum
//   npm run check:content -- --lesson L003 show only one lesson (rules still use all lessons)
//   npm run check:content -- --no-report   hide "report" lines
// Exit code: 0 = no blocks, 1 = at least one block, 2 = a file could not be read at all.
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { loadContent, ContentError } from './lib/content.mjs';
import { analyse } from './lib/rules.mjs';

const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(name); return i >= 0 ? (args[i + 1] ?? true) : null; };
const root = resolve(opt('--root') ?? resolve(dirname(fileURLToPath(import.meta.url)), '..'));
const only = opt('--lesson');
const showReport = !args.includes('--no-report');

let content;
try { content = loadContent(root); }
catch (e) {
  if (e instanceof ContentError) { console.error(`✗ Could not read content: ${e.message}`); process.exit(2); }
  throw e;
}

const { findings } = analyse(content);
const shown = findings.filter(f => (!only || f.where === only) && (showReport || f.level !== 'report'));
const icon = { block: '✗ BLOCK', warn: '! warn ', report: '· info ' };
const groups = new Map();
for (const f of shown) { if (!groups.has(f.where)) groups.set(f.where, []); groups.get(f.where).push(f); }
const order = { block: 0, warn: 1, report: 2 };
for (const [where, fs] of groups) {
  console.log(`\n${where}`);
  for (const f of fs.sort((a, b) => order[a.level] - order[b.level])) console.log(`  ${icon[f.level]}  [${f.rule}] ${f.msg}`);
}
const n = lvl => findings.filter(f => f.level === lvl && (!only || f.where === only)).length;
console.log(`\n${content.lessons.length} lessons, ${content.words.size} words, ${content.grammar.size} grammar points checked. ` +
  `${n('block')} block, ${n('warn')} warn, ${n('report')} info.`);
process.exit(findings.some(f => f.level === 'block') ? 1 : 0);
