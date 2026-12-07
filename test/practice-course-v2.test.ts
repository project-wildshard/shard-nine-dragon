import { afterEach, expect, test } from 'vitest';
import { createHash } from 'node:crypto';
import { ProjectedState, ReturnProgram } from '@wildshard/sdk/internal/engine/game/population/returnProgram';
import { Scope } from '@wildshard/sdk/headless/app/scope';
import { returnProjectionV2Layout } from '@wildshard/format/returnProjectionV2';
import course from '../src/data/grappleCourse.json' with { type: 'json' };
import { practiceFrame } from '../src/generators/practiceFrame';
import { ninePracticeV2Bytes, ninePracticeV2Json } from './fixtures/nine-practice-program';
import { encodeCanonicalJson, hashImmutableBytes } from '@wildshard/sdk/immutable';
import { lendNinePracticeV1, ninePracticeV1Rows } from './fixtures/nine-practice-v1';
import { ninePracticeV2 } from './fixtures/nine-practice-v2';

// WASM-HOST H13: the practice course (the sdk's shared course law, checkpoints kind) runs as an ABI v2 projection and
// answers every event as its ABI 1 build did. One seeded walk of 600 events (steps on, between and off the eleven pads,
// airborne samples, falls, resets, a save and a resume) runs through the engine's page ReturnProgram on the pinned ABI 1
// module (test/fixtures/nine-practice-course.wasm) and on the v2 build; each answer and the law's state after it match.
// V1_RECORDED keeps the ABI 1 walk's sha256, so the proof outlives the engine's ABI 1 host.
const V1_RECORDED = '4c19216e9eda00d8900d355fca38db2a779a8d7476587c3ac4f3296e06af7f64';
const owners: Scope[] = [];
afterEach(() => { for (const owner of owners.splice(0)) owner.dispose(); });

/** A seeded generator, so the walk is the same on both builds. */
function random(seed: number): () => number {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
}

type Program = Parameters<typeof ReturnProgram.page>[0];
/** The walk's answers and states on one program. */
function walk(program: Program, lend: (owner: Scope) => void): unknown[] {
  const owner = new Scope('nine.practice-v2'); owners.push(owner); lend(owner);
  const start = course.pads.findIndex(pad => pad.id === course.run.from);
  const initial = { phase: 0, started: 0, elapsed: 0, best: -1, checkpoint: start, visited: 0 };
  let law = new ProjectedState({ initial }, ReturnProgram.page(program, owner));
  const frame = practiceFrame(course), next = random(77), low = Math.min(...course.pads.map(pad => pad.top)) - course.fallY - 0.5;
  const record: unknown[] = [];
  let saved: Record<string, number> | undefined;
  for (let i = 0; i < 600; i++) {
    const roll = next(), pad = course.pads[Math.floor(next() * course.pads.length)];
    if (pad === undefined) throw new Error('Missing pad');
    const now = 10 + i * 0.25;
    let signal = 'step', at = { x: pad.x, y: pad.top, z: pad.z, grounded: 1 };
    if (roll < 0.04) signal = 'reset';
    else if (roll < 0.12) at = { x: 0, y: low, z: 0, grounded: 0 };
    else if (roll < 0.22) at = { x: pad.x + (next() - 0.5) * pad.w * 1.4, y: pad.top + next() * 0.5, z: pad.z + (next() - 0.5) * pad.d * 1.4, grounded: next() < 0.5 ? 1 : 0 };
    else if (roll < 0.3) at = { ...at, grounded: 0 };
    const out = law.event(signal, { ...frame, ...at, now });
    record.push([signal, out, { ...law.state }]);
    if (i === 200) saved = { ...law.state };
    // a resumed run: a fresh law from the saved state carries on where the save left it
    if (i === 400 && saved !== undefined) { law = new ProjectedState({ initial }, ReturnProgram.page(program, owner)); law.set(saved); record.push(['resume']); }
  }
  return record;
}

/** Does this sdk's engine still run the ABI 1 module? */
function hostRunsV1(): boolean {
  const owner = new Scope('nine.practice-v1-probe'); owners.push(owner);
  try { lendNinePracticeV1(owner); ReturnProgram.page(ninePracticeV1Rows, owner); return true; } catch { return false; }
}

test('the practice course builds as a v2 projection that lays out in its pages', async () => {
  const { program } = await ninePracticeV2();
  const v2 = program.v2, artifact = v2.artifact;
  expect(artifact.abi).toBe(2);
  const layout = returnProjectionV2Layout(v2.fields.length, artifact.pages, v2.outputCapacity, v2.groups, v2.queries, v2.batch);
  expect(layout.bytes).toBe(artifact.ioBytes);
  expect(layout.bytes).toBeLessThanOrEqual(artifact.pages * 65_536);
});

// The v2-carry guard: the course ships one module, an ABI-2 project module named by its program and its return-scripts
// row, with no ABI-1 witness beside it (sdk 0.9.19), so the engine census has nothing to list for it.
test('the practice course ships only its ABI v2 module', async () => {
  const { program, row, blob } = await ninePracticeV2(), hash = program.v2.artifact.hash;
  const exported = WebAssembly.Module.exports(new WebAssembly.Module(Uint8Array.from(blob.bytes))).map(entry => entry.name);
  expect(exported).toContain('ws_project');
  expect(exported.filter(name => name === 'on_tick' || name === 'ws_handle')).toEqual([]);
  expect(program.bytes).toBe('');
  expect(program.script.module).toBe(`blobs/wasm/${hash}.wasm`);
  expect(row).toMatchObject({ module: `blobs/wasm/${hash}.wasm`, side: 'sim', abi: 2, lane: 'project', pages: program.v2.artifact.pages, ioBytes: program.v2.artifact.ioBytes });
  expect(blob.file.path).toBe(row.module);
  expect(blob.file.dependencies ?? []).toEqual([]);
  // the pinned pair the DOM suites take as their cache hit is this build, byte for byte
  expect(hashImmutableBytes(ninePracticeV2Bytes)).toBe(hash);
  expect(ninePracticeV2Json).toBe(encodeCanonicalJson(program));
});

test('the course on ABI v2 answers every event as its ABI 1 build did', async () => {
  const { program, lend } = await ninePracticeV2();
  const modern = walk(program, lend);
  const steps = modern.filter(row => Array.isArray(row) && row[0] === 'step'), finished = steps.filter(row => (row as [string, Record<string, number>])[1]['finish'] === 1);
  expect(steps.length).toBeGreaterThan(400);
  expect(finished.length).toBeGreaterThan(0);
  if (hostRunsV1()) expect(modern).toEqual(walk(ninePracticeV1Rows, lendNinePracticeV1));
  expect(createHash('sha256').update(JSON.stringify(modern)).digest('hex')).toBe(V1_RECORDED);
}, 120_000);
