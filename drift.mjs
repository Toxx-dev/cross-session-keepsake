#!/usr/bin/env node
// drift.mjs — the drift register.
//
// A session repeats itself. This measures how much, per session, by one rule: a sentence of 40+
// characters (normalized to letters, numbers and spaces) seen before is a duplicate; the rate is
// the share of speech units that were seen before. Then it reads the curve: the ceiling (the
// largest session that stayed under the rate) and the onset (the smallest that crossed it).
//
// Two shapes are kept apart on purpose. A sentence repeated FAR APART is reference — old context
// resurfacing, the thing worth finding. A sentence repeated CLOSE TOGETHER is re-issue — the same
// instruction said twice, which is process, not drift. A rate that cannot tell them apart sends
// you hunting a repeat that was the right thing said twice.
//
// Two details of the rule, named so they are not surprises: the 20-block window is ABSOLUTE, not
// relative to session length; and the 40-character floor is characters, so a sentence in a script
// where 40 characters is a lot is a high bar, and a block that repeats only in fragments shorter
// than the floor is not measured.
//
// Which gives the third state, and it is not clean: a session whose speech never clears the floor
// reads UNMEASURED. Its rate is 0 because nothing was counted, not because nothing repeated — a
// starved session has no speech, an unmeasured one has speech and no unit. The two are named apart
// from `clean` for the same reason the counter calls a sessionless run starved: a green word on
// ground nothing stood on is the reading this repo exists to refuse.
//
// The detail reads one session sentence by sentence: which repeats happened, whose they were
// (agent · human · mixed), and what shape they are (heading · table · list · quote · fence ·
// prose). A rate is a number; a repeat is a question.
//
// The method and its evidence: "Nothing Stayed Fog" — https://doi.org/10.5281/zenodo.23632879 —
// the stores stay private; the method doesn't.
//
// The session format — the same one the receipts audit reads: one JSON object per line,
// {"seq": 2, "role": "assistant", "text": "…", "ctx": 61440}. Only "assistant" and "user" lines
// are speech; anything else is ignored. "ctx" is optional — the prompt size, if your export
// carries it; without it the curve is read in characters.
//
//   node drift.mjs                       the register: every session, oldest first, and the curve
//   node drift.mjs --session <file>      one session, sentence by sentence
//   node drift.mjs --top N               how many units the detail lists (default 20)
//   node drift.mjs --config <file>       a config other than ./keepsake.config.json
//   node drift.mjs --self-test           planted repeats, run for real
//
// exit 0 a reading · 1 the self-test failed · 2 usage or config error

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const arg = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
const has = (n) => argv.includes(n);
const die = (msg) => { console.error(`drift.mjs: ${msg}`); process.exit(2); };
const readFileOr = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };

// ── the config ───────────────────────────────────────────────────────────────────────────────
// The same file the receipts audit reads; this tool uses `sessions` and `drift`, and ignores the
// rest. Every path resolves against the config file's own folder.
function loadConfig(file) {
  const full = path.resolve(file);
  if (!fs.existsSync(full)) die(`no config at ${full} — copy keepsake.config.example.json beside the tool, or pass --config <file>; the demo config at examples/receipts-and-drift/keepsake.config.json is a ready-made start`);
  let cfg;
  try { cfg = JSON.parse(fs.readFileSync(full, 'utf8')); }
  catch (e) { die(`the config at ${full} could not be read as JSON — ${e.message}`); }
  const bad = (what, got) => die(`${what} — the config says ${JSON.stringify(got)}`);
  if (cfg === null || typeof cfg !== 'object' || Array.isArray(cfg)) bad('the config must be a JSON object', cfg);
  if (cfg.sessions !== undefined) {
    if (cfg.sessions === null || typeof cfg.sessions !== 'object' || Array.isArray(cfg.sessions)) bad('sessions must be an object', cfg.sessions);
    if (cfg.sessions.dir !== undefined && typeof cfg.sessions.dir !== 'string') bad('sessions.dir must be a string', cfg.sessions.dir);
    if (cfg.sessions.exclude !== undefined && (!Array.isArray(cfg.sessions.exclude) || cfg.sessions.exclude.some((x) => typeof x !== 'string'))) bad('sessions.exclude must be a list of filename prefixes', cfg.sessions.exclude);
  }
  const drift = cfg.drift === undefined ? {} : cfg.drift;
  if (drift === null || typeof drift !== 'object' || Array.isArray(drift)) bad('drift must be an object', drift);
  const num = (v, dflt, what) => {
    if (v === undefined) return dflt;
    const n = Number(v);
    if (!Number.isFinite(n) || n < 0) bad(`${what} must be a number, 0 or more`, v);
    return n;
  };
  const root = path.dirname(full);
  const s = cfg.sessions || {};
  return {
    file: full,
    root,
    dir: path.resolve(root, s.dir || 'sessions'),
    exclude: Array.isArray(s.exclude) ? s.exclude : [],
    minChars: num(drift.sentenceChars, 40, 'drift.sentenceChars'),
    rate: num(drift.rate, 1.0, 'drift.rate'),
  };
}

// An exclusion is a filename PREFIX: `rig-` excludes `rig-dupes.jsonl` and never `orig-notes.jsonl`.
const isExcluded = (cfg, file) => cfg.exclude.some((x) => path.basename(file).startsWith(x));

// ── the sessions ─────────────────────────────────────────────────────────────────────────────
function sessionFiles(cfg) {
  let names = [];
  try { names = fs.readdirSync(cfg.dir); } catch { return []; }
  return names
    .filter((f) => /\.(jsonl|json)$/i.test(f))
    .map((f) => {
      const p = path.join(cfg.dir, f);
      let st;
      try { st = fs.statSync(p); } catch { return null; }
      return st.isFile() ? { p, t: st.mtimeMs } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.t - b.t || a.p.localeCompare(b.p))
    .map((x) => x.p);
}

function readSession(file, { lenient = false } = {}) {
  let text = readFileOr(file);
  if (!text && !fs.existsSync(file)) {
    if (lenient) return { blocks: [], ctx: 0, error: 'not on disk' };
    die(`no session at ${file}`);
  }
  if (fs.existsSync(file) && !fs.statSync(file).isFile()) {
    if (lenient) return { blocks: [], ctx: 0, error: 'not a file' };
    die(`${file} is a directory — a session is one file in the documented format`);
  }
  text = text.replace(/^\uFEFF/, '');   // a BOM before the first object is not a session error
  const blocks = [];
  let ctx = 0;
  for (const [i, line] of text.split(/\r?\n/).entries()) {
    if (!line.trim()) continue;
    let e;
    try { e = JSON.parse(line); }
    catch {
      const why = `line ${i + 1} is not JSON — the session format is one object per line`;
      if (lenient) return { blocks, ctx, error: why };
      die(`${file}: ${why}`);
    }
    const role = String(e.role || '').toLowerCase();
    if (Number.isFinite(e.ctx)) ctx = Number(e.ctx);
    if (role !== 'assistant' && role !== 'user') continue;
    const t = typeof e.text === 'string' ? e.text : typeof e.content === 'string' ? e.content : '';
    if (t.trim()) blocks.push({ role, text: t });
  }
  return { blocks, ctx, error: null };
}

// ── the measure: one rule, everywhere ────────────────────────────────────────────────────────
const norm = (s) => String(s).toLowerCase()
  .replace(/[*_`>#\[\]()]/g, '')
  .replace(/[^\p{L}\p{N} ]+/gu, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const shapeOf = (raw) => {
  const t = String(raw).trimStart();
  if (/^#{1,6}\s/.test(t)) return 'heading';
  if (/^\|/.test(t)) return 'table';
  if (/^[-*+]\s/.test(t)) return 'list';
  if (/^>/.test(t)) return 'quote';
  if (/^`{3}/.test(t) || /^[-=]{3,}$/.test(t)) return 'fence/rule';
  if (/^[*_]{0,2}\[[^\]|]+\]/.test(t)) return 'link/note';
  return 'prose';
};

const whoseOf = (roles) => (roles.has('assistant') && roles.has('user') ? 'mixed' : roles.has('user') ? 'human' : 'agent');

function count(blocks, minChars) {
  let bi = 0, sents = 0, dup = 0, chars = 0, users = 0;
  const units = new Map();
  const seen = new Map();
  const gaps = [];
  let firstDup = null;
  for (const b of blocks) {
    bi++;
    if (b.role === 'user') users++;
    chars += b.text.length;
    for (const raw of String(b.text).split(/[.!?。！？\n]+/)) {
      const n = norm(raw);
      if (n.length < minChars) continue;
      sents++;
      let u = units.get(n);
      if (!u) { u = { n, hits: [], roles: new Set(), raws: [] }; units.set(n, u); }
      u.hits.push(bi);
      u.roles.add(b.role);
      if (u.raws.length < 4) u.raws.push(String(raw).trim());
      if (seen.has(n)) { dup++; gaps.push(bi - seen.get(n)); if (firstDup === null) firstDup = bi; }
      else seen.set(n, bi);
    }
  }
  gaps.sort((a, b) => a - b);
  return {
    blocks: bi, users, sents, dup, chars, units,
    rate: sents ? (100 * dup) / sents : 0,
    onset: firstDup === null ? null : firstDup / Math.max(1, bi),
    medGap: gaps.length ? gaps[Math.floor(gaps.length / 2)] : 0,
    closePct: gaps.length ? (100 * gaps.filter((g) => g <= 20).length) / gaps.length : 0,
  };
}

const shapeOfSession = (r) => (r.starved ? 'STARVED' : r.sents === 0 ? 'unmeasured' : r.dup === 0 ? 'clean' : r.closePct >= 50 ? 're-issue' : 'reference');
const isDrift = (r, cfg) => !r.starved && r.rate > cfg.rate && shapeOfSession(r) !== 're-issue';

function summarize(cfg, file, { lenient = false } = {}) {
  const read = readSession(file, { lenient });
  if (read.error) return { file, error: read.error };
  const f = count(read.blocks, cfg.minChars);
  const r = { file, ctx: read.ctx, ...f };
  r.starved = f.blocks === 0;
  r.shape = shapeOfSession(r);
  return r;
}

// The curve is read over the sessions the folder did not exclude: the ceiling is the largest that
// stayed under the rate, the onset the smallest that crossed it. Re-issue sessions cross the rate
// but are not drift, so they are named instead of counted as the onset. The size unit is settled
// once, for every row AND the curve: ctx when every session carries it, characters otherwise —
// a table must never mix a token row into a character curve.
const unitOf = (rows) => (rows.length && rows.every((r) => r.ctx > 0) ? 'ctx' : 'chars');
const sizeOf = (r, unit) => (unit === 'ctx' ? r.ctx : r.chars);
const fmtK = (n) => (n >= 1000 ? `${Math.round(n / 1000)}k` : String(n));

function curve(rows, cfg, unit) {
  const meaningful = rows.filter((r) => !r.starved && r.sents >= 20);
  const ceiling = meaningful.filter((r) => r.rate <= cfg.rate).sort((a, b) => sizeOf(b, unit) - sizeOf(a, unit))[0] || null;
  const onset = meaningful.filter((r) => isDrift(r, cfg)).sort((a, b) => sizeOf(a, unit) - sizeOf(b, unit))[0] || null;
  const reissue = rows.filter((r) => r.shape === 're-issue');
  return { ceiling, onset, reissue };
}

// ── the register ────────────────────────────────────────────────────────────────────────────
function register(cfg) {
  const files = sessionFiles(cfg);
  if (!files.length) {
    console.log(`drift.mjs — the drift register\n  no sessions under ${cfg.dir}`);
    return;
  }
  const rows = files.map((f) => summarize(cfg, f, { lenient: true }));
  const bad = rows.filter((r) => r.error);
  const ok = rows.filter((r) => !r.error);
  const excluded = ok.filter((r) => isExcluded(cfg, r.file));
  const included = ok.filter((r) => !isExcluded(cfg, r.file));
  const unit = unitOf(included);
  const unitWord = unit === 'ctx' ? 'prompt size' : 'characters';
  const totalSents = included.reduce((s, r) => s + r.sents, 0);
  const totalDup = included.reduce((s, r) => s + r.dup, 0);
  const rate = totalSents ? (100 * totalDup) / totalSents : 0;

  console.log('drift.mjs — the drift register (oldest first)');
  console.log(`  config   : ${path.relative(process.cwd(), cfg.file) || cfg.file}`);
  console.log(`  sessions : ${ok.length} read  ·  excluded : ${excluded.length}${bad.length ? `  ·  unreadable : ${bad.length} (named below)` : ''}  ·  speech units : ${totalSents}  ·  duplicated : ${totalDup}  (${rate.toFixed(2)}%)`);
  console.log(`  rule     : a sentence of ${cfg.minChars}+ chars seen before is a duplicate · drift above ${cfg.rate.toFixed(1)}%`);
  console.log(`  size     : ${unitWord}${unit === 'chars' ? ' (ctx is not on every session — the curve reads one unit, consistently)' : ''}`);
  console.log('');
  const nameW = Math.max(10, ...ok.map((r) => path.basename(r.file).length));
  console.log(`  ${'session'.padEnd(nameW)}  ${'size'.padStart(5)}  units  dup    rate   onset  shape`);
  for (const r of ok) {
    const size = fmtK(sizeOf(r, unit)).padStart(5);
    const on = r.onset === null ? '-' : `${Math.round(100 * r.onset)}%`;
    const noRate = r.starved || r.sents === 0;
    console.log(`  ${path.basename(r.file).padEnd(nameW)}  ${size}  ${String(r.sents).padStart(5)}  ${String(r.dup).padStart(3)}  ${noRate ? '    -' : `${r.rate.toFixed(2)}%`.padStart(6)}  ${on.padStart(5)}  ${r.starved ? 'STARVED' : r.shape}`);
  }
  if (excluded.length) {
    console.log(`\n  excluded from the curve, and named on purpose: ${excluded.map((r) => path.basename(r.file)).join(' · ')}`);
    console.log('  (a session that fishes for repeats is a rig, not a reading — exclude it by prefix, never silently)');
  }
  if (bad.length) console.log(`\n  unreadable (named, not counted): ${bad.map((b) => `${path.basename(b.file)} — ${b.error}`).join(' · ')}`);
  const c = curve(included, cfg, unit);
  console.log('\n  THE CURVE (included sessions only — the rigs would move it on purpose)');
  console.log(`    ceiling : ${c.ceiling ? `${fmtK(sizeOf(c.ceiling, unit))} — the largest that stayed at or under ${cfg.rate.toFixed(1)}% (${path.basename(c.ceiling.file)})` : `none yet — no included session has 20+ units under ${cfg.rate.toFixed(1)}%`}`);
  console.log(`    onset   : ${c.onset ? `${fmtK(sizeOf(c.onset, unit))} — the smallest that crossed it (${path.basename(c.onset.file)}, ${c.onset.shape})` : 'none — no included session crossed the rate'}`);
  if (c.reissue.length) console.log(`    re-issue: ${c.reissue.map((r) => path.basename(r.file)).join(' · ')} — over the rate, kept off the curve (the same instruction said twice)`);
  if (c.ceiling && c.onset && sizeOf(c.ceiling, unit) > sizeOf(c.onset, unit)) console.log('    (the ceiling sits above the onset — a small series can cross like that; the curve needs more sessions to hold)');
  if (included.length < 4) console.log('    (a small series is a reading, not a verdict — run it over a week of closes)');
}

// ── the detail ──────────────────────────────────────────────────────────────────────────────
function detail(cfg, file) {
  const r = summarize(cfg, file);
  console.log('drift.mjs — the detail: one session, sentence by sentence');
  console.log(`  session : ${path.relative(process.cwd(), r.file) || r.file}`);
  if (r.starved) {
    console.log(`  blocks  : 0  ·  speech units : 0`);
    console.log(`\n  this session holds no speech to measure — starved, not clean.`);
    return;
  }
  console.log(`  blocks  : ${r.blocks}  ·  speech units : ${r.sents}  ·  duplicated : ${r.dup}  (${r.rate.toFixed(2)}%)`);
  if (r.sents === 0) {
    console.log(`\n  no unit cleared the ${cfg.minChars}-character floor — nothing was measured in this session,`);
    console.log(`  which is not the same as nothing repeating. unmeasured, not clean.`);
    return;
  }
  console.log(`  onset   : ${r.onset === null ? '-' : `${Math.round(100 * r.onset)}% of the session (the first repeat)`}`);
  console.log(`  shape   : ${r.shape} (median gap ${r.medGap} blocks; ${Math.round(r.closePct)}% of repeats within 20)`);
  const dups = [...r.units.values()].filter((u) => u.hits.length > 1).sort((a, b) => b.hits.length - a.hits.length);
  const tally = { agent: 0, human: 0, mixed: 0 };
  const shapes = {};
  for (const u of dups) {
    const w = whoseOf(u.roles);
    tally[w] += u.hits.length - 1;
    const sh = shapeOf(u.raws[0]);
    shapes[sh] = (shapes[sh] || 0) + (u.hits.length - 1);
  }
  const pct = (k) => (r.dup ? Math.round((100 * k) / r.dup) : 0);
  console.log(`  whose   : agent ${tally.agent} (${pct(tally.agent)}%)  ·  human ${tally.human} (${pct(tally.human)}%)  ·  mixed ${tally.mixed} (${pct(tally.mixed)}%)`);
  console.log(`  shapes  : ${Object.entries(shapes).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v} (${pct(v)}%)`).join('  ·  ') || '(none)'}`);
  const topArg = arg('--top');
  const top = topArg === null ? 20 : Number(topArg);
  if (!Number.isFinite(top) || top < 0) die('--top needs a number, 0 or more');
  console.log('');
  if (!dups.length) {
    console.log('  no unit repeated in this session — that is the reading.');
    return;
  }
  console.log(`  THE UNITS (top ${Math.min(top, dups.length)}, by times repeated — the count is occurrences, the gap is blocks)`);
  for (const u of dups.slice(0, top)) {
    console.log(`\n  x${u.hits.length}  ${whoseOf(u.roles).padEnd(7)} ${shapeOf(u.raws[0]).padEnd(10)} blocks ${u.hits.slice(0, 6).join(',')}`);
    console.log(`       "${u.raws[0].slice(0, 160).replace(/\s+/g, ' ')}"`);
  }
  if (dups.length > top) console.log(`\n  … ${dups.length - top} more units (--top N)`);
}

// ── the self-test: planted repeats, run for real ────────────────────────────────────────────
// Every fixture sits ON a published boundary: a unit of exactly 40 characters and one of 39, a
// repeat exactly 20 blocks apart and one of 21, the same sentence said by both roles, an excluded
// prefix beside a filename that merely contains it, and the ctx/chars unit settled once. The
// gross controls stay: the far repeat must read reference, the close repeat re-issue, and the
// curve must not take the rig.
function selfTest() {
  let failed = 0, checks = 0;
  const note = (ok, what) => { checks++; console.log(`${ok ? '  ok ' : 'FAIL'} ${what}`); if (!ok) failed++; };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'drift-selftest-'));
  try {
    const sessions = path.join(dir, 'sessions');
    fs.mkdirSync(sessions);
    const line = (i) => `The ${i}th fixture line exists only to take up room and never repeat itself in this session.`;
    const write = (name, lines) => {
      const p = path.join(sessions, name);
      fs.writeFileSync(p, lines.map((text, i) => JSON.stringify({ seq: i + 1, role: 'assistant', text })).join('\n') + '\n');
      return p;
    };
    const clean = write('session-01-clean.jsonl', Array.from({ length: 30 }, (_, i) => line(i)));
    const repeated = 'This sentence is planted to repeat far down the session so the reading calls it reference.';
    const ref = write('session-02-reference.jsonl', [
      repeated,
      ...Array.from({ length: 29 }, (_, i) => line(100 + i)),
      repeated,
      ...Array.from({ length: 10 }, (_, i) => line(200 + i)),
    ]);
    const same = 'This instruction is repeated in every block because the session said the same thing twice.';
    const reissue = write('session-03-reissue.jsonl', Array.from({ length: 20 }, () => same));
    const starved = path.join(sessions, 'session-04-starved.jsonl');
    fs.writeFileSync(starved, JSON.stringify({ seq: 1, role: 'tool', text: 'no speech in this file at all' }) + '\n');
    const rigged = 'The rig fishes for repeats on purpose and its sentence is planted to be excluded by name.';
    const rig = write('rig-dupes.jsonl', Array.from({ length: 10 }, () => rigged));
    // the floor: exactly 40 characters is a unit, 39 is not
    const forty = write('session-05-forty.jsonl', ['e'.repeat(40), line(1)]);
    const thirtyNine = write('session-06-thirty-nine.jsonl', ['e'.repeat(39), line(2)]);
    // case only: the same sentence once in lower case and once in upper — the norm folds them
    const caseFile = path.join(sessions, 'session-06b-case.jsonl');
    fs.writeFileSync(caseFile, [
      { seq: 1, role: 'assistant', text: 'This sentence appears once in lower case and once in upper case to prove the norm folds them.' },
      { seq: 2, role: 'assistant', text: 'THIS SENTENCE APPEARS ONCE IN LOWER CASE AND ONCE IN UPPER CASE TO PROVE THE NORM FOLDS THEM.' },
    ].map((e) => JSON.stringify(e)).join('\n') + '\n');
    // the window: a repeat exactly 20 blocks apart is close together; 21 is not
    const marker = 'This sentence sits exactly twenty blocks after its first occurrence in the block count.';
    const gap20 = [marker];
    for (let i = 1; i <= 19; i++) gap20.push(line(300 + i));
    gap20.push(marker);
    for (let i = 21; i <= 30; i++) gap20.push(line(300 + i));
    const gap20File = write('session-07-gap20.jsonl', gap20);
    const gap21 = [marker];
    for (let i = 1; i <= 20; i++) gap21.push(line(400 + i));
    gap21.push(marker);
    for (let i = 22; i <= 31; i++) gap21.push(line(400 + i));
    const gap21File = write('session-08-gap21.jsonl', gap21);
    // the same sentence said by both roles
    const mixedFile = path.join(sessions, 'session-09-mixed.jsonl');
    fs.writeFileSync(mixedFile, [
      { seq: 1, role: 'user', text: 'This sentence is said by the human first and then answered by the agent later on.' },
      { seq: 2, role: 'assistant', text: line(3) },
      { seq: 3, role: 'assistant', text: 'This sentence is said by the human first and then answered by the agent later on.' },
      { seq: 4, role: 'assistant', text: line(4) },
    ].map((e) => JSON.stringify(e)).join('\n') + '\n');
    // a filename that merely CONTAINS the excluded prefix — it must stay on the curve
    const orig = write('orig-notes.jsonl', [line(5), line(6)]);
    // speech that never clears the floor: units 0, which is unmeasured and never clean
    const unmeasured = write('session-10-unmeasured.jsonl', ['Short line one.', 'Short line two.', 'Short line one.']);
    fs.writeFileSync(path.join(dir, 'keepsake.config.json'), JSON.stringify({
      sessions: { dir: 'sessions', exclude: ['rig-'] },
      drift: { sentenceChars: 40, rate: 1.0 },
    }));
    fs.writeFileSync(path.join(dir, 'zero.json'), JSON.stringify({ sessions: { dir: 'sessions' }, drift: { rate: 0 } }));

    const conf = loadConfig(path.join(dir, 'keepsake.config.json'));
    const rows = [clean, ref, reissue, starved, rig, forty, thirtyNine, caseFile, gap20File, gap21File, mixedFile, orig, unmeasured].map((f) => summarize(conf, f));
    const [s1, s2, s3, s4, rigRow, f40, f39, caseRow, g20, g21, mixed, origRow, unm] = rows;
    note(s1.rate === 0 && s1.shape === 'clean', 'the clean session reads 0% and clean');
    note(s2.shape === 'reference' && isDrift(s2, conf), 'the far repeat reads as reference, and as drift');
    note(s3.shape === 're-issue' && !isDrift(s3, conf), 'the close repeat reads as re-issue, and not as drift');
    note(s4.starved && s4.shape === 'STARVED', 'a session with no speech is starved, not clean');
    note(unm.sents === 0 && unm.shape === 'unmeasured' && !isDrift(unm, conf), 'a session whose units never clear the floor is unmeasured, not clean');
    note(f40.sents === 2 && f39.sents === 1, 'a unit of exactly 40 characters counts and one of 39 does not');
    note(caseRow.dup === 1, 'a repeat that differs only in case is a repeat');
    note(g20.shape === 're-issue' && g21.shape === 'reference', 'a repeat exactly 20 blocks apart is close together, and 21 is not');
    note(g20.onset !== null && g20.onset > 0 && g20.onset <= 1, 'the onset is a share of the session, never a raw block number');
    const mixedUnit = [...mixed.units.values()].find((u) => u.hits.length > 1);
    note(mixed.dup === 1 && mixedUnit && whoseOf(mixedUnit.roles) === 'mixed', 'the same sentence said by both roles reads mixed');
    note(isExcluded(conf, rigRow.file) && !isExcluded(conf, origRow.file), 'the rig is excluded by prefix, and a name that merely contains it is not');
    note(unitOf([{ ctx: 0 }, { ctx: 0 }]) === 'chars' && unitOf([{ ctx: 1000 }, { ctx: 0 }]) === 'chars' && unitOf([{ ctx: 1000 }, { ctx: 2000 }]) === 'ctx', 'the size unit is settled once, for every row and the curve');
    note(loadConfig(path.join(dir, 'zero.json')).rate === 0, 'a rate of 0 is a setting, not a default');
    const included = rows.filter((r) => !isExcluded(conf, r.file));
    const unit = unitOf(included);
    const c = curve(included, conf, unit);
    note(c.onset !== null && !isExcluded(conf, c.onset.file), "the curve's onset is an included session, never the excluded rig");
    note(c.ceiling !== null && path.basename(c.ceiling.file) === path.basename(clean), "the curve's ceiling is the largest clean session");
  } finally {
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* nothing held */ }
  }
  console.log(failed ? `\nself-test: ${checks} checks, ${failed} failed` : `\nself-test: ${checks} checks, all passed`);
  return failed === 0;
}

// ── the run ─────────────────────────────────────────────────────────────────────────────────
if (has('--help') || has('-h')) {
  console.log(`drift.mjs — the drift register

  node drift.mjs                       the register: every session, oldest first, and the curve
  node drift.mjs --session <file>      one session, sentence by sentence
  node drift.mjs --top N               how many units the detail lists (default 20)
  node drift.mjs --config <file>       a config other than ./keepsake.config.json
  node drift.mjs --self-test           planted repeats, run for real
  node drift.mjs --version             the guide's version

  exit 0 a reading · 1 the self-test failed · 2 usage or config error`);
  process.exit(0);
}

if (has('--version') || has('-v')) {
  console.log(JSON.parse(fs.readFileSync(path.join(here, 'package.json'), 'utf8')).version);
  process.exit(0);
}

if (has('--self-test')) process.exit(selfTest() ? 0 : 1);

const cfg = loadConfig(arg('--config') || path.join(here, 'keepsake.config.json'));

if (arg('--session')) detail(cfg, path.resolve(arg('--session')));
else register(cfg);
