# RUN.md — ZERO V7 engine: what each part needs

**Truth first: nothing in this repo has been executed yet.** These files are scaffolding for
parts of V7 that need a real runtime. The Worker side of ZERO runs on Cloudflare Workers Free;
none of the components below run there. Every line marked `NOT RUN` is exactly that.

| Component | File | Needs | Runs on Workers Free? | Status |
|---|---|---|---|---|
| Code execution + build | `runtime/runner.js` | Linux process, Node 20+, `npm`, filesystem | No — Workers has no subprocess and no filesystem | NOT RUN |
| npm install / dependency audit | `runtime/runner.js` | Network + npm registry | No | NOT RUN |
| Test runner (unit/integration) | `runtime/runner.js` | Node test runner or Jest inside the container | No | NOT RUN |
| Browser screenshots / visual checks | `browser/capture.mjs` | Playwright + Chromium, or Cloudflare Browser Rendering (paid) | No — needs a browser binary or the paid binding | NOT RUN |
| Auto-deploy to a host | `runtime/deploy.md` (notes below) | Deploy credentials for the target host | No | NOT RUN |
| Project generation, checks, GitHub publish, revisions | (in the ZERO worker, not here) | Workers + D1 + GitHub token | Yes | RUNNING in production |

## How to run the scaffolding (on a machine that has Linux + Node)

```bash
cd runtime
npm install                 # playwright only needed for browser/capture.mjs
node runner.js --job job.example.json
```

`runner.js` takes a job file, runs `npm install` if a package.json is present, runs the build
script, runs the test script, and writes a JSON report to stdout. It refuses to run outside a
container unless `--i-know-what-im-doing` is passed.

## What is deliberately NOT here

- No secrets, no tokens, no account IDs.
- No claim that any of it passed. The ZERO worker has its own tool registry with real test
  results (`/toolreg`); this repo is the runtime half that cannot be tested from Workers.
