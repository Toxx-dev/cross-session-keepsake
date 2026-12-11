# One session, start to finish

This is the loop shown rather than described: one small project, followed from a boot through its close, its card, its merge, and the next boot. The session is constructed — a real week carries noise a guide cannot use — but the files are not. Each one under `files/` is written the way a session would leave it, and the guide's self-test checks that every line of them is quoted in the annotation, so the quoted lines cannot drift from the files.

Read it in this order:

1. **[SESSION.md](SESSION.md)** — the five beats, each naming the file it left behind.
2. **[ANNOTATED.md](ANNOTATED.md)** — the same files again, line by line, with a note wherever a line carries a decision.
3. **[`files/`](files/)** — the artifacts themselves, as they would sit in a project's root.

## The project

`count.mjs` counts lines, words and characters in a text file. In the session below it gains `--top N`, the words that repeat most. It is small on purpose: the loop is the subject, and the project is the thing the loop is standing on.

One convention, so nothing is ambiguous: **each file is the version the session left.** The state is the hand-off at the close, the log holds both entries, the ledger holds its one row, the card is the card as written. `STATE-before.md` is the one exception — it is the page the boot read, because the boot's whole job is reading what the last close wrote.

The dates are illustrative. The numbers are not: the counts in the test were worked out from `sample.txt` by hand, then confirmed by running the tool.

## What to copy

Nothing here, wholesale. Copy the four files in [`templates/`](../../templates/) into your own repo — `STATE.md`, `LOG.md`, `FAILURES.md`, `CARD.md` — and let them fill up as you work. This directory is what those files look like once a session has filled them, and once the next one has read them.
