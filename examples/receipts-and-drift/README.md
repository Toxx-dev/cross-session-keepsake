# The tools, in two minutes

The guide ships two of its checks as runnable tools: the receipts audit (`receipts.mjs`) and the drift register (`drift.mjs`). This folder is the smallest thing that runs them — two sessions, a numbered log, a state page and a config — so the first command works on the first paste.

The sessions are the documented format: one JSON object per line, `role` and `text`, and `ctx` if the export carries the prompt size. The first is a clean close; the second is the same shape with one false claim and one sentence said twice — both planted on purpose so the tools have something to find.

## Run it

From the repo root:

```bash
node receipts.mjs --config examples/receipts-and-drift/keepsake.config.json \
  --session examples/receipts-and-drift/sessions/2026-12-03-planted.jsonl
```

It prints:

```text
receipts.mjs — claims are not receipts
  config  : examples\receipts-and-drift\keepsake.config.json
  session : sessions\2026-12-03-planted.jsonl
  claims found : 2
  COUNTER (failed) : 1

  count: sections    1 claimed, 0 failed
  entry exists       1 claimed, 1 failed

-- the ones that did not hold (each is a reason to ask why) --
  seq 2  [entry exists] said "Entry 9"  ->  not in any configured register (the log)

  a rising kind across sessions is a kink worth working. it does not say the work was bad.
```

The false claim is `Entry 9`: the log's newest entry is Entry 3, so the claim names nothing. The other claim — `[[STATE]] holds 3 sections` — holds. (Paths print in the platform's own separators; Linux shows `/`.)

The flat session beside it is the same tool reading a clean close, where the one point-in-time claim (`the tree is clean`) is reported and never counted:

```bash
node receipts.mjs --config examples/receipts-and-drift/keepsake.config.json \
  --session examples/receipts-and-drift/sessions/2026-12-02-flat.jsonl
```

The drift register reads both sessions and the curve:

```bash
node drift.mjs --config examples/receipts-and-drift/keepsake.config.json
```

```text
drift.mjs — the drift register (oldest first)
  config   : examples\receipts-and-drift\keepsake.config.json
  sessions : 2 read  ·  excluded : 0  ·  speech units : 40  ·  duplicated : 1  (2.50%)
  rule     : a sentence of 40+ chars seen before is a duplicate · drift above 1.0%
  size     : characters (ctx is not on every session — the curve reads one unit, consistently)

  session                    size  units  dup    rate   onset  shape
  2026-12-02-flat.jsonl        2k     20    0   0.00%      -  clean
  2026-12-03-planted.jsonl     2k     20    1   5.00%    23%  re-issue

  THE CURVE (included sessions only — the rigs would move it on purpose)
    ceiling : 2k — the largest that stayed at or under 1.0% (2026-12-02-flat.jsonl)
    onset   : none — no included session crossed the rate
    re-issue: 2026-12-03-planted.jsonl — over the rate, kept off the curve (the same instruction said twice)
    (a small series is a reading, not a verdict — run it over a week of closes)
```

The planted session repeated a sentence across two clauses, so the register calls it **re-issue** — the same thing said twice, which is process, not drift — and keeps it off the curve. The clean session is the ceiling; nothing crossed the rate as reference, so the onset is none.

## The config, in one screen

`sessions.dir` is the folder of JSONL, and `sessions.exclude` is a list of filename prefixes that fish for repeats on purpose (a rig — named, never silently dropped). `drift.sentenceChars` and `drift.rate` are the register's two constants. The receipts audit's keys: `repos` (every git repository a hash claim may live in), `registers` (files that number things — `claim` is the word the session uses, and the pattern's first group is the number), `notes` (the roots a `[[note]]` resolves against), and `origin` (the repo whose pushed state is settled). Every path resolves against this config file's own folder.

Exit codes: `0` is a reading, flat or not; `2` is a usage or config error; a self-test exits `1` when its planted faults stop being caught. `--help` prints the usage; `--version` prints the guide's version.
