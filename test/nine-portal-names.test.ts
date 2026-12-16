import { afterEach, expect, test, vi } from 'vitest';
import { registeredJsonContract } from '@wildshard/format/registeredJson';
import { portalLookRows } from '../src/generators/portalLook';

// HOST-AUDIT HA22 `names`: on, the portal scene and sparks take the generic scene and field families, and the step
// names them; off, the shipped fixed names stay.
afterEach(() => { vi.unstubAllEnvs(); });

const named = (): { files: string[]; scene: unknown; draw: unknown } => {
  const rows = portalLookRows(), files = rows.blobs.map(row => row.file.name ?? '').filter(name => name.endsWith('.json'));
  const step = rows.scenes.steps[0] as { scene: unknown; draws: { file: unknown }[] };
  return { files, scene: step.scene, draw: step.draws[0]?.file };
};

test('names on: the portal JSON files are world/scenes/portals and world/fields/portal-sparks', () => {
  vi.stubEnv('WS_HA_PORTS', 'names');
  const { files, scene, draw } = named();
  expect(files.sort()).toEqual(['world/fields/portal-sparks.json', 'world/scenes/portals.json']);
  expect(scene).toBe('world/scenes/portals.json');
  expect(draw).toBe('world/fields/portal-sparks.json');
  for (const file of files) expect(registeredJsonContract(file)).toBeDefined();
});

test('names is on (format 0.118): a build that names no switch writes the generic portal files', () => {
  vi.stubEnv('WS_HA_PORTS', '');
  expect(named().files.sort()).toEqual(['world/fields/portal-sparks.json', 'world/scenes/portals.json']);
});
