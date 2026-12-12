# Rules for every Claude session in this repo

Read `memory/MEMORY.md` first. The repo layout is in `docs/repo-structure.md`.

## Keep the plan short and current (Edvard)
Edvard is the only person on this project and remembers most decisions. The main files (memory, `project-overview.md`, `docs/`) say how things are now, not why or when they became so; git holds the history. Before you report a task as done:
1. **`memory/todo.md`:** delete the finished or dropped item (put anything lasting in long memory first). Add any new task with a date and enough context to pick it up cold.
2. **`memory/short-memory.md`:** a few lines on where things stand. Update the line about your work; delete lines that are finished.
3. **`memory/long-memory.md`:** current facts and rules by topic. When a fact changes, rewrite the line; don't add dated history or "superseded" entries.
4. **Plan and docs:** if the work changes what a plan or doc says (`project-overview.md`, `docs/`, the status line of a file in `proposals/`), update it in the same commit. If a file is no longer needed, say so and ask before deleting it.
5. **`docs/repo-structure.md`:** update it when you add, move or delete a folder or main file.

Lesson drafts, proposals and other small files keep their own history; this rule is for the main files.

Panel agents and personas only read and give opinions; the session that uses their answers does the updating.

## Other sessions work in parallel
Several sessions may work in this repo at the same time. Commit only your own edits, never another session's uncommitted changes, and never push or merge into main without Edvard's OK.
