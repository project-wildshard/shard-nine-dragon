# Linux checkpoint rows, step one: print the digest

HOST-AUDIT, lane ha-sdk. On engine 0.1.130, Linux CI passed its checkpoint compare through the fallback. No
`0.1.130 linux-x64` row exists, so it matched the newest recorded engine's digest (an older Linux row, or the 0.1.130
darwin row). The fallback line didn't say which digest it was, so there was no way to add a real Linux row.

The line now prints the digest and its row, ready to paste. The next Linux CI run prints the row, and step two records
it in `test/ci/checkpoint-baselines.json`. The same change lands in Driftwood and Sky Reach.
