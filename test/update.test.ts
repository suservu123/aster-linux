import assert from "node:assert/strict";
import test from "node:test";
import { foundUpdate, installUpdate, isNewer, lookForUpdate, readRelease } from "../src/core/update.ts";
import { version } from "../src/core/version.ts";

const hash = "a".repeat(64),
  url = "https://github.com/suservu123/aster-linux/releases/download/v99.0.0/aster-linux.zip";
const said = (more = {}, file = {}) => ({
  tag_name: "v99.0.0",
  assets: [
    { name: "x.mp4" },
    { name: "aster-linux.zip", digest: `sha256:${hash}`, browser_download_url: url, ...file },
  ],
  ...more,
});

test("versions are compared as numbers", () => {
  assert.ok(isNewer("v0.10.0", "0.9.9") && isNewer("1.0.0", "0.9.9") && isNewer("0.8.2", "0.8.1"));
  assert.ok(!isNewer("0.8.1", "0.8.1") && !isNewer("0.7.9", "0.8.0") && !isNewer("0.8.9", "0.9.0"));
});

test("only our own file with a sum is taken", () => {
  assert.deepEqual(readRelease(said()), { version: "99.0.0", url, hash });
  for (const bad of [
    null,
    {},
    said({ tag_name: "nightly" }),
    said({}, { digest: null }),
    said({}, { browser_download_url: "https://example.com/aster-linux.zip" }),
  ])
    assert.equal(readRelease(bad), undefined);
});

test("a check tells what it found, rests after an answer and keeps a find through a failure", async () => {
  let calls = 0;
  const get = (answer: () => unknown) =>
    (async () => {
      calls++;
      return { ok: true, json: async () => answer() };
    }) as unknown as typeof fetch;
  const offline = (async () => {
    calls++;
    throw new Error("offline");
  }) as unknown as typeof fetch;
  await lookForUpdate(false, offline);
  assert.equal(foundUpdate().at, "failed");
  await lookForUpdate(
    false,
    get(() => said({ tag_name: `v${version}` })),
  );
  assert.equal(foundUpdate().at, "latest");
  await lookForUpdate(false, offline);
  assert.equal(calls, 2);
  await lookForUpdate(
    true,
    get(() => said()),
  );
  await lookForUpdate(true, offline);
  const now = foundUpdate();
  assert.equal(now.at, "newer");
  let sent: unknown[] = [];
  (globalThis as any).DeckyBackend = {
    call: async (...all: unknown[]) => {
      sent = all;
    },
  };
  if (now.at === "newer") await installUpdate(now.release);
  assert.deepEqual(sent, ["utilities/install_plugin", url, "Aster", "99.0.0", hash, 2]);
});

test("an update that fails says so, is asked for once at a time, and can be tried again", async () => {
  const release = { version: "99.0.0", url, hash };
  let sent = 0,
    fail = (_: Error) => {};
  (globalThis as any).DeckyBackend = {
    call: () => {
      sent++;
      return new Promise((_, no) => {
        fail = no;
      });
    },
  };
  const first = installUpdate(release),
    again = installUpdate(release);
  await 0;
  fail(new Error("the loader is gone"));
  await assert.rejects(first, /gone/);
  await assert.rejects(again, /gone/);
  assert.equal(sent, 1);
  (globalThis as any).DeckyBackend = undefined;
  await assert.rejects(installUpdate(release), TypeError);
  (globalThis as any).DeckyBackend = {
    call: async () => {
      sent++;
    },
  };
  await installUpdate(release);
  assert.equal(sent, 2);
});
