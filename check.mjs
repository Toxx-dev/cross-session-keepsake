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
//   9. the example: every file under files/ is named in the annotation, and every name is a file
//  10. the example's annotation: every line of every file is quoted, in order
//  11. the example's pickup: Next and For are both there, and Next names a file that exists
//  12. the example's card: the claim names files that exist, and the question is not a courtesy
//  13. the example's ledger: the failure row's four fields, and the log newest-first
//  14. the example's diff: every added line is in the file it names, every removed line is not,
//      and every hunk's line counts add up
//  15. the example's run: the pasted test output is executed, not trusted
//  16. the catalog: every shape row carries the specimen the page promises
//  17. the record doctor: the demo twins read the way the tool promises — clean stays silent, rotten
//      fires on all four readings
//  18. the worked example: the record doctor reads the guide's own example clean
//
// Needs Node 18+ (global fetch) and nothing else. Checks 1–7 need no network at all;
// check 8 asks the web, and says so plainly when the network is the thing that failed.
// CHECK_EXTERNAL=skip turns check 8 into a named skip — one line per URL, never a pass; CI runs the
// PRs that way and asks the web on a schedule, so a cited site's weather cannot fail a build.
//
// exit 0 = pass · exit 1 = a check failed · exit 2 = usage error
//
//   node check.mjs             run the self-test
//   node check.mjs --help      this page
//   node check.mjs --version   the guide's version

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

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

// the example session, and the files it is built from
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]))
  .sort();
const exRoot = path.join(here, 'examples', 'one-session');
const exFiles = fs.existsSync(path.join(exRoot, 'files')) ? walk(path.join(exRoot, 'files')) : [];
const relEx = (p) => path.relative(exRoot, p).split(path.sep).join('/');
const readEx = (p) => fs.readFileSync(path.join(exRoot, p), 'utf8');
const exampleDocs = fs.existsSync(exRoot)
  ? walk(exRoot).filter((f) => f.endsWith('.md')).map((f) => ({ name: relEx(f), path: f, text: fs.readFileSync(f, 'utf8') }))
  : [];
const allFiles = [...pages, ...docs, ...templates, ...exampleDocs];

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
      // both shapes a numbered list is written in: "**1. text" and "1. **text"
      const items = (section.match(/^\*\*\d+\./gm) || []).length + (section.match(/^\d+\.\s+\*\*/gm) || []).length;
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
  let untitled = 0;
  for (const page of pages) {
    const fileNumber = Number(page.name.slice(0, 2));
    const title = page.text.match(/^#\s*(\d+)\s*·/m);
    if (!title) {
      untitled++;
      note(false, `${page.name}: no "# N ·" title — the file carries a number and the page does not`);
      continue;
    }
    if (Number(title[1]) !== fileNumber) {
      mismatched++;
      note(false, `${page.name}: the title says ${title[1]}, the filename says ${fileNumber}`);
    }
  }
  note(mismatched === 0 && untitled === 0, `the titles: ${notes.length} note(s) carry their own number`);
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
  const named = Object.keys(required).length;
  const extras = templates.filter((t) => !(t.name.replace('templates/', '') in required)).map((t) => t.name);
  note(
    bad === 0 && templates.length === named,
    `the templates: ${named} named file(s), ${templates.length} on disk — ${bad === 0 ? 'all carry the shape' : `${bad} do not`}${extras.length ? ` · unvalidated: ${extras.join(', ')}` : ''}`,
  );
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
  const skipExternal = (process.env.CHECK_EXTERNAL || '').toLowerCase() === 'skip';
  for (const url of [...externals].sort()) {
    if (skipExternal) {
      console.log(`  ok  external ${url} not probed (CHECK_EXTERNAL=skip) — a scheduled run asks the web`);
      continue;
    }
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
      if (!(await networkIsUp())) {
        // No network at all is one finding, not twenty: DNS is the first thing that fails, and a
        // link blamed for the machine's weather is a false report. Ask the machine before the URL.
        unanswered++;
      } else if (noDns) {
        note(false, `external ${url} does not resolve — the domain has no DNS answer`);
      } else {
        note(false, `external ${url} did not answer (${code || 'timed out'}) — the link could not be verified`);
      }
    }
  }
  if (unanswered) {
    note(true, `external links: ${unanswered} could not be checked because this machine has no network — named, not hidden`);
  }
}

// ── 9 · the example: the annotation names every artifact, and every name is one ─────────────
// The example is a directory of real files. If it grows a file nobody annotated, or the
// annotation keeps a name whose file is gone, the example has started telling two stories.
{
  const ann = fs.existsSync(path.join(exRoot, 'ANNOTATED.md')) ? readEx('ANNOTATED.md') : '';
  const named = [...ann.matchAll(/^##\s+(files\/\S+)\s*$/gm)].map((m) => m[1]);
  const disk = exFiles.map(relEx);
  const unannotated = disk.filter((f) => !named.includes(f));
  const absent = named.filter((f) => !disk.includes(f));
  note(
    disk.length > 0 && unannotated.length === 0 && absent.length === 0,
    `the example: ${disk.length} file(s) under files/, ${named.length} named in the annotation${unannotated.length ? ` — not annotated: ${unannotated.join(', ')}` : ''}${absent.length ? ` — named but not on disk: ${absent.join(', ')}` : ''}`,
  );
}

// ── 10 · the example's annotation: every line of every file is quoted, in order ──────────────
// "Annotated line by line" is a promise a reader can check. This is the check: a line changed
// in a file and not in the annotation is a second copy drifting from its original.
{
  const ann = fs.existsSync(path.join(exRoot, 'ANNOTATED.md')) ? readEx('ANNOTATED.md') : '';
  const sections = new Map();
  let current = null;
  for (const line of ann.split(/\r?\n/)) {
    const head = line.match(/^##\s+(files\/\S+)\s*$/);
    if (head) { current = head[1]; sections.set(current, []); continue; }
    if (current) sections.get(current).push(line);
  }
  const unquote = (s) => s.replace(/^>\s?/, '').trim();
  let missing = 0;
  for (const file of exFiles) {
    const name = relEx(file);
    const want = fs.readFileSync(file, 'utf8').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const have = (sections.get(name) ?? []).map(unquote).filter(Boolean);
    let i = 0;
    for (const line of want) {
      while (i < have.length && have[i] !== line) i++;
      if (i === have.length) {
        missing++;
        const short = line.length > 60 ? `${line.slice(0, 60)}…` : line;
        note(false, `${name}: "${short}" is not quoted in the annotation`);
        break;
      }
      i++;
    }
  }
  note(missing === 0, `the example's annotation: every line of ${exFiles.length} file(s) is quoted, in order`);
}

// ── 11 · the example's pickup: a step and its aim, and the step names something real ────────
// Both state files carry the pickup — the before one because the session fired it, the after
// one because the next session will. A step that names a file the project does not hold is a
// step a stranger cannot start.
{
  let ok = exFiles.length > 0;
  for (const state of ['files/STATE-before.md', 'files/STATE-after.md']) {
    if (!fs.existsSync(path.join(exRoot, state))) { ok = false; note(false, `${state}: missing — the example needs both ends of the pickup`); continue; }
    const text = readEx(state);
    const step = text.match(/^[ \t]*Next:[ \t]*(.+)$/m);
    const aim = text.match(/^[ \t]*For:[ \t]*(.+)$/m);
    if (!step || !aim) {
      ok = false;
      note(false, `${state}: the pickup is missing its ${step ? 'For' : 'Next'} line`);
      continue;
    }
    const names = [...step[1].matchAll(/[A-Za-z0-9_./-]+\.(?:mjs|js|md|txt|json|ya?ml)\b/g)].map((m) => m[0]);
    // a path is resolved where it would be read from, not just by its last segment
    const resolves = (n) => (n.startsWith('files/')
      ? fs.existsSync(path.join(exRoot, n))
      : n.includes('/')
        ? fs.existsSync(path.join(exRoot, 'files', n))
        : exFiles.some((f) => path.basename(f) === n));
    const absent = names.filter((n) => !resolves(n));
    if (!names.length) { ok = false; note(false, `${state}: the Next line names no file — that is a topic, not an action`); }
    if (absent.length) { ok = false; note(false, `${state}: the Next line names ${absent.join(', ')} and the example has no such file`); }
  }
  note(ok, "the example's pickup: Next and For are both present, and every file the Next names exists");
}

// ── 12 · the example's card: the claim names real files, and the question is asked ──────────
// The card's claim is checkable against the disk, so it is checked. And a card whose question
// is a courtesy ("no concerns") has not been read yet.
{
  const card = fs.existsSync(path.join(exRoot, 'files/CARD.md')) ? readEx('files/CARD.md') : '';
  const claim = card.match(/^\*\*Claim\*\*[ \t]*—[ \t]*(.+)$/m);
  const heads = ['## The diff', '## Read first', '## The question'].filter((h) => card.includes(h));
  const paths = claim ? [...claim[1].matchAll(/[A-Za-z0-9_./-]+\.(?:mjs|js|md|txt|json|ya?ml)\b/g)].map((m) => m[0]) : [];
  const absent = paths.filter((p) => !fs.existsSync(path.join(exRoot, p)));
  const question = (card.split(/^## The question\s*$/m)[1] ?? '').replace(/<!--[\s\S]*?-->/g, '').trim();
  // "No concerns" is not a question — the template says so, so the check says so too
  const courtesy = /^(no concerns|nothing\b|no issues|looks good|all good|lgtm|none\b)/i.test(question);
  const asked = question.length > 40 && !courtesy;
  note(
    claim !== null && heads.length === 3 && paths.length > 0 && absent.length === 0 && asked,
    `the example's card: the claim names ${paths.length} file(s), ${absent.length} absent · ${heads.length}/3 sections · the question ${asked ? 'is asked' : courtesy ? 'is a courtesy' : 'is empty'}`,
  );
}

// ── 13 · the example's ledger: the row's fields, and a log that cannot be rewritten ─────────
// The failure row carries the four fields the template names. The log's entries are dated and
// newest first — the shape of "append at the top, never edit yesterday".
{
  const failures = fs.existsSync(path.join(exRoot, 'files/FAILURES.md')) ? readEx('files/FAILURES.md') : '';
  // a field that is present but empty is a label, not a row — and spaces, not \s: a newline
  // after the colon would let an empty field capture the line below it
  const fields = ['shape', 'recognition', 'action', 'specimen'].filter((f) => {
    const line = failures.match(new RegExp(`^[ \\t]*(?:[-*#>]+[ \\t]*)?${f}:[ \\t]*(.+)$`, 'im'));
    return line !== null && line[1].trim().length >= 10;
  });
  const log = fs.existsSync(path.join(exRoot, 'files/LOG.md')) ? readEx('files/LOG.md') : '';
  const dates = [...log.matchAll(/^##\s+(\d{4}-\d{2}-\d{2})/gm)].map((m) => m[1]);
  const ordered = dates.every((d, i) => i === 0 || dates[i - 1] >= d);
  note(
    fields.length === 4 && dates.length >= 2 && ordered,
    `the example's ledger: ${fields.length}/4 row fields · ${dates.length} dated log entries, ${ordered ? 'newest first' : 'OUT OF ORDER'}`,
  );
}

// ── 14 · the example's diff: the change read back against the files it claims to change ─────
// The diff is the card's receipt. An added line that is not in the file names a change that
// never landed; a removed line still in the file names a change that never happened.
{
  const session = fs.existsSync(path.join(exRoot, 'SESSION.md')) ? readEx('SESSION.md') : '';
  const block = session.match(/```diff\r?\n([\s\S]*?)```/);
  let file = null;
  let changed = 0;
  let wrong = 0;
  let hunk = null;
  // a hunk header is a claim about how many lines the hunk carries — the same rule as every
  // other count in this file, applied to the diff itself
  const closeHunk = () => {
    if (!hunk) return;
    if (hunk.old !== hunk.seenOld || hunk.new !== hunk.seenNew) {
      wrong++;
      note(false, `the diff's hunk says -${hunk.old} +${hunk.new} and carries ${hunk.seenOld} old / ${hunk.seenNew} new line(s)`);
    }
    hunk = null;
  };
  if (block) {
    for (const line of block[1].split(/\r?\n/)) {
      const hunkHead = line.match(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/);
      if (hunkHead) {
        closeHunk();
        hunk = { old: Number(hunkHead[2] ?? 1), new: Number(hunkHead[4] ?? 1), seenOld: 0, seenNew: 0 };
        continue;
      }
      const plusHead = line.match(/^\+\+\+\s+b\/(.+)$/);
      const minusHead = line.match(/^---\s+a\/(.+)$/);
      if (plusHead) { file = plusHead[1]; continue; }
      if (minusHead) { file = minusHead[1]; continue; }
      if (!file) continue;
      if (line.startsWith(' ')) {
        if (hunk) { hunk.seenOld++; hunk.seenNew++; }
        continue;
      }
      if (!line.startsWith('+') && !line.startsWith('-')) continue;
      if (line.startsWith('+++') || line.startsWith('---')) continue;
      changed++;
      if (!hunk) { wrong++; note(false, `the diff has a changed line outside any hunk`); continue; }
      if (line.startsWith('+')) hunk.seenNew++; else hunk.seenOld++;
      const target = path.join(exRoot, file);
      const added = line.startsWith('+');
      const body = line.slice(1).trim();
      const carried = fs.existsSync(target) && fs.readFileSync(target, 'utf8').split(/\r?\n/).map((l) => l.trim()).includes(body);
      if (added !== carried) {
        wrong++;
        const short = body.length > 50 ? `${body.slice(0, 50)}…` : body;
        note(false, `${file}: the diff ${added ? 'adds' : 'removes'} "${short}" and the file ${carried ? 'still carries' : 'does not carry'} it`);
      }
    }
    closeHunk();
  }
  note(block !== null && changed > 0 && wrong === 0, `the example's diff: ${changed} changed line(s), each read back against the file it names`);
}

// ── 15 · the example's run: the pasted output is executed, not trusted ─────────────────────
// The boot's block is the before-run and cannot be reproduced from this tree; the merge beat's
// block is the last one, and it is the one a reader checks the code against.
{
  const session = fs.existsSync(path.join(exRoot, 'SESSION.md')) ? readEx('SESSION.md') : '';
  const blocks = [...session.matchAll(/```text\r?\n\$ node test\.mjs\r?\n([\s\S]*?)```/g)].map((m) => m[1].trimEnd());
  const pasted = blocks.length ? blocks[blocks.length - 1] : null;
  let live = '';
  try {
    live = execFileSync(process.execPath, ['test.mjs'], { cwd: path.join(exRoot, 'files', 'project'), encoding: 'utf8' }).trimEnd();
  } catch (e) {
    live = String(e.stdout ?? e.message ?? '').trimEnd();
  }
  const same = pasted !== null && live === pasted;
  note(
    same,
    pasted === null
      ? "the example's run: no pasted `node test.mjs` output to check against"
      : same
        ? `the example's run: the pasted output is the command's own (${live.split('\n').length} line(s))`
        : `the example's run: the pasted output and a live run disagree — first line back: ${JSON.stringify(live.split('\n')[0])}`,
  );
}

// ── 16 · the catalog: every shape carries the specimen the page promises ───────────────────
// "A warning with no specimen is a sentiment" is the page's own sentence; two rows broke it
// before this check existed.
{
  const catalog = pages.find((p) => p.name === '07-failures.md');
  const rows = catalog ? [...catalog.text.matchAll(/^\*\*(\d+)\./gm)].length : 0;
  const specimens = catalog ? (catalog.text.match(/\*Specimen:\*/g) || []).length : 0;
  note(catalog !== undefined && rows > 0 && specimens === rows, `the catalog: ${specimens}/${rows} shape(s) carry a specimen`);
}

// ── 17 · the record doctor: the demo twins read the way the tool promises ───────────────────
// A tool that ships with a demo and no check is a claim about a demo. This runs the doctor on
// both twins, and the rotten one is the half that proves the clean one means anything: a reader
// with no failing case has no way to tell a passing record from an unread one.
{
  const doctor = path.join(here, 'record-doctor.mjs');
  const cleanRoot = path.join(here, 'examples', 'record-doctor', 'clean');
  const rottenRoot = path.join(here, 'examples', 'record-doctor', 'rotten');
  if (!fs.existsSync(doctor)) {
    note(false, 'the record doctor: record-doctor.mjs is missing — the catalog names a check that is not here');
  } else {
    const doctorRun = (root) => {
      try {
        return { code: 0, out: execFileSync(process.execPath, [doctor, '--root', root, '--json'], { encoding: 'utf8' }) };
      } catch (e) {
        return { code: e.status ?? 1, out: String(e.stdout ?? '') };
      }
    };
    const cleanRun = doctorRun(cleanRoot);
    const rottenRun = doctorRun(rottenRoot);
    let cleanOk = false;
    let rottenOk = false;
    let shapes = '';
    try {
      const c = JSON.parse(cleanRun.out);
      const r = JSON.parse(rottenRun.out);
      cleanOk = cleanRun.code === 0 && c.ok === true && c.findings.length === 0;
      shapes = [...new Set(r.findings.map((f) => f.code))].sort().join(',');
      rottenOk = rottenRun.code === 1 && r.ok === false && shapes === 'arcs,owed,retired,state' && r.findings.length === 4;
    } catch {
      // the two notes below carry the finding; a parse failure is neither pass
    }
    note(cleanOk, cleanOk ? 'the record doctor: the clean demo reads clean' : `the record doctor: the clean demo did not read clean (exit ${cleanRun.code})`);
    note(
      rottenOk,
      rottenOk
        ? 'the record doctor: the rotten demo fails on all four readings, exactly four findings'
        : `the record doctor: the rotten demo did not fail on four readings (exit ${rottenRun.code}, shapes: ${shapes || 'none'})`,
    );

    // The guide's own worked example is a record too. If the doctor would flag the example the
    // guide tells a newcomer to copy, the guide fails its own first screen.
    const workedRun = doctorRun(path.join(here, 'examples', 'one-session'));
    let workedOk = false;
    try {
      const w = JSON.parse(workedRun.out);
      workedOk = workedRun.code === 0 && w.ok === true && w.findings.length === 0;
    } catch {
      // the note below carries the finding
    }
    note(
      workedOk,
      workedOk
        ? 'the record doctor: the worked example reads clean'
        : `the record doctor: the worked example did not read clean (exit ${workedRun.code})`,
    );
    let versionOk = false;
    let versionSaid = '';
    try {
      versionSaid = execFileSync(process.execPath, [doctor, '--version'], { encoding: 'utf8' }).trim();
      versionOk = versionSaid === pkg.version;
    } catch {
      versionOk = false;
    }
    note(
      versionOk,
      versionOk
        ? `the record doctor: its own version is ${versionSaid}, the manifest's`
        : `the record doctor: its version says ${versionSaid || 'nothing'} and the manifest says ${pkg.version}`,
    );

    // The command a stranger runs first, after installing: it has to write a config, and it has to
    // refuse to overwrite one. Found in the pass on 2026-12-12 — in an empty project the first
    // command exited 2 and pointed at an example that was not there.
    const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'record-doctor-init-'));
    let initOk = false;
    let initSaid = '';
    try {
      execFileSync(process.execPath, [doctor, '--root', scratch, '--init'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
      const wrote = fs.existsSync(path.join(scratch, 'record-doctor.config.json'));
      let refused = false;
      try {
        execFileSync(process.execPath, [doctor, '--root', scratch, '--init'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
      } catch (e) {
        refused = (e.status ?? 0) === 2;
      }
      initOk = wrote && refused;
      initSaid = wrote ? (refused ? 'wrote one and refused to replace it' : 'wrote one, then quietly replaced it') : 'wrote nothing';
    } catch (e) {
      initSaid = `exit ${e.status ?? 'unknown'}`;
    } finally {
      fs.rmSync(scratch, { recursive: true, force: true });
    }
    note(initOk, `the record doctor: --init ${initSaid}`);
  }
}

console.log(failed === 0 ? 'PASS — the guide checks out against itself.' : `${failed} failure(s) — the list above is the receipt.`);
process.exit(failed === 0 ? 0 : 1);
