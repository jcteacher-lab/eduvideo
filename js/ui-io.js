// ui-io.js — carga/guardado de CSV, file picker, diálogo de previsualización.
function descargar(txt, nombre) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([txt], { type: "text/csv;charset=utf-8" }));
  a.download = nombre;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function guardarCSV(anon) {
  if (!S.items.length) return alert("No hay evaluaciones para guardar.");
  descargar(CS.aCSV(S.items, !!anon),
    (anon ? "eduvideo_investigacion_anonimo_" : "eduvideo_evaluaciones_") + hoy() + ".csv");
  if (!anon) { S.meta.ultimoCSV = Date.now(); persistir(); }
}
function dlg(titulo, contenido, botones) {
  $("#dt").textContent = titulo;
  $("#db").innerHTML = contenido;
  $("#da").innerHTML = "";
  botones.forEach(([t, fn, cls]) => {
    const b = document.createElement("button");
    b.className = "btn " + (cls || "");
    b.textContent = t;
    b.onclick = () => { $("#dlg").close(); fn && fn(); };
    $("#da").appendChild(b);
  });
  $("#dlg").showModal();
}
function vistaPrevia(r, nombre, handle) {
  const err = r.errores.slice(0, 8)
    .map((e) => html`<li>${e.fila ? "Fila " + e.fila + ": " : ""}${e.msg}</li>`).join("");
  const B = [];
  const fin = () => {
    if (handle) S.fh = handle;
    persistir(); renderHis(); chipVinc();
  };
  if (r.validos.length) {
    B.push(["Fusionar con mis datos", () => {
      S.items = [...r.validos, ...S.items]; fin();
    }]);
    B.push(["Reemplazar todo", () => {
      if (confirm("Se reemplazarán TODAS las evaluaciones actuales. ¿Continuar?")) {
        S.items = r.validos; fin();
      }
    }, "s"]);
  }
  if (handle) B.push(["Solo vincular (sobrescribe el archivo)", () => {
    S.fh = handle; persistir(); chipVinc();
  }, "s"]);
  B.push(["Cancelar", null, "s"]);
  dlg("Importar " + nombre,
    html`<p><b>${r.validos.length}</b> válida(s) nueva(s) · <b>${r.duplicados}</b> duplicada(s) omitida(s) · <b>${r.errores.length}</b> con error · ${r.total} fila(s) leída(s).</p>
      ${err ? safe(`<p>Errores (primeros 8):</p><ul style="font-size:13px">${err}</ul>`) : ""}
      <p class="hint">El índice y el dictamen del archivo se ignoran: se recalculan desde los puntajes.</p>
      ${handle ? safe('<p class="hint"><b>Vincular:</b> después, cada cambio se guardará en este archivo y su contenido se sustituirá por los datos de la aplicación. Use «Fusionar» primero si el archivo tiene datos que desea conservar.</p>') : ""}`,
    B);
}
async function escribirVinculado() {
  if (!S.fh) return;
  try {
    const w = await S.fh.createWritable();
    await w.write(CS.aCSV(S.items, false));
    await w.close();
    S.meta.ultimoCSV = Date.now();
    localStorage.setItem(KEY, JSON.stringify({ schema: 3, items: S.items, meta: S.meta }));
  } catch (e) {
    S.fh = null; chipVinc();
    aviso("Se perdió el vínculo con el archivo CSV (" + esc(e.message) + "). Use «Guardar CSV».", "adv");
  }
}
function chipVinc() {
  const c = $("#v-chip");
  c.hidden = !S.fh;
  if (S.fh) c.textContent = "Archivo vinculado: " + S.fh.name;
}
async function vincular() {
  if (!window.showOpenFilePicker)
    return alert("Su navegador no permite vincular archivos. Use «Cargar CSV» y «Guardar CSV».");
  try {
    const [h] = await showOpenFilePicker({
      types: [{ description: "CSV", accept: { "text/csv": [".csv"] } }],
    });
    if ((await h.requestPermission({ mode: "readwrite" })) !== "granted")
      return alert("Se requiere permiso de escritura para guardar en el archivo.");
    const txt = await (await h.getFile()).text();
    vistaPrevia(CS.importar(txt, S.items), h.name, h);
  } catch (e) {
    if (e.name !== "AbortError")
      aviso("No se pudo vincular el archivo: " + esc(e.message), "adv");
  }
}