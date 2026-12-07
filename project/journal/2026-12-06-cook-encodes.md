# Keep the cook's texture encodes between ring-2-cook runs

> Written by: Claude (opus-wasm-ports), 2026-12-06

- WASM-HOST H13 cutover: ring-2-cook's cold cook took 1372 s on db6a2e6,
  then 1660 s on 739e858, past cook-play's 1500 s clock. The test passed
  everything it checks (grapple earned, five restored ticks); the cook
  just encodes every texture cold on a four-core runner. The shared cook
  service cooks the same head in 15 to 29 s from kept encodes.
- ci now restores ~/.cache/wildshard/cook-encodes before the test, hands
  it to the cook as COOK_ENCODE_CACHE, and saves it even when the clock
  runs out, as engine's nightly does. A kept encode is keyed by
  everything it depends on, so a hit is the file a cold encode makes;
  every phase still runs. The 1500 s limit stays.
- Guard: cook-play.test.mjs checks restore, cook and save order, the
  COOK_ENCODE_CACHE hand-off and that the save runs always().
