# The card

**Claim** — `files/project/count.mjs` gains `--top N`, and `files/project/test.mjs` gains the assertions that make that a receipt: the counts, the top three, and the order of the tie. `files/project/sample.txt` is unchanged.

## The diff

- `count.mjs` — the counts line is untouched. A `--top` branch ranks the words, breaks ties by the word itself, and prints one `count<TAB>word` row per line.
- `test.mjs` — two assertions that checked shape are replaced by three that compare strings: the counts, the top three, the tie's order.
- `sample.txt` — unchanged. It already holds a four-way tie at two occurrences, which is what makes the order visible at all.

## Read first

`test.mjs`, before `count.mjs`. The claim is that the order is asserted now, and the test is the only file where that claim can fail. Read the tool first and you see a ranking; read the test first and you learn whether the ranking is checked or merely green.

## The question

Ties: alphabetical, or the order in which the words first appear? It changes the sort and the third assertion, so it changes the shape of the diff — and it is not a question the change can answer for itself.
