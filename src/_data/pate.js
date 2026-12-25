// Valeurs de la pâte calculées à la construction du site, avec le même module que le calculateur.
const P = require("../assets/js/pate.js");

const g = (v, d = 0) => v.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
const kg = (heures, temperature) => P.calcule({ pizzas: 6, heures, temperature }).levureFraicheParKg;

const durees = [
  { label: "Express, 3 h", heures: 3 },
  { label: "Journée, 8 h", heures: 8 },
  { label: "Veille, 24 h", heures: 24 },
];
const temperatures = [16, 18, 20, 22, 24, 26, 28];

// 18 -> "18 h", 5.5 -> "5 h 30"
const duree = (h) => `${Math.floor(h)} h${h % 1 ? ` ${String(Math.round((h % 1) * 60)).padStart(2, "0")}` : ""}`;
const exemple = P.calcule({ pizzas: 4, paton: 260, heures: 24, temperature: 20 });
const defaut = P.calcule({ pizzas: 6, paton: 260, heures: 24, temperature: 20 });
const recette = {
  farine: g(exemple.farine),
  eau: g(exemple.eau),
  sel: g(exemple.sel),
  levure: g(exemple.levure, 1),
  levureSeche: g(exemple.levure * 0.4, 1), // 40 % de la levure fraîche, comme le calculateur et l'article sur les levures
  heuresFrigo: duree(exemple.etapes.heuresFrigo),
  appret: duree(P.appret(20)),
};

const quantites = [2, 4, 6, 8, 10, 12].map((n) => {
  const r = (heures) => P.calcule({ pizzas: n, paton: 260, heures, temperature: 20 });
  const base = r(24);
  return { n, farine: g(base.farine), eau: g(base.eau), sel: g(base.sel), levures: [3, 8, 24].map((h) => g(r(h).levure, 1)) };
});

module.exports = {
  durees,
  quantites,
  tableau: temperatures.map((t) => ({ t, cases: durees.map((d) => g(kg(d.heures, t), 1)) })),
  parKg24h20: g(kg(24, 20), 1),
  parKg8h20: g(kg(8, 20), 1),
  recette,
  defaut: { farine: g(defaut.farine), eau: g(defaut.eau), sel: g(defaut.sel), levure: g(defaut.levure, 1) },
  appret: (t) => duree(P.appret(t)),
  bornes: P.BORNES,
};
