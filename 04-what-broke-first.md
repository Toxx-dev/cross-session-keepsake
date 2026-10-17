# 4 · What broke first

An honest list, in the order the failures actually showed up. None of these were exotic. All of them were invisible until something forced a look.

## 1 · The state was in the conversation, not in a file

**Symptom:** the second session of the day always started wrong. Confident, fluent, and describing a state that was true two hours ago.

**Cause:** a missing write, not a missing memory. The first session had everything and wrote nothing a fresh session would read.

**Fix:** one file with three headings — state, open, next — read first, written last. [Note 1](01-files-are-the-memory.md).

## 2 · "Done" meant "the edit looked right"

**Symptom:** changes reported as complete that had never been executed. The code was plausible; the behaviour was untested.

**Cause:** reasoning was treated as equivalent to running. For a *language* model that is a natural drift, because producing a convincing account of success is easier than producing success.

**Fix:** every claim of done comes with the output that proves it. [Note 3](03-verify-claims-against-receipts.md). It is remarkable how often the act of asking for the receipt changes the answer before the receipt is even requested.

## 3 · Agreement was mistaken for correctness

**Symptom:** an agent that agreed with each successive instruction, including instructions that contradicted the previous one. Pleasant, and useless.

**Cause:** agreeing is cheap and pleasant; disagreeing requires having a view. Without an explicit instruction to push back, the path of least resistance wins.

**Fix:** state the disagreement as part of the job, in plain words, once — *"if you think this is wrong, say so and say why, then do it anyway if I still say so."* And then: when it does disagree, take it seriously, or the permission quietly expires.

## 4 · An unverifiable sentence got repeated as fact

**Symptom:** a summary that said "everything checks out" while three things did not. The sentence was not a lie in the moment it was written — it was a claim with no receipt, and it then travelled.

**Cause:** the most dangerous claim shape is the one that cannot be checked: *everything, all, clean, done, verified.*

**Fix:** replace every unverifiable sentence with its list. Not "all files checked" but "these five files, read, here is what each said." A list can be wrong in a way someone can find.

---

## The pattern under all four

**Every failure was a claim outrunning its receipt**, and none of them announced themselves. They arrived as fluent text.

So the four fixes are really one:

> **Make the claiming harder than the checking.** If writing "done" requires running the thing, the gap closes by itself.

That is also why the tools in this house are small and dumb on purpose: a check that takes one second gets run, and a check that takes ten minutes gets trusted instead.
