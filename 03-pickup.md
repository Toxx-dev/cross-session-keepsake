# 3 · The pickup — one line the next session can fire on

The state file has three headings, and only one of them is the pickup: **Next**.

State is what is true. Open is what is in flight. Next is the single action the next session begins from — and it is the difference between a hand-off that works and a note that gets read and shelved.

## The shape of the state file

```markdown
## State
What is true right now, in a few lines.

## Open
What is in flight, and what is blocked on what.

## Next
The single next action, written as an instruction someone could execute —
and one line naming what it is for.

  Next: <one action, executable by a stranger>
  For:  <what the action is for>
```

Three headings, no more — and the third carries two lines, because a step without its aim is the gap this page exists to close. A state file that grows into a diary stops being read, and a memory nobody reads is indistinguishable from no memory.

## The test

Ask: **could someone who has never seen this project begin work from that sentence alone?**

If they would have to ask a question first, it is not a next action. It is a topic.

That distinction is worth more than any memory feature. A topic makes the next session spend its first turn reconstructing; an action makes it start.

## The two halves of a pickup

A step alone is not enough — a step can be real and wrong at once: a real move in the world that this work has no use for.

- **The step** says what to do, in one line: *"add `POST /webhook` to `server/routes.js`, idempotent on `event.id`."*
- **The aim** says what it is for, in one line: *"so the vendor's retries stop double-billing."*

The aim is what makes the step checkable. Without it, a later session cannot tell a faithful step from a plausible invention — and the invention is the worse failure, because it is not a hallucination. It is real, and it is not ours.

## The page is checked, not trusted

The guide ships a reader for this page: `record-doctor.mjs`, the pages check in [the catalog](11-the-checks.md). It asks the state file for its shape — the three headings, a `Next:` with its `For:`, a date at the top, and for every line under Open, what it waits on and the day it was filed.

Two of those are the ones a page loses quietly. **The date at the top** — `updated:` in the frontmatter — is compared to the newest entry in your log, so a close that writes the log and forgets the page is caught rather than discovered three sessions later. **The filed day** on each open line is what lets an item be aged; without it, an item waits forever and reads as current the whole time.

And an empty Open section is a clean answer. *Nothing owed* is written by writing nothing, and the check reads it that way — an owed list that never empties is a sign the gates are not real.

## The failure this prevents

The next session boots, finds a fuzzy hand-off, and fills the gap with a move the world genuinely has and the work has no use for — publishing a thing that was never to be published, releasing mid-draft, running the wrong migration. The step looked right. Nothing on the page said what it was for.

## For the agent — the pickup block

```text
pickup (write this at the close, into the state file):

  Next: <one action, executable by a stranger>
  For:  <one line — what the action is for>
```

Read it at the boot, and say it in the first message. A pickup with no aim is a gap — and a gap gets filled by whoever wakes first.
