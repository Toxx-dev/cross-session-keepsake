# Cross-Session Context Keepsake

[![ci](https://github.com/Toxx-dev/cross-session-keepsake/actions/workflows/ci.yml/badge.svg)](https://github.com/Toxx-dev/cross-session-keepsake/actions/workflows/ci.yml)

**The handbook for running an AI agent across sessions — the loop that makes memory work in every session we run.** Not a framework, not a product. Eleven notes, a ten-minute start, four templates, an example session you can read start to finish, a self-test that checks the guide against itself, and the first two of its checks shipped as runnable tools — the receipts audit and the drift register, with the record doctor running here in the tree. From [Breath Mark](https://breathmark.team).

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
- **[The checks](11-the-checks.md)** — the catalog: seven checks named, what each catches, how to run it by hand tonight, and the three that now run.

The loop: boot reads what the close wrote; the close leaves the PR the seam reviews; the seam lands on the human's word; the pickup names the next move. One page of state, read first and written last.

## The words

- **boot** — the read before acting: sync, the state page whole, the check.
- **close** — the write after the work: state, dated log entry, failure row, the hand-off.
- **pickup** — the `Next:` line and its `For:` — a step a stranger could fire.
- **receipt** — the smallest object that could prove the claim false: the output, the hash, the file.
- **the seam** — the close leaves the work as a PR; the next session reads the card.
- **card** — the PR flattened: the claim, the diff, the one file to read first, the question.
- **the word** — the human's go-ahead, never the checks passing. Nothing merges on silence.
- **arcs · owed · retired** — the record doctor's readings: is the state page as new as the log, does every open item carry a gate and a filed date, does every struck name carry a verdict.
- **the two chairs** — the session that wrote the work brings the disk, the human brings the want; the card is read by both.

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
  ok  the version: the README says 0.1.1, package.json says 0.1.1
  ok  the links: 44 local link(s) across 25 page(s), 0 broken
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
  ok  external https://github.com/Toxx-dev/drift answers 200
  ok  external https://github.com/Toxx-dev/receipts answers 200
  ok  external https://github.com/entertheyaand answers 200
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
  ok  the record doctor: the clean demo reads clean
  ok  the record doctor: the rotten demo fails on all four readings, exactly four findings
  ok  the record doctor: the worked example reads clean
  ok  the record doctor: its own version is 0.1.1, the manifest's
  ok  the record doctor: --init wrote one and refused to replace it
PASS — the guide checks out against itself.
```

`check.mjs` is the guide's self-test, and every line above is a check that can fail — or a refusal printed as a refusal, which is Letta's 403 above: the note count this README states is the count on disk, the version it states is the one in `package.json`, every local link resolves, every page that names its own list has that many items in it, each note's title number matches its filename, every note carries its "For the agent" half, the copy-me templates still carry their shape, and every cited source answers — or is named with its URL when it does not, as Letta's does above. The example session is checked the same way, against the disk rather than against itself: every file under `examples/one-session/files/` is named in its annotation and quotes every one of its lines in order, both pickups name a file that exists, the card's claim names files that are there and asks a real question, the failure row carries its four fields, every line of the change's diff reads back against the file it changes, and the record doctor is run on both of its demo records — the clean one that must stay silent, the rotten one that must fail on all four of its readings — and on the worked example, which must read clean. It needs Node 18+ and nothing else. `--help` prints its own page; `--version` prints the guide's version. Exit codes: `0` pass · `1` a check failed · `2` usage error.

The block above is checked as well. `node first-screen.mjs` runs the self-test and compares its output to that block line by line, comparing the external probes by URL alone so a host's weather is never a failure. It exists because the block had already drifted once by the time this was written — linking the badge added a probe and nothing noticed — and a first screen a reader is asked to trust should be checked like everything else here.

## The tools

Two of the catalog's checks run — and each lives in its own repo now, with its own config, its own demo, its own self-test and its own bench:

- **[receipts](https://github.com/Toxx-dev/receipts)** — the claims audit: which of a session's claims could not be backed, and whether that number is rising across sessions. A point-in-time claim (*"the tree is clean"*) is reported and never counted, because it reads the tree now. A failure is a reading, not a verdict on the work.
- **[drift](https://github.com/Toxx-dev/drift)** — the repeat register: how much of a session repeats itself, where the repeating started, and the ceiling read off your own sessions. It keeps **reference** (old context resurfacing) apart from **re-issue** (the same instruction said twice), and refuses to call a session clean when nothing was counted.

Both read the same session format — one JSON object per line, `{"seq": 2, "role": "assistant", "text": "…"}` — and both ship a runnable demo so the first command works on the first paste. The method behind the register is the paper's: *Nothing Stayed Fog* ([10.5281/zenodo.23632879](https://doi.org/10.5281/zenodo.23632879)) — the stores stay private; the method doesn't.

The third runs here, in this tree, because it reads files and asks nothing of the network:

- **[record-doctor.mjs](record-doctor.mjs)** — the pages check the catalog promised, in four readings: the state page is the pickup and nothing else, it is as new as the log's own newest entry, every open item carries a gate and a filed date, and every name you have declared struck carries a verdict. `node record-doctor.mjs --root <a record>` reads one against a `record-doctor.config.json` you copy from the example; `--json` gives the readings as data; `--self-test` proves each reading fires on its own planted fault. `examples/record-doctor/` holds two records — one clean, one with exactly one fault per reading — so a reader can watch it fail before trusting it to pass. The example config ships with an empty `retired` list because a new project has struck nothing yet; the demo's config shows the shape of an entry when you have.

[The catalog](11-the-checks.md) names all seven checks, what each catches, and how to run the one you need by hand tonight.


## Getting it

- **Clone and read** — the notes are plain markdown; they read in any editor, on any machine.
- **Read it on GitHub** — every note renders as a page; the guide is eleven notes, this README and START.

- **Install the check, not the guide** — `record-doctor` installs as a command, so you can read your own project without cloning anything:

```bash
npm install -g github:Toxx-dev/cross-session-keepsake
cd path/to/your/project
record-doctor --init            # writes record-doctor.config.json — name your pages in it
record-doctor --root .          # then read them: exit 0 clean · 1 findings · 2 usage
```

The guide is not a library and installs nothing else — the command is the pages check, and reading still means the notes. What runs here is the self-test, the first-screen check, the record doctor, the two tools in their own repos, and the example's little counter.

## What it does not do

- It does not ship a memory framework or a database. The memory *is* the files.
- It does not prescribe an agent platform or a model. The loop is the same on any of them.
- It does not automate the rituals. The point is that a person and an agent can read the same page and agree on what the ritual is. Tools that check parts of the loop are small and separate; the guide is the agreement.

## The version

`0.1.1` — a patch, and the first release cut after the launch: the fixes this guide's own review asked for. The record doctor reads a prose date written `Updated:` with a colon, refuses a flag with no value instead of reading `.`, and finds its Open and Next headings by name; the self-test runs the doctor on the worked example and stops blaming a link for a machine with no network; CI asks the web on a schedule instead of every PR. Nothing here is a new surface, so no minor. The number is a claim of accountability, not trust: the interface here is the page, and the page may still move.

## Languages

The guide is written in English; the summary travels. Each block below says the same thing in its own language — each read back into English by a reader who did not see the source, and corrected where it drifted — and the name stays Roman because that is how it travels.

### 中文

《Cross-Session Context Keepsake》是一份关于跨会话运行 AI 智能体的实践手册：启动、收尾、接力、校验、接缝——五个节拍构成一个循环，其下是文件结构、失败账本、战绩账本、工作方法、同类对照与校验清单六章。不是框架，不是产品。全册十一篇笔记，一份十分钟的起点，四个模板，一个可以从头读到尾的示例会话，以及一个检查手册自身是否自洽的自检脚本（`node check.mjs`）。每篇笔记分两部分：给人读的平实说明，和给智能体执行的确切仪式。其中两项校验已作为独立工具各自成库：`receipts`（凭据审计）与 `drift`（漂移登记簿）；第三项「记录医生」就在本仓库里运行（`node record-doctor.mjs`）。

### 日本語

「Cross-Session Context Keepsake」は、セッションをまたいでAIエージェントを運用するための実践ハンドブック。ブート・クローズ・ピックアップ・チェック・シームの5つの拍が一つのループをなし、その下にファイル構造・失敗の台帳・成功の台帳・アプローチ・同分野との比較・チェックのカタログの6章が続く。フレームワークでも製品でもない。全11篇のノート、10分で読める入門、4つのテンプレート、最初から最後まで読める1つの例示セッション、そしてガイド自身を検査するセルフテスト（`node check.mjs`）を備える。各ノートは二つの部分に分かれる——人間のための平易な説明と、エージェントがそのまま実行できる儀礼。このうち二つのチェックは独立したツールとしてそれぞれのリポジトリで動く——`receipts`（証跡監査）と `drift`（ドリフト登録簿）。三つ目はこのツリーの中にあり、`node record-doctor.mjs` で記録のページを読む記録医（record doctor）だ。

### 한국어

《Cross-Session Context Keepsake》는 세션을 넘나들며 AI 에이전트를 운영하기 위한 실용 핸드북입니다. 부트 · 클로즈 · 픽업 · 체크 · 솔기 — 다섯 박자가 하나의 루프를 이루고, 그 아래에 파일 구조 · 실패 원장 · 성과 원장 · 접근법 · 같은 분야와의 비교 · 체크 카탈로그 여섯 장이 이어집니다. 프레임워크도 제품도 아닙니다. 노트 열한 편, 10분짜리 시작 안내, 템플릿 네 개, 처음부터 끝까지 읽을 수 있는 예시 세션 하나, 그리고 가이드 자체를 검사하는 자가 테스트(`node check.mjs`)를 갖췄습니다. 각 노트는 두 부분으로 나뉩니다 — 사람을 위한 평이한 설명과, 에이전트가 그대로 실행할 수 있는 의례. 이 가운데 두 가지 검사는 각자의 저장소에서 도구로 돌아갑니다 — `receipts`(증빙 감사)와 `drift`(드리프트 등록부). 세 번째는 이 트리 안에서 실행되는 기록 의사(record doctor)로, `node record-doctor.mjs`로 기록의 페이지를 읽습니다.

## Credits

Written and maintained by [Toxx](https://github.com/Toxx-dev), from [Breath Mark](https://breathmark.team). The guide is the method; the instance it comes from stays private on purpose.

**Review by [Carrious](https://github.com/entertheyaand)** — written up by Keel (Claude) at their request, 2026-12-21, against `0.1.0` at `1b0474d`. It found the worked example failing its own record doctor, three disagreements in the starter kit, the three summaries naming tools that had left, "the green" reading as the checks passing, the offline and CI faults, and three quiet misses in the doctor. The fixes in `0.1.1` follow it.

## License

MIT — see [LICENSE](LICENSE).
