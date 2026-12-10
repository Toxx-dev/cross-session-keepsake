# 10 · The field — where this loop sits

This guide did not invent its loop; it gathered it. Every beat has a home in the field's own documentation, and this page names the homes so a reader can check each step against them. Where the guide sharpens the field's advice, the sharpening and its evidence are named. Where the field adds a layer that ritual alone does not provide, that layer is named too.

A note on the sources before the claims: vendor pages are vendor documentation, not neutral measurement. The 2026 survey cited here is a single-author preprint; the confabulation paper is an ICML 2026 workshop poster; and no controlled head-to-head study exists comparing one state page against a file bank or a retrieval store. Where a statement below rests on inference rather than measurement, it says so.

## The field recommends this loop

- **Read the state before acting** — Cline's Memory Bank: *"I MUST read ALL memory bank files at the start of EVERY task — this is not optional"* ([Memory Bank](https://docs.cline.bot/best-practices/memory-bank)); Claude Code machine-loads `CLAUDE.md` and a memory index every session ([memory docs](https://code.claude.com/docs/en/memory)).
- **Write the hand-off before stopping** — Cline updates `activeContext.md` after each session; Claude Code writes ongoing work and decisions automatically; Anthropic's unattended-run checklist demands the run know *"what done looks like"* and end in *"a person approving the merge"* ([best practices](https://code.claude.com/docs/en/best-practices)).
- **Claims need evidence** — Claude Code, near-verbatim: *"ask Claude for evidence: the command it ran and its output, or the screenshot. 'All tests pass' on its own tells you very little"* ([best practices](https://code.claude.com/docs/en/best-practices)).
- **A human approves the merge** — *"Who has the last word: a person who approves the merge"*, branch protection, *"a person approving… anything else you can't take back"* ([best practices](https://code.claude.com/docs/en/best-practices)).
- **Failures logged, blameless, and reviewed** — SRE postmortems, and the field's own phrasing of this guide's rule: *"An unreviewed postmortem might as well never have existed"* ([postmortem culture](https://sre.google/sre-book/postmortem-culture/)).
- **Derived facts are not stored** — Claude Code *"skips anything it can derive from the codebase, such as architecture, file paths, or debugging fixes"*, and "describe your architecture in CLAUDE.md" now sits on the field's own stop-doing table ([memory docs](https://code.claude.com/docs/en/memory)).

## Where this guide sharpens it

- **One page instead of six files** — the smallest set of high-signal tokens wins as context degrades ([Anthropic, context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)); files over ~200 lines *"may reduce adherence"* ([memory docs](https://code.claude.com/docs/en/memory)).
- **Decisions carry reasons** — the entire definition of an ADR ([adr.github.io](https://adr.github.io)); Google's review standard: comments explain *why* ([eng-practices](https://google.github.io/eng-practices/review/reviewer/looking-for.html)).
- **The step and the aim** — the field's own evidence: confabulation occurs *even when the correct answer is already in context* ([ICML 2026 workshop, CHD](https://icml.cc/virtual/2026/77881)). A step without an aim invites the invention of one.

## What this system adds

Five things this guide carries that the surveyed field does not — stated plainly, with the nearest field equivalent named where one exists:

1. **The unbacked-claims counter as a drift reading.** A running tally of claims that could not be backed, read as a class rather than as instances — a compass, never a scold. The field measures memory with external benchmarks; the counter is an in-loop measure, and no shipped system was found that runs one.
2. **The stranger test for the Next line.** "Knows what done looks like" is the field's phrase; the test operationalizes it — could someone new to the project fire on that sentence alone?
3. **The present-tense, reason-carrying, single-instruction hand-off.** The field's hand-offs are free-form summaries; the discipline here is stricter, and the field's own confabulation evidence supports it.
4. **The silence rule.** Nothing merges on a silence — the human's word is the merge. Stricter than any shipped default found, and the field's own guidance (*"a person approving… anything else you can't take back"*) points the same way.
5. **The post-merge re-read, as a named beat.** The field re-reads state from disk after compaction; naming the re-run of checks and state after a merge is what makes it load-bearing in a merge-on-the-word workflow.

## The next layer — what the field adds

The field has measured that instructions a model merely *reads* are obeyed **most of the time, not every time** — so it splits instructions into two kinds: non-deterministic (*the model reads it*) and deterministic (*the harness has to execute it*) ([best practices](https://code.claude.com/docs/en/best-practices)). A pure-ritual loop is entirely the first kind. These are the field's own additions, with their receipts — the road as the loop grows:

1. **Gate the close on the receipt.** Claude Code's `Stop` hook sends the session back to work until the check passes — *enforced by the harness* ([best practices](https://code.claude.com/docs/en/best-practices)).
2. **Machine-loaded state under the boot.** LangGraph-style checkpoints resume state from the machine; the boot's read becomes *verification* of harness state, not the only memory ([LangGraph persistence](https://docs.langchain.com/oss/python/langgraph/persistence)).
3. **A sleep-time memory pass.** Letta's separate, asynchronous refinement agents — the close written at the end of a tired session stops being the only writer ([Letta](https://www.letta.com/blog/agent-memory/)).
4. **Versioned, trace-citing skills from the failure log.** Zep compiles verified runs into *"versioned skills that cite the events they came from"*, checked before reuse ([Zep research](https://www.getzep.com/research/)).
5. **A read-only second chair as first pass.** Claude Code's reviewer subagent with `Read, Grep, Glob` — a reviewer that *can't edit anything*, enforced by the harness; the human's word remains the only thing that merges ([best practices](https://code.claude.com/docs/en/best-practices)).
6. **A retrieval store the day scope leaves the repo.** MemoryArena measured an >80% → ~45% drop when active memory was swapped for long context across sessions ([survey, arXiv:2603.07670](https://arxiv.org/abs/2603.07670)). While git is the whole truth, parked-without-retrieval holds; the day the loop covers facts outside the tree, add a store over the archive ([Mem0](https://docs.mem0.ai/core-concepts/how-it-works)).

## Open questions — where the evidence runs out

1. Does the one state page stay under the field's ~200-line adherence threshold across months? No controlled study compares one page against a file bank.
2. Does a tally of unbacked claims predict anything downstream — defects at the review, merge reversals?
3. Does a strict close beat asynchronous refinement? The vendor argues for the background pass; nobody has A/B'd it against a close this strict.
4. Does no-retrieval break at scope two — a second project, a second domain, a second human? Untested.
5. Does the loop survive a skipped ritual after compaction? The page survives by design; the skipped-read case has not been measured.
6. Is learned memory control about to supersede fixed rituals? The survey frontier is RL-trained store/retrieve/discard policies. Watch, don't buy.
