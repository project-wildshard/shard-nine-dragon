# HOST-AUDIT HA14 (lane nine-items): Nine on sdk 0.10.14

Nine was on sdk 0.10.10 (format 0.111, engine 0.1.143); its `items`
switch needs a newer build, so the plan branch moves first.
`wildshard upgrade 0.10.14` (npm's latest; 0.10.15 is not out): format
0.115.0, engine 0.1.148, no codemods between the two, no manual steps,
check pass.

Off, the build is the old one's: every blob byte-equal. What differs is
metadata: `build.sourceHash`, `build.validator`, `look/map`'s
`tilesHash` (a source-inputs hash, so section 14's hash), and nine
named files' published `jsonSchema` (format 0.115's contracts carry
`cull.cells`); `validation.json` follows. The proof tape passes under
check on 0.1.148.

The build re-stamps `src/hero.json` (content hash) on every source
change; that stays out of these commits, as the hero is reshot at the
ship.
