import type { Scope } from '@wildshard/sdk/headless/app/scope';
import { ReturnProgram } from '@wildshard/sdk/internal/engine/game/population/returnProgram';
import { ninePracticeRow, ninePracticeRows, ninePracticeV2Bytes } from './nine-practice-program';

const assets = new Map([[ninePracticeRows.v2.artifact.hash, ninePracticeV2Bytes]]);
/** The pinned v2 module lent to the test's owner, as the pin lends its return-scripts row. */
export function lendNinePractice(owner: Scope): void { ReturnProgram.lendModules(owner, assets, [ninePracticeRow]); }
