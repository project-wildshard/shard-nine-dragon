# Linux checkpoint rows, step one: print the digest

HOST-AUDIT, lane ha-sdk. On engine 0.1.130, Linux CI passed its checkpoint compare through the fallback. No
`0.1.130 linux-x64` row exists, so it matched the newest recorded engine's digest (an older Linux row, or the 0.1.130
darwin row). The fallback line didn't say which digest it was, so there was no way to add a real Linux row.

The line now prints the digest and its row, ready to paste. The next Linux CI run prints the row, and step two records
it in `test/ci/checkpoint-baselines.json`. The same change lands in Driftwood and Sky Reach.
## Step two: the rows

The next Linux CI run printed the digest. It equals the 0.1.130 darwin digest, so the platforms agree on 0.1.130, and
`0.1.130 linux-x64` is now a real row in `test/ci/checkpoint-baselines.json`. If Linux drifts on this engine, it now
fails against its own row instead of passing through the fallback.
