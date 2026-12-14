import test from "node:test";
import assert from "node:assert/strict";
import {
  positions,
  stocks,
  history,
  total,
  daily,
  average,
  candles,
  dates,
  cash,
  profit,
} from "../src/lib/sample.ts";
test("positions, cash and portfolio history reconcile", () => {
  assert.equal(positions.length, 5);
  assert.equal(total, history.at(-1));
  assert.ok(Math.abs(total - history.at(-2) - daily) < 0.001);
  const cost = positions.reduce((n, s) => n + s.cost * s.shares, cash);
  assert.ok(Math.abs(total - cost - profit) < 0.001);
});
test("demo quotes agree with the last daily bar and prior close", () => {
  assert.equal(dates.length, 252);
  for (const s of stocks) {
    const bars = candles(s);
    assert.equal(bars.at(-1).c, s.price);
    assert.ok(
      Math.abs((s.price / bars.at(-2).c - 1) * 100 - s.change) < 0.0001,
    );
    assert.ok(
      bars.every(
        (b) =>
          b.h >= Math.max(b.o, b.c) && b.l <= Math.min(b.o, b.c) && b.v > 0,
      ),
    );
  }
});
test("moving average only includes complete trailing windows", () => {
  assert.deepEqual(average([1, 3, 6, 9], 3), [NaN, NaN, 10 / 3, 6]);
});
