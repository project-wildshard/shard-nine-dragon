import { afterEach, expect, test, vi } from 'vitest';

// HOST-AUDIT HA22 `names` (lane ha22-2): on, the casts and fabric welds take the generic `world/welds/<id>` family and
// the weld rows name them; off, the shipped fixed names. The names are read when the module loads, as a build does.
afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

const welds = async (ports: string): Promise<{ files: unknown; cast: unknown }> => {
  vi.stubEnv('WS_HA_PORTS', ports);
  vi.resetModules();
  const { WELD_FILES, CAST_WELD } = await import('../src/generators/castSources');
  return { files: WELD_FILES, cast: CAST_WELD.file };
};

test('names on: the welds are world/welds/casts and world/welds/fabric', async () => {
  expect(await welds('names')).toEqual({ files: { casts: 'world/welds/casts.json', fabric: 'world/welds/fabric.json' },
    cast: 'world/welds/casts.json' });
});

test('names off: the shipped fixed names', async () => {
  expect(await welds('')).toEqual({ files: { casts: 'world/casts.json', fabric: 'world/fabric.json' }, cast: 'world/casts.json' });
});
