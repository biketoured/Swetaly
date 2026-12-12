// Compiles loaded content (scripts/lib/content.mjs) into the JSON shape the learner screens read.
// Shared by the learner test view (scripts/build-learner.mjs) and the v1 app (scripts/build-app-content.mjs).
// Moved here unchanged from build-learner.mjs on 2026-12-10; the learner output is byte-identical (verified).
import { normalise } from './content.mjs';
import { ROLE_LABELS } from './roles.mjs';

export const sv = x => (x && typeof x === 'object') ? (x.sv ?? '') : (x ?? '');

// Returns the compile functions bound to one warnings list.
export function makeCompiler(warnings) {
  // ---------- glosses for tap-to-look-up ----------
  // Splits an Italian line into display parts: plain text, or a word with a gloss key.
  // Multiword entries (per favore) are matched first, longest first, as in the checker.
  // Elided words are split into two tokens first (cos'è → cos' + è), so "Che cos'è?" matches the multiword
  // entry "che cos'"; a part that gets two glosses shows both (che cos' = vad + è = är).
  // One-off lesson names (`names:` in the lesson, incl. L005's number words) get no gloss: plain text.
  function glossLine(text, content, glossary) {
    const { index, words } = content;
    const multiToks = new Set([...index.multi.keys()].flatMap(k => k.split(' ')));
    const parts = String(text).split(/([\p{L}\d'’]+)/u);
    const toks = [];                                  // {part, n}
    parts.forEach((p, i) => {
      if (i % 2 === 0) return;
      const n = normalise(p).replace(/^'+/, '');
      const m = n.match(/^(\p{L}+')(\p{L}.*)$/u);
      const whole = index.single.has(n) || multiToks.has(n) || index.names.has(n);
      if (m && !whole) { toks.push({ part: i, n: m[1] }, { part: i, n: m[2] }); }
      else toks.push({ part: i, n });
    });
    const keyOf = ids => {
      const k = ids.join('+');
      if (!glossary[k]) {
        const ws = ids.map(id => words.get(id)).filter(Boolean);
        glossary[k] = { ids, it: ws.map(w => w.it).join(' / '), sv: [...new Set(ws.map(w => w.sv))].join(' / ') };
      }
      return k;
    };
    const tokKey = new Array(toks.length).fill(null);
    const tokInst = new Array(toks.length).fill(null);   // start token of the multiword match, so a phrase becomes one tap target
    // multiword entries, longest first
    const multi = [...index.multi.entries()].map(([form, ids]) => [form.split(' '), [...ids]]).sort((a, b) => b[0].length - a[0].length);
    for (const [mt, ids] of multi) {
      for (let s = 0; s + mt.length <= toks.length; s++) {
        if (tokKey.slice(s, s + mt.length).some(Boolean)) continue;
        if (mt.every((t, j) => toks[s + j].n === t)) { const k = keyOf(ids); for (let j = 0; j < mt.length; j++) { tokKey[s + j] = k; tokInst[s + j] = s; } }
      }
    }
    // single words and world names
    toks.forEach((t, i) => {
      if (tokKey[i]) return;
      if (index.single.has(t.n)) tokKey[i] = keyOf([...index.single.get(t.n)]);
      else if (index.names.has(t.n)) tokKey[i] = 'name';
    });
    // per display part: one key, or a combined key when an elided part has two glosses
    const partKey = new Map();
    toks.forEach((t, i) => { if (tokKey[i]) partKey.set(t.part, [...new Set([...(partKey.get(t.part) ?? []), tokKey[i]])]); });
    const finalKey = (keys, part) => {
      if (keys.length === 1) return keys[0];
      // an entry whose dictionary form is the whole tapped word wins (l'acqua → "l'acqua = vattnet", not the article too)
      const whole = keys.find(k => normalise(glossary[k].it).replace(/[?!.]/g, '').trim() === normalise(part));
      if (whole) return whole;
      const k = keys.join('|');
      if (!glossary[k]) {
        const gs = keys.map(x => glossary[x]);
        glossary[k] = { ids: gs.flatMap(g => g.ids), it: gs.map(g => g.it).filter(Boolean).join(' + '), sv: gs.map(g => g.sv).join(' + ') };
      }
      return k;
    };
    // the multiword instance of each display part (only when all its tokens belong to the same match)
    const partInst = new Map();
    toks.forEach((t, i) => { const prev = partInst.get(t.part); partInst.set(t.part, prev === undefined ? tokInst[i] : (prev === tokInst[i] ? prev : null)); });
    const out = parts.map((p, i) => (i % 2 === 1 && partKey.has(i)) ? { t: p, g: finalKey(partKey.get(i), p), inst: partInst.get(i) ?? null } : { t: p });
    // merge "ci" + " " + "vediamo" into one part when both words come from the same phrase match
    const merged = [];
    for (let i = 0; i < out.length; i++) {
      const p = out[i], last = merged[merged.length - 1], nx = out[i + 1];
      if (!p.g && last?.g && last.inst != null && nx?.g && nx.inst === last.inst && nx.g === last.g) { last.t += p.t + nx.t; i++; continue; }
      merged.push({ ...p });
    }
    return merged.map(p => p.g ? { t: p.t, g: p.g } : { t: p.t }).filter(x => x.t !== '');
  }

  // ---------- notes, grammar ----------
  const noteOut = n => n && ({
    id: n.id, title: sv(n.title), text: sv(n),
    examples: (n.examples ?? []).map(e => ({ it: e.it, sv: e.sv })),
    more: sv(n.more) ? { text: sv(n.more), examples: (n.more.examples ?? []).map(e => ({ it: e.it, sv: e.sv })) } : null,
    table: n.table?.sv ? { headers: n.table.sv.headers ?? [], rows: n.table.sv.rows ?? [], caption: n.table.sv.caption ?? null } : null,
  });

  // A grammar point may be split into `parts` (titles); each block says its `part` (1 when missing).
  // The learner view shows part n after chapter n (Edvard, L003, 2026-12-08).
  function grammarOut(g) {
    const parts = (g.parts ?? []).map(sv);
    for (const b of g.blocks ?? []) {
      const p = b.part ?? 1;
      if (!Number.isInteger(p) || p < 1 || p > Math.max(1, parts.length)) warnings.push(`${g.id}: block ${b.id} has part ${p}, but the point has ${parts.length || 1} part(s)`);
    }
    return {
      id: g.id, title: sv(g.title), parts,
      blocks: (g.blocks ?? []).map(b => ({ part: b.part ?? 1, ...(b.type === 'table'
        ? { type: 'table', headers: b.headers ?? ['person', b.verb ?? '', 'svenska'], rows: (b.persons ?? []).map((p, i) => [p, b.forms?.[i] ?? b.endings?.[i] ?? '', b.sv_persons?.[i] ?? '']) }
        : b.type === 'rule' ? { type: 'rule', text: sv(b) } : { type: 'note', ...noteOut(b) }) })),
    };
  }

  // ---------- lessons ----------
  function lessonOut(L, content, glossary) {
    const who = id => {
      const name = content.characters.get(id)?.name ?? ROLE_LABELS[id];
      if (!name) warnings.push(`${L.id}: speaker "${id}" has no name in world/ or scripts/lib/roles.mjs (shown as "${id}")`);
      return name ?? id;
    };
    const lineById = new Map();
    const chapters = (L.chapters ?? []).map(ch => ({
      id: ch.id, title: sv(ch.title),
      lines: (ch.lines ?? []).map(l => {
        const o = l.action
          ? { id: l.id, action: sv(l.action) }
          : { id: l.id, who: who(l.who), it: l.it, sv: l.sv, cl: l.cl ?? null, parts: glossLine(l.it, content, glossary) };
        lineById.set(l.id, o);
        return o;
      }),
      notes: (ch.shows_notes ?? []).map(id => {
        const n = content.notes.get(id);
        if (!n) warnings.push(`${L.id}: note "${id}" not found`);
        return noteOut(n);
      }).filter(Boolean),
    }));
    const notesOf = ids => (ids ?? []).map(id => noteOut(content.notes.get(id))).filter(Boolean);
    const exercises = (L.exercises ?? []).map(e => {
      const o = {
        id: e.id, type: e.type, after: e.after, mode: e.mode ?? null,
        prompt: sv(e.prompt), context: sv(e.context), hint: sv(e.hint),
        sv: e.sv ?? null, it: e.it ?? null, accept: e.accept ?? [],
        common_errors: (e.common_errors ?? []).map(c => ({ it: c.it, result: c.result ?? null, feedback: sv(c.feedback), notes: notesOf(c.notes) })),
        options: (e.options ?? []).map(op => ({ it: op.it, correct: !!op.correct, feedback: sv(op.feedback), notes: notesOf(op.notes) })),
        notes: notesOf(e.notes),
      };
      if (e.type === 'dictation') {
        const line = lineById.get(e.line);
        if (!line?.it) warnings.push(`${L.id}: ${e.id} points to line "${e.line}", which has no Italian text`);
        o.it = line?.it ?? '';
      }
      if (!['choice', 'gap', 'translate', 'dictation', 'speak'].includes(e.type)) warnings.push(`${L.id}: ${e.id} has type "${e.type}", which the learner view can't show yet (skipped)`);
      return o;
    });
    const wordOut = id => { const w = content.words.get(id); return w ? { id, it: w.it, sv: w.sv, notes: (w.notes ?? []).map(noteOut) } : null; };
    const d = content.desserts.get(L.dessert);
    return {
      id: L.id, theme: sv(L.theme) || L.title || L.id, status: L.status ?? 'draft', scene: sv(L.scene),
      chapters, exercises,
      grammar: (L.grammar ?? []).map(g => content.grammar.get(g)).filter(Boolean).map(grammarOut),
      specials: [...(L.specials ?? []).map(id => noteOut(content.specials.get(id))), ...(L.pronunciation ?? []).map(id => noteOut(content.pronunciation.get(id)))].filter(Boolean),
      vocab: (L.new_words ?? []).map(wordOut).filter(Boolean),
      dessert: d ? { title: sv(d.title), text: sv(d), kind: d.kind } : null,
    };
  }


  return { glossLine, noteOut, grammarOut, lessonOut };
}
