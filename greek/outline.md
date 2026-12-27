# Greek pilot: outline for the ten lessons

**Status:** approved by Edvard, 2026-12-26. L001 is in the app as a draft (2026-12-27). The other nine are written after he has tried it.

**Decided (Edvard, 2026-12-26):** 7 lessons + 3 extras. Only Edvard uses the app. Everything Greek lives in `greek/`. He reads the alphabet fluently, but the course starts from zero words. He types with the phone's Greek keyboard. One outline is approved, then Claude writes all ten.

**More stories later (Edvard, 2026-12-26):** the Greek app will have several stories, and the arcs play out both on the mainland and on islands. The pilot starts one of each: Serifos (island) and the village below Olympus (mainland). A new story is one new file in `content/world/`, as in the Italian app.

**Not checked:** all Greek below is Claude's. No native speaker has seen it. Facts about places and legends have no sources yet.

## The story
**Alexander**, a Swede, is going to Santorini. In Piraeus he asks if the boat goes there. The woman on the quay says *Όχι*, which he hears as "okej". So he boards, and steps off on **Serifos**, a small, steep island with the village high above the harbour.

The woman is **Eleni**, captain of an old wooden boat, *η Γοργόνα* (the Mermaid). Her father, **barba-Nikos**, asks every stranger the same odd question. Alexander doesn't understand it until L009.

**The thread that pays off:** in the Greek legend, a mermaid stops ships at night and asks if King Alexander lives. Say no, and she raises a storm. Say *Ζει και βασιλεύει!* (he lives and reigns), and the sea goes calm. Our hero happens to have the right name.

**Running gags**
- *Ναι* means yes but sounds like "nä". *Όχι* means no but sounds like "okej".
- His own name keeps changing: he is *ο Αλέξανδρος*, they shout *Αλέξανδρε!*, and he says *με λένε Αλέξανδρο*. This is how the course sneaks in the Greek cases.
- He never gets to Santorini.

**The extras** are a separate story in the mountains: **yiayia Sofia** in a village below Olympus, and her goat, named **Δίας** (Zeus).

## The ten lessons
At most one grammar point per lesson. Extras teach no new words.

| Slot | Title (sv) | What happens | Grammar | New words |
|---|---|---|---|---|
| **L001** | Ναι eller nä? | Piraeus. He asks for the Santorini boat, gets *Όχι!* and boards. On deck he meets Eleni, and they swap names. | None: phrases only | γεια σου, καλημέρα, ναι, όχι, με λένε, πώς σε λένε;, ευχαριστώ, το πλοίο (8) |
| **L002** | Var är jag? | He steps ashore: *Σαντορίνη;* "Όχι. Σέριφος." Everyone on the quay wants to know where he is from. | *είμαι* (I am, you are, is) | είμαι, από, πού, Σουηδός, Έλληνας / Ελληνίδα, εσύ, και, καλά (8) |
| **L003** | Γιατί; Γιατί! | No boat today. Barba-Nikos asks his strange question and answers no by tipping his head back, which Alexander takes for a nod. | Questions, and *δεν* (not) | δεν, καταλαβαίνω, τι, ποιος, γιατί (both why and because), εδώ, αυτό (7) |
| **E004** | Var är Zeus? | Tourists climb Olympus to find Zeus. Yiayia Sofia knows exactly where he is: behind the house. | Review | – |
| **L005** | Τι κάνεις; | He helps on the boat. *Τι κάνεις;* means both "how are you?" and "what are you doing?", and he answers the wrong one while holding the wrong rope. | Verbs in *-ω*: έχω, έχεις, έχει | έχω, θέλω, κάνω, τι κάνεις;, πεινάω, διψάω, το ψωμί, το νερό, λίγο, έλα (10) |
| **L006** | Den, den och det | Eleni points and names everything on board and ashore. The cat claims his bunk. | The three genders: *ο, η, το* | ο / η / το, η θάλασσα, το καΐκι, ο σκύλος, η γάτα, η καπετάνισσα, ο άνεμος, το βουνό, το σπίτι, εκεί (10) |
| **E007** | Zeus är hungrig | The goat eats a hiker's lunch, and then the map. | Review | – |
| **L008** | En kaffe, tack | Up the steps to the village café. He orders coffee, gets questions he can't answer, and three kinds of coffee. | The object form: *ο καφές* → *έναν καφέ* | ένας / μία / ένα, ο καφές, παρακαλώ, το κρασί, με, χωρίς, η ζάχαρη, το γάλα, εντάξει, πόσο κάνει; (10) |
| **L009** | Lever Alexander? | A night at sea. Barba-Nikos asks his question again, and Alexander finally gets it. In the morning the Santorini boat arrives. *Θέλω να μείνω.* | *θέλω να …* (Greek has no "to go") | να, πάω, φεύγω, μένω, σήμερα, αύριο, μαζί, πάμε, το νησί, ο φίλος (10) |
| **E010** | Zeus vill inte gå hem | Snow on the mountain. The hiker has to leave, and the goat follows. | Review | – |

**In all:** 63 words and 6 grammar points.

## The ship instead of the pizzas
Any finished lesson, also one done again, gives wind, and so do ten answers in the dojos on one day. The next day (from 04:00) the ship is at the next island: in a fair wind when that was yesterday, with the current when it was longer ago. One island per visit, and nothing is ever taken back.

A hundred islands in a fixed order, about 2,650 nautical miles: Piraeus, Cyclades (13), Crete (5), Dodecanese (20), North Aegean (12), Sporades (8), Cyclades again (19), Saronic Gulf (7), Peloponnese (5), Ionian Sea (11), ending at Ithaca. The list is `content/islands.yaml`.

Each island gives a card: its real shape and heights, a fact, and a thing the ship takes aboard with its Greek word. These words are a bonus: they don't count as met and never come up in the Dojo.

The ship's route has nothing to do with where the stories play out (Edvard, 2026-12-26): it only follows the days you study.

## Rewriting a lesson later
Change the story freely. The checker then lists what no longer fits, and Claude fixes it. To keep that list short:
- each lesson depends on earlier ones only through its **words** and its **grammar point**, never through a detail in the plot, except the thread to L009;
- the extras can be replaced without touching anything else;
- a word keeps its ID when a lesson is rewritten, so your progress on it stays.

**What the most depends on:** L002 (*είμαι*), L005 (*έχω, θέλω*) and L006 (*ο, η, το*). Rewriting their stories is easy; moving their grammar is not.

## Order of work
1. Copy the app's code from a committed version, with its own storage name, so Greek never mixes with the Italian progress.
2. Greek voice, answer checking (η, ι, υ, ει, οι sound alike; ς and σ are the same letter; accents) and the verb and case drills.
3. L001 all the way into the app, so Edvard can try it on his phone before the other nine are written.
4. The other nine lessons. (The ship, the islands and the map came first, 2026-12-27.)
