// ui-form.js — construcción del formulario + captura + go() con error visible.
const lvTip = (i, l) => (l.v === 4 ? i.n4 : l.v === 1 ? i.n1 : l.d);

const filaCrit = (i, tip) =>
  `<div class="it" id="f-${i.id}" role="radiogroup" aria-labelledby="l-${i.id}">` +
    `<div><b id="l-${i.id}">${esc(i.t)}</b>${i.crit ? '<em class="crit">Crítico</em>' : ""}` +
    `<p>${esc(i.d || "")}</p>${i.ref ? `<small>${esc(refs(i.ref))}</small>` : ""}</div>` +
    `<div class="lk">${R.levels.map((l) =>
      `<label title="${l.v} · ${esc(l.n)}: ${esc(tip(i, l))}">` +
        `<input type="radio" name="${i.id}" value="${l.v}" aria-label="${l.v}, ${esc(l.n)}">` +
        `<span>${l.v}</span></label>`).join("")}</div></div>`;

function form() {
  console.log("[form] construyendo formulario · dims:", R.dims.length);
  $("#form").innerHTML = R.dims
    .map((d) =>
      `<section class="card"><div class="dh"><div><h3>${esc(d.title)}</h3>` +
      `<p>${esc(d.desc)}</p></div><span class="chip">Peso ${d.w}%</span></div>` +
      d.items.map((i) => filaCrit(i, lvTip)).join("") + "</section>")
    .join("");
  $("#exp").insertAdjacentHTML("beforeend",
    EXPI.map((e) => filaCrit({ id: e.id, t: e.t }, (_, l) => l.n)).join(""));
  $$("#form input,#exp input").forEach((r) =>
    r.addEventListener("change", () => {
      $("#f-" + r.name).classList.remove("miss");
      prog();
    }));
  console.log("[form] OK · criterios:", document.querySelectorAll("#form .it").length);
}

const tipo = () => $("#m-tipo").value;

function prog() {
  const doc = tipo() === "docente";
  const n = $$((doc ? "#form" : "#exp") + " input:checked").length;
  const T = doc ? ITEMS.length : EXPI.length;
  $("#pg").style.width = (n / T) * 100 + "%";
  $("#pt").textContent = n + " / " + T;
}

function setTipo() {
  const doc = tipo() === "docente";
  $("#form").hidden = !doc;
  $("#exp").hidden = doc;
  $("#b-go").textContent = doc ? "Calcular resultado" : "Guardar evaluación";
  prog();
}

function collect(list) {
  const a = {}, m = [];
  list.forEach((i) => {
    const r = document.querySelector(`input[name="${i.id}"]:checked`);
    r ? (a[i.id] = +r.value) : m.push(i.id);
  });
  return { a, m };
}

const meta = () => ({
  title: $("#m-t").value.trim(), url: $("#m-u").value.trim(),
  platform: $("#m-p").value, ch: $("#m-c").value.trim(),
  topic: $("#m-s").value, lvl: $("#m-l").value,
  dur: +$("#m-d").value || 0, alias: $("#m-e").value.trim(),
  prog: $("#m-pr").value.trim(), sem: $("#m-sm").value,
  uso: $("#m-us").value, idioma: $("#m-id").value.trim(),
  prev: $("#m-pv").value.trim(),
});

function mostrarError(msgs) {
  const b = $("#err");
  b.hidden = false;
  b.innerHTML = '<ul style="padding-left:0;list-style:none">' +
    msgs.map((x) => `<li>${esc(x)}</li>`).join("") + "</ul>";
  b.scrollIntoView({ block: "center" });
}

function go() {
  try {
    const mt = meta(), doc = tipo() === "docente", e = [];
    const c = collect(doc ? ITEMS : EXPI);
    if (!mt.title) e.push("Escriba el título del video.");
    if (mt.url && !N.urlValida(mt.url)) e.push("El enlace debe iniciar con http:// o https://.");
    if (c.m.length) e.push(`Faltan ${c.m.length} criterio(s) por calificar (resaltados en rojo). Todos son obligatorios.`);
    if (e.length) {
      mostrarError(e);
      c.m.forEach((id) => { const el = $("#f-" + id); if (el) el.classList.add("miss"); });
      const first = c.m.length ? $("#f-" + c.m[0]) : $("#m-t");
      if (first) first.scrollIntoView({ block: "center" });
      return;
    }
    $("#err").hidden = true;
    const rec = {
      id: CS.nuevoId(), created: hoy(), mt, tipo: tipo(),
      a: doc ? c.a : null, exp: doc ? null : c.a,
      comments: $("#m-co").value.trim(), usado: $("#m-ud").value,
      status: "pending", authorized: false,
      is_demo: /\(DEMO\)/.test(mt.title), log: [],
      rubrica_version: R.version,
    };
    if (doc) { S.cur = rec; tab("res"); show(rec); }
    else {
      S.items.unshift(rec); persistir();
      aviso("Evaluación de experiencia guardada como pendiente de moderación.", "tipb");
      S.avisoFijo = false; reset(true); tab("his");
    }
  } catch (err) {
    console.error("[go] ERROR:", err);
    mostrarError(["Error al calcular: " + (err && err.message ? err.message : String(err)),
      "Abre la consola (F12) para ver el detalle técnico."]);
  }
}

function demo() {
  try {
    $("#m-tipo").value = "docente"; setTipo();
    $("#m-t").value = "Video de demostración (DEMO)";
    $("#m-c").value = "Canal de ejemplo";
    $("#m-e").value = "Docente demo";
    $("#m-s").value = "Álgebra";
    $("#m-d").value = 7; durHint();
    const P = [4, 3, 4, 3, 3];
    ITEMS.forEach((i, k) => {
      const el = document.querySelector(`input[name="${i.id}"][value="${P[k % 5]}"]`);
      if (el) el.checked = true;
      const fr = $("#f-" + i.id); if (fr) fr.classList.remove("miss");
    });
    prog();
    console.log("[demo] 27 criterios cargados");
  } catch (err) {
    console.error("[demo] ERROR:", err);
    mostrarError(["No se pudo cargar el ejemplo: " + err.message]);
  }
}

function reset(silencio) {
  if (!silencio && $$("#form input:checked,#exp input:checked").length &&
      !confirm("¿Borrar todas las respuestas?")) return;
  $$("#ev input[type=text],#ev input[type=url],#ev input[type=number],#ev textarea")
    .forEach((i) => (i.value = ""));
  $("#m-id").value = "Español";
  ["m-sm", "m-us", "m-ud"].forEach((i) => ($("#" + i).value = ""));
  $$("#ev input[type=radio]").forEach((r) => (r.checked = false));
  $$(".miss").forEach((x) => x.classList.remove("miss"));
  $("#err").hidden = true;
  $("#h-d").textContent = ""; $("#h-u").textContent = "";
  prog();
}

function durHint() {
  const d = +$("#m-d").value;
  $("#h-d").textContent = !d ? "" : d <= 6
    ? "Dentro de la referencia orientativa (≈6 min o menos)."
    : "Más de 6 min: verifique que esté segmentado (criterio «Duración y segmentación»).";
}
function urlHint() {
  const v = $("#m-u").value.trim(), n = v ? N.normalizarUrl(v) : null;
  $("#h-u").textContent = v && !n ? "Debe iniciar con http:// o https://" : "";
  if (n && n.plat !== "Otro") $("#m-p").value = n.plat;
}