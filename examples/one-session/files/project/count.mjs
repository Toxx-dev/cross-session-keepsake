#!/usr/bin/env node
// count.mjs — lines, words and characters in a file, and the words that repeat most.
//
//   node count.mjs <file>            the three counts, one line
//   node count.mjs <file> --top N    then the N most frequent words, most frequent first
//
// No dependencies. Node 18 or later.

import fs from 'node:fs';

const [file, ...rest] = process.argv.slice(2);

if (!file) {
  console.error('count: give me a file — node count.mjs <file> [--top N]');
  process.exit(2);
}

const text = fs.readFileSync(file, 'utf8');
const lines = text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
const words = text.toLowerCase().match(/[a-z']+/g) ?? [];

console.log(`lines ${lines} · words ${words.length} · chars ${text.length}`);

if (rest[0] === '--top') {
  const size = Number(rest[1] ?? 3);
  if (size > 0) {
    const counts = new Map();
    for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);
    const ranked = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    for (const [word, count] of ranked.slice(0, size)) console.log(`${count}\t${word}`);
  }
}
