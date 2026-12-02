// core.test.js — pruebas del núcleo de evaluación.
const test = require("node:test");
const assert = require("node:assert");
const { crearNucleo } = require("../core.js");
const { R } = require("../data.js");

const N = crearNucleo(R);
const f = (v) => Object.fromEntries(N.ITEMS.map((i) => [i.id, typeof v === "function" ? v(i) : v]));

test("validar rechaza puntajes fuera de 1..4", () => {
  const a = f(3);
  a.c1 = 0;
  assert.deepEqual(N.validar(a), ["Criterio c1: el puntaje debe ser un entero de 1 a 4."]);
});

test("validar acepta los 27 puntajes correctos", () => {
  assert.deepEqual(N.validar(f(3)), []);
});

test("todo en 4 → 100 y veredicto ok", () => {
  const r = N.evaluar(f(4));
  assert.equal(r.tot, 100);
  assert.equal(r.k, "ok");
  assert.equal(r.crit.length, 0);
});

test("todo en 1 → 25 y veredicto no", () => {
  const r = N.evaluar(f(1));
  assert.equal(r.tot, 25);
  assert.equal(r.k, "no");
});

test("todo en 3 → 75 y veredicto mid", () => {
  const r = N.evaluar(f(3));
  assert.equal(r.tot, 75);
  assert.equal(r.k, "mid");
});

test("p3=1 dispara criterio crítico aunque el resto sea 4", () => {
  const r = N.evaluar(f((i) => (i.id === "p3" ? 1 : 4)));
  assert.equal(r.crit.length, 1);
  assert.equal(r.k, "no");
});

test("p3=3 no dispara criterio crítico", () => {
  const r = N.evaluar(f((i) => (i.id === "p3" ? 3 : 4)));
  assert.equal(r.crit.length, 0);
  assert.equal(r.k, "ok");
});

test("autoprueba() pasa todos los casos", () => {
  const res = N.autoprueba();
  for (const c of res) assert.ok(c.ok, "caso falló: " + c.caso);
});

test("normalizarUrl reconoce YouTube / TikTok / Instagram", () => {
  assert.deepEqual(N.normalizarUrl("https://youtu.be/abc123"), { plat: "YouTube", id: "abc123" });
  assert.deepEqual(N.normalizarUrl("https://www.youtube.com/watch?v=xyz"), { plat: "YouTube", id: "xyz" });
  assert.deepEqual(N.normalizarUrl("https://www.tiktok.com/@u/video/123456"), { plat: "TikTok", id: "123456" });
  assert.equal(N.normalizarUrl("ftp://x").plat, undefined);
  assert.equal(N.normalizarUrl("no es url"), null);
});

test("claveMaterial usa título si la URL no es válida", () => {
  assert.equal(
    N.claveMaterial({ mt: { title: "Hola", url: "" } }),
    "t:hola"
  );
});