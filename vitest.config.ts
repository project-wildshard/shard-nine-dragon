import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { defineConfig } from 'vitest/config';
import { viteTmpRoot } from './src/scripts/.kit/vite-tmp.mjs';
import { enginePackagePath } from '@wildshard/sdk/headless';

const engine = path.dirname(enginePackagePath);
const rapierAlias = [
  { find: /^\.\/rapier_wasm3d(\.js)?$/u, replacement: path.join(engine, 'src/server/engine/physics/rapierBindings.ts') },
  { find: /^@dimforge\/rapier3d-simd$/u, replacement: createRequire(path.join(engine, 'package.json')).resolve('@dimforge/rapier3d-simd/rapier.js') },
];

export default defineConfig({
  plugins: [viteTmpRoot()],
  resolve: { alias: rapierAlias, dedupe: ['three', 'valibot'] },
  test: {
    // test-caps (2026-12-13): lanes share one machine; Vitest's default is cores minus one. TEST_CONCURRENCY raises it.
    maxWorkers: Number(process.env.TEST_CONCURRENCY ?? 4),
    execArgv: ['--import', path.resolve('node_modules/@wildshard/sdk/src/sharddev/bake/format-hook.mjs')],
    testTimeout: 30_000,
    environment: 'node',
    server: { deps: { inline: [/@wildshard\//u] } },
    include: ['src/**/*.test.ts', 'test/**/*.test.ts'],
    exclude: ['test/ci21-runtime/**', '**/node_modules/**', ...JSON.parse(readFileSync('test/lift-pending.json', 'utf8'))],
    passWithNoTests: true,
  },
});
