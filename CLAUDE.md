# Rules for every Claude session in this repo

Read `memory/MEMORY.md` first. The repo layout is in `docs/repo-structure.md`.

## When you finish a task, update the plan (Edvard, 2026-12-12)
The plan must show only what is still open. Before you report a task as done:
1. **`memory/todo.md`:** mark the item done with the date (`- [x] (date added, done date) …`), or change it if part of it is still open. Add any new task that came up, with a date and enough context to pick it up cold. If a task is no longer needed, mark it `dropped` with the date and the reason.
2. **`memory/short-memory.md`:** update the line about this work. Delete lines that are finished or out of date; move anything lasting to `memory/long-memory.md` first (append only there; mark old entries superseded, never delete them).
3. **Plan and docs:** if the work changes what a plan, proposal or doc says (`project-overview.md`, `docs/`, the status line of a file in `proposals/`), update it in the same commit. If a file is no longer needed, say so and ask before deleting it.
4. **`docs/repo-structure.md`:** update it when you add, move or delete a folder.

Panel agents and personas only read and give opinions; the session that uses their answers does the updating.

## Other sessions work in parallel
Several sessions may work in this repo at the same time. Commit only your own edits, never another session's uncommitted changes, and never push or merge into main without Edvard's OK.
