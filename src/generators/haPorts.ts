// HOST-AUDIT Z step (lane w2-small): each port off an engine host onto its generic row is built and proven behind a
// switch, so main keeps building on the pinned sdk until the engine that reads the new rows is live. A switch is on when
// `WS_HA_PORTS` (comma separated) names it, or when it is in ON below. ON grows at the pin that carries its reader.
// Off, the build is byte for byte the shipped one.
// `names` (HOST-AUDIT HA22): the portal scene and sparks under the generic `world/scenes/<id>` and `world/fields/<id>`
// families, so the format can drop the fixed `world/portals/` names; the casts and fabric welds under `world/welds/<id>`
// (lane ha22-2, format 0.117); the model rows and fixed kits under their book folders (bookFiles.ts).
// `items` (HOST-AUDIT HA14, lane nine-items, format 0.118): the held arms on the item rows (heldItems.ts); into ON with
// src/manifest.json's `sword` and `render` rows renamed to items/held/grapple/fei-zhua.json.
export type HaPort = 'tabs' | 'names' | 'items';

// Lane zone-on (0.118, built ahead on a scratch sdk): `names` and `items` go on, each proven tick-equal against the
// build before it (W4-zone-int.md "zone-on"), with the manifest's `sword` and `render` rows renamed.
const ON: ReadonlySet<HaPort> = new Set<HaPort>(['tabs', 'names', 'items']);

/** Whether a HOST-AUDIT port is switched on for this build. */
export function haPort(port: HaPort): boolean {
  if (ON.has(port)) return true;
  return (process.env['WS_HA_PORTS'] ?? '').split(',').map((name): string => name.trim()).includes(port);
}
