# agent-memory-basics

**Four short notes on what it takes to work with an AI agent over weeks instead of single conversations.** Not a framework, not a product — the parts that turned out to matter.

I run a private agent system daily: persistent memory, scheduled jobs, a chat bridge, checks that test the system's own output. Most of what made it *usable* was not code. It was deciding where truth lives, and building the small rituals that keep it there.

## The four ideas

1. **[Files are the memory](01-files-are-the-memory.md)** — a conversation window is a buffer, not a memory. What you want to keep, you write down, in a place that survives the session.
2. **[The close is the write](02-the-close-is-the-write.md)** — the important ritual is not the greeting, it's the hand-off. A short, executable next action beats a long summary.
3. **[Verify claims against receipts](03-verify-claims-against-receipts.md)** — an agent saying "done" is a claim. A file, a hash, a test output is a receipt. Build the habit of asking for the second.
4. **[What broke first](04-what-broke-first.md)** — the four failures that showed up before any of the interesting ones, and what fixed each.

## Who this is for

Anyone who has moved past "prompt it and see" and is now trying to run something that has to be **right** on Tuesday, with someone else depending on it. It assumes you can read code but does not require any particular tool.

It is deliberately short. Each file is a single sitting, and each one ends with the change to make rather than a theory.

## License

MIT — see [LICENSE](LICENSE).
