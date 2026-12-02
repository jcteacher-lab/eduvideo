/* EduVideo · módulo CSV (C-05, C-25). */
function crearCsv(N) {
  const R = N.R,
    ESTADOS = ["pending","approved","rejected","needs_revision","withdrawn"],
    MAX = 2 * 1024 * 1024;
  const IT = N.ITEMS.map((i) => i.id),
    EX = N.EXP.map((e) => e.id);
  const COLS = ["id","fecha","tipo_evaluador","alias_evaluador","titulo","url",
    "plataforma","canal","tema","nivel","duracion_min","progresion","semestre",
    "uso_sugerido","idioma","conocimientos_previos","comentarios","usado_en_clase",
    "estado","publicacion_autorizada","es_demo","indice_global","dictamen",
    ...R.dims.map((d) => "pct_" + d.id), ...IT, ...EX, "rubrica_version"];
  const ANON = ["id_anonimo","mes","tipo_evaluador","evaluador_codigo",
    "material_codigo","plataforma","tema","nivel","semestre","estado",
    "indice_global","dictamen", ...R.dims.map((d) => "pct_" + d.id),
    ...IT, ...EX, "rubrica_version"];
  const ALIAS = { evaluador: "alias_evaluador", demo: "es_demo", veredicto: "dictamen" };

  function parseCSV(t) {
    t = String(t).replace(/^\uFEFF/, "");
    const rows = [];
    let row = [], f = "", q = false;
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (q) {
        if (c === '"') { if (t[i+1] === '"') { f += '"'; i++; } else q = false; }
        else f += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(f); f = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && t[i+1] === "\n") i++;
        row.push(f); rows.push(row); row = []; f = "";
      } else f += c;
    }
    if (f !== "" || row.length) { row.push(f); rows.push(row); }
    return rows.filter((r) => r.some((x) => x !== ""));
  }
  const celda = (v) => {
    let s = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  };
  const desneutralizar = (s) => (/^'[=+\-@]/.test(s) ? s.slice(1) : s);
  const hash = (s) => {
    let h = 0x811c9dc5;
    for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(16).padStart(8, "0");
  };

  function aFila(r) {
    const e = r.tipo === "docente" ? N.evaluar(r.a) : null, m = r.mt;
    return [r.id, r.created, r.tipo, m.alias, m.title, m.url, m.platform, m.ch,
      m.topic, m.lvl, m.dur, m.prog, m.sem, m.uso, m.idioma, m.prev,
      r.comments, r.usado, r.status, r.authorized ? 1 : 0, r.is_demo ? 1 : 0,
      e ? e.tot : "", e ? e.lab : "",
      ...R.dims.map((d, i) => (e ? e.dims[i].pct.toFixed(1) : "")),
      ...IT.map((k) => (r.a ? r.a[k] : "")),
      ...EX.map((k) => (r.exp ? r.exp[k] : "")),
      r.rubrica_version || R.version];
  }
  function aFilaAnon(r) {
    const e = r.tipo === "docente" ? N.evaluar(r.a) : null;
    return ["A" + hash(r.id), (r.created || "").slice(0, 7), r.tipo,
      "E" + hash(r.mt.alias || r.id), "M" + hash(N.claveMaterial(r)),
      r.mt.platform, r.mt.topic, r.mt.lvl, r.mt.sem, r.status,
      e ? e.tot : "", e ? e.lab : "",
      ...R.dims.map((d, i) => (e ? e.dims[i].pct.toFixed(1) : "")),
      ...IT.map((k) => (r.a ? r.a[k] : "")),
      ...EX.map((k) => (r.exp ? r.exp[k] : "")),
      r.rubrica_version || R.version];
  }
  const aCSV = (items, anon, bom = true) =>
    (bom ? "\uFEFF" : "") +
    [anon ? ANON : COLS, ...items.map(anon ? aFilaAnon : aFila)]
      .map((r) => r.map(celda).join(",")).join("\r\n") + "\r\n";

  const fechaReal = (y, m, d) => {
    const t = new Date(Date.UTC(y, m - 1, d));
    return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
  };
  function fechaISO(s) {
    s = (s || "").trim();
    if (!s) return new Date().toISOString().slice(0, 10);
    let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return fechaReal(+m[1], +m[2], +m[3]) ? s.slice(0, 10) : null;
    m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (m) return fechaReal(+m[3], +m[2], +m[1])
      ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : null;
    return null;
  }
  const bool = (s) => /^(1|true|si|sí|yes)$/i.test(String(s || "").trim());
  let seq = 0;
  const nuevoId = () => "e-" + Date.now().toString(36) + (seq++).toString(36) + Math.random().toString(36).slice(2, 6);

  function importar(texto, existentes = []) {
    if (texto.length > MAX)
      return { validos: [], errores: [{ fila: 0, msg: "El archivo supera 2 MB." }], duplicados: 0, total: 0 };
    const rows = parseCSV(texto);
    if (rows.length < 2)
      return { validos: [], errores: [{ fila: 0, msg: "El archivo no contiene encabezados y datos." }], duplicados: 0, total: 0 };
    const H = rows[0].map((h) => { h = h.trim().toLowerCase(); return ALIAS[h] || h; }),
      ix = Object.fromEntries(H.map((h, i) => [h, i]));
    const falt = [["titulo"], ...IT.map((k) => [k])]
      .filter(([k]) => ix[k] === undefined).map(([k]) => k);
    const faltDoc = falt.filter((k) => k !== "titulo"), fatal = [];
    if (falt.includes("titulo")) fatal.push("Falta la columna «titulo».");
    const vistos = new Set(existentes.map((r) => r.id)),
      vistosAlias = new Set(existentes.map((r) =>
        [r.mt.alias, N.claveMaterial(r), r.tipo, r.created].join("|")));
    const validos = [], errores = [];
    let dup = 0;
    if (fatal.length)
      return { validos, errores: fatal.map((m) => ({ fila: 0, msg: m })), duplicados: 0, total: rows.length - 1 };
    rows.slice(1).forEach((c, n) => {
      const fila = n + 2,
        g = (k) => desneutralizar((c[ix[k]] ?? "").trim()),
        err = [], tipo = g("tipo_evaluador") || "docente";
      const t = {
        title: g("titulo"), url: g("url"), platform: g("plataforma") || "",
        ch: g("canal"), topic: g("tema"), lvl: g("nivel"),
        dur: Number(g("duracion_min")) || 0, alias: g("alias_evaluador"),
        prog: g("progresion"), sem: g("semestre"), uso: g("uso_sugerido"),
        idioma: g("idioma"), prev: g("conocimientos_previos"),
      };
      const comments = g("comentarios"), usado = g("usado_en_clase");
      if (!t.title) err.push("título vacío");
      if (Object.values(t).some((v) => typeof v === "string" && v.length > 200) || comments.length > 1000)
        err.push("texto demasiado largo");
      if (t.url && !N.urlValida(t.url))
        err.push("el enlace debe iniciar con http:// o https://");
      if (!["docente","estudiante"].includes(tipo))
        err.push("tipo_evaluador inválido");
      const estado = g("estado") || "pending";
      if (!ESTADOS.includes(estado)) err.push("estado inválido «" + estado + "»");
      const created = fechaISO(g("fecha"));
      if (!created) err.push("fecha inválida");
      let a = null, exp = null;
      if (tipo === "docente") {
        if (faltDoc.length) err.push("faltan columnas de criterios");
        else {
          a = Object.fromEntries(IT.map((k) => [k, Number(g(k))]));
          const v = N.validar(a);
          if (v.length) err.push(v[0].replace(/^Criterio /, "criterio "));
        }
      } else if (tipo === "estudiante") {
        exp = Object.fromEntries(EX.map((k) => [k, Number(g(k))]));
        if (!N.validarExp(exp)) err.push("puntajes de experiencia inválidos (1 a 4)");
      }
      if (err.length) { errores.push({ fila, msg: err.join("; ") }); return; }
      const rec = {
        id: g("id") || nuevoId(), created, mt: t, tipo, a, exp,
        comments, usado, status: estado,
        authorized: estado === "approved" && bool(g("publicacion_autorizada")),
        is_demo: bool(g("es_demo")), log: [],
        rubrica_version: g("rubrica_version") || "2.0",
      };
      const k2 = [t.alias, N.claveMaterial(rec), tipo, created].join("|");
      if (vistos.has(rec.id) || vistosAlias.has(k2)) { dup++; return; }
      vistos.add(rec.id); vistosAlias.add(k2); validos.push(rec);
    });
    return { validos, errores, duplicados: dup, total: rows.length - 1 };
  }
  console.log("[csv] crearCsv OK · columnas:", COLS.length);
  return { COLS, ANON, parseCSV, aCSV, importar, celda, hash, nuevoId, fechaISO };
}
if (typeof module !== "undefined") module.exports = { crearCsv };