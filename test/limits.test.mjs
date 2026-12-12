import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const L = require("../lib.js");

const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} should be ${b}`);
const p = L.parsePoly;

test("a plain limit at a point", () => {
  const r = L.limitAt(p("x^2+1"), p("x+1"), 1);
  assert.equal(r.kind, "value");
  close(r.value, 1);
  close(L.limitAt(p("3x"), p("2"), 4).value, 6);
});

test("the hole left by a cancelled factor", () => {
  const r = L.limitAt(p("x^2-1"), p("x-1"), 1);
  assert.equal(r.kind, "removable");
  close(r.value, 2);
  const s = L.limitAt(p("x^2-4"), p("x-2"), 2);
  close(s.value, 4);
});

test("a pole where the denominator vanishes and the numerator does not", () => {
  const r = L.limitAt(p("1"), p("x"), 0);
  assert.equal(r.kind, "pole");
  assert.equal(r.value, null);
  const s = L.limitAt(p("x+1"), p("x-1"), 1);
  assert.equal(s.kind, "pole");
});

test("the limit at infinity from the degrees", () => {
  const down = L.atInfinity(p("x+1"), p("x^2+1"));
  assert.equal(down.kind, "horizontal");
  close(down.value, 0);
  const same = L.atInfinity(p("2x^2+3"), p("x^2-1"));
  assert.equal(same.kind, "horizontal");
  close(same.value, 2);
  const up = L.atInfinity(p("x^2+1"), p("x+1"));
  assert.equal(up.kind, "oblique");
  close(up.slope, 1);
  const none = L.atInfinity(p("x^3"), p("x"));
  assert.equal(none.kind, "none");
});

test("the vertical asymptotes, and the hole that is not one", () => {
  const a = L.verticalAsymptotes(p("1"), p("x^2-1"));
  assert.equal(a.length, 2);
  close(a[0].x, -1);
  close(a[1].x, 1);
  assert.equal(a[0].kind, "asymptote");
  const b = L.verticalAsymptotes(p("x^2-1"), p("x-1"));
  assert.equal(b.length, 1);
  assert.equal(b[0].kind, "hole");
  close(b[0].value, 2);
  assert.deepEqual(L.verticalAsymptotes(p("x"), p("x^2+1")), []);
});

test("the degrees of the two polynomials", () => {
  assert.equal(L.degree(p("x^3+2")), 3);
  assert.equal(L.degree(p("5")), 0);
  assert.equal(L.degree(p("x^2-2x+1")), 2);
});

test("what it refuses", () => {
  assert.throws(() => L.limitAt(p("x"), p("0"), 1), /المقام صفر في كل نقطة/);
  assert.throws(() => L.limitAt(p("x"), p("x"), "abc"), /لازم تكون رقم/);
  assert.throws(() => L.verticalAsymptotes(p("1"), p("x^3-1")), /لحد الدرجة التانية/);
  assert.throws(() => p("x/2"), /خانتين منفصلتين/);
  assert.throws(() => p(""), /اكتب كثيرة الحدود/);
});

test("the file defines the global for a bare page with no module", () => {
  const code = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const box = { Math: Math, Number: Number, isFinite: isFinite };
  box.globalThis = box;
  vm.createContext(box);
  vm.runInContext(code, box);
  assert.equal(typeof box.LimitsAsymptotes.limitAt, "function");
  const r = box.LimitsAsymptotes.limitAt(box.LimitsAsymptotes.parsePoly("x^2-1"), box.LimitsAsymptotes.parsePoly("x-1"), 1);
  assert.equal(r.kind, "removable");
  close(r.value, 2);
});