#!/usr/bin/env node
// ZERO V7 execution scaffolding. NOT RUN YET — see ../RUN.md.
// Runs a job file inside a container: writes files, runs steps, captures output, prints a JSON report.
// It refuses to run on a host without a container marker unless --i-know-what-im-doing is passed.
import { exec } from 'node:child_process';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const jobPath = args[args.indexOf('--job') + 1];
const force = args.includes('--i-know-what-im-doing');

if (!jobPath || !existsSync(jobPath)) { console.error('usage: node runner.js --job job.json'); process.exit(2); }
if (!force && !existsSync('/.dockerenv')) { console.error('refusing to run outside a container (pass --i-know-what-im-doing to override)'); process.exit(3); }

const job = JSON.parse(await readFile(jobPath, 'utf8'));
const dir = job.workdir || '/tmp/zero-job';
await mkdir(dir, { recursive: true });
for (const [rel, content] of Object.entries(job.files || {})) {
  const p = path.join(dir, rel);
  await mkdir(path.dirname(p), { recursive: true });
  await writeFile(p, content, 'utf8');
}

const run = (cmd) => new Promise((resolve) => {
  exec(cmd, { cwd: dir, timeout: job.timeout_ms || 180000, maxBuffer: 8 * 1024 * 1024 }, (err, stdout, stderr) => {
    resolve({ cmd, ok: !err, code: err && typeof err.code === 'number' ? err.code : 0, stdout: String(stdout).slice(-4000), stderr: String(stderr).slice(-4000) });
  });
});

const results = [];
for (const step of job.steps || []) results.push(await run(step));
const report = { job: job.name || 'job', workdir: dir, steps: results, ok: results.every((r) => r.ok), note: 'executed inside a container; this runner does not sandbox beyond the container boundary' };
console.log(JSON.stringify(report, null, 2));
process.exit(report.ok ? 0 : 1);
