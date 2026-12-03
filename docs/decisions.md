# shard-nine-dragon: decisions

Living doc. Decisions that bind this repo, newest last. Cross-repo decisions
(J-numbers) are Jake's, from `Raynos/project-wildshard-meta` `docs/plans-jake/MULTI-REPO-SAGA/decisions/`;
this repo's own decisions are D-numbers.

## Cross-repo (J)

- **Jake's 2026-11-04 decision**: **The shardfile is the raw format**: a tarball of JSON + assets that authors upload. The engine does not run on it. The build **cooks** it into **runtime packs**, which are GPU- and physics-ready and keyed by shardfile hash + engine build (singleplayer DOWNLOAD, `docs/plans-jake/DOWNLOAD.md:152-158`)
- **Jake's 2026-11-04 decision**: `shardfile` holds spec + validator. The bake/build CLI goes to `sharddev`
- **Jake's 2026-11-04 decision**: Large binaries go to R2; sources and small files stay in git
- **Jake's 2026-11-04 decision**: The **author SDK** (what shard generators import) lives in **`sharddev`**, which re-exports what it needs from `engine`
- **Jake's 2026-11-04 decision**: **`api-server` depends only on `shardfile`.** It validates uploaded shardfiles, stores them in R2, and tells the MMO server (the engine's server target) that a new shardfile exists. **Only the MMO server cooks.** `api-server` never runs or imports engine code

## This repo (D)

- **D25**: 2026-11-04: a commit of 30+ changed lines stages a
  `project/journal/` entry (from greenroom; `.githooks/pre-commit`).
- **D27**: 2026-11-04: main only: no branches, no worktrees, every
  agent commits on `main` by pathspec (from greenroom).
  Replaced for plan work by Jake's decisions of 2026-11-10 and 2026-11-12 (2026-11-12): a plan may use
  `.worktrees/<slug>` on `plan/<slug>`, pushed and landed only by
  `land`; everything else still commits on `main`.
- **D28**: 2026-11-05: lint is the strictest of greenroom and
  wildshard-singleplayer (every oxlint category denied, type-aware, warnings
  denied, unused disable directives are errors, `import/no-nodejs-modules`
  outside Node-side folders). Imported code may arrive under a shrink-only
  ratchet (Jake, 2026-11-05).
