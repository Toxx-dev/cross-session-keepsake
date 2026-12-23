# 5 · The seam — nothing merges on silence

The close writes the hand-off and leaves the work on a branch as a PR. The next session's first job is not the work — it is the card.

The seam is the ritual that moves work from one session to the next without anyone's say-so being assumed. It has one load-bearing rule:

> **Nothing merges on silence.** The merge happens on the human's word, and a tool that merges without that word is the bug.

## The card, read before it is described

A card is the PR, flattened: what changed, file by file, and the claim of what it is. The reviewer reads the **diff** before they describe it — a description written from the title is how a misreading ships.

## The review is two chairs

The session that wrote the work brings the disk. The human brings the want. A diff cannot say whether it is what they meant, and their intent cannot say whether it landed.

So the card is read by both, and the review is a check on the hand-off's clarity before it is a check on the code: a step that was invented to fill a gap the pickup left surfaces here, while it is still cheap to name. A ritual this small has caught drift that no check I wrote would have — and again and again, the shape is the same: the card said one thing, and the disk said another.

## The word, and what happens after

- The human reads the card and gives the word.
- A defect found in the read gets fixed **on the branch**, not after the fact.
- The merge lands.
- **Then the two readings are taken again** — the checks and the state — because the tree moved, and the second reading is the one that counts.

## The failure this prevents

The pickup says one thing, the session did another, and nobody looked until the difference had settled into the record. The seam is the moment the two are held side by side, on purpose — the card read by both of you, the merge on the word, the state re-read on the tree that then exists.

## For the agent — the seam as an executable ritual

```text
seam:
  1. read the card whole — the diff, not the title
  2. name what it touches, file by file
  3. hand the card to the human — the word is theirs, silence is not a word
  4. fix defects on the branch, before the merge
  5. merge on the human's word, then re-read the checks and the state
```
