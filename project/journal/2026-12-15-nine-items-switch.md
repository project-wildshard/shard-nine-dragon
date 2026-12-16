# HOST-AUDIT HA14 (lane nine-items): Nine's `items` switch

`WS_HA_PORTS=items` moves Nine's held arms off its one-zone
`held/arms` section and the two fixed names onto the item rows (format
0.118, format plan/ha14-3's `starter` slot and catalogue `book`):

- the jian-row bytes are written as `items/held/grapple/fei-zhua.json`;
- the fei zhua's tool row (dropped from the built items today) comes
  back naming it as `held`; `items.arms` holds the wood jian as a
  starter slot (blade wood, viewmodel declared, framed by the grapple
  document) and the fei zhua as a tool slot;
- the Explorer catalogue's held row carries the cards as its `book`
  (`file` the new name); `models/held-cards.json` goes;
- `held/arms` goes.

The manifest's `sword` and `render` bindings name the file statically,
and no build takes a generated binding (the card must equal the file;
a binding's `file` takes no program value). So the switch cannot
rewrite them: they are renamed in the same commit that puts `items`
into ON, and the generator refuses a build whose two rows name another
file than the one it writes (`manifestHeldRows`).

Off is byte-equal to the 0.10.14 build except the source hashes.
