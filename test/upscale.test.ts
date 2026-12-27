import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sharpSize } from '../src/upscale.ts';

test('only pictures smaller than the screen are enlarged, to cover it, up to 4K', () => {
  assert.deepEqual(sharpSize(940, 528, 2560, 1600), [2848, 1600]);
  assert.equal(sharpSize(1920, 1080, 1920, 1080), null);
  assert.equal(sharpSize(1920, 1080, 1280, 800), null);
  assert.deepEqual(sharpSize(640, 360, 7680, 4320), [3840, 2160]);
  assert.equal(sharpSize(0, 0, 1920, 1080), null);
});
