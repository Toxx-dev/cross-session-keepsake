# 6 · The files — the structure is the memory

The loop is five rituals. The substrate under them is a file structure, and it matters as much as the rituals — the files are where the rituals land, and a structure that fights the rituals quietly undoes them.

## The shape

```
root/
  STATE.md       the one page read first, written last — State, Open, Next
  LOG.md         decisions and events, newest first, never rewritten
  FAILURES.md    what broke, the fix, a dated specimen for each
  RECEIPTS/      outputs and hashes — the objects the claims point at
  ARCHIVE/       parked conversations, indexed, never the live memory
  ...            the project's own files — the memory lives beside the work
```

No framework, no database. Ten principles, each with the why that survived testing:

**1. One state page, three headings.** A fresh session must be able to start from one page. Give it two and the boot chooses what to read — and what it skips is exactly what drifts.

**2. Decisions with reasons, newest first, never rewritten.** The reason is what stops you relitigating the decision next week. And a record that gets rewritten stops being a record — it becomes a story, and the story is always kinder than the week was.

**3. Failures kept beside the fix.** A wrong turn with its fix beside it is cheaper than a repeat. A warning with no specimen attached is a sentiment.

**4. Derived facts are not stored.** `git log` is the history; a second copy of it drifts — and the drift is invisible until someone happens to compare the two.

**5. Transcripts are parked, never the live memory.** The conversation already exists. Copying it doubles the drift surface, and nothing reads the copy.

**6. Secrets out of the tree.** One file to hand over is one file to leak. The keys live where the tree never goes.

**7. Everything is named in the map.** One page lists every tool and every store and what each is for. A record no map names is a record a fresh session cannot find — the file exists, and is functionally invisible.

**8. One search over everything.** "Where was this said" and "where does X live" must be one command. The value of memory is retrieval, not storage — and a memory that takes four guesses to find is a memory that stops being asked for.

**9. Names are stable, and renames leave redirects.** A path that moves is a reader that quietly stops finding. When something must move, the old address points at the new one, forever.

**10. A memory nobody reads is indistinguishable from no memory.** The test of every file is: does a fresh session read it? Unread files are decoration, and decoration rots.

## The failure this prevents

The structure that grows without these rules: state scattered across a dozen files, summaries copied into three places, a folder of transcripts nobody opens, and a boot that reconstructs from whatever it happens to find. Nothing in it is broken. None of it is memory either.

## For the agent — the structure as an executable contract

```text
files:
  STATE.md    read whole at the boot, written whole at the close
  LOG.md      append at the top, newest first, never edit history
  FAILURES.md append a row when a NEW shape fails (a repeat is a specimen, not a row)
  RECEIPTS/   every claim of done leaves its output or its hash here
  ARCHIVE/    conversations park here, indexed, never the live memory
  the map     every new file is named in the map the same day it is created
```

## The change to make

Start with two files — STATE.md and the map — and add the rest when they are needed. The structure is not the goal; the structure is what makes the rituals land.
