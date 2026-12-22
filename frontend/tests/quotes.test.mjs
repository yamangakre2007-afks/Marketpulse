import { test } from "node:test";
import assert from "node:assert/strict";
import { pollQuotes } from "../src/utils/quotePolling.js";

test("poll once a minute while visible and resume immediately", () => {
  const page = new EventTarget();
  let tick;
  let calls = 0;
  const clock = {
    clearInterval() { tick = undefined; },
    setInterval(fn, ms) {
      assert.equal(ms, 60000);
      tick = fn;
      return 1;
    }
  };
  const stop = pollQuotes(() => calls++, page, clock);
  assert.equal(calls, 1);
  tick();
  assert.equal(calls, 2);
  page.hidden = true;
  page.dispatchEvent(new Event("visibilitychange"));
  assert.equal(tick, undefined);
  page.hidden = false;
  page.dispatchEvent(new Event("visibilitychange"));
  assert.equal(calls, 3);
  stop();
  page.dispatchEvent(new Event("visibilitychange"));
  assert.equal(tick, undefined);
  assert.equal(calls, 3);
});
