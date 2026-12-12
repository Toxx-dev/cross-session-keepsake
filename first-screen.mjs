#!/usr/bin/env node
// first-screen.mjs — the README's first screen, compared to the run's own output.
//
// WHY: the first screen is the repo's claim that a clone works, and it is a copy of a run — so it
// goes stale the moment the self-test gains or loses a line. That happened on 2026-12-12: linking
// the CI badge added one external probe, the block was one line short, and nothing failed. A screen
// a reader trusts has to be checked, and a check that cannot see its own drift is the failure this
// file exists for.
//
// HOW THE NETWORK IS HANDLED: the lines that carry an external answer are compared by URL only. A
// host that starts answering 403 instead of 200 is not a defect in the guide, and a screen that went
// red for it would be switched off within a week. A line added, removed or reworded is a defect, and
// is caught — which is exactly the class that was missed.
//
//   node first-screen.mjs
// exit 0 = the block is the run's own · 1 = it drifted · 2 = there is nothing to compare

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url));
const readme = fs.readFileSync(path.join(here, 'README.md'), 'utf8').replace(/\r\n/g, '\n');
const block = readme.match(/```[a-z]*\n(check\.mjs [\s\S]*?)```/);
if (!block) {
  console.error('first-screen: the README carries no first-screen block — nothing to compare.');
  process.exit(2);
}

// an external line keeps its URL and loses its answer: the URL list is a claim, the answer is weather
const norm = (text) =>
  text
    .replace(/\r\n/g, '\n')
    .trimEnd()
    .split('\n')
    .map((line) => line.replace(/^(  ok  external \S+).*$/, '$1'))
    .join('\n');

let live = '';
try {
  live = execFileSync(process.execPath, [path.join(here, 'check.mjs')], { cwd: here, encoding: 'utf8' });
} catch (e) {
  live = String(e.stdout ?? '') + String(e.stderr ?? '');
}

const want = norm(block[1]);
const got = norm(live);
if (want === got) {
  console.log(`first-screen: the README block is the run's own (${got.split('\n').length} line(s); network answers compared by URL)`);
  process.exit(0);
}

const a = want.split('\n');
const b = got.split('\n');
let shown = 0;
for (let i = 0; i < Math.max(a.length, b.length) && shown < 5; i++) {
  if (a[i] !== b[i]) {
    console.log(`first-screen: line ${i + 1}`);
    console.log(`  README: ${JSON.stringify(a[i])}`);
    console.log(`  run   : ${JSON.stringify(b[i])}`);
    shown++;
  }
}
console.error(`first-screen: the README's block and a live run disagree (${a.length} against ${b.length} line(s)) — reglue the block to the run.`);
process.exit(1);
