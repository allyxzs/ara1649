import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ArmError, demoReport, forward, solve } from "../src/kinematics.ts";
import { chartSvg } from "../src/grafico.ts";

test("demo forward kinematics", () => {
  const r = demoReport();
  assert.ok(Math.abs(r.elbow.x - 22.981) < 0.01);
  assert.ok(Math.abs(r.elbow.y - 19.284) < 0.01);
  assert.ok(Math.abs(r.wrist.x - 47.131) < 0.01);
  assert.ok(Math.abs(r.wrist.y - 12.814) < 0.01);
  assert.equal(r.reach_max, 55); assert.equal(r.reach_min, 5);
});
test("straight and folded poses", () => {
  assert.deepEqual(forward(10, 10, 0, 0).wrist, { x: 20, y: 0 });
  const folded = forward(10, 10, 90, -180).wrist;
  assert.ok(Math.abs(folded.x) < 1e-6 && Math.abs(folded.y) < 1e-6);
});
test("inverse solutions reach the target", () => {
  const r = demoReport();
  assert.equal(r.target?.reachable, true);
  assert.equal(r.target?.solutions.length, 2);
  for (const s of r.target!.solutions) {
    assert.ok(Math.abs(s.wrist.x - 38) < 0.01, JSON.stringify(s));
    assert.ok(Math.abs(s.wrist.y - 18) < 0.01);
  }
  const down = r.target!.solutions.find((s) => s.elbow === "down")!;
  assert.ok(Math.abs(down.theta2_deg - 80.68) < 0.1);
});
test("unreachable target and joint warnings", () => {
  const r = solve({ l1: 10, l2: 10, theta1_deg: 200, theta2_deg: 170, target: { x: 100, y: 0 } });
  assert.equal(r.target?.reachable, false);
  assert.equal(r.target?.solutions.length, 0);
  assert.ok(r.warnings.length >= 3);
});
test("validation errors", () => {
  for (const bad of [null, {}, { l1: 0, l2: 1, theta1_deg: 0, theta2_deg: 0 },
                     { l1: 1, l2: 1, theta1_deg: "x", theta2_deg: 0 }]) {
    assert.throws(() => solve(bad), ArmError);
  }
});
test("chart deterministic and example matches demo", () => {
  assert.equal(chartSvg(), chartSvg());
  const ex = JSON.parse(readFileSync(new URL("../exemplo/braco.json", import.meta.url), "utf-8"));
  assert.equal(solve(ex).wrist.x, demoReport().wrist.x);
});
