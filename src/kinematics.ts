// kinematics.ts — planar two-link arm core for ARA 1649 (zero dependencies).
export interface ArmInput {
  l1: number; l2: number; theta1_deg: number; theta2_deg: number;
  target?: { x: number; y: number };
}
export interface Point { x: number; y: number }
export interface Solution {
  elbow: "up" | "down"; theta1_deg: number; theta2_deg: number;
  elbow_point: Point; wrist: Point;
}
export interface ArmReport {
  l1: number; l2: number; theta1_deg: number; theta2_deg: number;
  elbow: Point; wrist: Point; wrist_distance: number;
  reach_max: number; reach_min: number; workspace_area: number;
  warnings: string[];
  target: null | { x: number; y: number; distance: number; reachable: boolean; solutions: Solution[] };
}
export class ArmError extends Error {}
const rad = (deg: number): number => (deg * Math.PI) / 180;
const deg = (r: number): number => (r * 180) / Math.PI;
const round = (v: number): number => Math.round(v * 1e6) / 1e6;
function num(v: unknown, name: string): number {
  if (typeof v !== "number" || !Number.isFinite(v)) throw new ArmError(`${name} must be a finite number`);
  return v;
}
export function forward(l1: number, l2: number, t1: number, t2: number): { elbow: Point; wrist: Point } {
  const elbow = { x: round(l1 * Math.cos(rad(t1))), y: round(l1 * Math.sin(rad(t1))) };
  const wrist = {
    x: round(elbow.x + l2 * Math.cos(rad(t1 + t2))),
    y: round(elbow.y + l2 * Math.sin(rad(t1 + t2))),
  };
  return { elbow, wrist };
}
export function solve(input: unknown): ArmReport {
  if (typeof input !== "object" || input === null) throw new ArmError("input must be an object");
  const o = input as Record<string, unknown>;
  const l1 = num(o.l1, "l1"), l2 = num(o.l2, "l2");
  const t1 = num(o.theta1_deg, "theta1_deg"), t2 = num(o.theta2_deg, "theta2_deg");
  if (l1 <= 0 || l2 <= 0) throw new ArmError("l1 and l2 must be > 0");
  const warnings: string[] = [];
  if (t1 < -180 || t1 > 180) warnings.push(`theta1 ${t1}° outside typical -180..180 joint range`);
  if (t2 < -150 || t2 > 150) warnings.push(`theta2 ${t2}° outside typical -150..150 elbow range`);
  const { elbow, wrist } = forward(l1, l2, t1, t2);
  const reachMax = l1 + l2, reachMin = Math.abs(l1 - l2);
  let target: ArmReport["target"] = null;
  if (o.target !== undefined && o.target !== null) {
    const tg = o.target as Record<string, unknown>;
    const x = num(tg.x, "target.x"), y = num(tg.y, "target.y");
    const d = Math.hypot(x, y);
    const reachable = d <= reachMax + 1e-9 && d >= reachMin - 1e-9;
    const solutions: Solution[] = [];
    if (reachable && d > 1e-9) {
      const cos2 = Math.min(1, Math.max(-1, (x * x + y * y - l1 * l1 - l2 * l2) / (2 * l1 * l2)));
      for (const sign of [1, -1] as const) {
        const th2 = sign * Math.acos(cos2);
        const th1 = Math.atan2(y, x) - Math.atan2(l2 * Math.sin(th2), l1 + l2 * Math.cos(th2));
        const pose = forward(l1, l2, deg(th1), deg(th2));
        solutions.push({
          elbow: sign > 0 ? "down" : "up",
          theta1_deg: round(deg(th1)), theta2_deg: round(deg(th2)),
          elbow_point: pose.elbow, wrist: pose.wrist,
        });
      }
    } else if (!reachable) {
      warnings.push(`target (${x}, ${y}) at ${d.toFixed(2)} cm is outside reach ${reachMin}..${reachMax} cm`);
    }
    target = { x, y, distance: round(d), reachable, solutions };
  }
  return {
    l1, l2, theta1_deg: t1, theta2_deg: t2, elbow, wrist,
    wrist_distance: round(Math.hypot(wrist.x, wrist.y)),
    reach_max: reachMax, reach_min: reachMin,
    workspace_area: round(Math.PI * (reachMax ** 2 - reachMin ** 2)),
    warnings, target,
  };
}
export const DEMO_INPUT: ArmInput = { l1: 30, l2: 25, theta1_deg: 40, theta2_deg: -55, target: { x: 38, y: 18 } };
export function demoReport(): ArmReport { return solve(DEMO_INPUT); }
export function reportText(r: ArmReport, lang = "en"): string {
  const titles: Record<string, string> = {
    en: "ARA 1649 — Robotics Kinematics Lab (demo, 2026-12-18)",
    pt: "ARA 1649 — Laboratório de Cinemática Robótica (demo, 2026-12-18)",
    es: "ARA 1649 — Laboratorio de Cinemática Robótica (demo, 2026-12-18)",
  };
  const lines = [
    titles[lang] ?? titles.en,
    `links ${r.l1} + ${r.l2} cm · theta1 ${r.theta1_deg}° theta2 ${r.theta2_deg}°`,
    `elbow (${r.elbow.x.toFixed(2)}, ${r.elbow.y.toFixed(2)}) · wrist (${r.wrist.x.toFixed(2)}, ${r.wrist.y.toFixed(2)}) · reach ${r.reach_max.toFixed(2)} cm`,
  ];
  if (r.target) {
    lines.push(`target (${r.target.x}, ${r.target.y}): ${r.target.reachable ? "reachable" : "unreachable"}` +
      r.target.solutions.map((s) => ` · elbow-${s.elbow} theta1 ${s.theta1_deg.toFixed(2)}° theta2 ${s.theta2_deg.toFixed(2)}°`).join(""));
  }
  for (const w of r.warnings) lines.push(`warning: ${w}`);
  return lines.join("\n") + "\n";
}
