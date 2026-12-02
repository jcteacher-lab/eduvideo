// ui-results.js — informe individual (usa html`` para escapar).
function show(r) {
  S.cur = r;
  const m = r.mt;
  const guardada = S.items.some((x) => x.id === r.id);
  const e = calc(r);
  const doc = r.tipo === "docente";
  $("#r-doc").hidden = !doc;
  $("#r-st").hidden = doc;
  $("#b-sv").hidden = guardada;
  $("#r-t").textContent = m.title;
  $("#r-m").textContent =
    `Tema: ${m.topic || "N/D"} · Nivel: ${m.lvl || "N/D"} · Duración: ${m.dur ? m.dur + " min" : "N/D"} · Canal: ${m.ch || "N/D"} · Plataforma: ${m.platform || "N/D"} · Evaluó: ${m.alias || "N/D"} (${r.tipo}) · ${r.created}`;
  const venc = N.PUB && r.created &&
    (new Date().getFullYear() - +r.created.slice(0, 4)) * 12 +
    new Date().getMonth() - (+r.created.slice(5, 7) - 1) > N.PUB.vigencia_meses;
  $("#r-f").textContent = [
    m.prog && "Progresión: " + m.prog, m.sem && "Semestre: " + m.sem,
    m.uso && "Uso sugerido: " + m.uso, m.idioma && "Idioma: " + m.idioma,
    m.prev && "Previos: " + m.prev, venc && "Vigencia vencida: revalidar",
  ].filter(Boolean).join(" · ");
  $("#r-lnk").innerHTML = N.urlValida(m.url)
    ? html`<a href="${m.url}" target="_blank" rel="noopener noreferrer">Abrir video</a>`
    : "";
  $("#r-gd").textContent = guardada
    ? `Estado: ${ESTADO[r.status]}${r.authorized ? " · autorizada para el catálogo" : ""}.`
    : "Aún no guardada. Al guardarla quedará como pendiente de moderación.";
  if (!doc) {
    $("#r-sx").innerHTML = EXPI
      .map((x) => html`<tr><td>${x.t}</td><td>${r.exp[x.id]}</td></tr>`).join("");
    return;
  }
  const L = (id, arr, em) =>
    ($(id).innerHTML = (arr.length ? arr : [em])
      .map((x) => html`<li>${x}</li>`).join(""));
  $("#r-s").textContent = e.tot + "%";
  $("#r-bar").style.width = e.tot + "%";
  $("#r-v").className = "verd " + e.k;
  $("#r-v").innerHTML = html`<h4>${e.lab}</h4><p>${e.txt}</p>` +
    (e.crit.length ? html`<p><b>Criterio crítico:</b> ${e.crit.join("; ")}.</p>` : "");
  const nom = (d) => d.title.replace(/^Dimensión \d\. /, "");
  $("#r-b").textContent = `${nom(e.best)} (${Math.round(e.best.pct)}%)`;
  $("#r-w").textContent = `${nom(e.worst)} (${Math.round(e.worst.pct)}%)`;
  L("#r-str",
    e.dims.filter((d) => d.pct >= R.th.hi).map((d) => `${d.short}: ${Math.round(d.pct)}%`),
    `Ninguna dimensión alcanza el nivel sólido (≥ ${R.th.hi}%).`);
  L("#r-lo", e.low.map((x) => `${x.t} (puntaje ${x.v})`),
    "Ningún criterio con puntaje de 1 o 2.");
  $("#r-sg").textContent = e.sg;
  $("#r-ds").innerHTML = e.dims.map((d) => {
    const c = d.pct >= R.th.hi ? "ok" : d.pct >= R.th.mid ? "mid" : "no";
    return html`<tr><td>${d.title}</td><td>${d.w}%</td>
      <td>${d.raw} / ${d.max}</td><td><b>${Math.round(d.pct)}%</b></td>
      <td><span class="tag ${c}">${{ ok: "Sólido", mid: "Aceptable", no: "A mejorar" }[c]}</span></td></tr>`;
  }).join("");
  $("#r-det").innerHTML = ITEMS
    .map((i) => html`<tr><td>${i.t}</td><td>${r.a[i.id]}</td></tr>`).join("");
  mk("cr", {
    type: "radar",
    data: {
      labels: e.dims.map((d) => d.short),
      datasets: [{
        data: e.dims.map((d) => Math.round(d.pct)),
        backgroundColor: "rgba(97,18,50,.18)",
        borderColor: "#611232",
        pointBackgroundColor: "#7a5a14",
      }],
    },
    options: {
      maintainAspectRatio: false,
      scales: { r: { min: 0, max: 100, ticks: { stepSize: 25, backdropColor: "transparent" } } },
      plugins: { legend: { display: false } },
    },
  });
  mk("cb", {
    type: "bar",
    data: {
      labels: e.dims.map((d) => d.short),
      datasets: [
        { label: "Obtenido", data: e.dims.map((d) => d.raw), backgroundColor: "#611232" },
        { label: "Máximo", data: e.dims.map((d) => d.max), backgroundColor: "#e3d6b0" },
      ],
    },
    options: {
      maintainAspectRatio: false,
      scales: { y: { beginAtZero: true } },
      plugins: { legend: { position: "bottom" } },
    },
  });
}
function mk(id, cfg) {
  if (typeof Chart === "undefined") return;
  if (ch[id]) ch[id].destroy();
  ch[id] = new Chart($("#" + id), cfg);
}
function guardarActual() {
  const r = S.cur;
  if (!r || S.items.some((x) => x.id === r.id)) return;
  S.items.unshift(r);
  persistir();
  show(r);
  aviso("Evaluación guardada como <b>pendiente</b>. Para que aparezca en el catálogo debe aprobarse en Moderación (en esta versión DEMO la moderación es local). " + txtRespaldo(), "tipb");
  S.avisoFijo = false;
}