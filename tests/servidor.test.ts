import { test } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { createAppServer } from "../src/servidor.ts";

test("health, demo and kinematics API", async () => {
  const server = createAppServer();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = (server.address() as AddressInfo).port;
  try {
    const health = await (await fetch(`http://127.0.0.1:${port}/api/health`)).json() as any;
    assert.deepEqual(health, { ok: true, agente: "ara1649", porta: 16490 });
    const demo = await (await fetch(`http://127.0.0.1:${port}/api/demo`)).json() as any;
    assert.equal(demo.reach_max, 55);
    const res = await fetch(`http://127.0.0.1:${port}/api/kinematics`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ l1: 10, l2: 10, theta1_deg: 0, theta2_deg: 90 }),
    });
    const body = await res.json() as any;
    assert.equal(res.status, 200);
    assert.deepEqual(body.wrist, { x: 10, y: 10 });
    const bad = await fetch(`http://127.0.0.1:${port}/api/kinematics`, {
      method: "POST", headers: { "content-type": "application/json" }, body: "{}",
    });
    assert.equal(bad.status, 400);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
