# 11 · The checks — the catalog

The loop runs on checks. This page is the catalog: each check, what it catches, how to run it by hand today, and its automation status. The automations are released over time — three have shipped now: two as tools in their own repos, one that runs here in the tree. The rest follow, or are pointed at something that already exists, and the order is named below.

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

*Status:* **shipped, in its own repo** — [receipts](https://github.com/Toxx-dev/receipts): `receipts` reads the newest session, `--session <file>` one session, `--series` every session and the trend, `--self-test` its own planted faults. It reads a session export in the documented format — one JSON object per line, `role` and `text` — and a `receipts.config.json` that declares the repos, the registers, the notes and the session folder; the repo carries `receipts.config.example.json` to copy, and a demo that runs on the first paste. A point-in-time claim ("the tree is clean") is refused and reported, never counted: this reads the tree now, and a check that cannot read zero gets switched off.

**3. The drift register — the repeat signal.**
Catches a session repeating itself: duplicate sentences *within* a session, split by whose they are, the first duplicate's position read as the onset, and the ceiling and the onset read off the cross-session curve rather than a number from the internet. *By hand:* flatten your session files into sentences and count them.

```bash
cat sessions/*.md | tr '.\n' '\n\n' | sed 's/^[[:space:]]*//' \
  | sort | uniq -c | sort -rn | head -20
```

Anything near the top is a candidate; a sentence that appears twice inside one session is the onset rather than a habit. *Status:* **shipped, in its own repo** — [drift](https://github.com/Toxx-dev/drift): `drift` reads every session and the curve, `--session <file>` one session sentence by sentence, `--self-test` its planted repeats. The rule: a sentence of 40+ characters seen before is a duplicate; a repeat far apart is **reference** (old context resurfacing), a repeat close together is **re-issue** (the same instruction said twice — kept off the curve, and named); a session whose speech never clears the floor reads **unmeasured**, not clean, because a rate of 0 from nothing counted is not a tidy session; the ceiling and the onset are read off your own sessions, never a number from the internet. The method is the paper's — *Nothing Stayed Fog* ([10.5281/zenodo.23632879](https://doi.org/10.5281/zenodo.23632879)): the stores stay private; the method doesn't.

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

**6. The pages check — the state page, what it owes, and what it has struck.**
Catches a state page that grew a second life: stale blocks, closed threads still reading as current, the pickup buried under history — and what a record carries silently: an owed line that waits on nothing, so it pings every session and is never closed, and a name that was retired while the page still sells it as live. *By hand:* measure the page, list what it owes, and grep for every name you have struck.

```bash
wc -c STATE.md                      # the ceiling you set for yourself
grep -n '^## ' STATE.md             # three headings, not nine
grep -nE '^\s*[-*] ' STATE.md       # every open line, and what each one waits on
```

*Status:* **shipped** — [record-doctor.mjs](record-doctor.mjs) in this tree. Four readings — `state`, `arcs`, `owed`, `retired` — over a record whose pages a `record-doctor.config.json` names: the state page holds the three headings and a step with its aim under your ceiling; the state page is as new as the log's own newest entry, and the log reads newest-first; every open item carries a gate phrase and a filed date; every name you declare struck carries a verdict in the record, and a successor it names exists. `node record-doctor.mjs --root <a record>` reads one, `--json` gives the readings as data, and `--self-test` proves each reading fires on its own planted fault. `examples/record-doctor/` carries two records — one clean, one with exactly one fault per reading — and the guide's self-test runs both, because a demo that can only pass is a demo nobody can trust.

**7. The map check — everything is named in the map.**
Catches a file or tool that exists and is functionally invisible because no page names it — and, in the other direction, a map that names a path which has moved. *By hand:* ask the disk about every path the map names.

```bash
for p in $(grep -oE '`[^`]+\.(md|mjs|js|py|sh|json)`' MAP.md | tr -d '`'); do
  [ -e "$p" ] || echo "missing: $p"
done
```

*Status:* later.

## The out-the-door order

The first three automations are named above: **the receipts audit**, **the drift register**, and **the record doctor** — the first two in their own repos, the third here in the tree, because it reads files and asks nothing of the network. Per-session claim audits do exist — [donediff](https://pypi.org/project/donediff/) and [verity-evidence](https://pypi.org/project/verity-evidence/), both November 2026, settle one session's claims against the objects they name — so the receipts audit's claim is narrower and its own: the series. The same kind failing across sessions is a kink, read from your own record rather than a benchmark, and a claim the config cannot settle is named as the config's gap instead of guessed around. The drift register is the duplicate signal over sessions, with its ceiling taken from your own curve. The record doctor is the pages side of the same idea — four readings over a record's own files, each one a claim about a page checked against another page. Together they turn the loop from a discipline into a reading. The rest follow as their public versions are built and tested — the catalog does not wait on them, and neither does a reader who wants to run the checks by hand tonight.

## For the agent — the catalog, run by hand

```text
at the close, in this order:
  1. the self-test — did it pass, and what did it print?
  2. the claims — which can you attach a receipt to, and which are assertions?
  3. the repeat — name one sentence you have written twice this week
  4. the pages — is the state page still the pickup, and nothing else?
  5. the record — run the doctor over it, and fix what it names
```

Every check here is small enough to run in a minute, which is the only reason it gets run.
