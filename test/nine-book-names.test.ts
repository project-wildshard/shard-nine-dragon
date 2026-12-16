import { afterEach, expect, test, vi } from 'vitest';

// HOST-AUDIT HA22 `names` (lane ha22-2, HA11 and HA13): on, the model rows and the fixed kits take the generic
// `models/world-scenes/<id>` and `geometry/fixed-kits/<id>` folders; off, the shipped fixed names. Read at module load,
// as a build does.
afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

const books = async (ports: string): Promise<readonly string[]> => {
  vi.stubEnv('WS_HA_PORTS', ports);
  vi.resetModules();
  const { SCENE_MODELS_FILE, FIXED_KITS_FILE } = await import('../src/generators/bookFiles');
  return [SCENE_MODELS_FILE, FIXED_KITS_FILE];
};

test('names on: the books are models/world-scenes/world and geometry/fixed-kits/course', async () => {
  expect(await books('names')).toEqual(['models/world-scenes/world.json', 'geometry/fixed-kits/course.json']);
});

test('names is on (format 0.118): a build that names no switch writes the book folders', async () => {
  expect(await books('')).toEqual(['models/world-scenes/world.json', 'geometry/fixed-kits/course.json']);
});
