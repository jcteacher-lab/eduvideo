// app.js — bootstrap.
function tab(t) {
  TABS.forEach((x) => ($("#" + x).hidden = x !== t));
  $$("nav button").forEach((b) => b.setAttribute("aria-selected", b.dataset.t === t));
  ({ cat: renderCat, est: renderEst, mod: renderMod,
     his: renderHis, rub: renderRub })[t]?.();
  scrollTo(0, 0);
}

async function cargarDemoCsv() {
  try {
    const resp = await fetch("data/demo.csv");
    if (!resp.ok) throw new Error("HTTP " + resp.status);
    DEMO_CSV = await resp.text();
    console.log("[init] demo.csv cargado:", DEMO_CSV.length, "bytes");
  } catch (e) {
    console.warn("[init] demo.csv no disponible:", e.message);
    aviso(
      "No se pudo cargar <code>data/demo.csv</code> (" + esc(e.message) + "). " +
      "Si abrió con <code>file://</code>, use un servidor local.", "adv");
    DEMO_CSV = "";
  }
}

async function init() {
  try {
    console.log("[init] R.dims:", R.dims.length, "· ITEMS:", ITEMS.length, "· EXPI:", EXPI.length);
    if (!ITEMS.length) {
      console.error("[init] ITEMS vacío: revisa js/data.js");
      aviso("<b>Error de datos:</b> la rúbrica está vacía.", "adv");
      return;
    }

    $("#m-s").innerHTML = TEMAS.map((t) => `<option>${esc(t)}</option>`).join("");
    form();
    setTipo();
    await cargarDemoCsv();

    if (!cargar()) {
      const demoRecs = DEMO_CSV ? CS.importar(DEMO_CSV).validos : [];
      S.items = [...demoRecs, ...migrarV2()];
      S.meta = {}; persistir();
      console.log("[init] datos iniciales:", S.items.length, "registros");
    } else {
      console.log("[init] datos desde localStorage:", S.items.length, "registros");
    }

    $$("nav button").forEach((b) => (b.onclick = () => tab(b.dataset.t)));
    $("#b-go").onclick = go;
    $("#b-demo").onclick = demo;
    $("#b-rst").onclick = () => reset();
    $("#b-sv").onclick = guardarActual;
    $("#m-tipo").onchange = setTipo;
    $("#m-d").oninput = durHint;
    $("#m-u").oninput = urlHint;
    ["c-s", "c-l", "c-p", "c-res"].forEach((i) => ($("#" + i).onchange = renderCat));
    $("#c-q").oninput = renderCat;
    $("#o-s").onchange = renderMod;
    $("#o-q").oninput = renderMod;
    $("#h-demo").onchange = renderHis;
    $("#b-restd").onclick = restaurarDemo;
    $("#b-csv").onclick = () => guardarCSV(false);
    $("#b-anon").onclick = () => guardarCSV(true);
    $("#b-vinc").onclick = vincular;
    $("#f-csv").onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      vistaPrevia(CS.importar(await f.text(), S.items), f.name);
      e.target.value = "";
    };
    $("#aviso").onclick = (e) => { if (e.target.id === "av-x") guardarCSV(false); };

    inicializarSync();

    window.EduVideoCore = { N, CS, S, calc };
    revisarAviso();
    tab("ev");
    console.log("[init] OK · app lista");
  } catch (err) {
    console.error("[init] ERROR fatal:", err);
    aviso("<b>Error de arranque:</b> " + esc(err.message) + ". Revisa la consola (F12).", "adv");
  }
}
init();