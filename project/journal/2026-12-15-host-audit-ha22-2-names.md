# HOST-AUDIT HA22 (lane ha22-2): Nine's last fixed names

The `names` switch (portals, lane ha22) grows. Format plan/ha22-2
(0.117) adds folder families: `<folder>/<id>.json` with the old fixed
name's contract.

- Welds: `world/casts.json` and `world/fabric.json` become
  `world/welds/casts.json` and `world/welds/fabric.json`; the weld rows
  and the slab and explorer lookups use `WELD_FILES`.

- Books (HA11, HA13): `models/world-scenes.json` becomes
  `models/world-scenes/world.json` (the world/scenes `catalogue` names
  it) and `geometry/fixed-kits.json` becomes
  `geometry/fixed-kits/course.json` (the practice card's `file` names
  it; demand admission keeps it cold). `bookFiles.ts` holds both.

Off is the shipped build: `build:shards` against plan/ha22 differs only
in `build.sourceHash` and the map's `tilesHash` section (source
hashes); every blob is byte-equal. On is refused by the pinned format 0.111
until 0.117; at that upgrade add `names` to ON, build, walk, upload, pin.
