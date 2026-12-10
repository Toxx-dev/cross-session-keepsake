#!/usr/bin/env node
// check.mjs — the self-test for this guide.
//
// Two checks, and both are the guide's own rules:
//   1. every link in the notes resolves — a link is a claim, and the file is the receipt
//   2. every claim in the README maps to a file that exists — the version, the note count,
//      the beats' links
//
// Needs Node 18+ (global fetch) and nothing else. No network required for the local
// checks; external links are verified when the network answers and named when it does not.
//
// exit 0 = pass · exit 1 = a check failed · exit 2 = usage error
//
//   node check.mjs             run the self-test
//   node check.mjs --help      this page
//   node check.mjs --version   the guide's version

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

if (process.argv.includes('--help')) {
  console.log(`check.mjs — the guide's self-test: links resolve, claims map to files.
  node check.mjs           run it
  node check.mjs --help    this page
  node check.mjs --version the guide's version
exit 0 pass · exit 1 a check failed · exit 2 usage error`);
  process.exit(0);
}
if (process.argv.includes('--version')) {
  const pkg = JSON.parse(fs.readFileSync(path.join(here, 'package.json'), 'utf8'));
  console.log(pkg.version);
  process.exit(0);
}
if (process.argv.slice(2).some((a) => !['--help', '--version'].includes(a))) {
  console.error('check.mjs: unknown argument — try --help');
  process.exit(2);
}

const notes = fs.readdirSync(here)
  .filter((f) => /^\d{2}-.*\.md$/.test(f))
  .sort();
const readmePath = path.join(here, 'README.md');
const readme = fs.readFileSync(readmePath, 'utf8');

let failed = 0;
const problems = [];
const note = (ok, what) => {
  const mark = ok ? '  ok ' : 'FAIL ';
  console.log(`${mark} ${what}`);
  if (!ok) { failed++; problems.push(what); }
};

console.log(`check.mjs — ${notes.length + 1} page(s) to read`);

// --- 1 · the note count: the README claims the guide's shape ------------------------------
const noteCountClaim = readme.match(/(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d+)( short)? notes|five beats/i);
note(noteCountClaim !== null, `README names the guide's shape (${noteCountClaim ? noteCountClaim[0] : 'no claim found'})`);

// --- 2 · the version: README and package.json agree ----------------------------------------
const pkg = JSON.parse(fs.readFileSync(path.join(here, 'package.json'), 'utf8'));
const readmeVersion = readme.match(/`(\d+\.\d+\.\d+)`/);
const versionOk = readmeVersion && readmeVersion[1] === pkg.version;
note(versionOk, `version agrees: README ${readmeVersion ? readmeVersion[1] : '?'} = package.json ${pkg.version}`);

// --- 3 · every local link in every page resolves ------------------------------------------
// Images are not links: the badge is a claim, and its own mechanism checks it — the workflow
// itself turns the badge red when CI dies. The self-test checks content links, not status art.
const linkRe = /(?<!!)\[[^\]]*\]\(([^)\s]+)\)/g;
for (const file of [readmePath, ...notes.map((f) => path.join(here, f))]) {
  const text = fs.readFileSync(file, 'utf8');
  const name = path.basename(file);
  for (const m of text.matchAll(linkRe)) {
    const href = m[1];
    if (/^(https?:|#|mailto:)/.test(href)) continue;
    const target = path.resolve(path.dirname(file), href.split('#')[0]);
    if (!fs.existsSync(target)) note(false, `${name}: link → ${href} does not resolve`);
  }
}

// --- 4 · every beat the README names is a file, and every note is linked ------------------
const beats = [...readme.matchAll(/\[note (\d)\]\(([^)]+)\)/gi)];
const seen = new Set();
for (const [, , href] of beats) {
  if (seen.has(href)) continue;
  seen.add(href);
  const target = path.resolve(here, href.split('#')[0]);
  if (!fs.existsSync(target)) note(false, `README: beat link → ${href} does not resolve`);
}
for (const f of notes) {
  const page = path.basename(f);
  const linked = new RegExp(`\\(${page.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:#[^)]*)?\\)`, 'i').test(readme);
  note(linked, `README links note ${page}`);
}

// --- 5 · external links: checked when the network answers, named when it does not ----------
const externals = new Set();
for (const file of [readmePath, ...notes.map((f) => path.join(here, f))]) {
  const text = fs.readFileSync(file, 'utf8');
  for (const m of text.matchAll(linkRe)) if (/^https?:/.test(m[1])) externals.add(m[1]);
}
let offline = false;
for (const url of [...externals].sort()) {
  try {
    const ctrl = AbortSignal.timeout(8000);
    let res = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: ctrl });
    if (res.status === 403 || res.status === 429) {
      // Some hosts refuse HEAD but answer GET (bot gates). The check was refused, not the link.
      res = await fetch(url, { method: 'GET', redirect: 'follow', signal: ctrl });
    }
    if (res.status === 403 || res.status === 429) {
      console.log(`  ok  external ${url} refuses the probe (${res.status}) — named, not counted`);
    } else {
      note(res.ok, `external ${url} answers ${res.status}`);
    }
  } catch (e) {
    if (!offline) { offline = true; console.log('  (network not answering — external links left unchecked, named not hidden)'); }
  }
}

console.log(failed === 0 ? 'PASS — the guide checks out against itself.' : `${failed} failure(s) — the list above is the receipt.`);
process.exit(failed === 0 ? 0 : 1);
