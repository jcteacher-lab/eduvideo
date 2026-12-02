// config.js — constantes y catálogos cortos compartidos.
const ESTADO = {
  pending: "Pendiente",
  approved: "Aprobada",
  rejected: "Rechazada",
  needs_revision: "Requiere corrección",
  withdrawn: "Retirada",
};
const TEMAS = [
  "Álgebra", "Ecuaciones", "Funciones", "Geometría analítica",
  "Trigonometría", "Cálculo diferencial", "Matrices", "Probabilidad",
  "Estadística", "Aritmética", "Otro",
];
const KEY = "eduvideo_dd644_v3";
const OLD = "eduvideo_dd644_v2";
const TABS = ["ev", "res", "cat", "est", "mod", "rub", "his"];
const hoy = () => new Date().toISOString().slice(0, 10);