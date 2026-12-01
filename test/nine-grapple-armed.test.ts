import { expect, test } from 'vitest';
import grapple from '../src/data/grapple.json' with { type: 'json' };

// meta QA 12-01 row 5 (t24's zone review, at Jake's request): the HUD read READY with no ring locked and the claw missed seven
// times. A press with no ring in reach arms a blind shot, so only the locked lines may say READY; the armed lines say so.
test('the Fei Zhua says READY only for a locked ring', () => {
  const unlocked = [grapple.toasts.armedDesk, grapple.toasts.armedTouch, grapple.toasts.miss, grapple.chip.candidate];
  expect(unlocked.filter(text => /\bready\b/iu.test(text))).toEqual([]);
  expect(grapple.toasts.armedDesk).toMatch(/no ring locked/iu);
  expect(grapple.toasts.armedTouch).toMatch(/no ring locked/iu);
});
