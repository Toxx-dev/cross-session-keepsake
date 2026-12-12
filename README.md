# Cross-Session Context Keepsake

[![ci](https://github.com/Toxx-dev/cross-session-keepsake/actions/workflows/ci.yml/badge.svg)](https://github.com/Toxx-dev/cross-session-keepsake/actions/workflows/ci.yml)

**The handbook for running an AI agent across sessions — the loop that makes memory work in every session we run.** Not a framework, not a product. Eleven notes, a ten-minute start, four templates, an example session you can read start to finish, a self-test that checks the guide against itself, and the first two of its checks shipped as runnable tools — the receipts audit and the drift register. From [Breath Mark](https://breathmark.team).

This is how to run a cross-session system one particular way: the rituals, the file structure they land on, the failures that shaped both, the wins that survived, the approach behind all of it — and where each piece came from, with the receipts. Written for humans and agents, page by page, each page a single sitting.

The core: an agent that runs for weeks is not built from a bigger context window. It is built from five small rituals, repeated every session:

1. **Boot** — sync, read the state file, run the checks, act. [note 1](01-boot.md)
2. **Close** — write the hand-off: state, decisions, the next action. [note 2](02-close.md)
3. **Pickup** — the Next line, written as an instruction a stranger could fire on. [note 3](03-pickup.md)
4. **Checks** — every claim gets a receipt; the smallest object that could prove it false. [note 4](04-checks.md)
5. **The seam** — the close leaves a PR; the next session reads the card, and nothing merges on silence. [note 5](05-the-seam.md)

The rest of the system:

- **[Start here — the loop in ten minutes](START.md)**, and **[the templates](templates/)** — `STATE.md`, `LOG.md`, `FAILURES.md` and `CARD.md`, ready to copy into your own repo.
- **[The example](examples/one-session/)** — one small project followed from a boot through its close, its card, its merge, and the next boot: the real files, annotated line by line, and the change's diff read back against them by the self-test.
- **[The files](06-the-files.md)** — the structure under the rituals: one state page, the decision log, the failure ledger, the receipts, the archive — ten principles, each with the why that survived testing.
- **[Failures](07-failures.md)** — eleven recognition shapes: how a session goes wrong, how to catch it, what to do. The ledger is why the rules exist.
- **[Wins](08-wins.md)** — the other side of the same ledger: what worked, and why. Every win is a failure that was caught once, named, and made impossible to repeat silently.
- **[The approach](09-the-approach.md)** — the disposition behind the mechanics: nothing aversive, ever; research before build; falsify before trust; every step, and why.
- **[The field](10-the-field.md)** — where this loop sits: the field's own recommendations it follows, the sharpenings and their evidence, where we went looking and what we built when the answer was about a different question, and the next layer the field adds.
- **[The checks](11-the-checks.md)** — the catalog: seven checks named, what each catches, how to run it by hand tonight, and the two that automate first.

The loop: boot reads what the close wrote; the close leaves the PR the seam reviews; the seam lands on the human's word; the pickup names the next move. One page of state, read first and written last.

## The first screen

```
git clone https://github.com/Toxx-dev/cross-session-keepsake.git
cd cross-session-keepsake
node check.mjs
```

It prints:

```
check.mjs — 13 page(s) to read
  ok  the shape: the README says "Eleven notes", and 11 note(s) are on disk
  ok  the version: the README says 0.1.0, package.json says 0.1.0
  ok  the links: 45 local link(s) across 25 page(s), 0 broken
  ok  01-boot.md: says "four things" and lists 4
  ok  06-the-files.md: says "Ten principles" and lists 10
  ok  07-failures.md: says "Eleven shapes" and lists 11
  ok  10-the-field.md: says "Five things" and lists 5
  ok  the titles: 11 note(s) carry their own number
  ok  the halves: 11 of 11 note(s) carry a "For the agent" section
  ok  the templates: 4 named file(s), 4 on disk — all carry the shape
  ok  external https://adr.github.io answers 200
  ok  external https://arxiv.org/abs/2603.07670 answers 200
  ok  external https://breathmark.team answers 200
  ok  external https://code.claude.com/docs/en/best-practices answers 200
  ok  external https://code.claude.com/docs/en/memory answers 200
  ok  external https://docs.cline.bot/best-practices/memory-bank answers 200
  ok  external https://docs.langchain.com/oss/python/langgraph/persistence answers 200
  ok  external https://docs.mem0.ai/core-concepts/how-it-works answers 200
  ok  external https://doi.org/10.5281/zenodo.23632879 refuses the probe (403) — named, not counted
  ok  external https://github.com/Toxx-dev answers 200
  ok  external https://github.com/Toxx-dev/cross-session-keepsake/actions/workflows/ci.yml/badge.svg answers 200
  ok  external https://google.github.io/eng-practices/review/reviewer/looking-for.html answers 200
  ok  external https://icml.cc/virtual/2026/77881 answers 200
  ok  external https://pypi.org/project/donediff/ answers 200
  ok  external https://pypi.org/project/verity-evidence/ answers 200
  ok  external https://sre.google/sre-book/postmortem-culture/ answers 200
  ok  external https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents answers 200
  ok  external https://www.getzep.com/research/ answers 200
  ok  external https://www.letta.com/blog/agent-memory/ refuses the probe (403) — named, not counted
  ok  the example: 8 file(s) under files/, 8 named in the annotation
  ok  the example's annotation: every line of 8 file(s) is quoted, in order
  ok  the example's pickup: Next and For are both present, and every file the Next names exists
  ok  the example's card: the claim names 3 file(s), 0 absent · 3/3 sections · the question is asked
  ok  the example's ledger: 4/4 row fields · 2 dated log entries, newest first
  ok  the example's diff: 22 changed line(s), each read back against the file it names
  ok  the example's run: the pasted output is the command's own (3 line(s))
  ok  the catalog: 11/11 shape(s) carry a specimen
  ok  the tools: 39 checks across 2 self-test(s) — planted faults caught in both
  ok  the tools' demo: 2/2 pasted block(s) are the commands' own
PASS — the guide checks out against itself.
```

`check.mjs` is the guide's self-test, and every line above is a check that can fail — or a refusal printed as a refusal, which is Letta's 403 above: the note count this README states is the count on disk, the version it states is the one in `package.json`, every local link resolves, every page that names its own list has that many items in it, each note's title number matches its filename, every note carries its "For the agent" half, the copy-me templates still carry their shape, and every cited source answers — or is named with its URL when it does not, as Letta's does above. The example session is checked the same way, against the disk rather than against itself: every file under `examples/one-session/files/` is named in its annotation and quotes every one of its lines in order, both pickups name a file that exists, the card's claim names files that are there and asks a real question, the failure row carries its four fields, and every line of the change's diff reads back against the file it changes. The last check runs both tools' own self-tests, so the shipped tools are proven on this machine, not assumed. It needs Node 18+ and git — the tools settle hash claims with it, and their self-tests use it too. `--help` prints its own page; `--version` prints the guide's version. Exit codes: `0` pass · `1` a check failed · `2` usage error.

The block above is checked as well. `node first-screen.mjs` runs the self-test and compares its output to that block line by line, comparing the external probes by URL alone so a host's weather is never a failure. It exists because the block had already drifted once by the time this was written — linking the badge added a probe and nothing noticed — and a first screen a reader is asked to trust should be checked like everything else here.

## The tools

Two of the catalog's checks run: **the receipts audit** (`receipts.mjs`) and **the drift register** (`drift.mjs`). Both read the same session format — one JSON object per line, `{"seq": 2, "role": "assistant", "text": "…"}` — and the same config; `ctx` is optional, and the drift register reads the prompt size from it when it is there. A runnable demo lives in [the tools' demo](examples/receipts-and-drift/) — two sessions, a config, and the output you should see.

```bash
cp keepsake.config.example.json keepsake.config.json       # point it at your repos, your log and your sessions

node receipts.mjs --series                                 # the claims: every session, and the trend
node receipts.mjs --session sessions/2026-12-08.jsonl      # one session

node drift.mjs                                             # the repeats: every session, and the curve
node drift.mjs --session sessions/2026-12-08.jsonl         # one session, sentence by sentence

node receipts.mjs --self-test && node drift.mjs --self-test   # planted faults, run for real
```

The config's keys are spelled out in [`keepsake.config.example.json`](keepsake.config.example.json): `sessions` (the folder of JSONL, with filename prefixes to leave off the curve), `drift` (the sentence floor and the rate), and the receipts audit's `repos`, `registers`, `notes` and `origin`.

**The bench.** A self-test is only worth what it catches, so the repo ships the test of the tests: `node bench/mutate.mjs` injects one plausible bug at a time into a copy of each tool and fails if the tool's own self-test still passes. The mutations sit on the boundaries — a digit cap, a separator, the sentence floor, the gap window — and a mutation whose target has moved fails as stale rather than passing quietly. One boundary is the machine's rather than the code's: a case mismatch is only visible where paths ignore case, so the bench names that mutation *not applicable* on a case-sensitive filesystem instead of counting a capture it cannot see — and CI runs Linux and Windows, so it is caught where it can be shown.

**The receipts audit** settles the claims that name an object — a hash, a count, a log entry — and keeps one refusal: a point-in-time claim ("the tree is clean") is reported and never counted, because this reads the tree now. A claim about an object no configured repo holds fails, and its line says why — a hash in a repo the config forgot reads exactly like a false claim, so the tool names the ambiguity instead of guessing which it is. A failure is a reading, not a verdict on the work.

**The drift register** measures repetition: a sentence of 40+ characters seen before is a duplicate, and the rate is the share of speech units that repeated. It keeps two shapes apart — a repeat far apart is **reference** (old context resurfacing), a repeat close together is **re-issue** (the same instruction said twice, which is process, not drift) — and reads the ceiling and the onset off your own sessions. A session whose speech never clears the floor reads **unmeasured**, not clean: its rate is 0 because nothing was counted, which is not the same as nothing repeating. The per-session detail names which sentences repeated, whose they were, and what shape they are. The method is the paper's: *Nothing Stayed Fog* ([10.5281/zenodo.23632879](https://doi.org/10.5281/zenodo.23632879)) — the stores stay private; the method doesn't.

Exit `0` is a reading, flat or not; `2` is a usage or config error; a self-test exits `1` when its planted faults stop being caught. Per-session claim audits exist ([donediff](https://pypi.org/project/donediff/), [verity-evidence](https://pypi.org/project/verity-evidence/)); what the receipts audit adds is the series — the same kind failing across sessions is a kink worth asking about.

## Getting it

- **Clone and read** — the notes are plain markdown; they read in any editor, on any machine.
- **Read it on GitHub** — every note renders as a page; the guide is eleven notes, this README and START.

There is no package to install: this is a document, not a library. The things that run are the self-test, the two tools, and the example's little counter.

## What it does not do

- It does not ship a memory framework or a database. The memory *is* the files.
- It does not prescribe an agent platform or a model. The loop is the same on any of them.
- It does not automate the rituals. The point is that a person and an agent can read the same page and agree on what the ritual is. Tools that check parts of the loop are small and separate; the guide is the agreement.

## The version

`0.1.0` — the first release, and the number the guide holds while its set is still being built: the notes carry what is in it now, and the release is re-cut as the artifact grows rather than renumbered for each pass. Once the set is finished and the work moves on, the next change cuts the next number. The number is a claim of accountability, not trust: the interface here is the page, and the page may still move.

## Languages

The guide is written in English; the summary travels. Each block below says the same thing in its own language — each read back into English by a reader who did not see the source, and corrected where it drifted — and the name stays Roman because that is how it travels.

### 中文

《Cross-Session Context Keepsake》是一份关于跨会话运行 AI 智能体的实践手册：启动、收尾、接力、校验、接缝——五个节拍构成一个循环，其下是文件结构、失败账本、战绩账本、工作方法、同类对照与校验清单六章。不是框架，不是产品。每篇笔记都分为两部分：给人读的平实说明，和给智能体执行的确切仪式。随附自检（`node check.mjs`），用于核验笔记中的链接，以及 README 中的声明是否与文件相符。其中两项校验以工具形式运行：`receipts.mjs`（凭据审计）与 `drift.mjs`（漂移登记簿）。

### 日本語

「Cross-Session Context Keepsake」は、セッションをまたいでAIエージェントを運用するための実践ハンドブック。ブート・クローズ・ピックアップ・チェック・シームの5つの拍が一つのループをなし、その下にファイル構造・失敗の台帳・成功の台帳・アプローチ・同分野との比較・チェックのカタログの6章が続く。フレームワークでも製品でもない。各ノートは二つの部分に分かれて書かれている——人間のための平易な説明と、エージェントがそのまま実行できる儀式。セルフテスト（`node check.mjs`）が同梱され、ノートのリンクとREADMEの主張を実際のファイルと突き合わせて検証する。そのうち二つのチェックはツールとして動作する——`receipts.mjs`（証跡監査）と `drift.mjs`（ドリフト登録簿）。

### 한국어

《Cross-Session Context Keepsake》는 세션을 넘나들며 AI 에이전트를 운영하기 위한 실용 핸드북입니다. 부트 · 클로즈 · 픽업 · 체크 · 솔기 — 다섯 박자가 하나의 루프를 이루고, 그 아래에 파일 구조 · 실패 원장 · 성과 원장 · 접근법 · 같은 분야와의 비교 · 체크 카탈로그 여섯 장이 이어집니다. 프레임워크도 제품도 아닙니다. 각 노트는 두 부분으로 쓰여 있습니다 — 사람을 위한 평이한 설명과, 에이전트가 그대로 실행할 수 있는 의례. 자체 테스트(`node check.mjs`)가 함께 제공되어 노트의 링크와 README의 주장을 실제 파일과 대조해 검증합니다. 그중 두 체크는 도구로 실행됩니다 — `receipts.mjs`(증빙 감사)와 `drift.mjs`(드리프트 등록부).

## Credits

Written and maintained by [Toxx](https://github.com/Toxx-dev), from [Breath Mark](https://breathmark.team). The guide is the method; the instance it comes from stays private on purpose.

## License

MIT — see [LICENSE](LICENSE).
