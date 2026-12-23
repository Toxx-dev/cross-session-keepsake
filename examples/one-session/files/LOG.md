# Log

Newest first. An entry is never rewritten; if one was wrong, the next entry says so.

## 2026-11-14 — `--top`, and a test that can fail

- `count.mjs` gained `--top N` — after the counts, the N most frequent words, ranked, ties alphabetical.
- `test.mjs` now asserts the counts, the top three, and the order of the four-way tie — the values, not the number of rows.
- The card's question (tie order) was answered before the merge: alphabetical, because a tie should be explainable from the file alone.
- The failure that nearly shipped is in `FAILURES.md`: the first `--top` test asserted the row count and passed without comparing the order.

## 2026-11-12 — the project starts

- `count.mjs` reads a file and prints lines, words and characters on one line; `test.mjs` checks it against `sample.txt`.
- No dependencies, Node 18 or later. The whole tool is two files and a sample.
