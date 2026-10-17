# 1 · Files are the memory

A model's conversation window is a **buffer**. It is fast, it is large, and it is gone.

That is not a limitation to work around; it is a design constraint to design *for*. The moment you accept it, the question stops being "how do I make the agent remember?" and becomes **"what do I write down, and where?"**

## The rule

> **If it is not in a file that a fresh session would read, it will not survive.**

Everything else follows.

## What this looks like

Three moments, in order:

**At the start of a session — read.** One file that says where things stand. Not a transcript, not a summary of history: the current state, what is in flight, and the next action. A fresh session should be able to start work after reading one page.

**During the session — write as you go.** Decisions get written when they are made, not at the end. The end is exactly when you are tired and the details have blurred.

**At the end — write the hand-off.** What changed, what is still open, and the single next thing to do. More on this in [note 2](02-the-close-is-the-write.md).

## What to store, and what not to

| store it | why |
|---|---|
| **decisions** and the reason | the reason is what stops you relitigating it next week |
| **state** — what is true now | so nobody has to rebuild it by reading three weeks of history |
| **the next action** | a session that cannot act has to ask, and asking costs a turn |
| **corrections** | the wrong turn, kept beside the fix, is cheaper than a repeat |

| do not store | why |
|---|---|
| **transcripts** | the conversation is already the transcript; copying it doubles the drift surface |
| **things you can derive** | a derived fact drifts. `git log` is the history; do not keep a second copy |
| **secrets, in the same tree** | one file to hand over, one file to leak |
| **"everything"** | a memory nobody reads is indistinguishable from no memory |

## The failure this prevents

The classic version: a long, productive session ends. The next session starts with a friendly "what were we doing?" and the answer is **wrong** — it is a confident reconstruction from the tail of the context, not the state.

That is not a memory failure. It is a **missing write**. The session had the state and never put it anywhere a *new* session could pick it up.

## The change to make

Pick one file — `STATE.md`, `WHERE-WE-ARE.md`, `NEXT.md`, the name does not matter — and give it exactly three headings:

```markdown
## State
What is true right now, in a few lines.

## Open
What is in flight, and what is blocked on what.

## Next
The single next action, written as an instruction someone could execute.
```

Read it first, write it last. If a session ends without updating it, the session is not finished — it is abandoned.
