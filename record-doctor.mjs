#!/usr/bin/env node
// record-doctor.mjs — four readings over the pages of a record, and what makes each one fail.
//
// WHY THIS EXISTS. The guide's catalog lists seven checks and ships two of them as tools of their
// own (the receipts audit and the drift register). The pages check was still "later" — and a catalog
// that promises a check nobody built is the overclaim the guide's own approach warns about. This is
// the pages check and the two readings the catalog never had: whether every open item can actually
// be closed by someone, and whether every struck name carries a verdict instead of quietly reading
// as live.
//
// WHAT IT IS NOT. It does not audit claims (that is the receipts audit), does not count repeats
// (that is the drift register), and asks nothing of the network. It reads files and decides whether
// the record contradicts itself. Four pages, one second, no dependencies — because a check that
// takes ten minutes gets trusted instead of run.
//
// THE FOUR READINGS
//   state    the state page is the pickup and nothing else — three headings, a step and its aim,
//            under the ceiling you set
//   arcs     the state page is as new as the log's own newest entry, and the log is newest-first
//   owed     every open item carries a gate and a filed date, so it can be closed or aged
//   retired  every name the config declares struck carries a verdict in the record, and a verdict
//            naming a successor names one that exists
//
//   node record-doctor.mjs                 read ./ against ./record-doctor.config.json
//   node record-doctor.mjs --root <dir>    read that record instead
//   node record-doctor.mjs --config <file> use another config
//   node record-doctor.mjs --init          write a config here from the packaged example
//   node record-doctor.mjs --json          the readings as data
//   node record-doctor.mjs --self-test     prove each reading can fail
//   node record-doctor.mjs --help          this page
//
// exit 0 = clean · 1 = findings · 2 = usage error, or a config that cannot be used
//
// A reading that cannot read its page says so and fails. "I could not tell" is never printed as ok:
// a rate of zero from nothing counted is how a check that stopped working stays green for a year.
// A Windows record — CRLF, a byte-order mark — is not rot and never fires; the text is normalised
// at the door, because a check that cries wolf on a line ending is switched off within a week.
// And what it cannot do is named as plainly: it checks the *shape* of a pickup, not whether the
// step in it is a good one, and it reads no git history, no code, and nothing off the network.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const VERSION = '0.1.0';
const READING_NAMES = ['state', 'arcs', 'owed', 'retired'];

const USAGE = `record-doctor.mjs — four readings over the pages of a record.

  node record-doctor.mjs                 read ./ against ./record-doctor.config.json
  node record-doctor.mjs --root <dir>    read that record instead
  node record-doctor.mjs --config <file> use another config
  node record-doctor.mjs --init          write a config here from the packaged example
  node record-doctor.mjs --json          the readings as data
  node record-doctor.mjs --self-test     prove each reading can fail
  node record-doctor.mjs --help          this page
  node record-doctor.mjs --version       this tool's version

exit 0 = clean · 1 = findings · 2 = usage error, or a config that cannot be used

  state    the state page is the pickup and nothing else
  arcs     the state page is as new as the log's own newest entry
  owed     every open item carries a gate, so someone can close it
  retired  every struck name carries a verdict, so nothing piles up

What it does not do: it cannot tell a step from a topic — it checks that a pickup carries both a
Next and a For, not that the step is a good one — and it reads no git history, no code, and
nothing off the network. A page it cannot read is a finding, never a pass.

The config names the pages, the ceiling, the gate words and the struck names. In a project with
none:  record-doctor --init  writes one, and it is yours to edit.`;

// ── arguments ────────────────────────────────────────────────────────────────────────────────────
const argv = process.argv.slice(2);
const arg = (name) => {
  const i = argv.indexOf(`--${name}`);
  return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : null;
};
const has = (name) => argv.includes(`--${name}`);

if (has('help') || argv.includes('-h')) {
  console.log(USAGE);
  process.exit(0);
}
if (has('version') || argv.includes('-v')) {
  console.log(VERSION);
  process.exit(0);
}
const known = ['root', 'config', 'json', 'self-test', 'init', 'help', 'version'];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '-h' || a === '-v') continue;
  if (!a.startsWith('--')) die2(`record-doctor: unexpected argument "${a}" — try --help`);
  const name = a.slice(2);
  if (!known.includes(name)) die2(`record-doctor: unknown flag --${name} — try --help`);
  if (name === 'root' || name === 'config') {
    const value = argv[i + 1];
    if (!value || value.startsWith('--')) die2(`record-doctor: --${name} needs a value — try --help`);
    i++;
  }
}

// ── the reading, and the only way to report ──────────────────────────────────────────────────────
// Every finding is one line: what was read, what was found instead. A reading that finds nothing
// still prints — quiet is a reading, not an absence — so a check that silently stopped is visible.
function die2(message) {
  console.error(message);
  process.exit(2);
}

const norm = (t) => String(t).replace(/\r\n/g, '\n');
const lines = (t) => norm(t).split('\n');
const trim60 = (s) => {
  const one = String(s).replace(/\*\*|`/g, '').replace(/\s+/g, ' ').trim();
  return one.length > 60 ? `${one.slice(0, 57)}...` : one;
};

function readText(file) {
  try {
    // A record written on Windows may carry CRLF and a byte-order mark. Neither is rot, and a
    // reading that fires on them is a reading a stranger switches off in the first week — which is
    // how a check that works ends up trusted instead of run. Both are stripped at the door.
    return fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  } catch {
    return null;
  }
}

// The date a page says it was written, read from frontmatter first and from the prose second. A
// page with no date is not "current" — it is unreadable, and the arcs reading says so.
function dateOf(textIn) {
  if (!textIn) return null;
  const text = norm(textIn);
  const fm = text.match(/^---\n([\s\S]*?)\n---/);
  const zone = fm ? fm[1] : '';
  const inZone = zone.match(/^\s*(?:updated|date|last[- ]close)\s*:\s*(\d{4}-\d{2}-\d{2})/im);
  if (inZone) return inZone[1];
  const inProse = text.match(/\b(?:updated[:\s]+|as of[:\s]+|last close[:\s]+)(\d{4}-\d{2}-\d{2})/i);
  return inProse ? inProse[1] : null;
}

// The latest date a page may carry and still be "today or close to it". Read from the clock at the
// moment of the check, because a page dated in the future is only a fact against the day it is
// read — and a date years ahead disarms the arcs reading permanently.
function daysAhead(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// `## ` sections only, and never inside a fence: a record about writing a record quotes its own
// format, and a quoted heading is an example, not the page's outline. A fenced `## Notes` once
// read as a fourth heading (2026-12-12).
function sections(text) {
  const out = [];
  let cur = null;
  let fence = null;
  for (const line of lines(text)) {
    const f = line.match(/^\s*(```+|~~~+)/);
    if (f) {
      if (!fence) {
        fence = f[1][0];
        if (cur) cur.body.push(line);
        continue;
      }
      if (f[1][0] === fence) {
        fence = null;
        if (cur) cur.body.push(line);
        continue;
      }
    }
    if (fence) {
      if (cur) cur.body.push(line);
      continue;
    }
    const h = line.match(/^##\s+(.+?)\s*$/);
    if (h) {
      cur = { title: h[1], body: [] };
      out.push(cur);
    } else if (cur) {
      cur.body.push(line);
    }
  }
  return out.map((s) => ({ title: s.title, body: s.body.join('\n') }));
}

// A path a stranger wrote in a config, made to work on the machine reading it: a Windows separator
// in a POSIX config is a literal character, and the record would read as missing.
const resolveIn = (root, rel) => path.join(root, ...String(rel).split(/[\\/]+/).filter(Boolean));

// The readings find Open and Next by name: a config may name a fourth heading, or order them
// differently, and the section is the one spelled that way — not "second-to-last" by position.
const headingNamed = (headings, name, fallbackIndex) => {
  const list = Array.isArray(headings) ? headings : [];
  return list.find((h) => String(h).toLowerCase() === name) ?? list[fallbackIndex] ?? name;
};

// ── reading 1 · state — the page is the pickup and nothing else ─────────────────────────────────
function readingState(cfg, stateText) {
  const findings = [];
  const page = cfg.pages.state;
  if (stateText === null) {
    return {
      ok: false,
      note: `${page} does not exist`,
      findings: [{ code: 'state', text: `${page} does not exist — the record has no page to read first, so nothing else can be trusted to be current` }],
    };
  }

  const secs = sections(stateText);
  const want = cfg.state.headings.map((h) => h.toLowerCase());
  const got = secs.map((s) => s.title.toLowerCase());

  if (got.length !== want.length) {
    findings.push({
      code: 'state',
      text: `${page} has ${got.length} headings — a state page has ${want.length} (${cfg.state.headings.join(', ')}), and this one grew a second life: ${got.join(' · ')}`,
    });
  } else if (got.some((g, i) => g !== want[i])) {
    findings.push({
      code: 'state',
      text: `${page}'s headings read ${got.join(' · ')} — the page is meant to read ${want.join(' · ')}`,
    });
  }

  // An empty Open is the goal state, not rot: "nothing owed" is written by writing nothing, and the
  // owed reading says the same thing in the same run. Every other heading with nothing under it is
  // a heading a reader has to guess at. (Found on 2026-12-12: before this, the only
  // passing Open was one carrying a gated, dated bullet — so the end state of the whole method was
  // a record that failed its own check.)
  const openTitle = headingNamed(cfg.state.headings, 'open', cfg.state.headings.length - 2).toLowerCase();
  for (const s of secs) {
    if (s.title.toLowerCase() === openTitle) continue;
    if (!s.body.trim()) {
      findings.push({ code: 'state', text: `"${s.title}" is empty — a heading with nothing under it is a heading a reader has to guess at` });
    }
  }

  const nextTitle = headingNamed(cfg.state.headings, 'next', want.length - 1).toLowerCase();
  const next = secs.find((s) => s.title.toLowerCase() === nextTitle);
  if (next) {
    const nextLine = next.body.match(/^\s*Next\s*:\s*(.+)$/m);
    if (!nextLine) {
      findings.push({ code: 'state', text: `${page}'s "${next.title}" carries no "Next:" line — the next action is the one thing this page exists to hand over` });
    } else if (/^<.*>$/.test(nextLine[1].trim())) {
      // The template's own placeholder is not a step: a reader who never replaced it is handed
      // "add <the thing>" and has to do the page's one job themselves.
      findings.push({ code: 'state', text: `${page}'s "Next:" is still a placeholder — <one action, executable by a stranger> — and a step a reader has to fill in is the page not doing its job` });
    }
    if (!/^\s*For\s*:\s*\S/m.test(next.body)) {
      findings.push({ code: 'state', text: `${page}'s "Next:" carries no "For:" line — a step without its aim is the gap a later session fills with a plausible invention` });
    }
  }

  // Measured on the normalised text, not the raw bytes: the ceiling is about how long the page
  // reads, and a Windows copy of the same page is not half a kilobyte longer than the page. Charging
  // a record for its line endings was caught on 2026-12-12.
  const bytes = Buffer.byteLength(norm(stateText), 'utf8');
  if (bytes > cfg.state.ceiling) {
    findings.push({
      code: 'state',
      text: `${page} is ${bytes.toLocaleString('en-US')} bytes, past the ${cfg.state.ceiling.toLocaleString('en-US')} ceiling — a page that grows into a diary stops being read, and a memory nobody reads is indistinguishable from no memory`,
    });
  }

  return {
    ok: findings.length === 0,
    note: findings.length ? null : `${page} — ${secs.length} headings, ${bytes.toLocaleString('en-US')} bytes of ${cfg.state.ceiling.toLocaleString('en-US')}`,
    findings,
  };
}

// ── reading 2 · arcs — the page is as new as the log it answers to ──────────────────────────────
function readingArcs(cfg, stateText, logText) {
  const findings = [];
  const logPage = cfg.pages.log;

  if (logText === null) {
    return {
      ok: false,
      note: `${logPage} does not exist`,
      findings: [{ code: 'arcs', text: `${logPage} does not exist — the log is what the state page's freshness is measured against, and there is nothing to measure` }],
    };
  }

  const entries = [...logText.matchAll(/^##\s+(\d{4}-\d{2}-\d{2})(?:\s+[—–-]\s+Entry\s+(\d+))?/gm)].map((m) => ({
    date: m[1],
    n: m[2] ? Number(m[2]) : null,
  }));

  if (entries.length === 0) {
    return {
      ok: false,
      note: `${logPage} carries no dated entries`,
      findings: [{ code: 'arcs', text: `${logPage} carries no "## YYYY-MM-DD" entries — the log's newest entry is what the state page is compared to, and this log cannot be read` }],
    };
  }

  for (let i = 1; i < entries.length; i++) {
    if (entries[i].date > entries[i - 1].date) {
      findings.push({
        code: 'arcs',
        text: `${logPage} is not newest-first — ${entries[i].date} sits below ${entries[i - 1].date}, and "append at the top" is the rule that keeps the newest entry the one a reader meets first`,
      });
      break;
    }
  }

  const seen = new Map();
  for (const e of entries) {
    if (e.n === null) continue;
    if (seen.has(e.n)) {
      findings.push({ code: 'arcs', text: `${logPage} uses entry number ${e.n} twice — a number that repeats cannot settle which close it names` });
      break;
    }
    seen.set(e.n, true);
  }

  const stateDate = dateOf(stateText);
  const newest = entries[0].date;
  if (!stateDate) {
    findings.push({
      code: 'arcs',
      text: `${cfg.pages.state} carries no date — the log's newest entry is ${newest}, and a page with no date cannot be compared to it (unreadable is a finding, never a pass)`,
    });
  } else if (stateDate < newest) {
    findings.push({
      code: 'arcs',
      text: `${cfg.pages.state} is ${stateDate}, ${logPage}'s newest entry is ${newest} — a close wrote the log and left the page behind, and the next session boots on the older of the two`,
    });
  } else if (stateDate > daysAhead(2)) {
    // A page dated years ahead is not current, it is a typo that disarms the reading: every entry
    // the log ever gains will be older than it, so arcs can never fire for that record again.
    // Two days of slack, because a close just after midnight is not a defect.
    findings.push({
      code: 'arcs',
      text: `${cfg.pages.state} is dated ${stateDate}, which is in the future — a page ahead of today is a typo with consequences: every entry the log gains from here reads as older than it, so this reading can never fire again`,
    });
  }

  return {
    ok: findings.length === 0,
    note: findings.length ? null : `${entries.length} dated entries, newest ${newest}, and the state page is ${stateDate} — as new or newer`,
    findings,
  };
}

// ── reading 3 · owed — every open line can be closed by someone ────────────────────────────────
function readingOwed(cfg, stateText) {
  if (stateText === null) {
    return {
      ok: false,
      note: `${cfg.pages.state} does not exist`,
      findings: [{ code: 'owed', text: `${cfg.pages.state} does not exist — there is no "Open" to read` }],
    };
  }

  const secs = sections(stateText);
  const openTitle = headingNamed(cfg.state.headings, 'open', cfg.state.headings.length - 2);
  const open = secs.find((s) => s.title.toLowerCase() === openTitle.toLowerCase());
  if (!open) {
    return {
      ok: false,
      note: `no "${openTitle}" heading`,
      findings: [{ code: 'owed', text: `${cfg.pages.state} carries no "${openTitle}" heading — an item that is owed and unwritten is the one nobody closes` }],
    };
  }

  // The item parser reads what a person writes: a bullet, an ordered marker, a deeper bullet that is
  // detail about the item above, and a fence that quotes the shape without being an item. It used to
  // be bullets-only and indent-blind, which turned a sub-bullet into an owed item with no gate and
  // refused a numbered list whose gates and dates it could read perfectly well.
  const items = [];
  let cur = null;
  let baseIndent = null;
  let fence = null;
  for (const line of lines(open.body)) {
    const f = line.match(/^\s*(```+|~~~+)/);
    if (f) {
      if (!fence) { fence = f[1][0]; continue; }
      if (f[1][0] === fence) { fence = null; continue; }
    }
    if (fence) continue;

    const marker = line.match(/^(\s*)([-*]|\d+[.)])\s+(.*)$/);
    if (marker) {
      const indent = marker[1].length;
      if (baseIndent === null) baseIndent = indent;
      if (cur !== null && indent > baseIndent) {
        cur += ` ${marker[3]}`;
      } else {
        if (cur !== null) items.push(cur);
        cur = marker[3];
      }
    } else if (cur !== null && line.trim()) {
      cur += ` ${line.trim()}`;
    }
  }
  if (cur !== null) items.push(cur);

  if (items.length === 0) {
    // An empty Open section is honest — nothing owed. A section with words in it and no bullets is
    // not: whatever is owed there is written as prose or a table, and a line without a bullet has
    // no shape the gate can be read off. Reading that as "nothing owed" was this tool's first
    // false ok, found by planting exactly it on 2026-12-12.
    const body = open.body.trim();
    if (body) {
      return {
        ok: false,
        note: `"${open.title}" has words and no bullet items`,
        findings: [{
          code: 'owed',
          text: `${cfg.pages.state}'s "${open.title}" carries ${body.split('\n').length} line(s) and no bullet items — an owed thing written as prose or a table has no shape a gate can be read off, so it reads as nothing owed and is never closed`,
        }],
      };
    }
    return { ok: true, note: `${open.title} is empty — nothing owed, nothing to gate`, findings: [] };
  }

  const gates = cfg.owed.gates.map((g) => g.toLowerCase());
  const ungated = items.filter((it) => !gates.some((g) => it.toLowerCase().includes(g)));
  const undated = items.filter((it) => !/\b\d{4}-\d{2}-\d{2}\b/.test(it));

  const findings = [];
  const carries = (n) => (n === 1 ? 'carries' : 'carry');
  if (ungated.length) {
    findings.push({
      code: 'owed',
      text: `${ungated.length} of ${items.length} open items ${carries(ungated.length)} no gate — "${trim60(ungated[0])}" waits on nothing, so it pings every session and is never closed; the gate words are ${cfg.owed.gates.join(', ')}`,
    });
  }
  if (undated.length) {
    findings.push({
      code: 'owed',
      text: `${undated.length} of ${items.length} open items ${carries(undated.length)} no filed date — "${trim60(undated[0])}" cannot be aged, and an item that cannot be aged is read as current forever`,
    });
  }

  return {
    ok: findings.length === 0,
    note: findings.length ? null : `${items.length} open items, every one gated and dated`,
    findings,
  };
}

// ── reading 4 · retired — a struck name says what struck it ────────────────────────────────────
// The doctor never guesses what is retired. The config declares it, and the record is asked to be
// consistent with its own declaration: either the record carries a verdict for the name, or the
// name still reads as live — which is exactly how a retired thing piles up.
//
// A VERDICT IS A LOCAL FACT, NOT A WORD ON THE PAGE (2026-12-12). A bare
// substring test read "old-runner.mjs was never retired and still runs the export" as a verdict,
// because the page contains the word. So a verdict is now the word, within a short reach of the
// name, with no negation between them — and the words that mean the opposite of a verdict ("still",
// "no longer") are not verdict words at all.
const VERDICT_RE = /\b(parked|deleted|retired|struck|superseded|replac(?:ed|es|ing|ement)|archived out)\b/gi;
const NEGATION_RE = /\b(never|not|no|nor|without|still|isn't|wasn't|aren't|doesn't|didn't|hasn't|haven't)\b/i;
const VERDICT_REACH = 60;

function verdictNear(line, name) {
  const lower = line.toLowerCase();
  const nameLower = String(name).toLowerCase();
  let from = 0;
  while (from < lower.length) {
    const nIdx = lower.indexOf(nameLower, from);
    if (nIdx < 0) return false;
    VERDICT_RE.lastIndex = 0;
    let m;
    while ((m = VERDICT_RE.exec(lower)) !== null) {
      const vIdx = m.index;
      const gap = vIdx >= nIdx + nameLower.length
        ? lower.slice(nIdx + nameLower.length, vIdx)
        : nIdx >= vIdx + m[0].length
          ? lower.slice(vIdx + m[0].length, nIdx)
          : '';
      if (gap.length <= VERDICT_REACH && !NEGATION_RE.test(gap)) return true;
    }
    from = nIdx + 1;
  }
  return false;
}

function readingRetired(root, cfg, pages) {
  const findings = [];
  const declared = Array.isArray(cfg.retired) ? cfg.retired : [];
  if (declared.length === 0) {
    return { ok: true, note: 'nothing declared struck — nothing to verify', findings: [] };
  }

  let verdicts = 0;
  for (const r of declared) {
    const name = r.name;
    if (!name) {
      findings.push({ code: 'retired', text: 'a retired declaration carries no "name" — a struck thing with no name cannot be checked' });
      continue;
    }

    const disposition = String(r.disposition ?? '').toLowerCase();
    if (!['parked', 'deleted'].includes(disposition)) {
      findings.push({
        code: 'retired',
        text: `"${name}" is declared struck with no disposition — PARK (dated, and why it stays) or DELETE (dated, and why the words survive); an undecided fate is the thing that piles up`,
      });
    }

    // Case-insensitive, because a record that writes Old-Runner.mjs names the same file on the
    // platforms where it is the same file — and the finding reports the configured spelling.
    const nameLower = String(name).toLowerCase();
    const hits = pages.filter((p) => p.text.toLowerCase().includes(nameLower));
    const hasVerdict = hits.some((p) => lines(p.text).some((line) => verdictNear(line, name)));
    if (hits.length === 0) {
      findings.push({
        code: 'retired',
        text: `"${name}" is declared struck and the record never names it — the successor is unrecorded, so a reader meets the name with nowhere to go`,
      });
    } else if (!hasVerdict) {
      findings.push({
        code: 'retired',
        text: `"${name}" is declared struck and the record still presents it as live — no verdict standing next to it, so a reader runs the thing that was retired`,
      });
    } else {
      verdicts += 1;
    }

    if (r.successor) {
      const successorPath = resolveIn(root, r.successor);
      let isFile = false;
      try {
        isFile = fs.statSync(successorPath).isFile();
      } catch {
        isFile = false;
      }
      if (!isFile) {
        findings.push({
          code: 'retired',
          text: `"${name}" names "${r.successor}" as its successor and there is no file there — a verdict pointing at nothing is a redirect a reader follows into a wall`,
        });
      }
    }
  }

  return {
    ok: findings.length === 0,
    note: findings.length ? null : `${declared.length} struck name(s), ${verdicts} carrying a verdict`,
    findings,
  };
}

// ── the record, and the run ─────────────────────────────────────────────────────────────────────
function walkMarkdown(root) {
  const out = [];
  const skip = new Set(['.git', 'node_modules', '.github']);
  const walk = (dir) => {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (skip.has(e.name)) continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile() && /\.md$/i.test(e.name)) {
        const text = readText(p);
        if (text !== null) out.push({ file: path.relative(root, p).split(path.sep).join('/'), text });
      }
    }
  };
  walk(root);
  return out;
}

function checkConfig(cfg, file) {
  const bad = [];
  if (!cfg || typeof cfg !== 'object') bad.push('the config is not an object');
  else {
    if (!cfg.pages?.state) bad.push('pages.state is missing');
    if (!cfg.pages?.log) bad.push('pages.log is missing');
    if (Array.isArray(cfg.state?.headings) && cfg.state.headings.some((h) => typeof h !== 'string' || !h.trim())) bad.push('state.headings must be names, not values');
    if (Array.isArray(cfg.owed?.gates) && cfg.owed.gates.some((g) => typeof g !== 'string' || !g.trim())) bad.push('owed.gates must be phrases, not values');
    if (cfg.retired !== undefined && Array.isArray(cfg.retired) && cfg.retired.some((r) => !r || typeof r.name !== 'string')) bad.push('every retired entry needs a "name"');
    if (!Array.isArray(cfg.state?.headings) || cfg.state.headings.length < 3) bad.push('state.headings needs at least three (State, Open, Next)');
    if (typeof cfg.state?.ceiling !== 'number' || cfg.state.ceiling <= 0) bad.push('state.ceiling must be a positive number of bytes');
    if (!Array.isArray(cfg.owed?.gates) || cfg.owed.gates.length === 0) bad.push('owed.gates needs at least one phrase');
    if (cfg.retired !== undefined && !Array.isArray(cfg.retired)) bad.push('retired must be an array');
  }
  if (bad.length) {
    die2(`record-doctor: ${file} is not a usable config —\n  ${bad.join('\n  ')}\n  copy record-doctor.config.example.json and edit it`);
  }
}

function runRecord(root, cfg) {
  const stateText = readText(resolveIn(root, cfg.pages.state));
  const logText = readText(resolveIn(root, cfg.pages.log));
  const pages = walkMarkdown(root);

  const readings = {
    state: readingState(cfg, stateText),
    arcs: readingArcs(cfg, stateText, logText),
    owed: readingOwed(cfg, stateText),
    retired: readingRetired(root, cfg, pages),
  };

  const findings = READING_NAMES.flatMap((k) => readings[k].findings);
  return { ok: findings.length === 0, readings, findings };
}

function report(result, root) {
  console.log(`record-doctor — ${READING_NAMES.length} readings over ${root}`);
  console.log('');
  for (const name of READING_NAMES) {
    const r = result.readings[name];
    const head = r.ok ? 'ok  ' : 'FAIL';
    const body = r.ok ? r.note : `${r.findings.length} finding(s)`;
    console.log(`  ${name.padEnd(8)} ${head} ${body}`);
    if (!r.ok) {
      for (const f of r.findings) console.log(`  ${''.padEnd(8)}      - ${f.text}`);
    }
  }
  console.log('');
  if (result.ok) {
    console.log('clean — the record does not contradict itself.');
  } else {
    console.log(`${result.findings.length} finding(s). Each one names what was read and what was found instead.`);
  }
}

// ── --self-test: every reading has to be able to fail, or it is decoration ─────────────────────
// Every case exists for a defect a reviewer actually found; each reading fires only on its own
// planted fault.
//   · the clean record stays silent, and the rotten one fires exactly four — one per reading, and
//     the count is asserted, because "exactly one fault per reading" was printed by two checks and
//     held by neither
//   · a Windows record — CRLF, a byte-order mark, a page near the ceiling — stays clean, because a
//     check that cries wolf on a line ending is switched off in the first week
//   · the guide's own templates read clean: the first run a reader makes
//   · the four ways a live name used to read as a verdict — "never retired", "nothing replaced it",
//     "no longer crashing", "still runs" — each fire
//   · a record with nothing open is clean, and a list or a sub-bullet is still an item
function selfTest(here) {
  const demo = path.join(here, 'examples', 'record-doctor');
  const cleanRoot = path.join(demo, 'clean');
  const rottenRoot = path.join(demo, 'rotten');
  const cleanCfg = JSON.parse(fs.readFileSync(path.join(cleanRoot, 'record-doctor.config.json'), 'utf8'));

  const results = [];
  const created = [];
  const record = (name, pass, detail) => results.push({ name, pass, detail });
  const tmpRoot = () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'record-doctor-'));
    created.push(dir);
    return dir;
  };
  const codesOf = (r) => [...new Set(r.findings.map((f) => f.code))];
  const summaryOf = (r) => `${r.findings.length} finding(s): ${codesOf(r).join(', ') || 'none'}`;

  const copyOfClean = () => {
    const dir = tmpRoot();
    fs.cpSync(cleanRoot, dir, { recursive: true });
    return dir;
  };

  // 1 · the clean record is silent
  {
    const r = runRecord(cleanRoot, cleanCfg);
    record('clean record stays silent', r.ok && r.findings.length === 0, r.ok ? 'no findings' : r.findings.map((f) => f.text).join(' | '));
  }

  // 2 · the rotten record produces exactly its four, one per reading — and no fifth
  {
    const rottenCfg = JSON.parse(fs.readFileSync(path.join(rottenRoot, 'record-doctor.config.json'), 'utf8'));
    const r = runRecord(rottenRoot, rottenCfg);
    const codes = [...new Set(r.findings.map((f) => f.code))].sort();
    const pass = !r.ok && r.findings.length === 4 && codes.length === 4 && codes.join(',') === READING_NAMES.slice().sort().join(',');
    record('rotten record fires all four readings, exactly', pass, summaryOf(r));
  }

  // 3 · a planted fourth heading fires the state reading, and nothing else
  {
    const dir = copyOfClean();
    const statePath = path.join(dir, cleanCfg.pages.state);
    fs.appendFileSync(statePath, '\n## Notes\nA second life, started quietly.\n', 'utf8');
    const r = runRecord(dir, cleanCfg);
    const codes = [...new Set(r.findings.map((f) => f.code))];
    record('planted: a fourth heading', codes.length === 1 && codes[0] === 'state', `${r.findings.length} finding(s): ${codes.join(', ') || 'none'}`);
  }

  // 4 · a state page one day older than the log fires the arcs reading
  {
    const dir = copyOfClean();
    const statePath = path.join(dir, cleanCfg.pages.state);
    const text = readText(statePath).replace(/updated:\s*\d{4}-\d{2}-\d{2}/, 'updated: 2026-12-01');
    fs.writeFileSync(statePath, text, 'utf8');
    const r = runRecord(dir, cleanCfg);
    const codes = [...new Set(r.findings.map((f) => f.code))];
    record('planted: a lagging state page', codes.length === 1 && codes[0] === 'arcs', `${r.findings.length} finding(s): ${codes.join(', ') || 'none'}`);
  }

  // 5 · an open item with no gate fires the owed reading
  {
    const dir = copyOfClean();
    const statePath = path.join(dir, cleanCfg.pages.state);
    const text = readText(statePath).replace(
      /(\n## Next)/,
      '\n- **the field note\'s neighbours** — six of them, unwritten · filed 2026-11-30$1',
    );
    fs.writeFileSync(statePath, text, 'utf8');
    const r = runRecord(dir, cleanCfg);
    const codes = [...new Set(r.findings.map((f) => f.code))];
    record('planted: an open item with no gate', codes.length === 1 && codes[0] === 'owed', `${r.findings.length} finding(s): ${codes.join(', ') || 'none'}`);
  }

  // 6 · a struck name that reads as live fires the retired reading
  {
    const dir = copyOfClean();
    const logPath = path.join(dir, cleanCfg.pages.log);
    const verdictLine = readText(logPath)
      .split('\n')
      .find((l) => l.toLowerCase().includes('old-runner.mjs') && verdictNear(l, 'old-runner.mjs'));
    if (!verdictLine) {
      record('planted: a struck name presented as live', false, 'the clean record carries no verdict line to un-write');
    } else {
      fs.writeFileSync(logPath, readText(logPath).replace(verdictLine, '  old-runner.mjs runs the export; runner.mjs is newer.'), 'utf8');
      const r = runRecord(dir, cleanCfg);
      const codes = [...new Set(r.findings.map((f) => f.code))];
      record('planted: a struck name presented as live', codes.length === 1 && codes[0] === 'retired', `${r.findings.length} finding(s): ${codes.join(', ') || 'none'}`);
    }
  }

  // 7 · the same record written on Windows — CRLF on every page — stays clean
  {
    const dir = copyOfClean();
    for (const rel of [cleanCfg.pages.state, cleanCfg.pages.log, 'FAILURES.md']) {
      const p = path.join(dir, rel);
      if (fs.existsSync(p)) fs.writeFileSync(p, readText(p).replace(/\r?\n/g, '\r\n'), 'utf8');
    }
    const r = runRecord(dir, cleanCfg);
    record('windows line endings stay clean', r.ok, `${r.findings.length} finding(s): ${[...new Set(r.findings.map((f) => f.code))].join(', ') || 'none'}`);
  }

  // 8 · a byte-order mark on the state page stays clean
  {
    const dir = copyOfClean();
    const statePath = path.join(dir, cleanCfg.pages.state);
    fs.writeFileSync(statePath, `\uFEFF${readText(statePath)}`, 'utf8');
    const r = runRecord(dir, cleanCfg);
    record('a byte-order mark stays clean', r.ok, `${r.findings.length} finding(s): ${[...new Set(r.findings.map((f) => f.code))].join(', ') || 'none'}`);
  }

  // 9 · the first run a reader makes: the guide's own templates, copied into a project with the
  // example config, must read clean. A copy-me kit that fails its own check is the worst first
  // impression the tool can make, and it is exactly what it did before 2026-12-12:
  // no date on the state page, no filed dates, a gate word the guide uses and the config did not.
  {
    const dir = tmpRoot();
    fs.copyFileSync(path.join(here, 'templates', 'STATE.md'), path.join(dir, 'STATE.md'));
    fs.copyFileSync(path.join(here, 'templates', 'LOG.md'), path.join(dir, 'LOG.md'));
    fs.copyFileSync(path.join(here, 'record-doctor.config.example.json'), path.join(dir, 'record-doctor.config.json'));
    const cfg = JSON.parse(fs.readFileSync(path.join(dir, 'record-doctor.config.json'), 'utf8'));
    const r = runRecord(dir, cfg);
    record("the guide's own templates read clean", r.ok, `${r.findings.length} finding(s): ${[...new Set(r.findings.map((f) => f.code))].join(', ') || 'none'}`);
  }

  // 10 · a record with nothing open is clean — the goal state of the whole method
  {
    const dir = copyOfClean();
    const statePath = path.join(dir, cleanCfg.pages.state);
    const text = readText(statePath).replace(/## Open[\s\S]*?## Next/, '## Open\n\n## Next');
    fs.writeFileSync(statePath, text, 'utf8');
    const r = runRecord(dir, cleanCfg);
    record('nothing owed is a clean answer', r.ok, summaryOf(r));
  }

  // 11 · a page near the ceiling reads the same written either way — the CRLF fix has to hold
  // where a mature page actually sits, not only on a short one
  {
    const dir = copyOfClean();
    const statePath = path.join(dir, cleanCfg.pages.state);
    let text = readText(statePath).trimEnd();
    const pad = '- the vendor list, and what each one owes us on the export';
    while (Buffer.byteLength(norm(text), 'utf8') < 1950) text += `\n${pad}`;
    fs.writeFileSync(statePath, `${text.replace(/\r?\n/g, '\r\n')}\n`, 'utf8');
    const r = runRecord(dir, cleanCfg);
    record('a page near the ceiling stays fair across line endings', r.ok, summaryOf(r));
  }

  // 12 · the four ways a live name used to read as a verdict, each of which now fires
  {
    const lines = [
      'old-runner.mjs was never retired and still runs the export.',
      'old-runner.mjs still runs the export; nothing replaced it.',
      'old-runner.mjs — the flag bug is fixed, and it is no longer crashing on the 2026-11 shape.',
      'old-runner.mjs still runs the export for the Monday batch.',
    ];
    for (const line of lines) {
      const dir = copyOfClean();
      const logPath = path.join(dir, cleanCfg.pages.log);
      const verdictLine = readText(logPath).split('\n').find((l) => l.toLowerCase().includes('old-runner.mjs') && verdictNear(l, 'old-runner.mjs'));
      const text = verdictLine ? readText(logPath).replace(verdictLine, `  ${line}`) : `${readText(logPath)}\n  ${line}\n`;
      fs.writeFileSync(logPath, text, 'utf8');
      const r = runRecord(dir, cleanCfg);
      const codes = codesOf(r);
      record(`a live name fires: "${line.slice(0, 44)}..."`, codes.length === 1 && codes[0] === 'retired', summaryOf(r));
    }
  }

  // 13 · a numbered list and a sub-bullet are what a person writes, and both are items
  {
    const dir = copyOfClean();
    const statePath = path.join(dir, cleanCfg.pages.state);
    const text = readText(statePath).replace(
      /## Open[\s\S]*?## Next/,
      [
        '## Open',
        '',
        '1. **the export format** — waiting on the vendor\'s reply · filed 2026-11-28',
        '2. **the retry budget** — blocked by the missing metric · filed 2026-11-30',
        '',
        '## Next',
      ].join('\n'),
    );
    fs.writeFileSync(statePath, text, 'utf8');
    const r = runRecord(dir, cleanCfg);
    record('a numbered list is still a list of items', r.ok, summaryOf(r));
  }
  {
    const dir = copyOfClean();
    const statePath = path.join(dir, cleanCfg.pages.state);
    const text = readText(statePath).replace(
      /(- \*\*the retry budget\*\*[^\n]*)\n/,
      '$1\n  - the metric owner has not replied\n',
    );
    fs.writeFileSync(statePath, text, 'utf8');
    const r = runRecord(dir, cleanCfg);
    record('a sub-bullet is detail, not an owed item', r.ok, summaryOf(r));
  }

  // 14 · a prose "Updated:" date with a colon still reads — the prose search had no colon
  {
    const dir = copyOfClean();
    const statePath = path.join(dir, cleanCfg.pages.state);
    const text = readText(statePath).replace(/^---\n[\s\S]*?\n---\n/, '');
    fs.writeFileSync(statePath, text.replace('\n# State', '\nUpdated: 2026-12-02\n\n# State'), 'utf8');
    const r = runRecord(dir, cleanCfg);
    record('a prose "Updated:" date reads', r.ok, summaryOf(r));
  }

  // 15 · a config that names a fourth heading still finds Open and Next by name, not by position
  {
    const dir = copyOfClean();
    const cfg = { ...cleanCfg, state: { ...cleanCfg.state, headings: ['State', 'Open', 'Next', 'Notes'] } };
    const statePath = path.join(dir, cfg.pages.state);
    fs.writeFileSync(statePath, `${readText(statePath).trimEnd()}\n\n## Notes\nA fourth heading, and the readings still find what they read.\n`, 'utf8');
    const r = runRecord(dir, cfg);
    record('a fourth heading is read by name', r.ok, summaryOf(r));
  }

  for (const dir of created) {
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch {
      // a temp directory left behind is not a failure of the tool's readings
    }
  }

  const failed = results.filter((r) => !r.pass);
  console.log(`record-doctor --self-test — ${results.length - failed.length} of ${results.length}`);
  console.log('');
  for (const r of results) console.log(`  ${r.pass ? 'ok  ' : 'FAIL'}  ${r.name}  ·  ${r.detail}`);
  console.log('');
  if (failed.length) {
    console.log(`${failed.length} case(s) failed — a reading that cannot fail is not a reading.`);
    process.exit(1);
  }
  console.log('every reading fires on its own fault, and the clean record stays silent.');
  process.exit(0);
}

// ── the run ─────────────────────────────────────────────────────────────────────────────────────
const here = path.dirname(fileURLToPath(import.meta.url));

if (has('self-test')) selfTest(here);

const root = path.resolve(arg('root') ?? '.');
const configFile = path.resolve(arg('config') ?? path.join(root, 'record-doctor.config.json'));

if (!fs.existsSync(root)) die2(`record-doctor: ${root} does not exist`);

// ── --init: the command a reader runs first, and it has to work ─────────────────────────────────
// Installed globally, there is no example config beside their project — so before this, the very
// first command a stranger ran exited 2 and pointed at a file that was not there. Found in the pass
// on 2026-12-12 by running the README's own block in an empty folder, which is the whole test.
if (has('init')) {
  const target = path.resolve(arg('config') ?? path.join(root, 'record-doctor.config.json'));
  const source = path.join(here, 'record-doctor.config.example.json');
  if (fs.existsSync(target)) {
    die2(
      `record-doctor: ${target} already exists — --init writes a new config only\n` +
        '  a config silently replaced is a record whose pages now point somewhere else',
    );
  }
  if (!fs.existsSync(source)) die2(`record-doctor: the packaged example is missing — ${source}`);
  fs.copyFileSync(source, target);
  console.log(`record-doctor — wrote ${target}`);
  console.log('  name your pages, your ceiling and your gate words in it, then:  record-doctor --root <that folder>');
  process.exit(0);
}

if (!fs.existsSync(configFile)) {
  die2(
    `record-doctor: no config at ${configFile}\n` +
      '  run `record-doctor --init` here to write one, then edit the pages it names —\n' +
      '  the four readings are about the pages you name, so there is nothing to read without them',
  );
}

let cfg;
try {
  cfg = JSON.parse(fs.readFileSync(configFile, 'utf8'));
} catch (err) {
  die2(`record-doctor: ${configFile} is not valid JSON — ${err.message}`);
}
checkConfig(cfg, configFile);

const result = runRecord(root, cfg);
if (has('json')) {
  console.log(JSON.stringify({ ok: result.ok, findings: result.findings, readings: result.readings }, null, 2));
} else {
  report(result, root);
}
process.exit(result.ok ? 0 : 1);
