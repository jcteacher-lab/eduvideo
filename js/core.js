/**
 * @file Núcleo de evaluación pedagógica. Funciones puras, sin DOM ni almacenamiento.
 * Corre tanto en el navegador como en Node.js (tests, generador de datos).
 *
 * @module core
 * @author Juan Carlos Santiago Sánchez
 * @version 2.0.0
 */

/**
 * Crea una instancia del núcleo a partir de una rúbrica.
 *
 * @param {Object} R - Objeto de rúbrica con dimensiones, ítems, umbrales y reglas.
 * @param {Array<Dimension>} R.dims - 5 dimensiones, cada una con `items`.
 * @param {Array<Object>} R.exp - 5 ítems de experiencia estudiantil.
 * @param {{hi:number, mid:number}} R.th - Umbrales del índice.
 * @param {Object} R.publicacion - Reglas de publicación (min_evals, discrepancia_pp, vigencia_meses).
 * @returns {Nucleo}
 *
 * @example
 * const N = crearNucleo(R);
 * const scores = Object.fromEntries(N.ITEMS.map(i => [i.id, 3]));
 * const resultado = N.evaluar(scores);   // { tot: 75, k: "mid", ... }
 */
function crearNucleo(R) {
  console.log(
    "[core] crearNucleo llamado · R:",
    typeof R,
    "· R.dims:",
    R?.dims?.length,
  );

  if (!R || !R.dims) {
    throw new Error("crearNucleo: R o R.dims no existe");
  }

  const ITEMS = R.dims.flatMap((d) =>
      d.items.map((i) => ({ ...i, dim: d.id })),
    ),
    EXP = R.exp,
    PUB = R.publicacion;

  console.log("[core] ITEMS:", ITEMS.length, "· EXP:", EXP.length);

  const validar = (a) => {
    const e = [];
    if (!a || typeof a !== "object")
      return ["Se requiere un objeto con los puntajes."];
    ITEMS.forEach((i) => {
      const v = a[i.id];
      if (!Number.isInteger(v) || v < 1 || v > 4)
        e.push(`Criterio ${i.id}: el puntaje debe ser un entero de 1 a 4.`);
    });
    return e;
  };
  const validarExp = (x) =>
    !!x &&
    EXP.every((e) => Number.isInteger(x[e.id]) && x[e.id] >= 1 && x[e.id] <= 4);

  /**
   * Calcula el índice global ponderado y el dictamen.
   *
   * @param {Object<string,number>} a - Puntajes por `id` de criterio (1–4).
   * @returns {Evaluacion} Resultado con `tot`, `dims`, `crit`, `low`, `k`, `lab`, `txt`, `sg`, `best`, `worst`.
   * @throws {Error} Si `a` no es válido (falla `validar`).
   *
   * @example
   * const e = evaluar({ c1: 4, c2: 4, /* ... *\/ });
   * console.log(e.tot);   // 85.1
   * console.log(e.k);     // "ok"
   */
  function veredicto(tot, crit) {
    if (crit)
      return {
        k: "no",
        lab: "No recomendable (criterio crítico)",
        txt: "El rigor científico es deficiente.",
        sg: "Debate crítico o reemplazo.",
      };
    if (tot >= R.th.hi)
      return {
        k: "ok",
        lab: "Muy recomendable",
        txt: "Cumple con solidez.",
        sg: "Aula invertida.",
      };
    if (tot >= R.th.mid)
      return {
        k: "mid",
        lab: "Recomendable con apoyo docente",
        txt: "Es utilizable con complemento.",
        sg: "Apoyo presencial.",
      };
    return {
      k: "no",
      lab: "No recomendable / requiere complemento",
      txt: "Presenta deficiencias importantes.",
      sg: "Reemplazo o uso guiado.",
    };
  }

  /**
   * Calcula el índice global ponderado y el dictamen.
   *
   * @param {Object<string,number>} a - Puntajes por `id` de criterio (1–4).
   * @returns {Evaluacion} Resultado con `tot`, `dims`, `crit`, `low`, `k`, `lab`, `txt`, `sg`, `best`, `worst`.
   * @throws {Error} Si `a` no es válido (falla `validar`).
   *
   * @example
   * const e = evaluar({ c1: 4, c2: 4, /* ... *\/ });
   * console.log(e.tot);   // 85.1
   * console.log(e.k);     // "ok"
   */
  function evaluar(a) {
    const err = validar(a);
    if (err.length) throw new Error(err.join(" "));
    let tot = 0;
    const dims = R.dims.map((d) => {
      const raw = d.items.reduce((s, i) => s + a[i.id], 0),
        max = d.items.length * 4,
        pct = (raw / max) * 100;
      tot += (pct * d.w) / 100;
      return {
        id: d.id,
        short: d.short,
        title: d.title,
        w: d.w,
        raw,
        max,
        pct,
      };
    });
    tot = Math.round(tot * 10) / 10;
    const crit = ITEMS.filter((i) => i.crit && a[i.id] <= 2).map((i) => i.t),
      low = ITEMS.filter((i) => a[i.id] <= 2).map((i) => ({
        t: i.t,
        v: a[i.id],
      }));
    const s = [...dims].sort((x, y) => y.pct - x.pct);
    return {
      a,
      tot,
      dims,
      crit,
      low,
      ...veredicto(tot, crit.length),
      best: s[0],
      worst: s[s.length - 1],
    };
  }

  /**
   * Normaliza un enlace a `{ plataforma, id }` cuando es YouTube, TikTok o Instagram.
   *
   * @param {string} u - URL a normalizar.
   * @returns {{plat:string, id:string}|null} `null` si no es http(s) válido.
   */
  function normalizarUrl(u) {
    try {
      const x = new URL(u);
      if (!/^https?:$/.test(x.protocol)) return null;
      const h = x.hostname.replace(/^(www|m)\./, "").toLowerCase(),
        p = x.pathname.replace(/\/+$/, "");
      if (h === "youtu.be") return { plat: "YouTube", id: p.slice(1) };
      if (h.endsWith("youtube.com")) {
        const v = x.searchParams.get("v");
        if (v) return { plat: "YouTube", id: v };
        const m = p.match(/^\/(shorts|embed|live)\/([\w-]+)/);
        if (m) return { plat: "YouTube", id: m[2] };
      }
      if (h.endsWith("tiktok.com")) {
        const m = p.match(/\/video\/(\d+)/);
        if (m) return { plat: "TikTok", id: m[1] };
      }
      if (h.endsWith("instagram.com")) {
        const m = p.match(/^\/(reel|p|tv)\/([\w-]+)/);
        if (m) return { plat: "Instagram", id: m[2] };
      }
      return { plat: "Otro", id: (h + p).toLowerCase() };
    } catch (e) {
      return null;
    }
  }
  const urlValida = (u) => !!normalizarUrl(u);
  function claveMaterial(r) {
    const n = normalizarUrl(r.mt.url || "");
    if (!n) return "t:" + (r.mt.title || "").toLowerCase().trim();
    return (n.plat !== "Otro" ? n.plat : r.mt.platform || "Otro") + ":" + n.id;
  }
  const mediana = (v) => {
    const s = [...v].sort((a, b) => a - b),
      m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  const moda = (v) => {
    const c = {};
    v.filter(Boolean).forEach((x) => (c[x] = (c[x] || 0) + 1));
    return Object.keys(c).sort((a, b) => c[b] - c[a])[0] || "";
  };
  const mesesEntre = (iso, ahora) => {
    const a = new Date(iso),
      b = ahora || new Date();
    return (
      (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth()
    );
  };

  /**
   * Agrupa por material y calcula la mediana de evaluaciones docentes aprobadas.
   *
   * @param {Registro[]} items - Todas las evaluaciones.
   * @param {Date} [ahora] - Fecha de referencia (para vigencia).
   * @returns {MaterialAgregado[]}
   */
  function agregar(items, ahora) {
    const g = {};
    items.forEach((r) => {
      if (r.status === "approved" && r.authorized)
        (g[claveMaterial(r)] ||= []).push(r);
    });
    return Object.entries(g)
      .map(([key, rs]) => {
        const dc = rs
            .filter((r) => r.tipo === "docente")
            .map((r) => ({ r, e: evaluar(r.a) })),
          st = rs.filter((r) => r.tipo === "estudiante");
        if (!dc.length) return null;
        const t = dc.map((x) => x.e.tot),
          med = Math.round(mediana(t) * 10) / 10,
          min = Math.min(...t),
          max = Math.max(...t),
          crit = dc.some((x) => x.e.crit.length > 0);
        const ks = new Set(dc.map((x) => x.e.k)),
          v = veredicto(med, crit),
          ult = dc
            .map((x) => x.r.created)
            .sort()
            .pop(),
          m0 = dc[0].r.mt;
        return {
          key,
          title: m0.title,
          url: m0.url,
          ch: m0.ch,
          platform: claveMaterial(dc[0].r).split(":")[0],
          topic: m0.topic,
          lvl: m0.lvl,
          n: dc.length,
          med,
          min,
          max,
          crit,
          k: v.k,
          lab: v.lab,
          desacuerdo: max - min > PUB.discrepancia_pp || ks.size > 1,
          publicable: dc.length >= PUB.min_evals,
          uso: moda(dc.map((x) => x.r.mt.uso)),
          sem: moda(dc.map((x) => x.r.mt.sem)),
          ultima: ult,
          vencida: mesesEntre(ult, ahora) > PUB.vigencia_meses,
          expN: st.length,
          expProm: st.length
            ? Math.round(
                (st.reduce(
                  (s, r) =>
                    s + EXP.reduce((q, e) => q + r.exp[e.id], 0) / EXP.length,
                  0,
                ) /
                  st.length) *
                  10,
              ) / 10
            : null,
        };
      })
      .filter(Boolean);
  }
  function autoprueba() {
    const f = (v) =>
      Object.fromEntries(
        ITEMS.map((i) => [i.id, typeof v === "function" ? v(i) : v]),
      );
    const C = [
      ["Todo en 4", f(4), { tot: 100, k: "ok" }],
      ["Todo en 1", f(1), { tot: 25, k: "no" }],
      ["Todo en 3", f(3), { tot: 75, k: "mid" }],
    ];
    return C.map(([n, a, e]) => {
      const r = evaluar(a);
      return { caso: n, ok: r.tot === e.tot && r.k === e.k };
    });
  }
  console.log("[core] crearNucleo OK");
  return {
    R,
    ITEMS,
    EXP,
    PUB,
    validar,
    validarExp,
    evaluar,
    veredicto,
    normalizarUrl,
    urlValida,
    claveMaterial,
    mediana,
    agregar,
    autoprueba,
  };
}
if (typeof module !== "undefined") module.exports = { crearNucleo };
