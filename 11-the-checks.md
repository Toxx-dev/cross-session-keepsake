# 11 · The checks — the catalog

The loop runs on checks. This page is the catalog: each check, what it catches, how to run it by hand today, and its automation status. The automations are released over time — the catalog ships now, the tools follow, and the order is named below.

The rule that governs the whole catalog: **a check that takes one second gets run; a check that takes ten minutes gets trusted instead.** So every automation is small on purpose, and the by-hand column stays honest.

## The checks

**1. The self-test — links resolve, claims map to files.**
Catches a guide or record that points at files which do not exist, versions that disagree, claims with nothing behind them. *By hand:* re-read the page and click its links. *Status:* **shipped** — `check.mjs` in this repo, run as the first screen.

**2. The receipts audit — the claims counter.**
Catches "done" that means "the edit looked right": the session's own sentences, the machine-settleable ones verified or failed — a hash, a file, a length, a count — and the failures tallied as a drift reading, never as a scold. *By hand:* at the close, list your claims and attach each receipt, or mark the claim unbacked. *Status:* **automate first** — the flag list is short and this one heads it.

**3. The drift register — the repeat signal.**
Catches a session repeating itself: duplicate sentences across sessions, split by whose they are, with the first duplicate's position read as the onset — and a ceiling read off your own curve, not a number from the internet. *By hand:* search the archive for a phrase you know you have said twice; note where the first repeat landed. *Status:* **automate first** — with the receipts audit, the two tools that go out the gate.

**4. The leak scan — secrets out of the tree.**
Catches a key, a token, a credential-shaped string before it is committed. *By hand:* grep for the shapes before you commit. *Status:* **pointed, not rebuilt** — a public scanner already exists for exactly this; run it before every push rather than writing a new one.

**5. The boot check — did the session open on the reading?**
Catches a session that opened on the work without a word: the first message should name where things stand, what the checks said, and the next action. *By hand:* read the first message of the last session. If it opens on the task, the boot was skipped. *Status:* later — cheap to automate once the session format is documented.

**6. The pages check — the state page carries the pickup, and nothing else.**
Catches a state page that grew a second life: stale blocks, closed threads still reading as current, the pickup buried under history. *By hand:* read the state page once a week and cut what is settled; a closed thread leaves the record. *Status:* later.

**7. The map check — everything is named in the map.**
Catches a file or tool that exists and is functionally invisible, because no page names it. *By hand:* when a new file lands, write it into the map the same day — and check, now and then, that every path the map names still resolves. *Status:* later.

## The out-the-door order

The first two automations are named above: **the receipts audit** and **the drift register**. They are the two checks we found no shipped equivalent for — the field's survey reads mechanisms and benchmarks, not practitioner counters. They are the pair that turns the loop from a discipline into a reading. The rest follow as their public versions are built and tested — the catalog does not wait on them, and neither does a reader who wants to run the checks by hand tonight.

## For the agent — the catalog, run by hand

```text
at the close, in this order:
  1. the self-test — did it pass, and what did it print?
  2. the claims — which can you attach a receipt to, and which are assertions?
  3. the repeat — name one sentence you have written twice this week
  4. the pages — is the state page still the pickup, and nothing else?
```

Every check here is small enough to run in a minute, which is the only reason it gets run.
