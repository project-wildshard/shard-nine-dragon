import { registeredJsonSchema } from '@wildshard/sdk/formatJsonSchema';
import heldCards from '../data/heldCards.json' with { type: 'json' };
import heldPrimary from '../data/heldPrimary.json' with { type: 'json' };
import { haPort } from './haPorts';

// HOST-AUDIT HA14 (G7), lane nine-items: WS_HA_PORTS `items`. Nine's held arms move off its one-zone `held/arms` section
// and the two fixed names onto the item rows (format 0.118): the jian-row bytes become the fei zhua's grapple document
// (`items/held/grapple/fei-zhua.json`), the tool row names it, `items.arms` holds the wood jian as a starter slot framed
// by it and the fei zhua as a tool slot on it, and the Explorer's held row carries its card book in place of
// `models/held-cards.json`. src/manifest.json's `sword` and `render` bindings name the document statically (the build
// takes no generated binding), so they change in the same commit that puts `items` into ON. Off, the shipped rows.
const GRAPPLE_FILE = 'items/held/grapple/fei-zhua.json';
const ON = haPort('items');

/** The name the jian-row bytes (the grapple rows, the hands' view, the post look) are written under. */
export const HELD_ROW_FILE: string = ON ? GRAPPLE_FILE : heldPrimary.primary.file;

/** The held row's contract, as the format registers its name. */
export function heldRowSchema(): Readonly<Record<string, unknown>> {
  const schema = registeredJsonSchema(HELD_ROW_FILE);
  if (schema === undefined) throw new Error(`items: the format registers no contract for ${HELD_ROW_FILE}`);
  return schema;
}

/** The `held/arms` section, which `items.arms` replaces. */
export function heldSections(): ['held/arms', unknown][] {
  return ON ? [] : [['held/arms', heldPrimary]];
}

/** The Explorer's cold cards file, which the held row's card book replaces. */
export function heldCardsFile(): string | undefined {
  return ON ? undefined : 'models/held-cards.json';
}

interface ArmsRows { readonly rows: readonly unknown[] }

/** The items with the fei zhua's tool row naming its grapple document and the arms that hold both. */
export function withHeldArms<I extends ArmsRows>(items: I, tool: Readonly<{ id: string }>): I | I & { arms: unknown } {
  if (!ON) return items;
  const [toolId] = heldPrimary.tools;
  if (tool.id !== toolId) throw new Error(`items: the arms tool is ${String(toolId)}, not ${tool.id}`);
  const { item, blade } = heldPrimary.primary;
  return { ...items, rows: [...items.rows, { ...tool, held: GRAPPLE_FILE }],
    arms: { id: 'nine.arms', slots: [{ id: 'jian', item, starter: { blade, viewmodel: 'declared', framing: GRAPPLE_FILE } }, { id: 'fei-zhua', item: toolId }],
      primary: 'jian', extras: [], unlock: [], mount: [], refills: [], upgrades: [] } };
}

/** The Explorer catalogue's held row: its card book (the cards file's rows, framed by the grapple document) or the file. */
export function heldCatalogueEntry(): { kind: 'held'; item: string; cards: string } | { kind: 'held'; item: string; book: unknown } {
  const file = heldCardsFile();
  return file === undefined ? { kind: 'held', item: heldPrimary.primary.item, book: { ...heldCards, file: GRAPPLE_FILE } }
    : { kind: 'held', item: heldPrimary.primary.item, cards: file };
}

type Binding = Readonly<{ file?: unknown }> | undefined;

/** Refuses a manifest whose `sword` and `render` bindings name another file than the held row the switch writes. */
export function manifestHeldRows(bindings: Readonly<{ sword?: Binding; render?: Binding }>): void {
  const wrong = (['sword', 'render'] as const).filter(key => bindings[key]?.file !== HELD_ROW_FILE);
  if (wrong.length > 0) throw new Error(`items: src/manifest.json bindings ${wrong.join(', ')} must name ${HELD_ROW_FILE}`);
}
