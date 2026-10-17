# 2 · The close is the write

Most people put their effort into the **opening** — the greeting, the persona, the system prompt. That is the easy half, and it is the half that gets tested least.

The half that decides whether a long-running system is usable is the **close**: what the session leaves behind for the next one.

## What a good close contains

Not a summary. A **hand-off**, which is a different object:

| a summary | a hand-off |
|---|---|
| covers what happened | states what is true now |
| is written for a person catching up | is written for a session that must act |
| can be long | is short by design |
| ends with "and then we discussed…" | ends with one instruction |

## The three lines that matter

**1. State.** Where things stand, in the present tense. `Payments are wired to the sandbox; production keys are not in yet.`

**2. The decision, with its reason.** `Chose webhooks over polling because the vendor rate-limits at 10/min.` Next week, the reason is what stops the same argument.

**3. The next action, as an instruction.** Not *"continue with the API work"* — **"add `POST /webhook` to `server/routes.js`, and make it idempotent on `event.id`."** One action, specific enough that a stranger could start it.

## The test for the "next action"

Ask: **could someone who has never seen this project begin work from that sentence alone?**

If they would have to ask a question first, it is not a next action. It is a topic.

That distinction is worth more than any memory feature. A topic makes the next session spend its first turn reconstructing; an action makes it start.

## The ritual, in full

```
1. What changed?          (files, decisions, state)
2. What is still open?     (and what is it blocked on)
3. What is the next action (one line, executable)
4. Write it down BEFORE stopping
```

Step 4 is the one that gets skipped, and it is the only one that survives.

## One more thing, and it is about honesty

When the close is skipped, the next session does not usually *know* it is guessing. It reconstructs from whatever is in front of it and sounds right. That is why the missing write is dangerous: **it produces a confident wrong answer, not an error.**

So the ritual is not tidiness. It is the only thing standing between "I know where we are" and "I have a plausible story about where we are."
