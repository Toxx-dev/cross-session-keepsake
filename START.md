# Start here — the loop in ten minutes

You do not need eleven notes to begin. You need four moves and a file.

This is the smallest version of the loop that works: about ten minutes, nothing installed, no framework. Everything else in this guide is the same four moves with the reasons attached — for the day they start costing you something.

## 1 · The file, and what goes in it (two minutes)

Create one file at the root of your project: `STATE.md`. Three headings, nothing else. Copy it from [`templates/STATE.md`](templates/STATE.md) if you would rather not type.

```markdown
---
updated: 2026-12-12
---

## State
What is true right now, in a few lines.

## Open
What is in flight, and what is blocked on what — each line says what it waits on,
and the day it was filed.

- The billing migration — blocked on the vendor's sandbox credentials · filed 2026-12-12

## Next
One action, executable by a stranger — and one line saying what it is for.

  Next: <one action>
  For:  <what it is for>
```

Fill `State` with one true sentence. Not a summary of the week — what is true now: *Payments are wired to the sandbox; production keys are not in yet.*

`updated:` is the day you last wrote the page — the record doctor compares it to the newest entry in `LOG.md`, and a page older than its log is the rot it exists to find. Each Open line says what it waits on and the day it was filed. The doctor reads `LOG.md` too: if you have no log yet, make one with a single dated entry (`## YYYY-MM-DD — <title>`), and change `updated:` every time you write the page.

## 2 · The next action (three minutes)

Write `Next` as if the person starting tomorrow has never seen the project — because that person is you, eight hours older and tired.

*"Continue with the API work"* is a topic. *"Add `POST /webhook` to `server/routes.js`, idempotent on `event.id`"* is an action: someone could start it without asking a question.

Then write `For` — one line, what the action is for. It is the cheapest insurance you will ever buy, because a step without an aim gets replaced by a plausible invention the first time a session wakes up fuzzy.

## 3 · The check you already own (one minute)

You already have a check — your tests, your build, your linter, the one command that tells you the thing still works. Run it, and keep what it printed.

That is the whole receipt rule in its smallest form: **a claim without its output is not a claim yet.** "It's clean" is a sentence. The command and its tail are the receipt.

## 4 · The close (two minutes)

When you stop, write three lines for whoever starts next — the machine or a person:

1. what changed
2. what is still open, and what it is blocked on
3. the next action, written the same way as `Next`

Put them in `STATE.md`, replacing what was there, and append a dated entry to `LOG.md` if the work mattered. Never edit yesterday's line: a record that gets rewritten stops being a record, and the rewritten one is always kinder than the week was.

## 5 · The boot (one minute, next time)

If the project lives in a repository you share, pull first — a boot on stale memory is worse than no boot. Then read `STATE.md` before anything else in the project — the whole page, not the first lines. Run the check. Then say, in your first message, where things stand, what the check said, and what you are about to do.

That last part is not ceremony. A session that opens on the work without a word skipped the read, and the skip produces the worst kind of wrong answer: fluent, confident, and about a state that was true yesterday.

## What to add, and when

- **A second session before yours is finished?** Add the card — leave the work on a branch, open the PR, read it before merging. Nothing merges on silence.
- **Something breaks twice?** Add `FAILURES.md`, one row per *new* shape, and a repeat is a specimen on the row it belongs to, never a new row.
- **The log gets long?** Add an archive: parked, indexed, never the live memory.
- **You want a number instead of a feeling?** Add the counter — tally the claims you could not back, and read the *rise*, never the individual claim.

## The three rules that do the work

1. **Nothing is trusted until it is read.** The state page first, every time, before the work.
2. **Nothing merges on silence.** The merge happens on the human's word; a tool that merges without it is the bug.
3. **Every claim carries its receipt.** The output, the hash, the file — or the word *unbacked* written beside it.

Start with those three and the rest of this guide is explanation rather than instruction. When one of them starts costing you something, the note that explains it is waiting: [the boot](01-boot.md) · [the close](02-close.md) · [the pickup](03-pickup.md) · [the checks](04-checks.md) · [the seam](05-the-seam.md).
