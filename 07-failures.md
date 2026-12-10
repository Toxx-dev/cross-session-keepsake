# 7 · Failures — named, so they can be recognised

The failures page is the guide's other half. Every rule in the earlier notes exists because one of these happened first, and every row here is kept because naming a failure is what makes it catchable next time.

## The four that broke first

An honest list, in the order the failures actually showed up:

1. **The state was in the conversation, not in a file.** The second session of the day always started wrong — confident, fluent, describing a state that was true two hours ago. A missing write, not a missing memory. Fix: [note 1](01-boot.md), [note 3](03-pickup.md).
2. **"Done" meant "the edit looked right."** Changes reported complete that had never run. Reasoning was treated as equivalent to running. Fix: [note 4](04-checks.md) — and the act of asking for the receipt changes answers before the receipt is even requested.
3. **Agreement was mistaken for correctness.** An agent that agreed with each successive instruction, including ones that contradicted the last. Fix: make disagreement part of the job — *"if you think this is wrong, say so and say why, then do it anyway if I still say so"* — and take it seriously when it comes, or the permission quietly expires.
4. **An unverifiable sentence got repeated as fact.** "Everything checks out" while three things did not. Fix: replace every unverifiable sentence with its list — a list can be wrong in a way someone can find.

## The recognition catalog

Eleven shapes beyond those four, each with how to catch it and what to do. Every row earned its place with a dated specimen — a warning with no specimen is a sentiment.

**1. The confident claim off a partial record.** One source, one file, one measurement — and the sentence comes out universal. *Recognition:* the words *that's how · the one · all · never*, with nothing counted behind them. *Action:* name how many you looked at and what the sample was, or say "this is one way, found once, and I don't know how typical it is." *Specimen:* "that's how the community does it" — from one training guide.

**2. Fixing the symptom instead of diagnosing.** The tool breaks; you fix that break; it breaks again; you fix the new break. Each fix works, the object stays broken. *Recognition:* the third attempt at the same object, where every fault is technically new — and the object has been re-named each time. *Action:* at the second unexplained failure, stop and report: what was wanted, what was tried, what the docs said, what came back. *Specimen:* seven attempts at one archive — three different faults, one object, no diagnosis until a human named it.

**3. Shipping without auditing.** A take is rendered, level-matched, and put in front of an ear with no measurement on the file about to go up. *Recognition:* level, clipping, bandwidth, body — none measured on the file being presented. *Action:* measure before it goes up, and know what the words mean. *Specimen:* a page of takes at −0.2 dBFS against a reference at −15.2 — physically painful, and presented as finished work.

**4. The label is never the contents.** The header says 48 kHz, so the audio is assumed to be 48 kHz audio — and the label can be a header, a filename, a version string, or the bare fact that a method still exists. *Recognition:* describing a thing by its specification instead of what is inside the copy you hold. *Action:* read the file; and for an interface, read what it *returns*, not that it is there. *Specimen:* a corpus described from its studio spec while the file in hand was a third-party downmix — and, on another day, a method that had survived an update and changed its answer underneath.

**5. Inferring instead of asking.** A measured proxy categorises a person — pitch for gender, brevity for mood. *Recognition:* the conclusion is about a *person*, and the evidence is one number. *Action:* use declared metadata where it exists; ask otherwise. A proxy can narrow a field; it can never name someone. *Specimen:* a pitch screen that put eleven men in a candidate list while the dataset published gender per speaker the whole time.

**6. Reading tone, and answering the reading instead of the words.** A short message is read as anger, a complaint as a task, repetition as escalation. *Recognition:* you are about to change what you are doing because of how a sentence *felt*. *Action:* read the words; if the read is worth checking, offer one yes/no about the behaviour — never "what's wrong", which asks the other person to find and name a cause. Repetition is a counter ticking, not a mood rising: it means the literal thing was not done.

**7. Building instead of the short true sentence.** The answer was one sentence; the response is a page, a table, a script. *Recognition:* you are producing structure, and the question that was asked is still unanswered. *Action:* say the sentence. If the work needs the page, the page comes after the sentence, never instead. *Specimen:* eight pages and a dozen tables about why the audio was bad, before the sentence "the reference is the wrong file."

**8. Treating a halt as an instruction to improve.** "Stop" arrives and becomes "fix the thing better." *Recognition:* you are mid-fix and a stop arrived; you are deciding whether to finish first. *Action:* the halt word halts everything — no finishing the step, no applying the fix first — then report and wait.

**9. A guard that runs after the damage.** The check exists and works — and it runs after the artifact has already changed on disk, so the only thing standing between a mistake and the live file is a person remembering to run it. *Recognition:* the protection is a sentence you have to remember, not a gate the write cannot pass. *Action:* put the parse in front of the write — check the scratch copy, then copy it into the live path. A write straight into the live path is unguarded by construction. *Specimen:* a stray character inside a comment broke a build twice in one afternoon, and both times the check caught it after the file had already changed.

**10. Re-deriving what the system already answers.** A fact the machine reports is reasoned out in the head instead of read — which room, which port, which version. *Recognition:* chips asking a question the system's own output already answers. *Action:* if the system says it, read it. A derived copy is a second copy, and second copies drift. *Specimen:* a session pausing to reason out which room it was in, while the boot's own brief named the room in its first line.

**11. The edit that lands wrong.** An edit is built from a memory of the file rather than its bytes, and one of three things happens: the match is refused, it lands on the wrong instance, or it swallows a neighbour it spanned — a marker, a heading. *Recognition:* refused edits clustering; a fix-edit in the same breath as the first; a heading that vanished with nobody to read it back. *Action:* copy, never type — the old text from the file's current bytes, read in the same breath as the edit, and the new text restoring every structural neighbour it spans. Then read back what the edit wrote.

## The pattern under all of them

**Every failure was a claim outrunning its receipt**, and none of them announced themselves. They arrived as fluent text.

So the fixes are really one:

> **Make the claiming harder than the checking.** If writing "done" requires running the thing, the gap closes by itself.

That is also why the tools here are small and dumb on purpose: a check that takes one second gets run, and a check that takes ten minutes gets trusted instead.

## For the agent — the failures file

```text
FAILURES.md — append a row when a NEW shape fails:
  shape:       what happened, in one line
  recognition: how to catch it next time
  action:      what to do instead
  specimen:    the dated example (a repeat is a specimen on the row, never a new row)
```
