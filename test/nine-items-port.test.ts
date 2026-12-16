import { afterEach, expect, test, vi } from 'vitest';

// HOST-AUDIT HA14 `items` (lane nine-items): on, the jian-row bytes are the fei zhua's grapple document, the arms ride
// `items.arms` (the wood jian a starter slot framed by it, the fei zhua a tool slot on it), the Explorer's held row
// carries its card book, and `held/arms`, `weapons/jian-row.json` and `models/held-cards.json` go. Off, the shipped rows.
// Read at module load, as a build does.
afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

const GRAPPLE = 'items/held/grapple/fei-zhua.json';
const ROWS = [{ id: 'weapon.jian', kind: 'weapon' }, { id: 'tool.fei-zhua', kind: 'tool', action: null }] as const;

const port = async (ports: string): Promise<typeof import('../src/generators/heldItems')> => {
  vi.stubEnv('WS_HA_PORTS', ports);
  vi.resetModules();
  return import('../src/generators/heldItems');
};

test('items on: the grapple document, the arms on the item rows, the card book, no held section', async () => {
  const held = await port('items');
  expect(held.HELD_ROW_FILE).toBe(GRAPPLE);
  expect(held.heldSections()).toEqual([]);
  expect(held.heldCardsFile()).toBeUndefined();
  const items = held.withHeldArms({ rows: [ROWS[0]], loadout: { primary: 'weapon.jian', secondary: null, tools: [] } }, ROWS[1]);
  expect(items.rows).toEqual([ROWS[0], { ...ROWS[1], held: GRAPPLE }]);
  expect(items.arms).toEqual({ id: 'nine.arms', primary: 'jian', extras: [], unlock: [], mount: [], refills: [], upgrades: [],
    slots: [{ id: 'jian', item: 'weapon.jian', starter: { blade: 'wood', viewmodel: 'declared', framing: GRAPPLE } }, { id: 'fei-zhua', item: 'tool.fei-zhua' }] });
  const entry = held.heldCatalogueEntry();
  expect(entry).toMatchObject({ kind: 'held', item: 'weapon.jian', book: { kind: 'graph', slug: 'nine-dragon-stack', file: GRAPPLE } });
  expect(entry).not.toHaveProperty('cards');
});

test('items off: the shipped jian row, held/arms section and held-cards file', async () => {
  const held = await port('');
  expect(held.HELD_ROW_FILE).toBe('weapons/jian-row.json');
  expect(held.heldSections().map(([name]) => name)).toEqual(['held/arms']);
  expect(held.heldCardsFile()).toBe('models/held-cards.json');
  const items = { rows: ROWS.slice(0, 1), loadout: { primary: 'weapon.jian', secondary: null, tools: [] } };
  expect(held.withHeldArms(items, ROWS[1])).toBe(items);
  expect(held.heldCatalogueEntry()).toEqual({ kind: 'held', item: 'weapon.jian', cards: 'models/held-cards.json' });
});

test('the manifest sword and render rows name the held row file the switch writes', async () => {
  const off = await port('');
  expect(() => off.manifestHeldRows({ sword: { file: 'weapons/jian-row.json' }, render: { file: 'weapons/jian-row.json' } })).not.toThrow();
  const on = await port('items');
  expect(() => on.manifestHeldRows({ sword: { file: 'weapons/jian-row.json' }, render: { file: 'weapons/jian-row.json' } }))
    .toThrow('items: src/manifest.json bindings sword, render must name items/held/grapple/fei-zhua.json');
  expect(() => on.manifestHeldRows({ sword: { file: GRAPPLE }, render: { file: GRAPPLE } })).not.toThrow();
});
