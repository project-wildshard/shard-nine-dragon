import { compileReturnProjectionV2 } from '@wildshard/sdk/returnProjectionV2';
import { hashImmutableBytes } from '@wildshard/sdk/immutable';
import { ReturnProgram } from '@wildshard/sdk/internal/engine/game/population/returnProgram';
import type { Scope } from '@wildshard/sdk/headless/app/scope';
import { ninePracticeProgram, type NinePracticeProgram } from '../../src/generators/practiceProgram';

/** WASM-HOST H13: the practice course as the build builds it (src/generators/practiceProgram.ts, cold, with the sdk's
 *  return-projection compiler): its witness-free program and a lender of its one v2 module to a page owner. */
export async function ninePracticeV2(): Promise<NinePracticeProgram & { readonly lend: (owner: Scope) => void }> {
  const built = await ninePracticeProgram({ cached: async (_step, generate) => generate(new Map()), asset: hashImmutableBytes,
    compileReturnProjection: compileReturnProjectionV2 });
  const assets = new Map([[built.program.v2.artifact.hash, built.blob.bytes]]);
  return { ...built, lend: owner => { ReturnProgram.lendModules(owner, assets, [built.row]); } };
}
