import assert from "node:assert/strict";
import test from "node:test";
import { liftAt, systemVolume, watchVolume } from "../src/video/loudness.ts";

test("nothing is lifted at full volume, more the quieter it gets, and never without room", () => {
  assert.deepEqual(liftAt(1, 1), { bass: 0, treble: 0, level: 0 });
  let last = 0;
  for (const volume of [0.9, 0.7, 0.5, 0.3]) {
    const { bass, treble } = liftAt(1, volume);
    assert.ok(bass > last && treble > 0 && treble < bass);
    last = bass;
  }
  for (const own of [0, 0.01, 0.2, 0.5, 1])
    for (const system of [0, 0.1, 0.5, 1, 1.5]) {
      const { bass, treble, level } = liftAt(own, system);
      assert.ok(bass <= 10 && treble <= 4 && level <= 0);
      assert.ok(own * 10 ** ((bass + level) / 20) <= 1.0001, `${own} ${system}`);
    }
});

test("set by hand, the volume in Steam does not count", () => {
  assert.deepEqual(liftAt(1, 0.1, "off"), { bass: 0, treble: 0, level: 0 });
  assert.deepEqual(liftAt(1, 1, "mid"), liftAt(1, 0.1, "mid"));
  assert.ok(
    liftAt(1, 1, "low").bass < liftAt(1, 1, "mid").bass && liftAt(1, 1, "mid").bass < liftAt(1, 1, "high").bass,
  );
  assert.ok(liftAt(1, 1, "high").level < 0);
});

test("the volume is that of the device now heard, and Steam is let go of afterwards", async () => {
  let now = 0.4,
    change = () => {},
    left = 0,
    told = 0;
  const register = (tell: () => void) => {
    change = tell;
    return { unregister: () => left++ };
  };
  (globalThis as any).SteamClient = {
    System: {
      Audio: {
        GetDevices: async () => ({
          activeOutputDeviceId: 2,
          vecDevices: [
            { id: 1, flOutputVolume: 1 },
            { id: 2, flOutputVolume: now },
          ],
        }),
        RegisterForDeviceVolumeChanged: register,
        RegisterForDeviceAdded: register,
        RegisterForDeviceRemoved: register,
      },
    },
  };
  const end = watchVolume(() => told++),
    wait = () => new Promise((done) => setTimeout(done));
  await wait();
  assert.equal(systemVolume(), 0.4);
  now = 0.7;
  change();
  await wait();
  assert.deepEqual([systemVolume(), told], [0.7, 2]);
  end();
  assert.equal(left, 3);
});
