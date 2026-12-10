# Cross-Session Context Keepsake

![ci](https://github.com/Toxx-dev/cross-session-keepsake/actions/workflows/ci.yml/badge.svg)

**The handbook for running an AI agent across sessions — the loop that makes memory work.** Not a framework, not a product. Eleven notes and a self-test that checks the guide against itself. From [Breath Mark](https://breathmark.team).

This is everything for running a cross-session system one particular way: the rituals, the file structure they land on, the failures that shaped both, the wins that survived, the approach behind all of it — and the honest comparison against what the field recommends, with the receipts cited. Written for humans and agents, page by page, each page a single sitting.

The core: an agent that runs for weeks is not built from a bigger context window. It is built from five small rituals, repeated every session:

1. **Boot** — sync, read the state file, run the checks, act. [note 1](01-boot.md)
2. **Close** — write the hand-off: state, decisions, the next action. [note 2](02-close.md)
3. **Pickup** — the Next line, written as an instruction a stranger could fire on. [note 3](03-pickup.md)
4. **Checks** — every claim gets a receipt; the smallest object that could prove it false. [note 4](04-checks.md)
5. **The seam** — the close leaves a PR; the next session reads the card, and nothing merges on silence. [note 5](05-the-seam.md)

The rest of the system:

- **[The files](06-the-files.md)** — the structure under the rituals: one state page, the decision log, the failure ledger, the receipts, the archive — ten principles, each with the why that survived testing.
- **[Failures](07-failures.md)** — the four that broke first, then eleven recognition shapes: how a session goes wrong, how to catch it, what to do. The ledger is why the rules exist.
- **[Wins](08-wins.md)** — the other side of the same ledger: what worked, and why. Every win is a failure that was caught once, named, and made impossible to repeat silently.
- **[The approach](09-the-approach.md)** — the disposition behind the mechanics: nothing aversive, ever; research before build; falsify before trust; every step, and why.
- **[The field](10-the-field.md)** — where this loop sits in the industry, with the receipts: what the field recommends (this loop, mostly), what it does better (the enforcement layer — the adoptions, named), what it lacks (the wins), and the open questions nobody has settled.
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
check.mjs — 12 page(s) to read
  ok  README names the guide's shape (Eleven notes)
  ok  version agrees: README 0.1.0 = package.json 0.1.0
  ok  README links note 01-boot.md
  ok  README links note 02-close.md
  ok  README links note 03-pickup.md
  ok  README links note 04-checks.md
  ok  README links note 05-the-seam.md
  ok  README links note 06-the-files.md
  ok  README links note 07-failures.md
  ok  README links note 08-wins.md
  ok  README links note 09-the-approach.md
  ok  README links note 10-the-field.md
  ok  README links note 11-the-checks.md
  ok  external https://breathmark.team answers 200
  ok  external https://github.com/Toxx-dev answers 200
PASS — the guide checks out against itself.
```

Every citation in [the field note](10-the-field.md) is checked the same way — each source answers or is named. (The fuller listing is the check's own; the shape above is what a clean run looks like.)

`check.mjs` is the guide's self-test: every link in the notes resolves, and every claim in this README maps to a file that exists. It needs Node 18+ and nothing else. `--help` prints its own page; `--version` prints the guide's version. Exit codes: `0` pass · `1` a check failed · `2` usage error.

## Getting it

- **Clone and read** — the notes are plain markdown; they read in any editor, on any machine.
- **Read it on GitHub** — every note renders as a page; the guide is eleven pages and this README.

There is no package to install: this is a document, not a library. The only thing that runs is the self-test.

## What it does not do

- It does not ship a memory framework or a database. The memory *is* the files.
- It does not prescribe an agent platform or a model. The loop is the same on any of them.
- It does not automate the rituals. The point is that a person and an agent can read the same page and agree on what the ritual is. Tools that check parts of the loop are small and separate; the guide is the agreement.

## The version

`0.1.0` — the first numbered release. The number is a claim of accountability, not trust: the interface here is the page, and the page may still move.

## Languages

The guide is written in English; the summary travels. Each block below says the same thing in its own language, and the name stays Roman because that is how it travels.

### 中文

《Cross-Session Context Keepsake》是一份关于跨会话运行 AI 代理的实践手册：启动、收尾、接力、校验、缝合——五个节奏构成一个循环，其下是文件结构、失败账本、成果账本、方法论、业界对照与校验目录六章。不是框架，不是产品。每一页都写了两半：给人类读的平实说明，和给代理执行的确切仪式。附带自检脚本（`node check.mjs`）：笔记里的每个链接都真实可达，README 里的每个声明都对应一个存在的文件。

### 日本語

「Cross-Session Context Keepsake」は、セッションをまたいでAIエージェントを運用するための実践ハンドブック。ブート・クローズ・ピックアップ・チェック・シームの5つの拍が一つのループをなし、その下にファイル構造・失敗の台帳・成功の台帳・方法論・業界との比較・チェックのカタログの6章が続く。フレームワークでも製品でもない。各ノートは二つの半分で書かれている——人間のための平易な説明と、エージェントがそのまま実行できる儀式。自己テスト（`node check.mjs`）が同梱され、ノートのリンクとREADMEの主張をファイルに対して検証する。

### 한국어

《Cross-Session Context Keepsake》는 세션을 넘어 AI 에이전트를 운영하기 위한 실용 핸드북입니다. 부트 · 클로즈 · 픽업 · 체크 · 심의 — 다섯 박자가 하나의 루프를 이루고, 그 아래에 파일 구조 · 실패 원장 · 성과 원장 · 방법론 · 업계 비교 · 체크 카탈로그 여섯 장이 이어집니다. 프레임워크도 제품도 아닙니다. 각 노트는 두 겹으로 쓰여 있습니다 — 사람을 위한 평이한 설명과, 에이전트가 그대로 실행할 수 있는 의례. 자체 테스트(`node check.mjs`)가 함께 제공되어 노트의 링크와 README의 주장을 파일 단위로 검증합니다.

## Credits

Written and maintained by [Toxx](https://github.com/Toxx-dev), from [Breath Mark](https://breathmark.team). The guide is the method; the instance it comes from stays private on purpose.

## License

MIT — see [LICENSE](LICENSE).
