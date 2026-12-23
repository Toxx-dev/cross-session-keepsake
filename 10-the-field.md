# 10 · The field — where this loop sits

The loop in this guide was researched before it was adopted, then sharpened and made this system's own. Every beat has a home in the field's own documentation, and this page names the homes so a reader can check each step against them. Where the guide sharpens the field's advice, the sharpening and its evidence are named — and where the field adds a layer that ritual alone does not provide, that layer is named too.

A note on the sources before the claims: vendor pages are vendor documentation, not neutral measurement. The 2026 survey cited here is a single-author preprint; the confabulation paper is an ICML 2026 workshop poster; and we found no controlled head-to-head study comparing one state page against a file bank or a retrieval store. Where a statement below rests on inference rather than measurement, it says so.

## The field recommends this loop

- **Read the state before acting** — Cline's Memory Bank: *"I MUST read ALL memory bank files at the start of EVERY task — this is not optional"* ([Memory Bank](https://docs.cline.bot/best-practices/memory-bank)); Claude Code machine-loads `CLAUDE.md` and a memory index every session ([memory docs](https://code.claude.com/docs/en/memory)).
- **Write the hand-off before stopping** — Cline keeps `activeContext.md` current, its most frequently updated file; Claude Code writes ongoing work and decisions automatically; Anthropic's unattended-run checklist demands the run know *"what done looks like"* and end in *"a person approving the merge"* ([best practices](https://code.claude.com/docs/en/best-practices)).
- **Claims need evidence** — Claude Code, near-verbatim: *"ask Claude for evidence: the command it ran and its output, or the screenshot. 'All tests pass' on its own tells you very little"* ([best practices](https://code.claude.com/docs/en/best-practices)).
- **A human approves the merge** — the field's own table asks *who has the last word*, sets *"Claude's summary of what it did"* beside *"branch protection, a person who approves the merge"* — the first non-deterministic, the second enforced by the harness — and, for *"anything else you can't take back"*, has *"a person approving"* ([best practices](https://code.claude.com/docs/en/best-practices)).
- **Failures logged, blameless, and reviewed** — SRE postmortems, and the field's own phrasing of this guide's rule: *"An unreviewed postmortem might as well never have existed"* ([postmortem culture](https://sre.google/sre-book/postmortem-culture/)).
- **Derived facts are not stored** — Claude Code *"skips anything it can derive from the codebase, such as architecture, file paths, or debugging fixes"* ([memory docs](https://code.claude.com/docs/en/memory)), and "describe your architecture and file layout in CLAUDE.md" sits on the field's own stop-doing table, with *"Claude reads the repo itself"* as the replacement ([best practices](https://code.claude.com/docs/en/best-practices)).

## Where this guide sharpens it

- **One page instead of six files** — the smallest set of high-signal tokens wins as context degrades ([Anthropic, context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)); files over ~200 lines *"may reduce adherence"* ([memory docs](https://code.claude.com/docs/en/memory)).
- **Decisions carry reasons** — the entire definition of an ADR ([adr.github.io](https://adr.github.io)); Google's review standard: comments explain *why* ([eng-practices](https://google.github.io/eng-practices/review/reviewer/looking-for.html)).
- **The step and the aim** — the field's own evidence: confabulation occurs *even when the correct answer is already present in the loaded context* ([ICML 2026 workshop, CHD](https://icml.cc/virtual/2026/77881)). A step without an aim invites the invention of one — an inference from that evidence, not a measurement of it.

## Where we went looking, and what we built

Five things we took to the field first. None of them came back wrong — each came back an answer to a slightly different question, and the turn below is where we stopped trying to adopt one and wrote it instead. The nearest neighbour is named with each, because the diligence is the receipt:

1. **A number for how much of a session was checked.** The field measures memory with external benchmarks — *is this model good at remembering?* Our question was smaller and more frequent: how many of this session's claims could not be backed, and is that number rising? The **unbacked-claims counter** is that reading — a tally taken as a class, never as a scold.
2. **A way to tell whether a hand-off can be fired.** "Know what done looks like" is the field's phrase and it is right; what it leaves to the reader is whether one particular sentence carries it. The **stranger test** is the check: could someone new to the project fire on that line alone?
3. **A hand-off written for a reader arriving stale, not cold.** The hand-off files we read are written for someone catching up from nothing; a session waking into a project it already knows is a different reader, and the difference is what made present tense, one reason and one instruction worth insisting on. The field's own confabulation evidence — errors *even when the answer is already in context* — is why the step and the aim travel together.
4. **A merge with only one door.** The field's own guidance asks who has the last word, and answers *a person, for anything you cannot take back*. Where we could not adopt it was that it lives as a setting rather than as the path. So the silence rule is the workflow rather than the advice: **nothing merges on silence.**
5. **A named moment to re-read after landing.** The field re-reads state from disk after compaction; the merge is the other place a session's picture goes stale. Naming that re-read — the checks and the pickup retaken on the tree that then exists — is what makes it a beat instead of a good intention.

## The next layer — what the field adds

The field's own guidance says instructions a model merely *reads* are followed *"usually"*, with *"no guarantee"* — a description of the behaviour, not a measurement — and splits instructions into two kinds: non-deterministic (*the model reads it*) and deterministic (*the harness has to execute it*) ([best practices](https://code.claude.com/docs/en/best-practices)). A pure-ritual loop is entirely the first kind. These are the field's own additions, with their receipts — the road as the loop grows:

1. **Gate the close on the receipt.** Claude Code's `Stop` hook sends the session back to work until the check passes — *enforced by the harness* ([best practices](https://code.claude.com/docs/en/best-practices)).
2. **Machine-loaded state under the boot.** LangGraph-style checkpoints resume state from the machine; the boot's read becomes *verification* of harness state, not the only memory ([LangGraph persistence](https://docs.langchain.com/oss/python/langgraph/persistence)).
3. **A sleep-time memory pass.** Letta's separate, asynchronous refinement agents — the close written at the end of a tired session stops being the only writer ([Letta](https://www.letta.com/blog/agent-memory/)).
4. **Versioned, trace-citing skills from the failure log.** Zep compiles verified runs into *"versioned skills that cite the events they came from"*, checked before reuse ([Zep research](https://www.getzep.com/research/)).
5. **A read-only second chair as first pass.** Claude Code's reviewer subagent with `Read, Grep, Glob` — a reviewer that *can't edit anything*, enforced by the harness; the human's word remains the only thing that merges ([best practices](https://code.claude.com/docs/en/best-practices)).
6. **A retrieval store the day scope leaves the repo.** The survey reports that in MemoryArena, swapping an active memory agent for a long-context-only baseline dropped task completion from over 80% to roughly 45% on interdependent multi-session tasks ([survey §2.4, arXiv:2603.07670](https://arxiv.org/abs/2603.07670)). While git is the whole truth, parked-without-retrieval holds; the day the loop covers facts outside the tree, add a store over the archive ([Mem0](https://docs.mem0.ai/core-concepts/how-it-works)).

## For the agent — reading the field honestly

```text
before you cite a source:
  1. is it the vendor's own documentation, a measurement, or a poster?
  2. does the quote say what you are about to say it says — have you opened it?
  3. what would this look like if the field were right and we were wrong?
```

A citation you have not opened is a claim with no receipt.
