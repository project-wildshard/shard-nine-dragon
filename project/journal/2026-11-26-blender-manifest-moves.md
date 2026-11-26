# The Blender manifest moves to src/blender/ (opus-blend132, meta QA 11-25 row 132)

- `scripts/blender/targets.json` moves to `src/blender/targets.json`, where the SDK's `build.sh` and
  `check-model-sources.mjs` read it; `scripts/` holds nothing now.
- The script-paths baseline drops its one entry, the `scripts/blender/` stray it carried until engine's lint read the
  new place.
- It needs an engine lint with `6488b9233` (v0.1.97): engine 0.1.96's `no-shard-runtime` finds the registered Blender
  helper (`src/blender/viewmodel/rig/check-clips.mjs`) only through `scripts/blender/targets.json`. Proven against
  engine `0.1.97-next.2476a982`.
