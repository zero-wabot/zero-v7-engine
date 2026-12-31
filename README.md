# zero-v7-engine

Scaffolding for the parts of ZERO V7 that need a real runtime (code execution, npm/build,
test runner, browser screenshots, auto-deploy).

- The V7 spec written by the owner: [`ZERO_V7_SPEC_AR.md`](ZERO_V7_SPEC_AR.md)
- What each component needs, and what has actually run: [`RUN.md`](RUN.md)

**Nothing here has been executed.** This repo exists so the runtime half of V7 lives somewhere
real instead of being claimed as done inside a Worker that cannot run it.

The Worker half (project generation, checks, GitHub publishing, revisions/rollback, tool
registry with test status) lives in the ZERO bot, not here.
