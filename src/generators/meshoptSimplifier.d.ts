// three ships its vendored meshoptimizer simplifier (meshLod.ts) without a declaration; it is the same API the
// meshoptimizer package declares, so the type-aware lint and tsc read it through those types.
declare module 'three/examples/jsm/libs/meshopt_simplifier.module.js' {
  export { MeshoptSimplifier } from 'meshoptimizer/simplifier';
}
