// Ring 2, J186: cold cook takes 25.78 s locally, 190.16 s on Linux.
// The complete Linux case took 198.62 s and exceeded its first 180 s cap.
// Both native
// worlds use only cooked server files for grapple, landing and restore.
// Use the shipped cooker/encoder, then only extracted server-pack bytes.
// This complete publish/serve/play journey never joins hooks or Ring 3.
import '@wildshard/sdk/headless/scripts/sim-node-loader.mjs';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {brotliCompressSync,brotliDecompressSync,constants} from 'node:zlib';
import {test} from 'node:test';
import { enginePackagePath } from '@wildshard/sdk/headless';

const {readServerPackBook,serverPackFile}=await import('@wildshard/sdk/headless/game/shardfile/serverPack');
const {loadHeadlessFolder}=await import('@wildshard/sdk/headless/host/headlessFolder');
const {openNineDataWorld}=await import('./nine-data-world.mjs');
const { outputDescriptor } = await import('@wildshard/sdk/headless/game/shardfile/outputDescriptor');
const { serverReadsFile } = await import('@wildshard/format/serverReads');
const {loadRapier}=await import('@wildshard/sdk/headless/physics/rapier');
const require=createRequire(import.meta.url);

// The cold cook ran 1660 s past this test's 1500 s clock (739e858): ci keeps the cook's texture encodes between runs,
// including a run that times out, and hands them to this test through COOK_ENCODE_CACHE.
test('ring-2-cook keeps its texture encodes between runs, even past a timeout',()=>{
 const flow=readFileSync('.github/workflows/ci.yml','utf8'),job=flow.slice(flow.indexOf('\n  ring-2-cook:\n'));
 const restore=job.indexOf('uses: actions/cache/restore@'),cook=job.indexOf('node --test test/ci/cook-play.test.mjs'),save=job.indexOf('uses: actions/cache/save@');
 assert.ok(restore>0&&restore<cook&&cook<save,'restore, then the cook, then save');
 assert.match(job,/COOK_ENCODE_CACHE="\$HOME\/\.cache\/wildshard\/cook-encodes" node --test test\/ci\/cook-play\.test\.mjs/u);
 assert.match(job.slice(job.lastIndexOf('- name:',save),save),/if: always\(\)/u,'saved even when the cook times out');
});

test('the real cooked Nine earns grapple and resumes using only served server files',{timeout:1_500_000},async()=>{
 const parent=process.env.WS_PROOF_SCRATCH??tmpdir();mkdirSync(parent,{recursive:true});
 const root=mkdtempSync(join(parent,'nine-cook-')),worlds=[];
 const previous=process.env.WILDSHARD_SPAWN_PART_CACHE;
 process.env.WILDSHARD_SPAWN_PART_CACHE=join(root,'cold-parts');
 try{
  const {cookShard,servedAsIs}=await import('@wildshard/sdk/headless/game/shardCook');
  // QA41: the pinned engine includes the per-worker format hook. Exercise
  // the normal phone tiers too; never hide installed-package worker failures.
  const bin=join(dirname(require.resolve('@wildshard/cli/package.json')),'bin/wildshard.mjs'),tar=join(root,'dunes.tar');
  const done=spawnSync(process.execPath,[bin,'pack',resolve('out/nine-dragon-stack'),'--out',tar],{encoding:'utf8',timeout:30_000});
  assert.ifError(done.error);assert.equal(done.status,0,done.stderr);
  const cooked=join(root,'cooked'),unpacked=join(root,'server-files');
  // Loose HTTP encoding is an explicit host policy, not a fake part encoder.
  const report=await cookShard(readFileSync(tar),cooked,{now:()=>performance.now(),wireBytes:(url,bytes)=>servedAsIs(url,bytes)?bytes.length:
   brotliCompressSync(bytes,{params:{[constants.BROTLI_PARAM_QUALITY]:4}}).length});
  assert.equal(report.slug,'nine-dragon-stack');assert.ok(report.parts.count>0);
  const raw=JSON.parse(readFileSync(join(cooked,report.server.index),'utf8'));
  const pack=readServerPackBook({book:'server',build:'nine-proof',shards:{[report.slug]:raw}}).shards[report.slug];
  for(const part of [pack,...pack.more??[]]){
   const body=brotliDecompressSync(readFileSync(join(cooked,part.url)));
   assert.equal(body.length,part.bytes);assert.equal(createHash('sha256').update(body).digest('hex'),part.hash);
   for(const [name] of part.files){const target=join(unpacked,name);mkdirSync(dirname(target),{recursive:true});writeFileSync(target,serverPackFile(part,body,name));}
  }
  // No uncooked product, shard source or client part enters either runtime.
  const product=await loadHeadlessFolder(unpacked),shard=product.shardfile,descriptor=outputDescriptor(shard);
  const assets=new Map(descriptor.index.files.filter(file=>serverReadsFile(file,shard.terrain?.collider)&&
   (file.name===undefined||file.kind==='wasm'||file.kind==='tile')).map(file=>
   [file.commons===true?`commons:${file.hash}`:file.hash,readFileSync(join(unpacked,file.path))]));
  const engineRequire=createRequire(enginePackagePath);
  const rapier=await loadRapier(readFileSync(engineRequire.resolve('@dimforge/rapier3d-simd/rapier_wasm3d_bg.wasm')));
  const create=async snapshot=>{const world=openNineDataWorld({shard,assets,product,rapier},snapshot);worlds.push(world);return world;};
  const world=await create(),{default:grapple}=await import('./nine-content.mjs');
  await grapple(product,world);
  const resumed=await create(world.commit().snapshot);
  for(let tick=0;tick<5;tick++){
   const commands=[{kind:'player',moveX:0,moveZ:-1,yaw:0}];world.step(commands);resumed.step(commands);
   assert.deepEqual(resumed.commit(),world.commit(),'The cooked world must continue identically');
  }
  console.log(`real Nine cook: ${report.seconds.toFixed(2)} s, ${report.server.files} server files, ${report.parts.count} client parts; grapple earned, five restored ticks`);
 }finally{
  for(const world of worlds)await world.dispose();
  if(previous===undefined)delete process.env.WILDSHARD_SPAWN_PART_CACHE;else process.env.WILDSHARD_SPAWN_PART_CACHE=previous;
  rmSync(root,{recursive:true,force:true});
 }
});
