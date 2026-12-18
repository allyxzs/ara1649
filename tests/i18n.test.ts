import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PAGE } from "../src/pagina.ts";

test("page is trilingual with selector and saved preference", () => {
  for (const frag of ['data-lang="en"', 'data-lang="pt"', 'data-lang="es"',
      'localStorage.getItem("ara1649-lang")||"en"',
      "Robotics Kinematics Lab", "Laboratório de Cinemática Robótica",
      "Laboratorio de Cinemática Robótica"]) {
    assert.ok(PAGE.includes(frag), `missing ${frag}`);
  }
  const m = PAGE.match(/const I18N=(\{.*\});\nlet lang/s);
  assert.ok(m, "I18N dictionary");
  const d = JSON.parse(m[1]);
  assert.deepEqual(Object.keys(d).sort(), ["en", "es", "pt"]);
  assert.deepEqual(Object.keys(d.en).sort(), Object.keys(d.pt).sort());
  assert.deepEqual(Object.keys(d.en).sort(), Object.keys(d.es).sort());
});
test("readmes exist and link each other", () => {
  for (const f of ["README.md", "README.pt-BR.md", "README.es.md"]) {
    const txt = readFileSync(new URL(`../${f}`, import.meta.url), "utf-8");
    for (const other of ["README.md", "README.pt-BR.md", "README.es.md"]) {
      assert.ok(txt.includes(other), `${f} missing ${other}`);
    }
  }
});
