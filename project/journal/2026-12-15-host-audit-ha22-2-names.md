# HOST-AUDIT HA22 (lane ha22-2): Nine's last fixed names

The `names` switch (portals, lane ha22) grows. Format plan/ha22-2
(0.117) adds folder families: `<folder>/<id>.json` with the old fixed
name's contract.

- Welds: `world/casts.json` and `world/fabric.json` become
  `world/welds/casts.json` and `world/welds/fabric.json`; the weld rows
  and the slab and explorer lookups use `WELD_FILES`.

Off is the shipped build. On is refused by the pinned format 0.111
until 0.117; at that upgrade add `names` to ON, build, walk, upload, pin.
