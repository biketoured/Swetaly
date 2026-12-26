// The shape of app/public/content.json, written by scripts/build-app-content.mjs.
// Keep the two in step: a field added there is added here.

export type CardKind = 'recognise' | 'produce';

export interface Note {
  id: string;
  title: string;
  text: string;
  examples?: { it: string; sv: string }[];
  more?: { text: string; examples: { it: string; sv: string }[] } | null;
  /** a small table in the note (content model: note tables); cells may mark Italian *…*; first column = row heading */
  table?: { headers: string[]; rows: string[][]; caption: string | null } | null;
}

export interface GlossPart { t: string; g?: string }

export interface Line {
  id: string;
  action?: string;
  /** the speaker; an Italian line without one is narration (from L032) */
  who?: string;
  it?: string;
  sv?: string;
  /** word for word Swedish in Italian order (CL; absent in content built before 2026-12-12) */
  cl?: string;
  parts?: GlossPart[];
  /** today's grammar in this line (F3): character ranges in `it` */
  gm?: [number, number][];
}

export interface Chapter { id: string; title: string; lines: Line[]; notes: Note[] }

export interface Option { it: string; correct: boolean; feedback: string; notes: Note[] }

export interface CommonError { it: string; result: string | null; feedback: string; notes: Note[] }

export type ExerciseType = 'choice' | 'gap' | 'translate' | 'dictation' | 'speak' | 'verb-grid';
/** The skill an exercise counts for on the lesson-end screen (by type, or the lesson file's `skill:`). */
export type Skill = 'reading' | 'listening' | 'writing' | 'speaking' | 'grammar';

/** A verb grid: one verb, one tense, six persons; the app blanks 2–3 at random (Edvard, 2026-12-10). */
export interface Grid {
  verb: string; infinitive: string; tense: string; tenseName: string;
  /** io, tu, lui/lei/Lei, noi, voi, loro (from the dictionary's table) */
  forms: string[];
  /** model verbs shown as a pattern, with their forms in the same tense */
  models: { it: string; forms: string[] }[];
}

export interface Exercise {
  id: string;
  type: ExerciseType;
  after: string;
  mode: string | null;
  prompt: string;
  context: string;
  hint: string;
  sv: string | null;
  it: string | null;
  accept: string[];
  common_errors: CommonError[];
  options: Option[];
  notes: Note[];
  /** The full correct answer (a gap filled in). */
  correct: string | null;
  /** Taught words found in the correct answer: the cards this exercise updates. */
  links: string[];
  /** Which memory it trains; null = none (speaking, postponed). */
  card: CardKind | null;
  /** Counts for the pass mark. */
  checked: boolean;
  /** Expected time in seconds (from the lesson file), for the Today estimate. */
  et: number | null;
  /** grammar points it tests (from its notes; scripts/lib/drills.mjs) */
  grammar?: string[];
  /** its weight in the lesson's score: 1, or 2–3 for tasks that matter more (absent in content built before 2026-12-21 = 1) */
  weight?: number;
  /** the skill it counts for on the lesson-end screen (absent in older content: by type) */
  skill?: Skill | null;
  /** only for type 'verb-grid' */
  grid?: Grid;
}

export interface GrammarBlock {
  part: number;
  type: 'table' | 'rule' | 'note';
  text?: string;
  headers?: string[];
  rows?: string[][];
  id?: string;
  title?: string;
  examples?: { it: string; sv: string }[];
}

export interface GrammarPoint { id: string; title: string; parts: string[]; blocks: GrammarBlock[] }

export interface Lesson {
  id: string;
  kind: 'core' | 'filler';
  number: number;
  theme: string;
  status: string;
  scene: string;
  chapters: Chapter[];
  exercises: Exercise[];
  grammar: GrammarPoint[];
  specials: Note[];
  vocab: { id: string; it: string; sv: string; notes: Note[] }[];
  newWords: string[];
  /** known words (cognates) and side words: no card in the lesson; "Lägg till fler ord" in the dojo adds them */
  hiddenWords: string[];
  dessert: { title: string; text: string; kind: string } | null;
  /** D1: lines moved out of the story to the last screen, after the dessert */
  ending?: Line[];
  /** D3 "Tidigare…": lines from earlier lessons, read aloud at the start */
  previously?: (Line & { lessonId: string })[];
}

export interface Word {
  id: string;
  it: string;
  sv: string;
  /** what to show when the learner must write the word (the meaning without the answer); absent = sv, null = never asked */
  prompt?: string | null;
  pos: string | null;
  gender: string | null;
  forms: string[];
  notes: { id: string; title: string; text: string }[];
  /** tense → six forms (io, tu, lui/lei/Lei, noi, voi, loro) */
  tables: Record<string, string[]> | null;
  /** form → where it sits in the tables */
  formInfo: Record<string, { tense: string; person: number }[]> | null;
  taughtIn: string | null;
  /** Edvard's example sentences per tense, filled in for all six persons (content/words/verb-examples.yaml) */
  examples?: Record<string, VerbExample[]>;
  /** its dictionary word's rank among Italian words and occurrences per million words of running text
   *  (content/words/word-lemmas.tsv; null for phrases; rank null when the sources lack it) */
  freq?: { lemma: string; rank: number | null; pm: number } | null;
}

export interface VerbExample { it: string[]; sv: string[]; gap: string }

/** A grammar point the lessons teach; drill = null when the dojo can't drill it yet. */
export interface GrammarInfo {
  id: string; title: string; taughtIn: string; drill: 'verb' | 'article' | 'preposition' | 'adjective' | null;
  /** drills a core verb: a right review strengthens it less (CONFIG.grammar.growth; absent = normal growth) */
  growth?: 'slow' | 'medium';
}

/** One question in the grammar dojo: a sentence with one word blanked (built by scripts/lib/drills.mjs). */
export interface Drill {
  id: string;
  point: string;
  kind: 'verb' | 'article' | 'preposition' | 'adjective';
  /** the lesson that must be passed first */
  lesson: string;
  /** the sentence with ___ */
  it: string;
  answer: string;
  /** the whole sentence, shown and read aloud after the answer */
  full: string;
  sv: string;
  /** kinds 'article', 'preposition' and 'adjective': the buttons */
  options?: string[];
  /** kinds 'verb' and 'adjective' (the dictionary word) */
  word?: string; tense?: string; person?: number;
}

export interface Gloss { ids: string[]; it: string; sv: string }

/** An Uttalsdojo lesson (content/uttal/*.yaml; Edvard, 2026-12-17): one phonetic letter, how it is made, where else
 *  it occurs, then words to hear, repeat and be rated on. A word with `word` is one of the course's words. */
export interface UttalLesson {
  id: string;
  title: string;
  /** the phonetic letter, without brackets, e.g. "tʃ" */
  sound: string;
  spelling: string;
  theory: string;
  mouth: string;
  others: { lang: string; text: string }[];
  words: { it: string; sv: string; word?: string }[];
}

/** A place in a story, in the units of the app's map (ui/map/italy.json). `abroad` = in the small Sweden box; `approx` = the lesson names no exact place. */
export interface MapPlace { name: string; x: number; y: number; region?: number; abroad?: boolean; approx?: boolean }
/** One story line (Axel, Jacob …): where each lesson, or one chapter of it, takes place, in story order. `loose` = separate stories, no journey. */
export interface MapStory { id: string; name: string; letter: string; loose?: boolean; goal?: { place: string; from: string }; visits: { lesson: string; chapter: number | null; place: string }[] }
export interface StoryMap { places: Record<string, MapPlace>; stories: MapStory[] }

/** How to draw one pizza (content/pizzas.yaml, `draw:`; the options are explained in ui/pizzaArt.ts). */
export interface PizzaDraw {
  base?: 'cheese' | 'sauce' | 'bianca'; shape?: 'calzone' | 'square'; crust?: 'rye' | 'frico' | 'malt';
  fried?: boolean; deep?: boolean; noRim?: boolean; stripes?: boolean; squares?: boolean; strips?: boolean;
  drizzle?: boolean | string; patch?: string; center?: string; noSwirl?: boolean; burger?: boolean; dabs?: number;
  toppings: [string, number, number?][];
}

/** One pizza of the collection (content/pizzas.yaml); the app draws it from `draw` (ui/pizzaArt.ts). */
export interface Pizza {
  id: string; name: string;
  /** country code; the label is in the locales (pizza.from.*) */
  from: string;
  draw: PizzaDraw;
  ing: { it: string; sv: string }[];
  fact: string;
  /** the fact has no source yet: the card marks it "utkast" */
  draft: boolean;
}

export interface Content {
  schema: number;
  version: string;
  persons: string[];
  personsSv: string[];
  tenses: Record<string, string>;
  lessons: Lesson[];
  words: Record<string, Word>;
  glossary: Record<string, Gloss>;
  forms: string[];
  /** grammar dojo (absent in content built before 2026-12-11) */
  grammar?: Record<string, GrammarInfo>;
  drills?: Drill[];
  noteGrammar?: Record<string, string>;
  /** every *…* text and note example line → its words, glossed (absent in content built before 2026-12-12) */
  marks?: Record<string, GlossPart[]>;
  /** the Uttalsdojo, in order (absent in content built before 2026-12-17) */
  uttal?: UttalLesson[];
  /** the pizza collection, in shelf order (absent in content built before 2026-12-22) */
  pizzas?: Pizza[];
  /** where the stories take place (content/map/stories.json); absent in content built before 2026-12-25 */
  map?: StoryMap | null;
}
