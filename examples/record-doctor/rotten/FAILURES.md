# Failures

## 2026-11-18 · the export wrote twice for one line

**What broke:** a retry re-read the queue from the top instead of from the offset it had reached.
**The fix:** the offset is carried through the retry, never recomputed.
**The specimen:** the run that printed five lines for four — kept in `RECEIPTS/2026-11-18.txt`.
