const S = { items: [], meta: {}, cur: null, fh: null, avisoFijo: false };
const ch = {};
const cache = new WeakMap();
let DEMO_CSV = null;

const N = crearNucleo(R);
const CS = crearCsv(N);
const ITEMS = N.ITEMS;
const EXPI = N.EXP;

console.log("STATE OK · ITEMS:", ITEMS.length, "· EXPI:", EXPI.length);