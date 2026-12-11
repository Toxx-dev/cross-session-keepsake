# 4 · Checks — claims are not receipts

**An agent saying "done" is a claim.** A file on disk, a hash that matches, a command's real output — those are receipts.

The single most useful habit I built, and the least glamorous: **ask for the receipt before believing the claim.** Not because agents lie, but because *claims and receipts are not the same kind of object*, and the gap between them is where every quiet failure lives.

## The examples that changed my behavior

| the claim | the receipt | what the gap looks like |
|---|---|---|
| "I fixed the test" | the test output, run after the change | the edit that looks right and never ran |
| "I pushed it" | the remote hash, read back | a commit made locally, push failed, nobody looked |
| "the site is deployed" | the URL returning 200 with the expected title | a build that succeeded and a deploy that did not |
| "that function is safe" | the input that should break it, and the result | reasoning about code instead of executing it |
| "I checked everything" | the list of what was read | **"everything" is a claim with no receipt attached** |

The last row is the important one. **"Everything" is unfalsifiable.** A claim that cannot be checked is not reassurance; it is a hole with a friendly voice.

## The rule I use

> **Ask for the smallest object that could prove the statement false.**

- "It works" → *show me the output.*
- "It's clean" → *show me the check that ran and what it printed.*
- "I didn't change X" → *show me the diff for X.*
- "It's live" → *show me what a stranger receives.*

If someone — agent or person — cannot produce the small object quickly, then the claim is not ready to be trusted. That is not an accusation. It is the definition of "verified".

## Cheap checks, run constantly

The reason this is practical rather than paranoid: **the checks are smaller than the claims.**

- Read the file, not the memory of the file.
- Re-derive the number instead of quoting the one you remember.
- Print the output of the command instead of summarizing it.
- Read back what you wrote, or at minimum re-parse it.

Each takes seconds. Skipping each has a failure mode that costs hours.

## And keep a counter

The most useful instrument I built is a **count of claims that could not be backed**. Not a scold — a reading. Zero is normal. A rise means something slipped, and the slip is usually one small fix.

The reason it works is that it measures the *class* rather than the instance: it catches the drift that individual checks miss, because it does not care what the claim was about. It is small enough to build in an afternoon, and it earns its keep within a week.

## The one to be most suspicious of

**Your own summaries.** The moment a session writes "everything is verified", that sentence is itself a claim, and it is being made by the party with the most interest in believing it.

So the last check in any close should be: *which of the things I just wrote down can I attach a receipt to, and which am I asserting?* Name the second group out loud. An unearned claim that is named is worth more than a confident sentence that nobody re-read.

## For the agent — the receipt rule, as an instruction

```text
before you write "done":
  1. name the claim, in one line
  2. name the smallest object that would prove it false
  3. go and get it — run it, read it, hash it, count it
  4. if it cannot be had, write "unbacked" beside the claim and say why
```

Step 4 is not a failure. It is the difference between a claim that was checked and a claim that was wearing a receipt's clothes.
