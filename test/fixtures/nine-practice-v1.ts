// oxlint-disable-next-line import/no-nodejs-modules -- Run the retained ABI 1 executable while a host still runs it.
import { readFileSync } from 'node:fs';
import type { Scope } from '@wildshard/sdk/headless/app/scope';
import { ReturnProgram } from '@wildshard/sdk/internal/engine/game/population/returnProgram';
import courseSource from '@wildshard/sdk/commons/scripts/course.as?raw';
import { courseProgramInputs } from '@wildshard/sdk/commons/courseProgram';
import { hashImmutableBytes } from '@wildshard/format/immutable';

/** WASM-HOST H13: the ABI 1 course module the pin shipped before the port (6ffc72748c17), kept only as the twin test's
 *  reference while the engine still runs ABI 1; V1_RECORDED keeps its walk after that. */
export const ninePracticeV1Bytes = new Uint8Array(readFileSync('test/fixtures/nine-practice-course.wasm'));
const script = courseProgramInputs('checkpoints', {}, {
  module: `blobs/wasm/${hashImmutableBytes(ninePracticeV1Bytes)}.wasm`,
  sourceHash: hashImmutableBytes(new TextEncoder().encode(courseSource)),
}).row;
export const ninePracticeV1Rows = { script, bytes: '' };
const assets = new Map([[script.module.slice('blobs/wasm/'.length, -'.wasm'.length), ninePracticeV1Bytes]]);
/** Lend the ABI 1 module to `owner`. */
export function lendNinePracticeV1(owner: Scope): void { ReturnProgram.lendModules(owner, assets, [script]); }
