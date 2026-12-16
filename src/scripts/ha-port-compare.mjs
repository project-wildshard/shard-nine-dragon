// HOST-AUDIT Z step port proof (lane ha-zones): play two built products side by side over the proof tape plus a walk, then a fight, and
// compare every body (place, hp, life) and the player every tick, and every blow and death. WS_ENGINE: an engine
// checkout to run (its own sources), else the installed sdk's engine. Usage, from the shard repo:
//   node --experimental-transform-types src/scripts/ha-port-compare.mjs <old dir> <new dir> [walk ticks] [fight body id] [fight ticks]
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const engineRoot = process.env.WS_ENGINE;
// the engine this run plays, by its commit (rule 2 of HOST-AUDIT's waves: a proof names the engine it ran)
const installedEngine = () => {
  const fromSdk = createRequire(createRequire(import.meta.url).resolve('@wildshard/sdk/package.json'));
  const pkg = JSON.parse(readFileSync(fromSdk.resolve('@wildshard/engine/package.json'), 'utf8'));
  return `installed @wildshard/engine ${pkg.version} (${pkg.gitHead ?? 'no gitHead'})`;
};
const engineSha = engineRoot === undefined ? installedEngine()
  : `${execFileSync('git', ['-C', engineRoot, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()}${execFileSync('git', ['-C', engineRoot, 'status', '--porcelain', '--untracked-files=no'], { encoding: 'utf8' }).trim() === '' ? '' : ' (dirty)'}`;
console.log(`engine ${engineSha}`);
await import(engineRoot === undefined ? '@wildshard/sdk/headless/scripts/sim-node-loader.mjs' : join(engineRoot, 'src/scripts/sim-node-loader.mjs'));
const at = file => import(join(engineRoot, file));
const [oldDir, newDir, walkArg = '1200', fightId, fightArg = '1500'] = process.argv.slice(2);
let open, saveOf;
if (engineRoot !== undefined) {
  const [folder, desc, phys, runtime] = await Promise.all(['src/server/host/headlessFolder.ts', 'src/shared/game/shardfile/outputDescriptor.ts',
    'src/shared/engine/physics/rapier.ts', 'src/server/host/headlessRuntime.ts'].map(at));
  // the copy a dev build makes, else the package's own (a fresh worktree has no public copy)
  const copied = join(engineRoot, 'public/assets/physics/rapier.wasm');
  const rapierBytes = readFileSync(existsSync(copied) ? copied : join(engineRoot, 'node_modules/@dimforge/rapier3d-simd/rapier_wasm3d_bg.wasm'));
  saveOf = (await at('src/shared/engine/sim/snapshot.ts')).snapshotSimHostBytes;
  open = async (dir, snapshot) => {
    const directory = resolve(dir), product = await folder.loadHeadlessFolder(directory), shard = product.shardfile;
    const descriptor = desc.outputDescriptor(shard);
    const assets = new Map(descriptor.index.files.map(file => [file.commons === true ? `commons:${file.hash}` : file.hash, Uint8Array.from(readFileSync(join(directory, file.path)))]));
    const rapier = await phys.loadRapier(rapierBytes);
    return runtime.createNativeHeadlessResident({ shard, assets, rapier, product }, snapshot, { room: true });
  };
} else {
  const { loadHeadlessFolder } = await import('@wildshard/sdk/headless/host/headlessFolder');
  const { outputDescriptor } = await import('@wildshard/sdk/headless/game/shardfile/outputDescriptor');
  const { loadRapier } = await import('@wildshard/sdk/headless/physics/rapier');
  const { openWorld } = await import('@wildshard/sdk/internal/engine/host/openWorld');
  const { engineRequire } = await import('@wildshard/sdk/headless');
  const rapierBytes = readFileSync(engineRequire.resolve('@dimforge/rapier3d-simd/rapier_wasm3d_bg.wasm'));
  saveOf = (await import(pathToFileURL(engineRequire.resolve('@wildshard/engine/sim/snapshot')).href)).snapshotSimHostBytes;
  open = async (dir, snapshot) => {
    const directory = resolve(dir), product = await loadHeadlessFolder(directory), shard = product.shardfile;
    const descriptor = outputDescriptor(shard);
    const assets = new Map(descriptor.index.files.map(file => [file.commons === true ? `commons:${file.hash}` : file.hash, readFileSync(join(directory, file.path))]));
    const rapier = await loadRapier(rapierBytes);
    const world = await openWorld({ shard, assets, product, rapier }, { room: true, ...(snapshot === undefined ? {} : { snapshot }) });
    return world.resident ?? world;
  };
}
// a cell world (a grid room) steps wire inputs from its lead player; a room world steps the proof tape's commands
const wire = process.env.WS_WIRE !== undefined;
// lane nine-items: WS_ARMS adds the held arms to a wire walk: a swing every second (the jian), a lock every 2.5 s (the grapple)
const arms = process.env.WS_ARMS !== undefined;
const proof = wire ? [] : JSON.parse(readFileSync('src/proof.json', 'utf8')).tape;
const walk = Array.from({ length: Number(walkArg) }, (_, tick) => wire ? [{ client: 0, player: 'LEAD', still: false, extra: null, acts: [], command: { seq: tick, viewTick: 0,
  steer: { keyX: Math.sin(tick / 200), keyY: -1, stickX: 0, stickY: 0 }, yaw: tick / 300, pitch: 0, buttons: (tick % 90 === 10 ? 1 : 0) | (arms && tick % 150 === 75 ? 256 : 0), ...(arms && tick % 60 === 30 ? { swing: true } : {}) } }]
  : [{ kind: 'player', moveX: Math.sin(tick / 200), moveZ: -1, yaw: tick / 300, ...(tick % 90 === 10 ? { jump: true } : {}) }]);
const tape = [...proof, ...walk];
const round = n => (process.env.WS_FULL ? String(n) : n.toFixed(4));
const snap = host => [...host.entities.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
  .map(([id, body]) => `${id}:${round(body.position.x)},${round(body.position.y)},${round(body.position.z)}:${round(body.hp)}:${body.alive ? 1 : 0}`).join(' ');
const me = lead => lead === undefined ? '-' : `${round(lead.position.x)},${round(lead.position.y)},${round(lead.position.z)}:${round(lead.hp ?? 0)}`;
async function trace(dir) {
  const resident = await open(dir), { host } = resident, bodies = [], events = [], players = [];
  host.events.on('damage.dealt', ({ req, killed }) => {
    const target = req.target === undefined ? '?' : String(req.target.id ?? '?');
    events.push(`${host.state.tick} blow ${req.source === 'env' ? 'env' : String(req.source.id)}>${target} ${round(req.amount)}${killed ? ' killed' : ''}`);
  }, host.scope);
  host.events.on('actor.died', ({ actor }) => { events.push(`${host.state.tick} died ${String(actor.id)}`); }, host.scope);
  for (const commands of tape) {
    resident.step(commands.map(command => command.player === 'LEAD' ? { ...command, player: [...host.players.values()][0].id } : command)); bodies.push(`${host.state.tick} ${snap(host)}`); players.push(me([...host.players.values()][0]));
  }
  let fightBlows = 0;
  if (fightId !== undefined) {
    const lead = [...host.players.values()][0], body = host.entities.get(fightId); if (lead === undefined || body === undefined) throw new Error(`No lead or ${fightId}`);
    lead.resetPose({ x: body.position.x + 3, y: host.groundHeightAt(body.position.x + 3, body.position.z) + .2, z: body.position.z }, 0);
    const before = events.length;
    for (let index = 0; index < Number(fightArg); index++) {
      resident.step([]); bodies.push(`${host.state.tick} ${snap(host)}`); players.push(me(lead));
    }
    fightBlows = events.length - before;
  }
  const count = host.entities.size;
  const save = saveOf?.(host);
  resident.dispose();
  return { bodies, events, count, players, fightBlows, save };
}
const a = await trace(oldDir), b = await trace(newDir);
console.log(`player first ${a.players[0]} last ${a.players.at(-1)}`);
console.log(`engine ${engineSha}; ticks ${a.bodies.length}, bodies old ${a.count} new ${b.count}, events old ${a.events.length} new ${b.events.length}, fight blows old ${a.fightBlows} new ${b.fightBlows}`);
const firstEvent = a.events.findIndex((row, i) => row !== b.events[i]);
console.log(firstEvent === -1 && a.events.length === b.events.length ? 'events: identical' : `events: first differ at #${firstEvent}: old ${a.events[firstEvent]} new ${b.events[firstEvent]}`);
const firstPlayer = a.players.findIndex((row, i) => row !== b.players[i]);
console.log(firstPlayer === -1 ? 'player: identical every tick' : `player: first differ at row ${firstPlayer}: ${a.players[firstPlayer]} vs ${b.players[firstPlayer]}`);
const firstBody = a.bodies.findIndex((row, i) => row !== b.bodies[i]);
if (firstBody === -1) console.log('bodies: identical every tick');
else {
  const oa = a.bodies[firstBody].split(' '), ob = (b.bodies[firstBody] ?? '').split(' ');
  console.log(`bodies: first differ at row ${firstBody} (${oa[0]}): old ${oa.filter(c => !ob.includes(c)).slice(0, 4).join(' ')} | new ${ob.filter(c => !oa.includes(c)).slice(0, 4).join(' ')}`);
}
if (process.env.WS_EVENTS) console.log(a.events.slice(-12).join('\n'));
// lane nine-items: the save. Each build's end state saved and restored into itself, and the old build's save restored into
// the new one (a save across the port), then the walk played on from each; every row compared to the old build's own.
if (saveOf !== undefined) {
  const resume = async (dir, save) => {
    const resident = await open(dir, save), { host } = resident, rows = [];
    for (const commands of walk) { resident.step(commands.map(command => command.player === 'LEAD' ? { ...command, player: [...host.players.values()][0].id } : command)); rows.push(`${host.state.tick} ${me([...host.players.values()][0])} ${snap(host)}`); }
    resident.dispose();
    return rows;
  };
  const bytes = save => Buffer.from(save instanceof Uint8Array ? save : JSON.stringify(save));
  console.log(bytes(a.save).equals(bytes(b.save)) ? 'save: identical bytes' : `save: bytes differ (${bytes(a.save).length} vs ${bytes(b.save).length})`);
  const own = await resume(oldDir, a.save), runs = { 'new from new': await resume(newDir, b.save), 'new from old': await resume(newDir, a.save) };
  for (const [name, rows] of Object.entries(runs)) {
    const first = own.findIndex((row, i) => row !== rows[i]);
    console.log(first === -1 && rows.length === own.length ? `save (${name}): identical every tick of ${own.length}` : `save (${name}): first differ at row ${first}: ${own[first]?.slice(0, 120)} | ${rows[first]?.slice(0, 120)}`);
  }
}
