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

The config names the pages, the ceiling, the gate words and the struck names — copy
record-doctor.config.example.json to record-doctor.config.json and edit the paths.`;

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
const known = ['root', 'config', 'json', 'self-test', 'help', 'version'];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '-h' || a === '-v') continue;
  if (!a.startsWith('--')) die2(`record-doctor: unexpected argument "${a}" — try --help`);
  const name = a.slice(2);
  if (!known.includes(name)) die2(`record-doctor: unknown flag --${name} — try --help`);
  if (name === 'root' || name === 'config') i++;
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
  const inProse = text.match(/\b(?:updated|as of|last close[:\s]+)\s*(\d{4}-\d{2}-\d{2})/i);
  return inProse ? inProse[1] : null;
}

// `## ` sections only. A deeper heading belongs to the section it sits in; a page's shape is its
// second-level outline, and that is what the first reading measures.
function sections(text) {
  const out = [];
  let cur = null;
  for (const line of lines(text)) {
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
  // a heading a reader has to guess at. (Found by the review on 2026-12-12: before this, the only
  // passing Open was one carrying a gated, dated bullet — so the end state of the whole method was
  // a record that failed its own check.)
  const openTitle = (cfg.state.headings[cfg.state.headings.length - 2] ?? 'open').toLowerCase();
  for (const s of secs) {
    if (s.title.toLowerCase() === openTitle) continue;
    if (!s.body.trim()) {
      findings.push({ code: 'state', text: `"${s.title}" is empty — a heading with nothing under it is a heading a reader has to guess at` });
    }
  }

  const nextTitle = want[want.length - 1];
  const next = secs.find((s) => s.title.toLowerCase() === nextTitle);
  if (next) {
    if (!/^\s*Next\s*:\s*\S/m.test(next.body)) {
      findings.push({ code: 'state', text: `${page}'s "${next.title}" carries no "Next:" line — the next action is the one thing this page exists to hand over` });
    }
    if (!/^\s*For\s*:\s*\S/m.test(next.body)) {
      findings.push({ code: 'state', text: `${page}'s "Next:" carries no "For:" line — a step without its aim is the gap a later session fills with a plausible invention` });
    }
  }

  // Measured on the normalised text, not the raw bytes: the ceiling is about how long the page
  // reads, and a Windows copy of the same page is not half a kilobyte longer than the page. Charging
  // a record for its line endings was the review's third finding, 2026-12-12.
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
  const openTitle = cfg.state.headings[cfg.state.headings.length - 2] ?? 'open';
  const open = secs.find((s) => s.title.toLowerCase() === openTitle.toLowerCase());
  if (!open) {
    return {
      ok: false,
      note: `no "${openTitle}" heading`,
      findings: [{ code: 'owed', text: `${cfg.pages.state} carries no "${openTitle}" heading — an item that is owed and unwritten is the one nobody closes` }],
    };
  }

  const items = [];
  let cur = null;
  for (const line of lines(open.body)) {
    const bullet = line.match(/^\s*[-*]\s+(.*)$/);
    if (bullet) {
      if (cur !== null) items.push(cur);
      cur = bullet[1];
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
  if (ungated.length) {
    findings.push({
      code: 'owed',
      text: `${ungated.length} of ${items.length} open items carry no gate — "${trim60(ungated[0])}" waits on nothing, so it pings every session and is never closed; the gate words are ${cfg.owed.gates.join(', ')}`,
    });
  }
  if (undated.length) {
    findings.push({
      code: 'owed',
      text: `${undated.length} of ${items.length} open items carry no filed date — "${trim60(undated[0])}" cannot be aged, and an item that cannot be aged is read as current forever`,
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
const VERDICT_WORDS = ['parked', 'deleted', 'retired', 'struck', 'superseded', 'replac', 'archived out', 'no longer'];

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

    const hits = pages.filter((p) => p.text.includes(name));
    const hasVerdict = hits.some((p) =>
      lines(p.text).some((line) => line.includes(name) && VERDICT_WORDS.some((w) => line.toLowerCase().includes(w))),
    );
    if (hits.length === 0) {
      findings.push({
        code: 'retired',
        text: `"${name}" is declared struck and the record never names it — the successor is unrecorded, so a reader meets the name with nowhere to go`,
      });
    } else if (!hasVerdict) {
      findings.push({
        code: 'retired',
        text: `"${name}" is declared struck and the record still presents it as live — no verdict anywhere near it, so a reader runs the thing that was retired`,
      });
    } else {
      verdicts += 1;
    }

    if (r.successor) {
      const successorPath = path.join(root, r.successor);
      if (!fs.existsSync(successorPath)) {
        findings.push({
          code: 'retired',
          text: `"${name}" names "${r.successor}" as its successor and that path does not exist — a verdict pointing at nothing is a redirect a reader follows into a wall`,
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
  const stateText = readText(path.join(root, cfg.pages.state));
  const logText = readText(path.join(root, cfg.pages.log));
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
// Eight cases. The clean record must stay silent, the rotten record must produce exactly its four
// findings, each reading gets one planted fault of its own that must fire on that reading and no
// other, and the last two are the other half: a record written on Windows — CRLF everywhere, a
// byte-order mark on the state page — must stay clean, because a check that fires on a line ending
// is a check a stranger switches off in the first week.
function selfTest(here) {
  const demo = path.join(here, 'examples', 'record-doctor');
  const cleanRoot = path.join(demo, 'clean');
  const rottenRoot = path.join(demo, 'rotten');
  const cleanCfg = JSON.parse(fs.readFileSync(path.join(cleanRoot, 'record-doctor.config.json'), 'utf8'));

  const results = [];
  const record = (name, pass, detail) => results.push({ name, pass, detail });
  const tmpRoot = () => fs.mkdtempSync(path.join(os.tmpdir(), 'record-doctor-'));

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

  // 2 · the rotten record produces exactly its four, one per reading
  {
    const rottenCfg = JSON.parse(fs.readFileSync(path.join(rottenRoot, 'record-doctor.config.json'), 'utf8'));
    const r = runRecord(rottenRoot, rottenCfg);
    const codes = [...new Set(r.findings.map((f) => f.code))].sort();
    const pass = !r.ok && codes.length === 4 && codes.join(',') === READING_NAMES.slice().sort().join(',');
    record('rotten record fires all four readings', pass, `${r.findings.length} finding(s): ${codes.join(', ') || 'none'}`);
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
      .find((l) => l.includes('old-runner.mjs') && VERDICT_WORDS.some((w) => l.toLowerCase().includes(w)));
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
  // impression the tool can make, and it is exactly what it did before the review of 2026-12-12:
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
if (!fs.existsSync(configFile)) {
  die2(
    `record-doctor: no config at ${configFile}\n` +
      '  copy record-doctor.config.example.json to record-doctor.config.json and edit the paths —\n' +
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
