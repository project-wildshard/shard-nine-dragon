// oxlint-disable-next-line import/no-nodejs-modules -- Run the pinned executable through its released host.
import { readFileSync } from 'node:fs';
import type { NinePracticeProgram, NinePracticeRow } from '../../src/generators/practiceProgram';

/** WASM-HOST H13: the course's witness-free v2 program and its one module, pinned as the build writes them
 *  (src/generators/practiceProgram.ts's cache files); test/practice-course-v2.test.ts keeps them equal to a fresh build. */
export const ninePracticeV2Bytes = new Uint8Array(readFileSync('test/fixtures/nine-practice-course-v2.wasm'));
export const ninePracticeV2Json = readFileSync('test/fixtures/nine-practice-course-v2.json', 'utf8');
/** The pinned program, as the course scene ships it. */
export const ninePracticeRows = JSON.parse(ninePracticeV2Json) as NinePracticeProgram['program'];
const artifact = ninePracticeRows.v2.artifact;
/** Its `actors/return-scripts` row, as the build writes it. */
export const ninePracticeRow: NinePracticeRow = { id: ninePracticeRows.script.id, module: `blobs/wasm/${artifact.hash}.wasm`, side: 'sim', abi: 2,
  lane: 'project', pages: artifact.pages, ioBytes: artifact.ioBytes, compilerRevision: artifact.compilerRevision, admissionRevision: artifact.admissionRevision };
