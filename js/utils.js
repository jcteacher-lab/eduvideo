// utils.js — helpers de DOM, escape y cálculo memoizado.
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

// Escapa una cadena para interpolar en HTML (uso directo).
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );

// Marcador de HTML "seguro" (no se vuelve a escapar).
class Safe { constructor(v) { this.value = String(v); } toString() { return this.value; } }
const safe = (v) => new Safe(v);

// Tagged template que escapa automáticamente todo lo interpolado.
// Usa safe(htmlYaEscapado) para insertar HTML confiable (p.ej. de R).
function html(strings, ...values) {
  return strings.reduce((out, str, i) => {
    if (i === 0) return str;
    const v = values[i - 1];
    if (v instanceof Safe) return out + v.value + str;
    if (v == null) return out + str;
    return out + esc(String(v)) + str;
  }, "");
}

const refs = (s) => s.split(",").map((k) => R.short[k]).join("; ");

// Cálculo memoizado del dictamen de una evaluación docente.
const calc = (r) => {
  if (r.tipo !== "docente") return null;
  let c = cache.get(r);
  if (!c) {
    try {
      c = N.evaluar(r.a);
    } catch (e) {
      c = { tot: 0, k: "no", lab: "Datos inválidos", dims: [], crit: [], low: [] };
    }
    cache.set(r, c);
  }
  return c;
};

const tagK = (k) => `<span class="tag ${k}">`;
const tagE = (r) =>
  html`<span class="tag ${{ approved: "ok", pending: "gr", needs_revision: "mid", rejected: "no", withdrawn: "gr" }[r.status]}">${ESTADO[r.status]}</span>`;