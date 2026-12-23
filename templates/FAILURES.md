# Failures

<!-- Copy this file to the root of your project as FAILURES.md.
     Append a row when a NEW shape fails. A repeat is a specimen on the row it belongs to,
     never a new row — the point is to recognise the shape, not to count the accidents. -->

## Format

- **shape:** what happened, in one line
- **recognition:** how to catch it next time
- **action:** what to do instead
- **specimen:** a concrete example
- **fix:** what changed so this shape cannot repeat unseen

## 2026-01-01 — example · the first row

- **shape:** a claim of "done" with nothing behind it.
- **recognition:** the sentence has no output, no hash, no number — and it is fluent, which
  is what makes it convincing.
- **action:** ask for the smallest object that would prove it false, before believing it.
- **specimen:** "the fix is in" — with no diff and no test run in the same message.
- **fix:** the claim now names the command it ran and the line it printed; a "done" without
  one is not done.
