#!/usr/bin/env node
// check.mjs — the self-test for this guide.
//
// Every check below can fail, and a failure names what it read and what it found instead.
// That is the whole point: a test that cannot fail is not a test, and this file is the
// guide's only proof that its own claims are true.
//
//   1. the shape — the number of notes the README states is the number on disk
//   2. the version — the README and package.json carry the same one
//   3. the links — every local link in every page resolves
//   4. the lists — a page that says "eleven shapes" lists eleven of them
//   5. the titles — each note's title number is its filename number
//   6. the halves — every note carries the agent's half, the "For the agent" section
//   7. the templates — the copy-me files still carry the shape the guide names
//   8. the sources — every external link answers, or is named with its URL when it does not
//
// Needs Node 18+ (global fetch) and nothing else. Checks 1–7 need no network at all;
// check 8 asks the web, and says so plainly when the network is the thing that failed.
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
  console.log(`check.mjs — the guide's self-test.
  node check.mjs           run it
  node check.mjs --help    this page
  node check.mjs --version the guide's version
exit 0 pass · 1 a check failed · 2 usage error`);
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

// ── the reading, and the only way to report ────────────────────────────────────────────────
let failed = 0;
const note = (ok, what) => {
  console.log(`${ok ? '  ok ' : 'FAIL'} ${what}`);
  if (!ok) failed++;
};

// A fenced block is an example, not a claim. The README pastes this file's own output inside
// one, so prose that reads the README has to read it with the examples taken out — otherwise
// the sample output can satisfy a check on behalf of the sentence it is meant to illustrate.
const prose = (text) => text.replace(/```[\s\S]*?```/g, '\n');

const NUMBER_WORDS = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6,
  seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13,
};
const COUNTABLE = 'notes|shapes|principles|wins|checks|things|beats';
const asNumber = (word) => NUMBER_WORDS[String(word).toLowerCase()] ?? (/^\d+$/.test(String(word)) ? Number(word) : NaN);

const notes = fs.readdirSync(here).filter((f) => /^\d{2}-.*\.md$/.test(f)).sort();
const pages = notes.map((f) => ({ name: f, path: path.join(here, f), text: fs.readFileSync(path.join(here, f), 'utf8') }));
const readmePath = path.join(here, 'README.md');
const readme = fs.readFileSync(readmePath, 'utf8');
const readmeProse = prose(readme);
const pkg = JSON.parse(fs.readFileSync(path.join(here, 'package.json'), 'utf8'));

// the documents that are not numbered notes, and the copy-me templates
const docs = ['README.md', 'START.md']
  .filter((f) => fs.existsSync(path.join(here, f)))
  .map((f) => ({ name: f, path: path.join(here, f), text: fs.readFileSync(path.join(here, f), 'utf8') }));
const templateDir = path.join(here, 'templates');
const templates = fs.existsSync(templateDir)
  ? fs.readdirSync(templateDir).filter((f) => f.endsWith('.md')).sort()
      .map((f) => ({ name: `templates/${f}`, path: path.join(templateDir, f), text: fs.readFileSync(path.join(templateDir, f), 'utf8') }))
  : [];
const allFiles = [...pages, ...docs, ...templates];

console.log(`check.mjs — ${notes.length + docs.length} page(s) to read`);

// ── 1 · the shape: the count the README states is the count on disk ───────────────────────
{
  const claim = readmeProse.match(new RegExp(`\\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|\\d+)\\s+(?:short\\s+)?(${COUNTABLE})\\b`, 'i'));
  const claimed = claim ? asNumber(claim[1]) : NaN;
  const noun = claim ? claim[2].toLowerCase() : 'notes';
  const actual = noun === 'notes' ? notes.length : NaN;
  note(
    claimed === actual,
    claim
      ? `the shape: the README says "${claim[0]}", and ${actual} note(s) are on disk`
      : `the shape: the README states no note count — say how many notes the guide has`,
  );
}

// ── 2 · the version: README and package.json agree ────────────────────────────────────────
{
  const inReadme = readmeProse.match(/`(\d+\.\d+\.\d+)`/);
  note(
    inReadme !== null && inReadme[1] === pkg.version,
    `the version: the README says ${inReadme ? inReadme[1] : '(no version found)'}, package.json says ${pkg.version}`,
  );
}

// ── 3 · the links: every local link resolves ──────────────────────────────────────────────
// Images are not links: the badge is a claim, and its own mechanism checks it — the workflow
// turns the badge red when CI dies. This checks content links.
{
  const linkRe = /(?<!!)\[[^\]]*\]\(([^)\s]+)\)/g;
  let seen = 0;
  let broken = 0;
  for (const file of allFiles) {
    const name = file.name;
    for (const m of file.text.matchAll(linkRe)) {
      const href = m[1];
      if (/^(https?:|#|mailto:)/.test(href)) continue;
      seen++;
      const target = path.resolve(path.dirname(file.path), href.split('#')[0]);
      if (!fs.existsSync(target)) { broken++; note(false, `${name}: link → ${href} does not resolve`); }
    }
  }
  note(broken === 0, `the links: ${seen} local link(s) across ${allFiles.length} page(s), ${broken} broken`);
}

// ── 4 · the lists: a page that names its own count has that many ──────────────────────────
{
  let claimedHere = 0;
  for (const page of pages) {
    // a count claim governs the list under it, so the page is read section by section
    for (const section of prose(page.text).split(/^#{2,3} /m)) {
      const items = (section.match(/^\*\*\d+\./gm) || []).length;
      if (!items) continue;
      const claim = section.match(new RegExp(`\\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|\\d+)\\s+(${COUNTABLE})\\b`, 'i'));
      if (!claim) continue;
      claimedHere++;
      const said = asNumber(claim[1]);
      note(said === items, `${page.name}: says "${claim[0]}" and lists ${items}`);
    }
  }
  if (claimedHere === 0) note(true, 'the lists: no page states a count of its own items');
}

// ── 5 · the titles: a note's title number is its filename number ──────────────────────────
{
  let mismatched = 0;
  for (const page of pages) {
    const fileNumber = Number(page.name.slice(0, 2));
    const title = page.text.match(/^#\s*(\d+)\s*·/m);
    if (!title) { continue; }
    if (Number(title[1]) !== fileNumber) {
      mismatched++;
      note(false, `${page.name}: the title says ${title[1]}, the filename says ${fileNumber}`);
    }
  }
  note(mismatched === 0, `the titles: ${notes.length} note(s) carry their own number`);
}

// ── 6 · the halves: every note carries the agent's half ───────────────────────────────────
// The README promises every note is written twice — plain prose for a person, an exact
// ritual for an agent. So the ritual is checked the same way the prose is: it has to be there.
{
  const missing = pages.filter((p) => !/^##\s+For the agent\b/im.test(p.text)).map((p) => p.name);
  note(
    missing.length === 0,
    `the halves: ${notes.length - missing.length} of ${notes.length} note(s) carry a "For the agent" section${missing.length ? ` — missing from ${missing.join(', ')}` : ''}`,
  );
}

// ── 7 · the templates: the copy-me files still carry the shape they promise ───────────────
// The templates are the kit — a person copies them into their own repo, so a template that
// has drifted from the guide is a broken promise with a friendly filename.
{
  const required = {
    'STATE.md': ['## State', '## Open', '## Next', 'Next:', 'For:'],
    'LOG.md': ['## Format', 'YYYY-MM-DD'],
    'FAILURES.md': ['shape:', 'recognition:', 'action:', 'specimen:'],
    'CARD.md': ['**Claim**', '## Read first', '## The question'],
  };
  let bad = 0;
  for (const [file, needles] of Object.entries(required)) {
    const found = templates.find((t) => t.name === `templates/${file}`);
    if (!found) { bad++; note(false, `templates/${file} is missing — the kit is incomplete`); continue; }
    const absent = needles.filter((n) => !found.text.includes(n));
    if (absent.length) { bad++; note(false, `templates/${file}: missing ${absent.join(' · ')}`); }
  }
  note(bad === 0, `the templates: ${templates.length} copy-me file(s) carry the shape the guide names`);
}

// ── 8 · the sources: every external link answers, or is named when it does not ────────────
// The failure this check exists for is a dead citation that passes because the network
// hiccuped. So: a URL that refuses a probe is named and not counted; a URL that 404s, or
// whose domain does not resolve, is a failure — and a machine with no network at all says
// so once, by count, instead of fifteen times in the shape of a pass.
{
  const externals = new Set();
  for (const file of allFiles) {
    for (const m of file.text.matchAll(/(?<!!)\[[^\]]*\]\(([^)\s]+)\)/g)) if (/^https?:/.test(m[1])) externals.add(m[1]);
  }

  let network = null; // null = not asked yet
  const networkIsUp = async () => {
    if (network !== null) return network;
    try {
      const res = await fetch('https://example.com', { method: 'HEAD', signal: AbortSignal.timeout(8000) });
      network = res.status > 0;
    } catch { network = false; }
    return network;
  };

  let unanswered = 0;
  for (const url of [...externals].sort()) {
    try {
      const ctrl = AbortSignal.timeout(8000);
      let res = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: ctrl });
      if (res.status === 403 || res.status === 429) {
        // Some hosts refuse HEAD but answer GET (bot gates). The probe was refused, not the link.
        res = await fetch(url, { method: 'GET', redirect: 'follow', signal: ctrl });
      }
      if (res.status === 403 || res.status === 429) {
        console.log(`  ok  external ${url} refuses the probe (${res.status}) — named, not counted`);
      } else {
        note(res.ok, `external ${url} answers ${res.status}`);
      }
    } catch (e) {
      const cause = e?.cause || {};
      const code = cause.code || e?.code || '';
      const noDns = /ENOTFOUND|EAI_AGAIN|ERR_NAME_NOT_RESOLVED/.test(code + ' ' + String(cause.message || ''));
      if (noDns) {
        note(false, `external ${url} does not resolve — the domain has no DNS answer`);
      } else if (!(await networkIsUp())) {
        unanswered++;
      } else {
        note(false, `external ${url} did not answer (${code || 'timed out'}) — the link could not be verified`);
      }
    }
  }
  if (unanswered) {
    note(true, `external links: ${unanswered} could not be checked because this machine has no network — named, not hidden`);
  }
}

console.log(failed === 0 ? 'PASS — the guide checks out against itself.' : `${failed} failure(s) — the list above is the receipt.`);
process.exit(failed === 0 ? 0 : 1);
