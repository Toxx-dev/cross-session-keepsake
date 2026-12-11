#!/usr/bin/env node
// test.mjs — count.mjs, checked against a sample whose numbers are known by hand.

import { execFileSync } from 'node:child_process';

const run = (...args) => execFileSync(process.execPath, ['count.mjs', ...args], { encoding: 'utf8' }).trim();

let failed = 0;
const check = (what, got, want) => {
  const ok = got === want;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}: ${JSON.stringify(got)}`);
  if (!ok) failed++;
};

check('the counts', run('sample.txt'), 'lines 4 · words 35 · chars 178');
check('the top three', run('sample.txt', '--top', '3'),
  'lines 4 · words 35 · chars 178\n8\tthe\n3\tfog\n2\tand');
check('the tie breaks by the word', run('sample.txt', '--top', '6').split('\n').slice(3).map((row) => row.split('\t')[1]).join(', '),
  'and, counted, keeper, three');

process.exit(failed ? 1 : 0);
