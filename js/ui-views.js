// ui-views.js — catálogo, estadísticas, moderación, rúbrica e historial.
function opts(sel, vals, all) {
  const cur = sel.value;
  sel.innerHTML = html`<option value="">${all}</option>` +
    [...new Set(vals.filter(Boolean))].sort()
      .map((v) => html`<option>${v}</option>`).join("");
  sel.value = cur;
}

function renderCat() {
  let A;
  try { A = N.agregar(S.items); }
  catch (e) {
    $("#c-t").innerHTML = html`<p class="hint">Hay datos inválidos en el almacenamiento: ${e.message}</p>`;
    return;
  }
  const pub = A.filter((m) => m.publicable);
  opts($("#c-s"), pub.map((m) => m.topic), "Todos");
  opts($("#c-l"), pub.map((m) => m.lvl), "Todos");
  opts($("#c-p"), pub.map((m) => m.platform), "Todas");
  const rec = (m) => m.k === "ok" || m.k === "mid";
  const q = $("#c-q").value.trim().toLowerCase();
  const res = $("#c-res").checked;
  const L = pub.filter((m) => (res || rec(m)) &&
      (!$("#c-s").value || m.topic === $("#c-s").value) &&
      (!$("#c-l").value || m.lvl === $("#c-l").value) &&
      (!$("#c-p").value || m.platform === $("#c-p").value) &&
      (!q || (m.title + " " + m.ch).toLowerCase().includes(q)))
    .sort((a, b) => b.med - a.med);
  $("#c-n").textContent =
    `${L.length} material(es) mostrado(s). ` +
    (pub.filter((m) => !rec(m)).length && !res
      ? `${pub.filter((m) => !rec(m)).length} no recomendable(s) oculto(s). ` : "") +
    `${A.length - pub.length} con menos de ${N.PUB.min_evals} evaluaciones docentes aprobadas aún no se publican.`;
  $("#c-t").innerHTML = L.length
    ? `<table><thead><tr><th>Material</th><th>Plataforma</th><th>Tema · nivel</th>
        <th>Índice (mediana)</th><th>Dictamen</th><th>Uso · semestre</th><th>Señales</th></tr></thead><tbody>` +
      L.map((m) => html`<tr><td>
        <b>${N.urlValida(m.url)
          ? safe(`<a href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">${esc(m.title)}</a>`)
          : m.title}</b><br><span class="hint">${m.ch}</span></td>
        <td>${m.platform}</td><td>${m.topic}<br><span class="hint">${m.lvl}</span></td>
        <td><b>${m.med}%</b><br><span class="hint">${m.min}–${m.max} · ${m.n} eval.</span></td>
        <td>${safe(tagK(m.k) + esc(m.lab) + "</span>")}</td>
        <td>${m.uso || "—"}${m.sem ? " · sem. " + m.sem : ""}</td>
        <td>
          ${m.desacuerdo ? safe('<span class="fl">⚠ Desacuerdo entre evaluadores: revisar</span>') : ""}
          ${m.vencida ? safe('<span class="fl">⏳ Vigencia vencida: revalidar</span>') : ""}
          ${m.crit ? safe('<span class="fl">Criterio crítico incumplido por algún evaluador</span>') : ""}
          ${m.expN ? safe(`<span class="fl">Experiencia estudiantil: ${esc(m.expProm)}/4 (${esc(m.expN)})</span>`) : ""}
        </td></tr>`).join("") +
      "</tbody></table>"
    : '<p class="hint" style="padding:16px;text-align:center">No hay materiales que cumplan los filtros.</p>';
}

function renderEst() {
  const it = S.items;
  const doc = it.filter((r) => r.tipo === "docente");
  const cs = doc.map(calc);
  const cnt = Object.fromEntries(Object.keys(ESTADO).map((k) =>
    [k, it.filter((r) => r.status === k).length]));
  const prom = cs.length
    ? Math.round((cs.reduce((s, c) => s + c.tot, 0) / cs.length) * 10) / 10 : 0;
  const dp = R.dims.map((d, i) => ({
    d, v: cs.length
      ? cs.reduce((s, c) => s + (c.dims[i] ? c.dims[i].pct : 0), 0) / cs.length : 0,
  }));
  const so = [...dp].sort((a, b) => b.v - a.v);
  $("#e-k").innerHTML = [
    ["Total", it.length], ["Aprobadas", cnt.approved],
    ["Pendientes", cnt.pending], ["Requieren corrección", cnt.needs_revision],
    ["Rechazadas", cnt.rejected], ["Retiradas", cnt.withdrawn],
    ["Índice promedio (docentes)", prom + "%"],
    ["Evaluaciones de estudiantes", it.length - doc.length],
  ].map(([t, v]) => html`<div class="card"><b>${v}</b>${t}</div>`).join("");
  const pal = ["#611232", "#a57f2c", "#9b2247", "#98989a", "#1f6f4a", "#7a5a14"];
  mk("g1", {
    type: "doughnut",
    data: { labels: Object.values(ESTADO),
      datasets: [{ data: Object.keys(ESTADO).map((k) => cnt[k]), backgroundColor: pal }] },
    options: { maintainAspectRatio: false, plugins: { legend: { position: "bottom" } } },
  });
  const tm = {};
  it.forEach((r) => (tm[r.mt.topic || "Sin tema"] = (tm[r.mt.topic || "Sin tema"] || 0) + 1));
  mk("g2", {
    type: "bar",
    data: { labels: Object.keys(tm),
      datasets: [{ label: "Evaluaciones", data: Object.values(tm), backgroundColor: "#611232" }] },
    options: { maintainAspectRatio: false, indexAxis: "y", plugins: { legend: { display: false } } },
  });
  mk("g3", {
    type: "bar",
    data: { labels: R.dims.map((d) => d.short),
      datasets: [{ label: "Promedio %",
        data: dp.map((x) => Math.round(x.v * 10) / 10), backgroundColor: "#a57f2c" }] },
    options: { maintainAspectRatio: false, scales: { y: { min: 0, max: 100 } },
      plugins: { legend: { display: false } } },
  });
  const dc = { "Muy recomendable": 0, "Con apoyo docente": 0,
    "No recomendable": 0, "Criterio crítico": 0 };
  cs.forEach((c) => c.crit.length ? dc["Criterio crítico"]++
    : c.k === "ok" ? dc["Muy recomendable"]++
    : c.k === "mid" ? dc["Con apoyo docente"]++ : dc["No recomendable"]++);
  mk("g4", {
    type: "doughnut",
    data: { labels: Object.keys(dc),
      datasets: [{ data: Object.values(dc),
        backgroundColor: ["#1f6f4a", "#a57f2c", "#9b2247", "#611232"] }] },
    options: { maintainAspectRatio: false, plugins: { legend: { position: "bottom" } } },
  });
  const ms = {};
  it.forEach((r) => { const k = (r.created || "").slice(0, 7); if (k) ms[k] = (ms[k] || 0) + 1; });
  const mk2 = Object.keys(ms).sort();
  if (mk2.length >= 2) {
    $("#g5n").textContent = "";
    mk("g5", {
      type: "line",
      data: { labels: mk2,
        datasets: [{ label: "Evaluaciones", data: mk2.map((k) => ms[k]),
          borderColor: "#611232", backgroundColor: "#61123233", fill: true, tension: 0.25 }] },
      options: { maintainAspectRatio: false, plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } },
    });
  } else {
    if (ch.g5) { ch.g5.destroy(); delete ch.g5; }
    $("#g5n").textContent = "Se necesitan evaluaciones de al menos dos meses distintos.";
  }
  const us = {};
  it.forEach((r) => { const k = r.usado || "no usado en clase"; us[k] = (us[k] || 0) + 1; });
  $("#e-t").innerHTML =
    `<table><thead><tr><th>Indicador</th><th>Valor</th></tr></thead><tbody>` +
    Object.entries(us)
      .map(([k, v]) => html`<tr><td>Uso en clase: ${k}</td><td>${v}</td></tr>`).join("") +
    html`<tr><td>Dimensión con mejores resultados</td><td>${so[0].d.short} (${Math.round(so[0].v)}%)</td></tr>
      <tr><td>Dimensión con mayor área de oportunidad</td><td>${so[so.length - 1].d.short} (${Math.round(so[so.length - 1].v)}%)</td></tr>` +
    "</tbody></table>";
}

const TRANS = {
  pending: ["approved", "needs_revision", "rejected"],
  needs_revision: ["approved", "rejected"],
  approved: ["withdrawn", "needs_revision"],
  rejected: ["pending"],
  withdrawn: ["approved"],
};
const ACC = {
  approved: "Aprobar", needs_revision: "Pedir corrección",
  rejected: "Rechazar", withdrawn: "Retirar", pending: "Reabrir",
};

function renderMod() {
  const s = $("#o-s");
  if (!s.options.length)
    s.innerHTML = html`<option value="">Todos</option>` +
      Object.entries(ESTADO)
        .map(([k, v]) => html`<option value="${k}">${v}</option>`).join("");
  const q = $("#o-q").value.trim().toLowerCase();
  const L = S.items.filter((r) => (!s.value || r.status === s.value) &&
      (!q || (r.mt.title + " " + r.mt.ch + " " + r.mt.alias).toLowerCase().includes(q)))
    .sort((a, b) => (b.created || "").localeCompare(a.created || ""));
  $("#o-n").textContent =
    `${L.length} de ${S.items.length} evaluaciones. Pendientes: ${S.items.filter((r) => r.status === "pending").length}.`;
  $("#o-t").innerHTML =
    `<table><thead><tr><th>Fecha</th><th>Tipo · alias</th><th>Video</th><th>Índice</th>
      <th>Estado</th><th>Autoriz.</th><th>Acciones</th></tr></thead><tbody>` +
    L.map((r) => {
      const c = calc(r);
      return html`<tr>
        <td>${r.created}</td>
        <td>${r.tipo}<br><span class="hint">${r.mt.alias}</span></td>
        <td>${r.mt.title}${r.is_demo ? safe(' <span class="tag gr">demo</span>') : ""}</td>
        <td>${c ? safe(`<b>${c.tot}%</b><br>${tagK(c.k)}${esc(c.lab)}</span>`) : "—"}</td>
        <td>${safe(tagE(r))}${r.log && r.log.length
          ? safe(`<br><span class="hint" title="${esc(r.log.map((l) => l.t.slice(0, 10) + ": " + l.razon).join(" | "))}">${r.log.length} cambio(s)</span>`) : ""}</td>
        <td>${r.authorized ? "Sí" : "No"}</td>
        <td><div class="acts">
          <button class="btn s sm" data-ver="${r.id}">Ver</button>
          ${TRANS[r.status].map((n) =>
            safe(`<button class="btn s sm" data-mod="${esc(r.id)}|${esc(n)}">${esc(ACC[n])}</button>`)).join("")}
        </div></td></tr>`;
    }).join("") + "</tbody></table>";
  $$("[data-ver]").forEach((b) => (b.onclick = () => {
    const r = S.items.find((x) => x.id === b.dataset.ver);
    if (r) { tab("res"); show(r); }
  }));
  $$("[data-mod]").forEach((b) => (b.onclick = () => {
    const [id, n] = b.dataset.mod.split("|");
    const r = S.items.find((x) => x.id === id);
    if (!r) return;
    let razon = "";
    if (["rejected", "needs_revision", "withdrawn"].includes(n)) {
      razon = (prompt("Motivo de «" + ACC[n] + "» (obligatorio, máx. 200 caracteres):") || "")
        .trim().slice(0, 200);
      if (!razon) return;
    }
    (r.log ||= []).push({ t: new Date().toISOString(), de: r.status, a: n, razon: razon || ACC[n] });
    r.status = n;
    r.authorized = n === "approved";
    persistir();
    renderMod();
  }));
}

function restaurarDemo() {
  if (!confirm("Se reemplazarán los registros de demostración por los 30 originales. Sus evaluaciones propias no se tocan. ¿Continuar?")) return;
  if (!DEMO_CSV) { alert("Aún no se ha cargado data/demo.csv."); return; }
  const d = CS.importar(DEMO_CSV).validos;
  S.items = [...S.items.filter((r) => !r.is_demo), ...d];
  persistir();
  renderMod();
}

function renderRub() {
  $("#lv").innerHTML = R.levels
    .map((l) => html`<tr><td><b>${l.v}</b></td><td>${l.n}</td><td>${l.d}</td></tr>`).join("");
  $("#mx").innerHTML = R.dims.map((d) =>
    d.items.map((i, k) =>
      `<tr>${k ? "" : `<td rowspan="${d.items.length}"><b>${esc(d.title)}</b><br><span class="chip">Peso ${d.w}%</span></td>`}<td><b>${esc(i.t)}</b>${i.crit ? '<em class="crit">Crítico</em>' : ""}</td><td>${esc(i.n4)}</td><td>${esc(i.n1)}</td><td>${esc(refs(i.ref))}</td></tr>`
    ).join("")
  ).join("");
  $("#rf").innerHTML = Object.values(R.refs).sort()
    .map((x) => html`<p class="ref">${x}</p>`).join("");
}

function renderHis() {
  const inc = $("#h-demo").checked;
  const L = S.items.filter((r) => inc || !r.is_demo);
  $("#h-n").textContent =
    `${L.length} evaluación(es)${inc ? "" : " propias (marque la casilla para incluir las de demostración)"}.`;
  $("#h-t").innerHTML = L.length
    ? `<table><thead><tr><th>Fecha</th><th>Tipo</th><th>Video</th><th>Índice</th>
        <th>Estado</th><th></th></tr></thead><tbody>` +
      L.map((r) => {
        const c = calc(r);
        return html`<tr>
          <td>${r.created}</td><td>${r.tipo}</td><td>${r.mt.title}</td>
          <td>${c ? safe(`<b>${c.tot}%</b>`) : "—"}</td>
          <td>${safe(tagE(r))}</td>
          <td class="acts">
            <button class="btn s sm" data-hv="${r.id}">Ver</button>
            <button class="btn s sm" data-hd="${r.id}">Eliminar</button>
          </td></tr>`;
      }).join("") + "</tbody></table>"
    : '<p class="hint" style="padding:16px;text-align:center">Aún no hay evaluaciones propias. Evalúe un video o cargue un CSV.</p>';
  $$("[data-hv]").forEach((b) => (b.onclick = () => {
    const r = S.items.find((x) => x.id === b.dataset.hv);
    if (r) { tab("res"); show(r); }
  }));
  $$("[data-hd]").forEach((b) => (b.onclick = () => {
    if (confirm("¿Eliminar esta evaluación?")) {
      S.items = S.items.filter((x) => x.id !== b.dataset.hd);
      persistir(); renderHis();
    }
  }));
}