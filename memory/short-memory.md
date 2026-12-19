# Short memory — where things stand

Keep this to a few lines. Delete lines when they are finished; move anything lasting to long-memory.md first.

- **Lessons written:** L001, L002, L003, L005, L006, L008, L009, L011, L012, L014, L015, L017, L018 done (L018 2026-12-19: husband Efisio, casu marzu ending; 146 words). Main: all 46 tool tests pass (2026-12-17). All YAMLs stay `status: draft` until the native check. Next core slot after L018: E019 (filler), L020 (fare/stare).
- **Uttalsdojo** (2026-12-17): built (Dojo → Uttal) with one sample lesson, U01 [tʃ]; 115 app tests. On the test site build 13c7402 (not pushed yet); waiting for Edvard to try it on his phone and edit U01.
- **Motion and polish** (2026-12-17): built in the app: the soft screen slide (view transitions; not for lessons), the status bar in the theme's colour, Garamond preloaded, 1.5 px button borders, text-wrap: pretty, the painting fading in; 118 app tests; checked in headless Chrome, not on a phone. The mockup (tools/anim-mockup/index.html) has book v2 (swipe to open, mosaic cover); Edvard tries it.
- **App v1** is on main: lessons, tap bar, Ordlista, word/writing/grammar dojos, design page, CL lines ("Ordagrant"), three-card rule.
- **Phone test** (2026-12-12): Edvard tested on the test site and his backup was analysed; decisions are in long memory.
- **Built 2026-12-12:** numbers 1–8 as eight cards; D1 `ending:` (L014), F3 grammar marks (placeholder colour), D3 "Tidigare…" (`previously:`, picked in the lesson loop). 99 app + 41 tool tests; checker 0 block, 75 warn. Not seen in a real browser yet.
- **Colour themes:** Italia default; Bläck, Venezia, Toscana; Edvard saw the light ones on his phone (build 94070f0). 2026-12-14: Venezia swapped to an ivory page with light-blue cards; three dark themes added (Italia notte, Venezia notte, Toscana notte).
- **Built 2026-12-13/14:** home-screen notice after L001; the main page (painting, greeting, tiles), Dojo page and Arkiv replacing Lektioner and the bottom menu; EB Garamond. On the test site since 2026-12-16; not yet seen by Edvard on his phone.
- **Built 2026-12-14 (later):** the approved story layout (the name is the play button, sv on the right, book feel, "Capitolo n") in lessons and Arkiv; the three dark themes (Toscana notte browner, variant A); 109 app tests. Not seen in a browser or on a phone yet.
- **Git:** main pushed to origin 2026-12-15; on 2026-12-17 main is 8 commits ahead (Uttalsdojo, L017/L018, animation samples, verb-examples fix), Edvard pushes. **Test site** build 13c7402 (content 2026-12-17 10:27, from committed main b1a5cc6; content.json scanned clean) committed in .web, not pushed: adds the Uttalsdojo, animation samples, L018 draft. Previous pushed build 7e72700 (2026-12-16).
