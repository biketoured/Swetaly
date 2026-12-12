# To-do list

Open items only. Format: `- [ ] (date added) task — context`. When done, delete the line (put anything lasting in long-memory.md first). Native and fact checks are in `content/checks-pending.md`.

## Next (Claude builds)
- [ ] (2026-12-12) **B4 plans (write, don't build):** accounts/sync and streaks: costs, risks, options. Include a 6-hour cooldown on a completed lesson (failed lessons are now retaken at once and passed on short-term memory) and the data rules in long memory.

## Waiting for Edvard
- [ ] (2026-12-11) L015 step 6: feedback on the refined draft (content/drafts/L015.md §6); then done.
- [ ] (2026-12-12) Push the test site (build a4c8e3f on branch `site`, content 2026-12-12 14:55; command in long memory).
- [ ] (2026-12-12) Edit the CL lines (`cl:` on L001–L015 story lines); check them in the app with "Ordagrant".
- [ ] (2026-12-11) Try the design page `#/design` on the phone; send "Kopiera ändringar" text or layout wishes. Then Claude makes them permanent in style.css.
- [ ] (2026-12-12) Send the new palette (mild colours + one accent); Claude applies it, including the grammar-mark colour `--gram` (placeholder purple #6E3FA3). Golden-angle rule scrapped (Edvard, 2026-12-12). New proposal (2026-12-12, waiting for his accent pick): OKLCH rule; warm light beige bg (L 0.95, C 0.02, h 85; Rello & Bigham 2017), dark green main (L 0.36, C 0.06, h 158; 9.3:1 on bg), accent near the bg hue (terracotta h 40 or ochre h 80; Schloss & Palmer 2011), accent vs main ΔL ≥ 0.2 for colour blindness. Claude recommends ochre (terracotta = today's "wrong" colour). Found: today's right/wrong green vs red are nearly the same for protanopes (OKLab ΔE 0.03). Tool: tools/palette/research.html (2026-12-12, checks the rule live, presets ochre/terracotta/amber/plum); the old golden-angle page stays as index.html (Edvard: a new page on the old tool). Feedback colours added (Edvard, 2026-12-12): strong shade + tint for correct/almost/wrong; proposal from a grid search: correct teal #007176, almost amber #9a5505, wrong dark rust #791a00 (all ≥ 4.5:1, ≥ 0.13 apart under simulated colour blindness, about the maximum at 4.5:1). Hex fields on every colour. **Edvard chose a set (2026-12-12):** bg #f7efe0, card #fdfaf4, main #1e4731, accent #c5953b, text #1d1a15, ok #157365 (h180), almost #8d5e00 (h75), wrong #791a00, tints C 0.1. Claude proposed before applying: tint chroma 0.04 (C 0.1 gives neon mint #99feea, the others are clipped by the screen to 0.057/0.036); almost hue 60 (#9a5505; h75 fails correct-vs-almost for protans, 0.10); accent never as text (accent-text #8f6500 ≈ almost, ΔE 0.02); keep blue for Italian words and tap marks, purple --gram for grammar marks; keep --stone borders; muted #7A7260 drops to 4.2:1 on the beige page. Waiting for his OK.
- [ ] (2026-12-11) Mockups: scroll-down lesson (answered questions stay green/red/yellow; peeking up is fine), and the TL/CL/UL layout.
- [ ] (2026-12-11) L015 letter as an image of his handwriting, plus a "Vanlig text" button with audio.
- [ ] (2026-12-11) Verb example sentences in content/words/verb-examples.yaml (six per verb and tense).
- [ ] (2026-12-10) Verb tables for irregular verbs from his grammar book (verb-grid `tables`).
- [ ] (2026-12-12) B2: the 30-minute Duolingo check (does its Swedish → Italian course ever mention Swedish?).
- [ ] (2026-12-08) Rewrite notes in his style for L001, L002, L005–L009? (L003 is the model.) Ask.
- [ ] (2026-12-08) Procedure questions D5–D9 in proposals/procedure-decisions-2026-12-08.md are unanswered (slot-swap protocol, checker tuning, automation, time logging, grade codes). Ask whether they still matter.
- [ ] (2026-12-05) Decide: app name; reference exam for the A1 claim (CILS recommended); v1 success criteria (e.g. used 5+ days a week for 6 weeks); verb-trio adaptation rules; the remaining sections 3–5 of proposals/panel-final-for-approval.md.
- [ ] (2026-12-05) When convenient: try impara-italiano as a benchmark; Frantastique screenshots; cultural excerpts and quotes he likes, with sources.

## Content and stories
- [ ] (2026-12-11) **g-prep-di-a-in** doesn't explain two uses the dojo asks about: *di* = Swedish -s (*la bandiera di Gotland*) and *per* (*per un anno*). Add them (Edvard + native check).
- [ ] (2026-12-11) **P1:** six drawings for *su, sotto, dentro, dietro, davanti a, accanto a*, in the lesson that teaches them (any noun). Edvard draws.
- [ ] (2026-12-11) **P3:** at least one *ma, poi* or *però* in every new lesson; order in proposals/pedagogics-2026-12-11.md.
- [ ] (2026-12-11) **Tap the Swedish narration to see it in Italian** — needs an Italian text per narration line (native check).
- [ ] (2026-12-12) **Core verbs:** only essere and avere have present tables; add each tree as a lesson teaches it (fare/stare L020, volere/potere L027, andare/venire L032, dovere L041; dire, sapere, dare have no grammar point yet).
- [ ] (2026-12-12) Reuse *faccio* in a later lesson (L005 "Faccio così?").
- [ ] (2026-12-10) Verb grid `then:` follow-up sentence: not shown by the app yet (the build warns).
- [ ] (2026-12-08) Place: the numbers 0 and 9–20 (L011 teaches 1–8, one card each); "listen and pick the price" later; *mi piace / ti piace?* (the system comes in L033); a typed article gap on a feminine *-e* noun when one is taught (*la notte*).
- [ ] (2026-12-10) When the first E lesson is written: does it count toward the 7-lesson reuse window? (Claude: no, core only.) Ask Edvard.
- [ ] (2026-12-09) L017: the students on Gotland. Ideas: "Beee!" (Luca's headphones come unplugged), Felix more Swedish than the Swede, football, a di/a/in item.
- [ ] (2026-12-06) Open story questions: when Roger's arc starts; how the six stories share slots after L017; which lesson ends Axel's thread; the world files' `open:` lists (Roger's age/job/village, Jacob's US home and relatives, the zio's name).
- [ ] (2026-12-06) Later reading texts and ideas: a wine label or menu as a reading text; *non fare complimenti*; *che cosa* as "vilken sak".
- [ ] (2026-12-08) Step 1's frequency input: make the derived lists in `.scratch/wordlists/` reproducible for a colleague.
- [ ] (2026-12-08) **Native check at about L020:** build the sheet from the YAML and content/checks-pending.md (~40 rows per lesson). Ask Edvard the sheet language (sv/en) first.

## App ideas from lesson reviews (not decided)
- [ ] (2026-12-06) Stop after a chapter and resume later; a "can't talk now" button on speaking items; audio-only replay; the learner's own name in speaking; lenient spelling or word tiles in early dictation; dictation accepting h-less forms as typos; a gist-listening task.
- [ ] (2026-12-06) A can-do line and a progress count at the end of a lesson; show a promised dessert under "next up"; a who's-who card before a returning arc.
- [ ] (2026-12-06) Stress and sound hints for new words (for-KET-ta, z = ts/ds, gli, double ll); skip audio of known words; tap an option to hear it; "lär dig som en fras" next to chunks; filler lessons that can be tested out of.
- [ ] (2026-12-06) Review pages: Swedish lines and notes are 15–16 px grey under 18 px Italian; same size, darker colour (scripts/build-pages.mjs).

## Later
- [ ] (2026-12-11) **F2 save a word:** tap a word in a story (side words too) and put it in the dojo.
- [ ] (2026-12-08) **Per-note buttons:** "Jag förstår redan" / "Det här är nyttigt" / "Jag kommer att glömma det". Needs a per-note state in the log.
- [ ] (2026-12-12) **Results analyser / exercise health report** from `.scratch/analyse-backup.mjs` (submitted answers only): per exercise first-try wrong rate, wrong answers, overrides, flags. Ask Edvard before building; worth it before the friends' test.
- [ ] (2026-12-12) **B3 friends' test:** after a native check; 7 lessons, not 3. Consent text in long memory.
- [ ] (2026-12-12) Swedish-speaker error patterns → `common_errors`, once real beginners have used the app.
- [ ] (2026-12-06) Speaking (when built): after a mismatch in L007+, self-rating or retry only? Do speaking results feed FSRS?
- [ ] (2026-12-10) npm audit: 4 moderate, build tools only (glob/minimatch under vite-plugin-pwa → workbox-build). Re-check when workbox-build moves past glob ^11.
- [ ] (2026-12-10) Simulated learner over months.
- [ ] (2026-12-12) Italian names for word stages (Swedish for now): *Seme · Germoglio · Pianta · Albero*; *Nuovo · In corso · Quasi · Saputo*; *Nuovo · Visto · Quasi · Mio*.

## Long term
- [ ] (2026-12-11) C7 level adaptation: above 85% right, gaps are typed; below 70%, multiple choice.
- [ ] (2026-12-10) English content: the build writes content.sv.json / content.en.json, each text falling back to Swedish; English-UL users need their own contrast notes.
- [ ] (2026-12-09) Streaks, hearts, lire: gated on Edvard's explicit choice about noise (see long memory).
- [ ] (2026-12-09) Menu: Ordspel (arcade word games; never change the FSRS schedule), Uttal (pronunciation pages, starting with p-vowels-sv), Grammatik as a grammar book, an Arkiv to re-read stories.
- [ ] (2026-12-09) Exercise types: multi-gap texts and matching.
- [ ] (2026-12-05; Edvard 2026-12-12: yes, "a smart script that turns local data on the phone into smarter learning") Engine layers, tuned on logged data: a 4-week log check (how often "Vet inte" hits learned cards; self-ratings vs checked answers); answer strength; Focus/Chill weighting; weakness per grammar point and skill; 5–6 level criteria (an "A2" claim needs an opt-in blind mock test); old words woven into new exercises; an ET table per activity.
- [ ] (2026-12-05) A2 idea: drop words the learner can infer (never grammar words); reference list proposals/frequent-words.md.
- [ ] (2026-12-05) v2 product: transparency panel, grammar reference tables, opt-in goal-date forecast, placement and skip-ahead tests, audio-only mode, human voice recordings, scripted dialogues, film or song clips as desserts, one opt-in reminder, next interval on grade buttons, Anki export, frequency coverage, maybe a Frantastique-like feed with an AI speaking bot (needs spending caps).

## Business (before any public launch)
- [ ] (2026-12-05) Free/paid line, pricing (monthly and 6-month options), newsletter demand test, market size, payment channel and refunds, spending caps on cloud services, paywall/accounts/sync design.
- [ ] (2026-12-05) Public-release gate: licence inventory on every build, THIRD-PARTY-NOTICES + in-app licences screen, privacy policy and Play Data safety form, in-app "delete all data", Swedish terms of sale with 14-day cancellation, accessibility-law check, copyright check of excerpts and lyrics; a lawyer reviews terms and excerpts.
- [ ] (2026-12-06) Legal panel: confirm that Kelly and De Mauro as internal-only references is fine.
