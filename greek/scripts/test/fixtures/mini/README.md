# The tests' own course

Seven tiny lessons that both the tool tests (`scripts/test/`) and the app tests (`app/src/**/*.test.*`) run on, so
rewriting a real lesson never breaks a test. Nobody learns from it. The tests count on its ids, and on:

- **L001:** 8 new words, 1 known word and 1 side word; every exercise type except the verb grid.
- **L002** *είμαι*, **L003** the articles, **L005** the object form, **L006** prepositions: each point has at least 6 dojo sentences.
- **E004:** an extra lesson. **L007:** a Greek line without a speaker, "Tidigare…" and ending lines.
