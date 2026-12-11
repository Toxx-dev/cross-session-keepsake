# 1 · Boot — read before you act

A fresh session should not start from what the model *remembers*. It should start from the record, on purpose.

The conversation window is a buffer. It is fast, it is large, and it is gone the moment the session ends. Whatever you want to survive has to live in a file — and the boot is the ritual that reads it.

## The rule

> **Nothing is trusted until it is read, and nothing is read until the sync has run.**

At the start of a session, four things happen, in this order, and none of them is a conversation yet:

1. **Sync.** Pull the record to the machine that is about to work — the record is a git repository, so a sync is a pull, and it never overwrites work in progress. A boot on stale memory is worse than no boot at all: it is a confident session about a state that was true two hours ago.
2. **Read.** Open the one page that says where things stand — the state file, written at the last close. Not a transcript. Current state, what is in flight, the next action. And if the last session left work on a branch as a PR, read that card before the work — the seam says why ([note 5](05-the-seam.md)).
3. **Check.** Run the checks, and keep what they actually printed. A check that was not run is wallpaper, and a check summarized from memory is a claim with no receipt ([note 4](04-checks.md)).
4. **Act** — and the first message of the session carries the reading: where we are, what the checks said, and the next move. A session that opens on the work without a word skipped the read, and the skip is how a room dies quietly.

The order is the whole thing: sync → read → check → act. Skipping a step does not usually produce an error. It produces a fluent session that is subtly wrong — the worst kind.

## The failure this prevents

The classic version: a long, productive session ends. The next session starts with a friendly "what were we doing?" and the answer is **wrong** — a confident reconstruction from the tail of the context, not the state.

That is not a memory failure. It is a **missing read**. The state was in the file, and the session never opened it.

## For the agent — the boot as an executable ritual

```text
boot:
  1. sync the record (fetch, fast-forward, never clobber)
  2. read the state file — the whole page, not the first lines
  3. run the checks — keep the output, do not summarize it from memory
  4. name, in the first message: where we are · what the checks said · the next action
  5. act
```

## The change to make

Pick one file — `STATE.md`, `WHERE-WE-ARE.md`, `NEXT.md`, the name does not matter — and give it the three headings in [note 3](03-pickup.md). Read it first at every boot. If a session ends without updating it, the session is not finished — it is abandoned.
