import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmdirSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { GET, PUT } from "../src/app/api/preferences/route.ts";

test("watchlists and targets persist across reads and reject invalid edits", async () => {
  const previous = process.cwd();
  const dir = mkdtempSync(join(tmpdir(), "stockanalyzer-test-"));
  process.chdir(dir);
  const put = (body) => PUT(new Request("http://localhost/api/preferences", {
    method: "PUT",
    headers: {"content-type": "application/json"},
    body: JSON.stringify(body),
  }));
  try {
    const next = {watch: ["AAPL"], alerts: {AAPL: 249.95}};
    assert.equal((await put(next)).status, 200);
    assert.deepEqual(await GET().json(), next);
    assert.equal((await put({watch:["INVALID"],alerts:{}})).status, 400);
    assert.equal((await put({watch:[],alerts:next.alerts})).status, 400);
    assert.deepEqual(await GET().json(), next);
  } finally {
    process.chdir(previous);
    unlinkSync(join(dir, "data", "stockanalyzer.db"));
    rmdirSync(join(dir, "data"));
    rmdirSync(dir);
  }
});
