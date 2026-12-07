import type { ProjectGenerationContext } from '@wildshard/sdk/projectGeneration';
import { courseProgramInputs, courseProjectionOptions } from '@wildshard/sdk/commons/courseProgram';
// oxlint-disable-next-line wildshard/public-index -- SHARD-COMPAT SA7b: `./commons/scripts/course.as` is an sdk export; the sdk's wrapper does not yet strip Vite's `?raw` query (sharddev lint/engine-plugin.mjs)
import courseSource from '@wildshard/sdk/commons/scripts/course.as?raw';
import { encodeCanonicalJson, hashImmutableBytes } from '@wildshard/sdk/immutable';
import { nameBlob, type NamedBlob } from '@wildshard/sdk/blobs';
import { SCRIPT_V2_REVISIONS } from '@wildshard/format/scriptAdmissionV2';

type ReturnProjectionBuild = Awaited<ReturnType<NonNullable<ProjectGenerationContext['compileReturnProjection']>>>;

/** The course's `actors/return-scripts` row: its ABI-2 project module, the one module the program runs. */
export interface NinePracticeRow {
  readonly id: string; readonly module: string; readonly side: 'sim'; readonly abi: 2; readonly lane: 'project';
  readonly pages: number; readonly ioBytes: number; readonly compilerRevision: number; readonly admissionRevision: number;
}

/** WASM-HOST H13: the shared course law (checkpoints kind) as an ABI-2 return projection with no ABI-1 witness. `program`
 *  is the document the course scene ships (a names-only script naming the v2 module, no bytes, its v2 candidate), `row`
 *  its return-scripts row and `blob` the v2 module. */
export interface NinePracticeProgram { readonly program: ReturnProjectionBuild['program']; readonly row: NinePracticeRow; readonly blob: NamedBlob }

/** The generation step id: the exact course text, row, projection options and v2 revisions it compiles from. */
export function ninePracticeStepId(): string {
  const definition = courseProgramInputs('checkpoints'), options = courseProjectionOptions(definition);
  return `practice-${hashImmutableBytes(new TextEncoder().encode(encodeCanonicalJson(['v2', definition.row, courseSource, options, SCRIPT_V2_REVISIONS])))}`;
}

/** Compile through the injected author capability and cache immutable bytes outside source.
 * The shared AssemblyScript is a static bundle input; its exact text, options and complete contract also bind the step id. */
export async function ninePracticeProgram(ctx: Pick<ProjectGenerationContext, 'cached' | 'asset' | 'compileReturnProjection'>): Promise<NinePracticeProgram> {
  const definition = courseProgramInputs('checkpoints'), options = courseProjectionOptions(definition), text = new TextEncoder();
  const files = await ctx.cached({ id: ninePracticeStepId() }, async () => {
    const compiler = ctx.compileReturnProjection;
    if (compiler === undefined) throw new Error('Nine practice needs return-projection compilation');
    const built = await compiler(definition.row, definition.registries, new Map([[definition.source, courseSource]]), options);
    return new Map([['practice.json', text.encode(encodeCanonicalJson(built.program))], ['practice.wasm', built.binary]]);
  });
  const metadata = files.get('practice.json'), binary = files.get('practice.wasm');
  if (files.size !== 2 || metadata === undefined || binary === undefined) throw new Error('Nine practice cache inventory differs');
  const program = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(metadata)) as ReturnProjectionBuild['program'];
  const hash = hashImmutableBytes(binary), artifact = program.v2.artifact, module = `blobs/wasm/${hash}.wasm`;
  const expected = courseProgramInputs('checkpoints', {}, { module, sourceHash: hashImmutableBytes(text.encode(courseSource)) }).row;
  if (program.bytes !== '' || program.v2.bytes !== '' || artifact.hash !== hash || artifact.abi !== 2 || artifact.lane !== 'project'
    || encodeCanonicalJson(program.script) !== encodeCanonicalJson(expected)) throw new Error('Nine practice contract differs');
  const script = { abi: 2, lane: 'project', pages: artifact.pages, ioBytes: artifact.ioBytes,
    compilerRevision: artifact.compilerRevision, admissionRevision: artifact.admissionRevision } as const;
  const blob = nameBlob('behaviour/practice.wasm', 'wasm', binary, { critical: true, script });
  if (blob.file.path !== module || ctx.asset(blob.bytes) !== hash) throw new Error('Nine practice publication differs');
  return { program, row: { id: expected.id, module, side: 'sim', ...script }, blob };
}
