# Wave 2 small shards: Nine Dragon (lane w2-ship-small)

- sdk 0.10.8 (format 0.110.0, engine 0.1.138): `wildshard upgrade 0.10.8`, check pass, no codemods.
- `tabs` switch ON (HA28): `widgets` carry the `tab.map` and `tab.gear` rows, so `bag.tabs` is not read. Wire mode proof on
  installed engine 0.1.138, 1200 ticks, the lead player: events and player equal every tick (the products differ only in
  `ui/ui` and the build stamps). The bag itself is not drawn headless; its frame check is the staging walk.
- Curated hero re-stamped by `wildshard build` (art unchanged).
- HA22: `models/world-scenes` and `world/portals/*` match format 0.110's patterns as they are; the build raises no
  deprecation for them, so no change here. `touch-mode`, weapon and book files stay held (HA14, HA11).
- main's ring-2-cook was red since sdk 0.10.7 (engine 0.1.137 loads the grapple tool through `prepareSimMechanics`; the
  test world `test/ci/nine-data-world.mjs` lent none: "Grapple row fei-zhua needs its host loaded first"). It lends the
  engine's `installGrapple` now; `test/ci21-runtime` passes (4 files, 8 tests). The publish gate refuses a red tip.
- Version 0.0.14 (the catalogue holds 0.0.13) and a hero re-stamp, since `src/shard.json` is in the hero's content hash.
