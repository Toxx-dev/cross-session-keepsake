// runner.mjs — the export runner. Replaces old-runner.mjs (parked 2026-11-20); the flags are the same.

export function run(queue, offset = 0) {
  return queue.slice(offset);
}
