# One session, in five beats

Five beats, in the order the loop runs them. Each one names the file it left behind — and at the boot, the file it read — so you can follow the loop as a story and then read the artifacts themselves. Every line of them is annotated in [ANNOTATED.md](ANNOTATED.md).

The project is a toy; the session is constructed. A real week carries noise a guide cannot use — false starts, a Tuesday's worth of email, a commit that exists for no reason. This one is cut to the shape of the loop on purpose. The files are not constructed: they sit in [`files/`](files/), and the guide's self-test checks that every line of them is quoted in the annotation, so they cannot quietly drift away from the story told here.

## 1 · Boot — read before you act

A session starts on a machine that has never seen the project. Before it says a word, it syncs the record, opens the state file, and reads the whole page — all three headings, because a page read in halves gets obeyed in halves.

Then it runs the check the project already owns, and keeps what the check printed:

```text
$ node test.mjs
ok   the counts: "lines 4 · words 35 · chars 178"
ok   three counts: 3
```

Two assertions, both green. That is the project's receipt for exactly what it claims — the counts still match the sample — and nothing more. As the close will show, a green light covers only what it asserts, which is why the next assertion mattered.

The first message says where things stand, what the check said, and the next move:

> Synced; nothing to pull. Read `STATE.md` whole: `count.mjs` prints lines, words and characters on one line, the test passes on `sample.txt`, nothing is in flight. `node test.mjs` is green — two assertions, output kept. The pickup is `--top N`: the N most frequent words after the counts, for reading what repeats in a text without a spreadsheet. Starting it.

What did not happen here: nobody asked the session what the project was. The page answered, in the order a reader needs it, and the session began.

The file it read: [`files/STATE-before.md`](files/STATE-before.md).

## 2 · Close — the write that matters

The work itself is small — a `--top` branch, a ranking, a tie rule, a test that compares words instead of counting rows. Small on purpose: the loop is the subject, and a bigger change would turn this page into a second guide.

The interesting part is the near miss. The first version of the new assertion counted the rows the ranking printed, and passed. The ranking was wrong — a four-way tie had come out in the order the words first appeared, which is one of the two answers the card goes on to ask about — and the test never looked at a word. The session caught it by reading the output instead of the green light, which is the whole of [note 4](../../04-checks.md), and wrote it down before it could happen twice.

So the close was four writes:

- the state, rewritten to say what is now true, with a pickup whose next line names its aim — the two lines that let a stranger start;
- one dated entry at the top of the log, with the older entry untouched;
- one row in the failure ledger — the four fields the template names, and the fix beside them — its specimen written from the actual run;
- the work left on a branch, and a card written for whoever reads next.

The files it left: [`files/STATE-after.md`](files/STATE-after.md) · [`files/LOG.md`](files/LOG.md) · [`files/FAILURES.md`](files/FAILURES.md).

## 3 · The card — read before it is described

The card is the pull request flattened: the claim, the diff file by file, the one file to read first, and the one question the change cannot answer for itself.

This card's claim is the change in a sentence — the tool gains `--top N`, the test gains the assertions that make it a receipt, the sample stays as it was. Its question is the one thing the session refused to decide alone:

> Ties: alphabetical, or the order in which the words first appear?

Then the diff, read whole — because a description written from the title is how a misreading ships:

```diff
diff --git a/files/project/count.mjs b/files/project/count.mjs
index 11bea83..70a80e1 100644
--- a/files/project/count.mjs
+++ b/files/project/count.mjs
@@ -1,16 +1,17 @@
 #!/usr/bin/env node
-// count.mjs — lines, words and characters in a file.
+// count.mjs — lines, words and characters in a file, and the words that repeat most.
 //
 //   node count.mjs <file>            the three counts, one line
+//   node count.mjs <file> --top N    then the N most frequent words, most frequent first
 //
 // No dependencies. Node 18 or later.
 
 import fs from 'node:fs';
 
-const [file] = process.argv.slice(2);
+const [file, ...rest] = process.argv.slice(2);
 
 if (!file) {
-  console.error('count: give me a file — node count.mjs <file>');
+  console.error('count: give me a file — node count.mjs <file> [--top N]');
   process.exit(2);
 }
 
@@ -19,3 +20,13 @@ const lines = text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
 const words = text.toLowerCase().match(/[a-z']+/g) ?? [];
 
 console.log(`lines ${lines} · words ${words.length} · chars ${text.length}`);
+
+if (rest[0] === '--top') {
+  const size = Number(rest[1] ?? 3);
+  if (size > 0) {
+    const counts = new Map();
+    for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);
+    const ranked = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
+    for (const [word, count] of ranked.slice(0, size)) console.log(`${count}\t${word}`);
+  }
+}
diff --git a/files/project/test.mjs b/files/project/test.mjs
index 588d7d2..6bb36b2 100644
--- a/files/project/test.mjs
+++ b/files/project/test.mjs
@@ -13,6 +13,9 @@ const check = (what, got, want) => {
 };
 
 check('the counts', run('sample.txt'), 'lines 4 · words 35 · chars 178');
-check('three counts', run('sample.txt').split(' · ').length, 3);
+check('the top three', run('sample.txt', '--top', '3'),
+  'lines 4 · words 35 · chars 178\n8\tthe\n3\tfog\n2\tand');
+check('the tie breaks by the word', run('sample.txt', '--top', '6').split('\n').slice(3).map((row) => row.split('\t')[1]).join(', '),
+  'and, counted, keeper, three');
 
 process.exit(failed ? 1 : 0);
```

The load-bearing lines are not in `count.mjs`. They are in `test.mjs`: the one assertion that counted the pieces of the output is gone, and two that compare strings are in its place — beside the counts assertion that was already a string comparison. A reviewer who reads only the tool sees a feature. A reviewer who reads the test sees what the session learned.

The file: [`files/CARD.md`](files/CARD.md).

## 4 · The merge — on a word, never on silence

The reviewer read the card, read the diff, and answered the one question:

> Alphabetical. A tie should be explainable from the file alone; first-seen depends on an order nobody reads twice.

"Go" is the word that merges. Silence is not a word — an unanswered card is a card still being read, and a tool that merges on silence has turned a review into a formality. [Note 5](../../05-the-seam.md) carries the rule; this is what it looks like when it fires.

Then the two readings are taken again, because the tree moved:

```text
$ node test.mjs
ok   the counts: "lines 4 · words 35 · chars 178"
ok   the top three: "lines 4 · words 35 · chars 178\n8\tthe\n3\tfog\n2\tand"
ok   the tie breaks by the word: "and, counted, keeper, three"
```

And the state is read again, not rewritten. Its three **State** lines are true of the merged tree; its two **Open** lines still name what is not tested. The close wrote the state, and the merge confirmed the tree the state describes now exists — so nothing here needed a second edit.

## 5 · The next boot — the pickup fires

A day later, on the merged tree, the next session does the same four things. Its first message:

> Synced; pulled one merge. Read `STATE.md` whole: `--top` is live and ties sort alphabetically, the test asserts the values and their order, and the two edges under `Open` are still untested. `node test.mjs` is green — three assertions, output kept. The pickup is `--min N`, with a test that a one-letter word disappears. Starting there.

The pickup was not a topic to interpret. It named the flag, the file, and the reason, so the session could begin instead of reconstruct. That is the return on the close: one page, read whole, and the next move already written by the session before.

That is the loop, run once, in its own files.
