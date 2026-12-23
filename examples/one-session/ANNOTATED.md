# The files, line by line

Every line of every artifact under [`files/`](files/), in the order the loop meets them, with a note on the lines that carry a decision. Blank lines are not quoted — they are the page's breathing, not its content — and the guide's self-test reads this page the same way: every non-blank line of every artifact must appear here, in order, or the check fails. An annotation that drifts from its file is a second copy, and second copies drift.

## files/STATE-before.md

> # State

The file's own name, in its own voice. A person opening the folder sees what it is; the boot does not need the title in order to read the page.

> ## State

The first of three headings. What is true now — not what happened, and not what is planned.

> - `count.mjs` takes a file and prints one line: the number of lines, the number of words, the number of characters.

Written so the next session does not have to open the tool to know what it does. One sentence, no history.

> - `test.mjs` checks that line against `sample.txt` and passes.

"And passes" is a claim. The boot runs the check and keeps the output, which is what turns the claim into a receipt.

> - No dependencies. The tool is two files and a sample.

A fact a new reader needs before installing anything — and a statement of the project's size, which is the reason it can be held whole.

> ## Open

What is in flight, and what is blocked on what.

> - Nothing in flight. The tool is small enough to hold in one's head, which is the point.

An empty section is written as a sentence. A section left blank reads as an unfinished page.

> ## Next

The pickup — the one heading the next session begins from.

>   Next: add `--top N` to `count.mjs` — after the counts, the N most frequent words, one per line

An action, not a topic: it names the flag, the file, and the shape of the output, so the next session can start without asking a question.

>   For:  so the tool answers "what repeats in this text" without a second pass through a spreadsheet

The aim. Without it, a later session can fill the gap with a plausible step — a real move in the world that this work has no use for.

## files/STATE-after.md

> ---
> updated: 2026-11-14
> ---

The day the page was last written — the date the record doctor compares to the log's newest entry. A state page older than its log is the rot the doctor exists to find.

> # State

The same file, after the close. The title stays; the contents are replaced.

> ## State

True now, in the present tense. The sentence that used to be here is not kept as history — the log is where that lives.

> - `count.mjs <file>` prints `lines N · words N · chars N` on one line.

The old behavior, unchanged by the work, stated first — because the change was additive and the state should say so.

> - `count.mjs <file> --top N` then prints the N most frequent words, most frequent first, ties alphabetical — the reviewer's answer to the card's question.

The new behavior and the decision inside it. A tie rule recorded in the state is a tie rule nobody has to re-derive next week.

> - `test.mjs` asserts the counts, the top three, and the order of a four-way tie, and passes on `sample.txt` — three assertions, all green.

The receipt, stated as a fact about the test rather than a feeling about the work.

> ## Open

Unfinished edges, named on purpose.

> - `--top` with no number silently means 3, and `--top 0` prints nothing. Neither is tested — waiting on a decision about the default · filed 2026-11-14

A named edge becomes a task — and it says what it waits on and the day it was filed, so someone can close it. An unnamed one becomes a surprise.

> - `chars` counts code units, so a file holding an emoji counts it twice. Named, not fixed — waiting on a decision about the count · filed 2026-11-14

A limitation the session found and did not fix, written down so nobody spends an afternoon rediscovering it.

> ## Next

The heading the next session starts from — written at the close, on the tree the merge then confirmed.

>   Next: add `--min N` to `count.mjs` — drop words shorter than N before ranking — and a test, on its own one-line sample, that at N=4 `the` and `and` drop out of the ranking

The next action names the flag, the file, and the test that would prove it. That is what "executable by a stranger" means.

>   For:  so the ranking stops being topped by "the" and "and", which a reader of any text already knows

The aim: the reason a reader would want it, which keeps the step checkable as well as real.

## files/LOG.md

> # Log

The file's own name.

> Newest first. An entry is never rewritten; if one was wrong, the next entry says so.

The rule at the top, where the next writer reads it before appending.

> ## 2026-11-14 — `--top`, and a test that can fail

Dated, newest first, and named for what changed rather than for the day's mood.

> - `count.mjs` gained `--top N` — after the counts, the N most frequent words, ranked, ties alphabetical.

A decision and its shape. The entry says what is true now; the diff says how it got there.

> - `test.mjs` now asserts the counts, the top three, and the order of the four-way tie — the values, not the number of rows.

The second half of the same change, and the half that made it safe.

> - The card's question (tie order) was answered before the merge: alphabetical, because a tie should be explainable from the file alone.

A decision with its reason. The reason is what stops the same argument being had next month.

> - The failure that nearly shipped is in `FAILURES.md`: the first `--top` test asserted the row count and passed without comparing the order.

A cross-reference, so the lesson lives in the ledger and the log points at it instead of copying it.

> ## 2026-11-12 — the project starts

An older entry, untouched. Rewriting yesterday's line is how a record turns into a story, and the story is always kinder than the week was.

> - `count.mjs` reads a file and prints lines, words and characters on one line; `test.mjs` checks it against `sample.txt`.

The starting state, written the way the state file would state it.

> - No dependencies, Node 18 or later. The whole tool is two files and a sample.

The constraint, kept where the next session will look for it.

## files/FAILURES.md

> # Failures

The ledger's own name.

> A row per new shape. A repeat is a specimen on the row it belongs to, never a second row.

The rule that keeps the file short. Without it, the ledger becomes a diary of the same mistake under new names.

> ## shape: the label is never the contents — a green light standing in for the assertion

The catalog's own name, not a new one. Matching a failure to an existing shape is what keeps a ledger usable.

> - recognition: a check comes back green and you are about to let it stand for the thing you care about; the assertion is a count, a length, or "no errors", and the values were never compared.

How to catch it next time, written as a condition rather than a feeling.

> - action: read what the check asserts before it stands for anything. A check that cannot fail on the thing you care about is a label, not a receipt.

What to do instead, in one instruction.

> - specimen: the first `--top` run passed on `rows.length === 4` while the third word was not the third most frequent — the tie had come out in the order the words first appeared, one of the two answers, and the test never looked at a word.

The concrete event, with its numbers. A warning with no specimen attached is a sentiment.

> - fix: the assertion now compares the words and their order, and the tie rule is written into `STATE.md` so the next session does not have to guess it.

The fix recorded beside the failure, so the row is useful to someone who wants the ending as well as the lesson.

> Catalog: shape 4, "the label is never the contents" — the failures note, `07-failures.md`.

A pointer into the guide's catalog, so the example and the guide agree on the name.

## files/CARD.md

> # The card

The hand-off's own name.

> **Claim** — `files/project/count.mjs` gains `--top N`, and `files/project/test.mjs` gains the assertions that make it one: the top three and the order of the tie, beside the counts comparison that was already there. `files/project/sample.txt` is unchanged.

The change in one line, naming the files. A claim that names its files can be checked against them; one that does not is a description.

> ## The diff

File by file, read before the claim is taken on trust.

> - `count.mjs` — the counts line is untouched. A `--top` branch ranks the words, breaks ties by the word itself, and prints one `count<TAB>word` row per line.

The detail a reviewer needs to see the change's shape: the old output survives, so the change is additive.

> - `test.mjs` — the assertion that counted the pieces of the output is replaced by two that compare strings: the top three and the tie's order. The counts assertion was already a string comparison and is untouched.

The line that matters most on this card: one assertion that counted the output's pieces became two that compare values.

> - `sample.txt` — unchanged. It already holds a four-way tie at two occurrences, which is what makes the order visible at all.

Why the change is testable at all — and a note that the input was chosen rather than left to chance.

> ## Read first

The reviewer's shortcut: one file, and the reason it comes first.

> `test.mjs`, before `count.mjs`. The claim is that the order is asserted now, and the test is the only file where that claim can fail. Read the tool first and you see a ranking; read the test first and you learn whether the ranking is checked or merely green.

The reasoning in the reviewer's own terms, which is the whole value of the section.

> ## The question

The one thing the session would not decide alone.

> Ties: alphabetical, or the order in which the words first appear? It changes the sort and the third assertion, so it changes the shape of the diff — and it is not a question the change can answer for itself.

A real question: the answer moves the sort, the test, and the diff. A card with no question is either finished or not yet read.

## files/project/count.mjs

> #!/usr/bin/env node

The interpreter line: the file runs as a command because of it.

> // count.mjs — lines, words and characters in a file, and the words that repeat most.

The file in one sentence, at the top, where a reader meets it first.

> //

A blank comment line separates the description from the usage. Spacing inside a comment block is read as structure.

> //   node count.mjs <file>            the three counts, one line

Usage, aligned so the two modes can be compared at a glance.

> //   node count.mjs <file> --top N    then the N most frequent words, most frequent first

The new mode, added beside the old one. A doc block that does not change with the code stops being documentation.

> //

The second separator, before the dependency line.

> // No dependencies. Node 18 or later.

The constraint where a stranger looks first: nothing to install, one version floor.

> import fs from 'node:fs';

One import, the standard library. Nothing here needs a framework.

> const [file, ...rest] = process.argv.slice(2);

The arguments split into the file and everything after it — `rest` is where the flag lands.

> if (!file) {

The only guard in the file: no file is a usage error, and it is said.

>   console.error('count: give me a file — node count.mjs <file> [--top N]');

The message names the fix, not the fault. A reader can copy the usage straight out of it.

>   process.exit(2);

Exit 2 for a usage error, so a caller can tell it from a failed run.

> }

Closes the guard.

> const text = fs.readFileSync(file, 'utf8');

The whole file into memory. For the texts this tool is for, that is the honest simplification.

> const lines = text.split('\n').length - (text.endsWith('\n') ? 1 : 0);

The trailing newline is subtracted, so a file that ends with one counts its lines the way a person does.

> const words = text.toLowerCase().match(/[a-z']+/g) ?? [];

Words are letters and apostrophes, lowercased, so `The` and `the` are one word. The `?? []` handles a file with no words at all.

> console.log(`lines ${lines} · words ${words.length} · chars ${text.length}`);

One line, always. The counts are the tool's contract, and the flag adds to them rather than replacing them.

> if (rest[0] === '--top') {

The flag is read by name from the first argument after the file — the mode is explicit in the command.

>   const size = Number(rest[1] ?? 3);

The default is three, silently. This is one of the two edges the close names as untested.

>   if (size > 0) {

Zero prints nothing, and a negative number does the same. One edge, not two.

>     const counts = new Map();

A map from word to occurrences.

>     for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);

The tally, in one pass over the words already read.

>     const ranked = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

The ranking: by count, descending, and on a tie by the word itself. That second clause is the reviewer's answer, made executable.

>     for (const [word, count] of ranked.slice(0, size)) console.log(`${count}\t${word}`);

The rows, `count<TAB>word`, which is a shape a test can compare as a string.

>   }

Closes the size guard.

> }

Closes the flag branch. What is not toggled — the counts line — was never inside it.

## files/project/test.mjs

> #!/usr/bin/env node

The test is a command too, so a person and a CI runner use the same line to start it.

> // test.mjs — count.mjs, checked against a sample whose numbers are known by hand.

What it checks, and against what. The sample's numbers were counted by hand, which is what makes the expectations evidence rather than a copy of the output.

> import { execFileSync } from 'node:child_process';

The test runs the tool the way a user would — the same entry point, not an internal function.

> const run = (...args) => execFileSync(process.execPath, ['count.mjs', ...args], { encoding: 'utf8' }).trim();

One helper: run the tool, return its output trimmed. Trimming removes the trailing newline so the comparisons are about content.

> let failed = 0;

The count of failures, so the exit code can carry the verdict.

> const check = (what, got, want) => {

One assertion helper, so every row prints the same way and a failure is visible in the output rather than inferred from an exit code.

>   const ok = got === want;

String equality. The strictness is the point: a ranking that differs in one word fails.

>   console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}: ${JSON.stringify(got)}`);

The row: ok or FAIL, what was checked, and what came back — the receipt, printed rather than remembered.

>   if (!ok) failed++;

A failure is counted, not thrown, so one bad assertion does not hide the others.

> };

Closes the helper.

> check('the counts', run('sample.txt'), 'lines 4 · words 35 · chars 178');

The counts as a string — the sample's numbers, not the tool's.

> check('the top three', run('sample.txt', '--top', '3'),

The top three, values and order, in one comparison.

>   'lines 4 · words 35 · chars 178\n8\tthe\n3\tfog\n2\tand');

The expectation written out: the counts, then three rows. `\n` and `\t` are the real separators.

> check('the tie breaks by the word', run('sample.txt', '--top', '6').split('\n').slice(3).map((row) => row.split('\t')[1]).join(', '),

The assertion the near miss bought: the four words tied at two occurrences, in the order the tie rule says.

>   'and, counted, keeper, three');

The expectation in the same words a reader would use.

> process.exit(failed ? 1 : 0);

The exit code is the verdict a script can read.

## files/project/sample.txt

> The fog came in before the lamps were lit.

A plain sentence, and the first occurrence of `the`.

> The keeper counted the steps to the door.

`the` three more times, once capitalized, which the tool lowercases.

> Three and then three, and the fog stayed.

The tie's source: `three` and `and` twice each, so the order is decided by the rule and not by the text.

> By morning the keeper had counted the fog as well.

`keeper` and `counted` join at two, making the tie four-way — visible only if the order is asserted.
