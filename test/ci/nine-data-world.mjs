// The ordinary product's simulation and the same tape runner native products used.
import { bindShardfileSim, createShardfileSim } from '@wildshard/sdk/internal/engine/game/plugin/simulation';
import { planPortalRide } from '@wildshard/sdk/internal/engine/game/shardfile/declaredPortalRide';
import { folderHeadlessSections } from '@wildshard/sdk/headless/host/headlessSections';
import { createNativeHeadlessTape } from '@wildshard/sdk/headless/host/headlessTape';
import { runHeadlessJourney } from '@wildshard/sdk/headless/host/headlessJourney';
import { enginePackageUrl } from '@wildshard/sdk/headless';
import { simPlayerCommand } from '@wildshard/sdk/headless/host/tickProtocol';
import { restoreSimHost } from '@wildshard/sdk/internal/engine/sim/restore';
import { createSimSnapshotSerializer, decodeSimSnapshot, snapshotSimHostBytes } from '@wildshard/sdk/headless/sim/snapshot';

const seat = 'actor.player';
// engine 0.1.137: the grapple tool is lent to the sim as `prepareSimMechanics` (HA5) would load it for a shard that declares one
const { installGrapple } = await import(new URL('src/server/game/grapple/native.ts', enginePackageUrl).href);
const mechanics = { grapple: installGrapple };

export function openNineDataWorld({ shard, assets, product, rapier }, snapshot) {
  const sections = folderHeadlessSections(product);
  const portalRide = planPortalRide(product.section('client/plan').features);
  const effects = [];
  const commands = new Map();
  const ports = { rapier, sections, mechanics, portalRide, commands: () => commands,
    quest: { fact: (name, actorId) => effects.push({ kind: 'fact', name, actorId }),
      coins: (amount, actorId) => effects.push({ kind: 'coins', amount, actorId }) } };
  const fresh = createShardfileSim(shard, assets, ports);
  let sim = fresh;
  if (snapshot !== undefined) {
    const { level } = fresh.host;
    fresh.dispose();
    restoreSimHost(level, { rapier }, decodeSimSnapshot(snapshot), host => {
      sim = bindShardfileSim(host, shard, assets, { ...ports, restoring: true });
    });
  }
  const { host } = sim;
  const step = input => {
    if (host.scope.disposed) throw new Error('Nine world is disposed');
    effects.length = 0;
    commands.clear();
    let player;
    for (const row of input) {
      if (row.kind === 'player') player = simPlayerCommand(row);
      else if (row.kind === 'script') commands.set(row.actorId, row.value);
      else throw new Error(`Unexpected Nine tape command ${row.kind}`);
    }
    host.step(player === undefined ? undefined : new Map([[seat, player]]));
  };
  const serializer = createSimSnapshotSerializer();
  return { host, step, journey: plan => runHeadlessJourney(host, step, plan), verbTape: createNativeHeadlessTape(host, step, () => effects),
    commit: () => ({ tick: host.state.tick, snapshot: serializer.serialize(snapshotSimHostBytes(host)), effects: [...effects] }),
    dispose() { try { sim.dispose(); } finally { serializer.dispose(); } } };
}
