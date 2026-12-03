# sdk 0.9.13 and the author lint base

- Moved the sdk pins from 0.9.12 to 0.9.13 with `wildshard upgrade`
  (meta DEV-TOOLS DT3b). The sdk now owns the shard author lint rules
  and ships one base, `@wildshard/sdk/lint/author.json`, so author lint
  needs no engine.
- `.oxlintrc.author.json` is now only the extend: the base, this repo's
  own ignorePatterns, and an empty overrides block. No shard turns an
  author rule off (Jake, 2026-12-02: "All rules back on").
- No author rule was off for this shard: the old `closedShards` lists
  named other shards only. The base newly turns on `no-hand-graph`; it
  finds nothing here. `pnpm lint` and `wildshard check` pass.
- Ran in a clean clone, since the shared checkout holds another lane's
  untracked `public/`. The upgrade re-stamped `src/hero.json` with its
  look hash; the hero is current, so no capture was needed.
