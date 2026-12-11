# 11 · The checks — the catalog

The loop runs on checks. This page is the catalog: each check, what it catches, how to run it by hand today, and its automation status. The automations are released over time — the catalog ships now, the tools follow, and the order is named below.

The rule that governs the whole catalog: **a check that takes one second gets run; a check that takes ten minutes gets trusted instead.** So every automation is small on purpose, and the by-hand column stays honest.

## The checks

**1. The self-test — links resolve, claims map to files.**
Catches a record that points at files which do not exist, versions that disagree, and counts that no longer match the thing they count. *By hand:* run whatever your project already calls its test, and keep the tail of the output.

```bash
node check.mjs          # this guide's own
npm test                # yours, whatever it is called — keep what it printed
```

*Status:* **shipped** — `check.mjs` in this repo, run as the first screen.

**2. The receipts audit — the claims counter.**
Catches "done" that means "the edit looked right": the machine-settleable claims — a hash, a file, a length, a count — verified or failed, with the failures tallied as a drift reading, never a scold. *By hand:* take your last close, and settle the claims that name an object.

```bash
git log --oneline -1                # the hash you claimed is the hash that landed
git status --porcelain | wc -l      # "clean" is 0, not "feels clean"
ls path/to/folder | wc -l           # "N files" is a number you can go and read
```

*Status:* **automate first** — the flag list is short and this one heads it.

**3. The drift register — the repeat signal.**
Catches a session repeating itself: duplicate sentences across sessions, split by whose they are, the first duplicate's position read as the onset, and a ceiling taken from your own curve rather than a number from the internet. *By hand:* flatten your session files into sentences and count them.

```bash
cat sessions/*.md | tr '.\n' '\n\n' | sed 's/^[[:space:]]*//' \
  | sort | uniq -c | sort -rn | head -20
```

Anything near the top is a candidate; a sentence that appears twice inside one session is the onset rather than a habit. *Status:* **automate first** — with the receipts audit, the two tools that go out the gate.

**4. The leak scan — secrets out of the tree.**
Catches a key, a token, a credential-shaped string before it is committed. *By hand:* a scanner, plus a grep for the shapes a scanner misses in prose.

```bash
gitleaks detect --no-git            # or: trufflehog filesystem .
grep -rnE '(api[_-]?key|secret|token|password)[[:space:]]*[:=]' --include='*.md' --include='*.json' .
```

*Status:* **pointed, not rebuilt** — a public scanner already exists for exactly this; run it before every push rather than writing a new one.

**5. The boot check — did the session open on the reading?**
Catches a session that opened on the work without a word: the first message should name where things stand, what the checks said, and the next action. *By hand:* read the first message of your last session.

```bash
head -20 sessions/<the newest one>
```

Ask it three questions: does it name the state, does it name what the checks said, does it name the next action? A "no" in any of the three is the finding. *Status:* later — cheap to automate once the session format is documented.

**6. The pages check — the state page carries the pickup, and nothing else.**
Catches a state page that grew a second life: stale blocks, closed threads still reading as current, the pickup buried under history. *By hand:* measure it, and cut what is settled.

```bash
wc -c STATE.md                      # the ceiling you set for yourself
grep -n '^## ' STATE.md             # three headings, not nine
```

*Status:* later.

**7. The map check — everything is named in the map.**
Catches a file or tool that exists and is functionally invisible because no page names it — and, in the other direction, a map that names a path which has moved. *By hand:* ask the disk about every path the map names.

```bash
for p in $(grep -oE '`[^`]+\.(md|mjs|js|py|sh|json)`' MAP.md | tr -d '`'); do
  [ -e "$p" ] || echo "missing: $p"
done
```

*Status:* later.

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
