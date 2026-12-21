# To-do list

Open items only. Format: `- [ ] (date added) task — context`. When done, delete the line (put anything lasting in long-memory.md first). Native and fact checks are in `content/checks-pending.md`.

## Next (Claude builds)
- [ ] (2026-12-12) **B4 streaks plan (write, don't build):** costs, risks (guilt, against the niche), options. The accounts plan is parked until an official launch: proposals/accounts-plan-2026-12-12.md.

- [ ] (2026-12-13) **Quiet backup reminder:** one line on the lesson-done screen when the last backup is older than ~14 days, with a "Spara backup" button; no guilt tone. Covers lost or replaced phones.

## Waiting for Edvard
- [ ] (2026-12-21) **Finish the cleanup** (agreed 2026-12-21): (1) delete the two unused remote branches: `git push origin --delete gh-pages app-v1` (app-v1 is fully in main; gh-pages was the test site until 2026-12-11, now `site`; the local gh-pages is already deleted). (2) .scratch/: delete 100 old items (92 MB: curric2 course PDFs, fsrs-sim, engine-sim, lexi, cl-backup, old before-snapshots and one-off scripts up to 2026-12-19); keep freq-dl, wordlists, analyse-backup.mjs, hippolangus-backup-2026-12-12.txt, bak, every *edvard* file and everything from 2026-12-20 on. The tool's permission check blocked Claude from deleting; Edvard deletes or allows it.
- [ ] (2026-12-21) **Lesson-end screen: built, Edvard's checks left.** Built 2026-12-21 (EndBack.tsx, summary.ts, book.ts turn, dojoNote.ts; decisions in long memory). Left: (1) Edvard tries it on his phone (test-site build + push not done); (2) Edvard picks which tasks get `weight: 2`/`3`; (3) the A1 targets in `CONFIG.a1` are first guesses (Läsa 180, Hörförståelse 60, Skriva 300, Tala 120 right answers; 784 words, 49 grammar points): after L001 the web is nearly empty (1 %), check after ~10 lessons whether it grows at a pace that feels right; (4) a 240 px+ pizza.png would be sharper on 3× screens; (5) a practice replay's end screen is only checked in code, not in a browser.
- [ ] (2026-12-20) **Write adjective sets** in content/words/adjective-examples.yaml: piccolo, fresco, altro done; empty rows for caro, vecchio, dolce, grande, stesso (instructions at the top). g-adj-agreement-sg has 13 sentences (7 story, 6 his). Plural sentences wait for g-adj-agreement-pl.
- [ ] (2026-12-20) **See the new motion on the phone** (built 2026-12-20, checked only in headless Chrome): the book (tap the next-lesson card; swipe the cover left; leave the lesson and it closes), task cards as paper sheets ("lägg ett blad"), the hand-drawn marks, the button press and gliding progress bar. On test-site build 2c8e269 (2026-12-20, content 21:43), once Edvard has pushed it; also check the audit fixes there (Ordagrant, tiles at Större, focus ring). Also: **a picture per lesson** for the book cover (now a stand-in: the main page pictures in turn, `standInPicture` in app/src/ui/book.ts); Edvard copies 5–10 photos into one folder and names it.
- [ ] (2026-12-20) **Accessibility checks the audit could not do** (first audit and its fixes done 2026-12-20, in headless Chrome only): a screen reader on a real phone (TalkBack on Android, VoiceOver on iPhone) through the main page, a lesson with the book, a task sheet and feedback, and Settings. Edvard 2026-12-20: no axe or Lighthouse.
- [ ] (2026-12-19) **Painting and start-up smoothness, for later:** the main-page painting now paints itself in a slice per frame (taps wait at most ~105 ms at 4× CPU slowdown, was 676 ms). Left: a few 50–120 ms hiccups at 4–6× slowdown (browser housekeeping mid-paint, not one of our steps) and the dots take ~5 s to finish at 4× in headless Chrome (each frame also redraws the half-done picture). Next step if Edvard feels it on his phone: paint in a Web Worker (OffscreenCanvas; iOS 16.4+), which takes all of it off the thread that handles taps. The app's own start-up (before the painting) blocks ~290 ms at 4× and ~520 ms at 6×: profiled 2026-12-20, it is React's first render spread over many components with no single hot spot (loading content.json takes ~10 ms); at 1× nothing blocks over 50 ms. Not worth work unless felt.
- [ ] (2026-12-14) **See the new story layout (the name is the play button) and the three dark themes on the phone** (on the test site since 2026-12-16, build 7e72700). Compare all seven themes in the app (Inställningar → Färgtema).
- [ ] (2026-12-14) **Place names for the main page paintings:** only Matera and Sorrento are known; lago, vento, colline, muro and confetti show no name until Edvard says where they are (`PAINTINGS` in app/src/ui/painting.ts).
- [ ] (2026-12-12) Edit the CL lines (`cl:` on L001–L015 story lines); check them in the app with "Ordagrant".
- [ ] (2026-12-11) Try the design page `#/design` on the phone; send "Kopiera ändringar" text or layout wishes. Then Claude makes them permanent in style.css.
- [ ] (2026-12-11) Mockups: scroll-down lesson (answered questions stay green/red/yellow; peeking up is fine), and the TL/CL/UL layout.
- [ ] (2026-12-11) L015 letter as an image of his handwriting, plus a "Vanlig text" button with audio.
- [ ] (2026-12-11) Verb example sentences in content/words/verb-examples.yaml (2026-12-13: avere 7, essere 4, volere 5 + one empty row, eight -are verbs 3 each). Edvard decides the number per verb; the build adds six empty rows only for a newly drilled verb. Native check pending (content/checks-pending.md).
- [ ] (2026-12-10) Verb tables for irregular verbs from his grammar book (verb-grid `tables`).
- [ ] (2026-12-12) B2: the 30-minute Duolingo check (does its Swedish → Italian course ever mention Swedish?).
- [ ] (2026-12-08) Rewrite notes in his style for L001, L002, L005–L009? (L003 is the model.) Ask.
- [ ] (2026-12-05) Decide: app name; reference exam for the A1 claim (CILS recommended); verb-trio adaptation rules; N1, who checks the Italian (the panel: a native speaker reviews the first 5 lessons, and a `checked_by` field in the content files). The panel's contested items (placement test, audio-only mode, one reminder, monthly mock test, transparency panel, grammar reference, human voices, paywall plumbing) are in the v2 product item below. (v1 success criterion decided 2026-12-13, in long memory; D5–D9 parked.)
- [ ] (2026-12-05) When convenient: try impara-italiano as a benchmark; Frantastique screenshots; cultural excerpts and quotes he likes, with sources.

## Content and stories
- [ ] (2026-12-11) **g-prep-di-a-in: Edvard edits the draft note n-di-per** (*di* as Swedish -s / "av", *per* = för; the uses the dojo asks about). Native check line in content/checks-pending.md.
- [ ] (2026-12-21) **Next jacob-arc lesson (after L023):** Edvard's outline: ch1 Jacob, Axel and the zio search the attic for farfar's suitcase (teaches prepositions of place: fits P1 below); ch2 at the locksmith, Jacob and Axel are surprised to meet Julian again. Teach *chiedere* there (moved from L023; the note n-chiedere is ready in a1.yaml). Owed by L024: *studiare*, *viaggiare*, *isola*. The slot (L024: arc students, g-plural-nouns) needs Edvard's decision on arc and grammar.
- [ ] (2026-12-11) **P1:** six drawings for *su, sotto, dentro, dietro, davanti a, accanto a*, in the lesson that teaches them (any noun). Edvard draws.
- [ ] (2026-12-11) **P3:** at least one *ma, poi* or *però* in every new lesson; order in proposals/pedagogics-2026-12-11.md.
- [ ] (2026-12-11) **Tap the Swedish narration to see it in Italian** — needs an Italian text per narration line (native check).
- [ ] (2026-12-12) **Core verbs:** only essere and avere have present tables; add each tree as a lesson teaches it (fare/stare L020, volere/potere L027, andare/venire L032, dovere L041; dire, sapere, dare have no grammar point yet).
- [ ] (2026-12-12) Reuse *faccio* in a later lesson (L005 "Faccio così?").
- [ ] (2026-12-10) Verb grid `then:` follow-up sentence: not shown by the app yet (the build warns).
- [ ] (2026-12-08) Place: the numbers 0 and 9–20 (L011 teaches 1–8, one card each); "listen and pick the price" later; *mi piace / ti piace?* (the system comes in L033); a typed article gap on a feminine *-e* noun when one is taught (*la notte*).
- [ ] (2026-12-10) When the first E lesson is written: does it count toward the 7-lesson reuse window? (Claude: no, core only.) Ask Edvard.
- [ ] (2026-12-20) Story purpose: decided and in the world files; seeds in L008 (c1-01, c2-18) and L009 (c1-07). Humour one-liners applied (L014-c2-13, L017-c2-11, L018-c2-19). Future lessons must pay off: the old man and farfar's name (Jacob), the zio's attic suitcase with the Hotel Amor card, nonna's letter to Monza (Axel), Luca's farm choice and the other Swede in Trento (students), Julian's tin box from L021 (four-digit code; the Via Postumia map inside; the watch he never bought).
- [ ] (2026-12-20) Hotel arc: the next hotel lesson must pick up L020’s countdown: new guests in two weeks, the mayor in a month (Edvard, q1: no story schedule yet). E019 (filler) is skipped for now: core first.
- [ ] (2026-12-16) Story ideas from the L017/L018 reviews, not used yet: "Beee!" (Luca's headphones come unplugged), Felix more Swedish than the Swede, football, a di/a/in item.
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
- [ ] (2026-12-16) **Alive, humanistic animations** (Edvard chose): built 2026-12-20: the hand-drawn marks, paper task cards ("lägg ett blad"), the book round a lesson, small polish. Left: living story pictures (wait for a folder of his photos; artistic style effect, rules in long memory) and "some easy animations". The inspiration study (Gymglish) is not done. Animate between tasks, never during reading or typing; calm version with reduce motion; check with the Peter and Bengt personas; CSS/SVG first (Lottie/Rive only if needed: size, licences).
- [ ] (2026-12-16) **Loading-screen animation, about 3 s** (Edvard: "to build up some anticipation"). Claude: only on a cold start, tap to skip, never when reopening mid-lesson.
- [ ] (2026-12-17) **Uttalsdojo: built with lesson U01 ([tʃ], *ciao*); next steps** (Edvard; plan proposals/italian-sounds.md, 19 lessons; how it works: long memory "Uttalsdojo"):
  1. Edvard tries U01 on the phone and edits its Swedish text (content/uttal/U01-ci.yaml, Claude's draft).
  2. **Leniency test of the voice rating:** say each word right and deliberately wrong (ciao as "tjao", cena as "tjena"), and count how often the wrong one passes. The log keeps what the phone heard (`uttal` events, `heard`), so a backup shows it. If wrong ones pass often, lower the voice's weight in `CONFIG.uttal` or drop it.
  3. After Edvard approves the format: write U02–U19 in the plan's order. Reuse content/grammar/pronunciation.yaml (p-gn-gli, p-ci-chi, p-double-consonants, p-e-open-closed, p-vowels-sv).
  4. Native check: mouth descriptions (e.g. [ʎ]: the middle of the tongue flat against the hard palate, the tip behind the lower teeth; the "million" anchor flagged as possibly misleading), the foreign-language examples, the word lists.
  5. Check that the TTS voice says [ʎ] and [ɲ] clearly; if not, recorded audio is needed.
- [ ] (2026-12-14) **Chapter emblem per region** (Edvard): the ornament above each chapter (❦ today, `CHAPTER_EMBLEM` in app/src/ui/LessonRunner.tsx; `ChapterHead` takes an `emblem`) changes with the region the lesson is set in; an easter egg tied to the map of Italy. Needs a region per lesson in the content.
- [ ] (2026-12-14) **Map of Italy (Edvard designs it; his geography):** a painted map where learners learn the top 20 cities, top 20 tourist sights, the wine regions and where foods come from (Parma, Modena, 'nduja …). Another reason to open the app. Also a candidate for the lesson list as a journey (one stop per lesson; progress without numbers).
  - **Map data, chosen route (2026-12-16): our own static maps, made once from open data, shipped in the app.** No tile service: no keys or costs, no learner IP sent to third parties, works offline. Pins and labels are drawn by the app on top.
    - *Standard map (green land, blue sea):* an SVG. Coast, lakes and rivers from Natural Earth (public domain); the 20 regions and the provinces from ISTAT's boundaries (1 Jan 2026 release, CC BY 4.0, credit "Fonte: ISTAT"). Simplify with mapshaper (Node or browser) and export SVG. Regions are tappable and colourable (wine regions, foods). Expected size 100–300 KB.
    - *Topographic map:* hillshade plus colour by height (green → brown → white), made from TINITALY 10 m (INGV, CC BY 4.0, cite doi 10.13127/tinitaly/1.1) or Copernicus DEM GLO-30 (free; fixed source notice). Make it with QGIS/GDAL or our own Node code. One image about 2000 px tall, WebP, 300–600 KB. Could take the painting style. Natural Earth's ready relief is too coarse (about 1.8 km/px).
    - *Must:* both maps use the same projection (UTM 32N, as ISTAT) so pins line up. One credit line on the map page.
    - *Before building:* (1) Edvard decides the zoom depth (country and regions only, or small places like Cinque Terre); it sets the image size and the elevation data. (2) Read the Natural Earth terms and the Copernicus licence PDF word for word (so far checked only from summaries). Rejected: live tiles (MapTiler, Mapbox, Stadia; Protomaps is self-hostable but tens to hundreds of MB) and Wikimedia Commons maps (CC BY-SA share-alike, fixed style).
- [ ] (2026-12-11) C7 level adaptation: above 85% right, gaps are typed; below 70%, multiple choice.
- [ ] (2026-12-10) English content: the build writes content.sv.json / content.en.json, each text falling back to Swedish; English-UL users need their own contrast notes.
- [ ] (2026-12-09) Streaks, hearts, lire: gated on Edvard's explicit choice about noise (see long memory).
- [ ] (2026-12-09) Menu: Ordspel (arcade word games; never change the FSRS schedule), Uttal (built: the Uttalsdojo, see above), Grammatik as a grammar book, an Arkiv to re-read stories.
- [ ] (2026-12-09) Exercise types: multi-gap texts and matching.
- [ ] (2026-12-05; Edvard 2026-12-12: yes, "a smart script that turns local data on the phone into smarter learning") Engine layers, tuned on logged data: a 4-week log check (how often "Vet inte" hits learned cards; self-ratings vs checked answers); answer strength; Focus/Chill weighting; weakness per grammar point and skill; 5–6 level criteria (an "A2" claim needs an opt-in blind mock test); old words woven into new exercises; an ET table per activity.
- [ ] (2026-12-05) A2 idea: drop words the learner can infer (never grammar words); reference list proposals/frequent-words.md.
- [ ] (2026-12-05) v2 product: transparency panel, grammar reference tables, opt-in goal-date forecast, placement and skip-ahead tests, audio-only mode, human voice recordings, scripted dialogues, film or song clips as desserts, one opt-in reminder, next interval on grade buttons, Anki export, frequency coverage, maybe a Frantastique-like feed with an AI speaking bot (needs spending caps).

## Business (before any public launch)
- [ ] (2026-12-05) Free/paid line, pricing (monthly and 6-month options), newsletter demand test, positioning (the panel: "human-checked" with visible sources, never claim "no AI"; a line like "Lite italienska om dagen …"), market size, payment channel and refunds, spending caps on cloud services, paywall/accounts/sync design.
- [ ] (2026-12-05) Public-release gate: licence inventory on every build, THIRD-PARTY-NOTICES + in-app licences screen, privacy policy and Play Data safety form, in-app "delete all data", Swedish terms of sale with 14-day cancellation, accessibility-law check, copyright check of excerpts and lyrics; a lawyer reviews terms and excerpts.
- [ ] (2026-12-06) Legal panel: confirm that Kelly and De Mauro as internal-only references is fine.
- [ ] (2026-12-16) App ideas from the L017 review (persona role-play, not evidence): a heads-up before swear lines, since TTS reads them aloud near children (Johan); a one-tap "who is who" with the students and a face each (Linnea); after a lesson, one line on what you can now do and where you are on the A1 path (Elias); check that the app resumes at chapter 2 (Johan).
