# Failures

A row per new shape. A repeat is a specimen on the row it belongs to, never a second row.

## shape: the label is never the contents — a green light standing in for the assertion

- recognition: a check comes back green and you are about to let it stand for the thing you care about; the assertion is a count, a length, or "no errors", and the values were never compared.
- action: read what the check asserts before it stands for anything. A check that cannot fail on the thing you care about is a label, not a receipt.
- specimen: the first `--top` run passed on `rows.length === 4` while the third word was not the third most frequent — the tie had come out in the order the words first appeared, one of the two answers, and the test never looked at a word.
- fix: the assertion now compares the words and their order, and the tie rule is written into `STATE.md` so the next session does not have to guess it.

Catalog: shape 4, "the label is never the contents" — the failures note, `07-failures.md`.
