#!/usr/bin/env node
// bench/mutate.mjs — the self-test's own test.
//
// A self-test is only worth what it catches. This repo carries the specimen: a green self-test
// once sat on a broken tool, a one-line bug away from being caught (the adversarial chair found
// eleven like it). So the bench injects one plausible bug at a time into a COPY of each tool and
// checks that the tool's own `--self-test` goes red. A mutation whose target has moved is a
// STALE line and fails as loudly as a missed one — a bench that silently skips is the false
// green this file exists to catch.
//
// The bugs are all one edit to the shipped source: a boundary moved, a class dropped, a guard
// removed, a comparison inverted. Each has a fixture that sits on the boundary it moves.
//
// One boundary belongs to the machine and not to the code: a case mismatch is only visible where
// paths are case-insensitive, so on a case-sensitive filesystem that mutation can neither be
// caught nor missed. The bench names it NOT APPLICABLE there rather than counting it — a capture
// it cannot see is not a capture, and a miss it cannot see is not a miss. CI runs both platforms,
// so the boundary is proved where it exists instead of being assumed where it does not.
//
//   node bench/mutate.mjs
//
// exit 0 every mutation caught · 1 a mutation was missed, or its target moved in the source

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'keepsake-mutate-'));

// The machine's own boundary, read once: a file written as `casecheck.tmp` and found again as
// `CASECHECK.TMP` means this filesystem ignores case, which is the only place a case mismatch
// can be shown to a tool.
const caseInsensitiveFs = (() => {
  const probe = path.join(dir, 'casecheck.tmp');
  fs.writeFileSync(probe, 'x');
  try { return fs.existsSync(path.join(dir, 'CASECHECK.TMP')); } finally { fs.rmSync(probe, { force: true }); }
})();

const mutations = [
  ['receipts.mjs', 'the count reader loses comma separators', String.raw`(\d[\d,]*)\s+(sections|numbered items)`, String.raw`(\d+)\s+(sections|numbered items)`],
  ['receipts.mjs', 'the entry reader loses comma separators', String.raw`(\\d[\\d,]*)\\b`, String.raw`(\\d+)\\b`],
  ['receipts.mjs', '"numbered items" dropped from the count class', '(sections|numbered items)', '(sections)'],
  ['receipts.mjs', 'the role filter stops lowercasing', "String(e.role || '').toLowerCase()", "String(e.role || '')"],
  ['receipts.mjs', 'the section counter loses its space', '(body.match(/^## /gm)', '(body.match(/^##/gm)'],
  ['receipts.mjs', 'the starved test reads claims instead of text', 'if (!r.mine.length) {', 'if (!r.claims.length) {'],
  ['receipts.mjs', 'objectAt accepts any string', "const t = gitAt(r, ['cat-file', '-t', hash]);", "const t = 'commit';"],
  ['receipts.mjs', 'the note resolves to the first link, not the nearest', 'if (before.length) return before[before.length - 1];', 'if (before.length) return refs[0];'],
  ['receipts.mjs', 'the notes-root containment check removed', 'if (!p.startsWith(root.endsWith(path.sep) ? root : root + path.sep)) continue;', 'if (false) continue;'],
  ['receipts.mjs', 'the case-exact check removed', 'if (!caseExact(path.dirname(p), path.basename(p))) continue;', 'if (false) continue;', 'case-insensitive-fs'],
  ['receipts.mjs', 'pushed settled by commit alone, not by origin', 'const ok = isCommit && onOrigin(cfg.origin.repo, hash);', 'const ok = isCommit;'],
  ['receipts.mjs', 'the BOM strip removed', "text = text.replace(/^\\uFEFF/, '');", 'text = text;'],
  ['receipts.mjs', 'the group-1 guard removed', 'if (!Number.isFinite(n)) die(', 'if (false) die('],
  ['receipts.mjs', 'the config shape guard removed', "if (cfg === null || typeof cfg !== 'object' || Array.isArray(cfg)) bad('the config must be a JSON object', cfg);", "if (false) bad('x', cfg);"],
  ['drift.mjs', 'user lines stop being speech', "if (role !== 'assistant' && role !== 'user') continue;", "if (role !== 'assistant') continue;"],
  ['drift.mjs', 'the close window moves from <=20 to <20', 'gaps.filter((g) => g <= 20).length', 'gaps.filter((g) => g < 20).length'],
  ['drift.mjs', 'the onset loses its division by session length', 'firstDup / Math.max(1, bi)', 'firstDup'],
  ['drift.mjs', 'the norm stops lowercasing', 'const norm = (s) => String(s).toLowerCase()', 'const norm = (s) => String(s)'],
  ['drift.mjs', 'the size unit flips when ANY session carries ctx', 'rows.every((r) => r.ctx > 0)', 'rows.some((r) => r.ctx > 0)'],
  ['drift.mjs', 'closePct pinned to 0', 'closePct: gaps.length ? (100 * gaps.filter((g) => g <= 20).length) / gaps.length : 0,', 'closePct: 0,'],
  ['drift.mjs', 'the sentence floor off by one (< -> <=)', 'if (n.length < minChars) continue;', 'if (n.length <= minChars) continue;'],
  ['drift.mjs', 'the exclusion matches anywhere instead of the prefix', 'cfg.exclude.some((x) => path.basename(file).startsWith(x))', 'cfg.exclude.some((x) => path.basename(file).includes(x))'],
];

let caught = 0, missed = 0, stale = 0, notApplicable = 0;
for (const [file, label, find, repl, needs] of mutations) {
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  const occurrences = source.split(find).length - 1;
  if (occurrences !== 1) {
    stale++;
    console.log(`STALE   ${file} — ${label}\n        the target occurs ${occurrences} time(s) in the source, not once`);
    continue;
  }
  if (needs === 'case-insensitive-fs' && !caseInsensitiveFs) {
    notApplicable++;
    console.log(`N/A     ${file} — ${label}\n        this filesystem is case-sensitive, so the boundary cannot show here — named, not counted`);
    continue;
  }
  const copy = path.join(dir, file);
  fs.writeFileSync(copy, source.replace(find, repl));
  let code = 0;
  try {
    execFileSync(process.execPath, [copy, '--self-test'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (e) {
    code = typeof e.status === 'number' ? e.status : 1;
  }
  if (code) { caught++; console.log(`CAUGHT  ${file} — ${label}`); }
  else { missed++; console.log(`MISSED  ${file} — ${label}`); }
}

fs.rmSync(dir, { recursive: true, force: true });
console.log(`\nbench: ${mutations.length} mutations · ${caught} caught · ${missed} missed · ${notApplicable} not applicable on this filesystem · ${stale} stale`);
process.exit(missed || stale ? 1 : 0);
