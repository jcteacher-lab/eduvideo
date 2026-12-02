// storage.js — persistencia + sincronización entre pestañas del mismo navegador.
// LIMITACIÓN: sin backend, "multiusuario" = múltiples pestañas/ventanas del mismo
// navegador. Cross-device requiere backend (pospuesto por decisión #10).

function migrarV2() {
  try {
    return JSON.parse(localStorage.getItem(OLD) || "[]")
      .filter((x) => !x.demo && x.a && x.mt)
      .map((x) => ({
        id: CS.nuevoId(),
        created: new Date(x.id || Date.now()).toISOString().slice(0, 10),
        mt: { title: x.mt.title, url: x.mt.url || "", platform: "Otro",
              ch: x.mt.ch || "", topic: x.mt.subj || "", lvl: x.mt.lvl || "",
              dur: x.mt.dur || 0, alias: x.mt.ev || "", prog: "", sem: "",
              uso: "", idioma: "", prev: "" },
        tipo: "docente", a: x.a, exp: null, comments: "", usado: "",
        status: "pending", authorized: false, is_demo: false, log: [],
        rubrica_version: x.rubrica_version || x.v || "2.0",
      }));
  } catch { return []; }
}

function cargar() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || "null");
    if (o && o.schema === 3 && Array.isArray(o.items)) {
      S.items = o.items; S.meta = o.meta || {}; return true;
    }
  } catch (e) {
    aviso("No se pudo leer el almacenamiento local (" + e.message +
      "). Se cargaron los datos de demostración.", "adv");
  }
  return false;
}

// Persiste y deja que el evento "storage" propague a otras pestañas.
// NO llama a persistir() desde aplicarRemoto() → sin bucles.
function persistir() {
  try {
    localStorage.setItem(KEY,
      JSON.stringify({ schema: 3, items: S.items, meta: S.meta }));
  } catch (e) {
    aviso("No se pudo guardar en el navegador (" +
      (/quota/i.test(e.name + e.message) ? "almacenamiento lleno" : e.message) +
      "). Use «Guardar CSV» para conservar sus datos.", "adv");
  }
  escribirVinculado();
  revisarAviso();
}

// Aplica un payload recibido de otra pestaña SIN re-renderizar el formulario
// en progreso (para no perder datos del usuario).
function aplicarRemoto(payload) {
  if (!payload || !Array.isArray(payload.items)) return;
  S.items = payload.items;
  S.meta = payload.meta || {};
  const activa = TABS.find((t) => !$("#" + t).hidden);
  if (!activa || activa === "ev") { revisarAviso(); return; }
  if (activa === "res" && S.cur) {
    const upd = S.items.find((x) => x.id === S.cur.id);
    if (upd) { S.cur = upd; show(S.cur); }
  } else {
    tab(activa);
  }
  revisarAviso();
}

// #11: sincronización entre pestañas. El evento "storage" NO se dispara en la
// pestaña que hizo el cambio, así que no hay eco.
function inicializarSync() {
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY || !e.newValue) return;
    try { aplicarRemoto(JSON.parse(e.newValue)); } catch { /* ignore */ }
  });
}

const txtRespaldo = () => {
  const propios = S.items.filter((r) => !r.is_demo).length;
  const dias = S.meta.ultimoCSV ? (Date.now() - S.meta.ultimoCSV) / 864e5 : Infinity;
  return propios && dias >= 7 && !S.fh
    ? "Tiene " + propios +
      ' evaluación(es) propia(s) guardadas solo en este navegador. <button class="btn s sm" id="av-x">Guardar CSV ahora</button>'
    : "";
};
function revisarAviso() {
  const t = txtRespaldo();
  if (t) aviso(t, "");
  else if (!S.avisoFijo) $("#aviso").hidden = true;
}
function aviso(h, k) {
  const a = $("#aviso");
  a.className = "note " + (k || "");
  a.innerHTML = h;
  a.hidden = false;
  S.avisoFijo = !!k;
}