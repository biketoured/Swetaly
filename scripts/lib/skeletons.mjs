// Empty example-sentence blocks in content/words/verb-examples.yaml (Edvard, 2026-12-13): when a lesson teaches a
// grammar point that drills a verb, the content build adds six empty rows for each taught verb and tense the dojo
// drills that has no block yet. Edvard fills them in by hand and decides how many to keep (2026-12-13: a block that
// exists is never topped up, so rows he deletes stay deleted). Empty rows are skipped by the build.
// - Text insertion only: existing lines, comments and sentences are never rewritten or moved.
// - Before writing, the new text is parsed again and every existing row must be unchanged; otherwise nothing is
//   written and the build warns (so a hand-formatted file can never be damaged).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import yaml from 'js-yaml';

export const SKELETON_ROWS = 6;
const ROW = ['      - it: ""', '        sv: ""'];

/** The end of the block that starts at line i (exclusive): the first later line indented ≤ indent, minus trailing blanks. */
function blockEnd(lines, i, indent) {
  let j = i + 1;
  while (j < lines.length && (lines[j].trim() === '' || lines[j].search(/\S/) > indent)) j++;
  while (j - 1 > i && lines[j - 1].trim() === '') j--;
  return j;
}

const keyLine = (key, indent) => new RegExp(`^ {${indent}}${key.replace(/[-]/g, '\\-')}:\\s*(#.*)?$`);

/**
 * Adds the missing blocks to the text of verb-examples.yaml. wanted: [{wordId, tense}] in the order to append.
 * Returns {text, added: ["w-fare presente (6)", …]}. Pure: no file access (tested in scripts/test/drills.test.mjs).
 */
export function addSkeletons(text, wanted, n = SKELETON_ROWS) {
  const lines = text.replace(/\s+$/, '').split('\n');
  const added = [];
  let start = lines.findIndex(l => /^verb_examples:\s*(#.*)?$/.test(l));
  if (start < 0) { lines.push('', 'verb_examples:'); start = lines.length - 1; }
  for (const { wordId, tense } of wanted) {
    const end = blockEnd(lines, start, 0);
    const v = lines.findIndex((l, i) => i > start && i < end && keyLine(wordId, 2).test(l));
    if (v < 0) {
      lines.splice(end, 0, `  ${wordId}:`, `    ${tense}:`, ...Array(n).fill(ROW).flat());
      added.push(`${wordId} ${tense} (${n})`);
      continue;
    }
    const vEnd = blockEnd(lines, v, 2);
    const t = lines.findIndex((l, i) => i > v && i < vEnd && keyLine(tense, 4).test(l));
    if (t < 0) {
      lines.splice(vEnd, 0, `    ${tense}:`, ...Array(n).fill(ROW).flat());
      added.push(`${wordId} ${tense} (${n})`);
      continue;
    }
    // the block exists: Edvard decides its length (never topped up)
  }
  return { text: lines.join('\n') + '\n', added };
}

/** True when every row of the old file is still there, unchanged, and each wanted block exists. */
export function skeletonsSafe(oldText, newText, wanted) {
  let before, after;
  try { before = yaml.load(oldText)?.verb_examples ?? {}; after = yaml.load(newText)?.verb_examples ?? {}; } catch { return false; }
  for (const [id, byTense] of Object.entries(before)) for (const [tense, rows] of Object.entries(byTense ?? {})) {
    const old = rows ?? [], now = after?.[id]?.[tense] ?? [];
    if (!isDeepStrictEqual(now.slice(0, old.length), old)) return false;
    if (!now.slice(old.length).every(r => r && r.it === '' && r.sv === '')) return false;
  }
  return wanted.every(({ wordId, tense }) => after?.[wordId] && tense in after[wordId]);
}

/** Adds the missing blocks to the file. Returns the list added, or throws an Error with the reason nothing was written. */
export function writeSkeletons(file, wanted) {
  const old = existsSync(file) ? readFileSync(file, 'utf8') : '';
  const { text, added } = addSkeletons(old, wanted);
  if (!added.length) return [];
  if (!skeletonsSafe(old, text, wanted)) throw new Error(`could not add empty example blocks safely to ${file}; it is unchanged (missing: ${added.join(', ')})`);
  writeFileSync(file, text);
  return added;
}

// ---------- adjectives (Edvard, 2026-12-20): content/words/adjective-examples.yaml ----------
// When a lesson teaches an adjective as a new word, the build adds an empty block of four rows (one per form:
// m sg, f sg, m pl, f pl) unless the adjective has a block already. Same safety rules as for verbs.
export const ADJ_SKELETON_ROWS = 4;
const ADJ_ROW = ['    - it: ""', '      sv: ""'];

/** Adds the missing adjective blocks to the text of adjective-examples.yaml. wanted: [wordId]. Pure. */
export function addAdjSkeletons(text, wanted, n = ADJ_SKELETON_ROWS) {
  const lines = text.replace(/\s+$/, '').split('\n');
  const added = [];
  let start = lines.findIndex(l => /^adjective_examples:\s*(#.*)?$/.test(l));
  if (start < 0) { lines.push('', 'adjective_examples:'); start = lines.length - 1; }
  for (const wordId of wanted) {
    const end = blockEnd(lines, start, 0);
    if (lines.some((l, i) => i > start && i < end && keyLine(wordId, 2).test(l))) continue;   // exists: never topped up
    lines.splice(end, 0, `  ${wordId}:`, ...Array(n).fill(ADJ_ROW).flat());
    added.push(`${wordId} (${n})`);
  }
  return { text: lines.join('\n') + '\n', added };
}

/** True when every adjective row of the old file is unchanged, the new rows are empty, and each wanted block exists. */
export function adjSkeletonsSafe(oldText, newText, wanted) {
  let before, after;
  try { before = yaml.load(oldText)?.adjective_examples ?? {}; after = yaml.load(newText)?.adjective_examples ?? {}; } catch { return false; }
  for (const [id, rows] of Object.entries(before)) if (!isDeepStrictEqual(after?.[id] ?? null, rows ?? null)) return false;
  for (const [id, rows] of Object.entries(after ?? {})) {
    if (id in before) continue;
    if (!(rows ?? []).every(r => r && r.it === '' && r.sv === '')) return false;
  }
  return wanted.every(id => after && id in after);
}

/** Adds the missing adjective blocks to the file. Returns the list added, or throws with the reason nothing was written. */
export function writeAdjSkeletons(file, wanted) {
  const old = existsSync(file) ? readFileSync(file, 'utf8') : '';
  const { text, added } = addAdjSkeletons(old, wanted);
  if (!added.length) return [];
  if (!adjSkeletonsSafe(old, text, wanted)) throw new Error(`could not add empty adjective blocks safely to ${file}; it is unchanged (missing: ${added.join(', ')})`);
  writeFileSync(file, text);
  return added;
}
