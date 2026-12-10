# HOST-AUDIT HA28: the bag's two tabs as `ui/ui` rows, behind switch `tabs` (lane w2-small)

Nine's `manifest.json` says `bag.tabs: ['map', 'gear']` with no pack slots: the engine's fixed bag tabs, deprecated as
`bag.tabs` (migration `ha28-hud-rows`). Switch `tabs` (`generators/haPorts.ts`, `WS_HA_PORTS=tabs`) adds the two `tab`
rows that migration writes for it (`tab.map` order 0, `tab.gear` order 10) as the shardfile's `widgets`. The manifest's
`bag.tabs` stays until the D step ("fills, never moves"; it is a static file, not a generator). Off is the shipped build.

Engine v0.1.134's `BagMenu` (`client/game/bag/tabs.ts`, `025cdc523`) reads declared rows over `tabs`: the map dressed at
order 0 (the engine's unordered map stands first), gear registered at order 10. Same tabs, same order, same strings.

Proof (installed @wildshard/engine 0.1.134, `src/scripts/ha-port-compare.mjs` in wire mode `WS_WIRE=1`, 1200 ticks of
a walk from the first player, who goes from (0.95, 125, 7.5) to (19.6, 126.1, -0.5)): the `tabs` build differs from the
off build only in `ui/ui` (the rows) and the source-hash stamps; the player and the bodies are equal every tick. The
bag itself is not drawn by a headless run: no browser was opened, so the pixel check of the bag (per tab) is for the
staging walk (HD18).

Nine's other deprecations are gaps for format and engine (`Z-OTHERS.md`): the nine fixed names, `items.touch-mode`,
`items.weapon-files`, `models.book-files`, `items.icon-names`.
