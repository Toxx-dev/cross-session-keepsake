# State

## State

- `count.mjs <file>` prints `lines N · words N · chars N` on one line.
- `count.mjs <file> --top N` then prints the N most frequent words, most frequent first, ties alphabetical — the reviewer's answer to the card's question.
- `test.mjs` asserts the counts, the top three, and the order of a four-way tie, and passes on `sample.txt` — three assertions, all green.

## Open

- `--top` with no number silently means 3, and `--top 0` prints nothing. Neither is tested.
- `chars` counts code units, so a file holding an emoji counts it twice. Named, not fixed.

## Next

  Next: add `--min N` to `count.mjs` — drop words shorter than N before ranking — and a test, on its own one-line sample, that the one-letter word disappears
  For:  so the ranking stops being topped by "the" and "and", which a reader of any text already knows
