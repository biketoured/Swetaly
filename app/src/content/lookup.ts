// What the tap bar shows for a tapped word (Edvard, 2026-12-09/10):
//   1 meaning of exactly the tapped word(s)   2 audio of them   3 a grammar line
//   4 for a verb: "Visa verbträdet" = the tapped tense only, plus the infinitive   5 the note
// Pure: content + the tapped text in, plain data out. The screen only renders it.
import type { Content, Word } from './types';

export interface TapGrammar {
  wordId: string;
  infinitive: string;
  tense: string;          // key, e.g. 'condizionale'
  tenseName: string;      // Swedish name, e.g. 'konditionalis'
  person: number;         // 0–5
  /** the six forms of that tense, for the verb tree */
  table: string[];
}

export interface TapInfo {
  text: string;           // what was tapped, as written
  meaning: string;        // the glossary meaning (Swedish)
  wordIds: string[];
  grammar: TapGrammar[];
  /** the author's notes on the word(s), to be replaced by the learner's own note when there is one */
  authorNotes: { wordId: string; title: string; text: string }[];
}

const normalise = (s: string) => s.normalize('NFC').replace(/[’‘`´]/g, "'").toLowerCase().replace(/^'+/, '');

export function tapInfo(content: Content, glossKey: string, tapped: string): TapInfo | null {
  const g = content.glossary[glossKey];
  if (!g) return null;
  const form = normalise(tapped);
  const words = g.ids.map(id => content.words[id]).filter((w): w is Word => !!w);
  const grammar: TapGrammar[] = [];
  for (const w of words) {
    for (const hit of w.formInfo?.[form] ?? []) {
      const table = w.tables?.[hit.tense];
      if (!table) continue;
      grammar.push({
        wordId: w.id, infinitive: w.it, tense: hit.tense, tenseName: content.tenses[hit.tense] ?? hit.tense,
        person: hit.person, table,
      });
    }
  }
  return {
    text: tapped,
    meaning: g.sv,
    wordIds: words.map(w => w.id),
    grammar,
    authorNotes: words.flatMap(w => w.notes.map(n => ({ wordId: w.id, title: n.title, text: n.text }))),
  };
}
