/* Calcul de la pâte napolitaine : un seul module pour la construction du site (Node) et le navigateur,
   pour que le tableau de levure écrit dans la page et le calculateur ne se contredisent jamais.
   Levure fraîche (g par g de farine) = K × (1 + S/200) / ((4,2·I − 80 − 0,0305·I²) × exp(0,185·T) × h^1,45)
   S = sel en g par litre d'eau, I = hydratation en %, T = température de la pièce en °C,
   h = heures totales − 0,815 × heures au réfrigérateur (une heure de froid compte pour 0,185 h ambiante) ; sachet = 0,4 de la fraîche.
   Principe commun aux calculateurs publiés (temps équivalent pondéré par la température). Les exposants et le calage K
   suivent les relevés de PizzApp du 22 déc. 2026 (3 h, 8 h ; 18, 20, 24 °C ; 62 % d'eau, 3 % de sel), recoupés avec Pandough,
   Weekend Bakery, Doughminator et un pizzaiolo de réseau : 3,77 g de levure fraîche par kg de farine pour 8 h à 20 °C,
   environ 15,5 g/kg à 3 h, 0,8 g/kg à 24 h sans froid ; la dose est multipliée par 0,48 à +4 °C et par 1,45 à −2 °C. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Pate = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // shortcut: calé sur PizzApp et des sources publiées, pas encore sur les essais de Pierre ; le poids du froid (POIDS_FROID) vaut pour un frigo à 7 °C seulement.
  const EXPOSANT_TEMPS = 1.45;
  const PENTE_TEMPERATURE = 0.185; // par °C, sans froid : −2 °C → ×1,45 (relevés PizzApp)
  const POIDS_FROID = 0.185; // une heure au frigo (7 °C) vaut 0,185 h de levée à température ambiante (relevés PizzApp, planning 2 h + 17 h + 5 h)
  const ANCRAGE = { g_par_kg: 3.77, heures: 8, temperature: 20, hydratation: 62, sel: 3 };
  const MARGE = 1.02; // 2 % de pâte en plus : la pâte qui reste collée au bac et au pétrin
  const LEVURES = { fraiche: 1, instantanee: 0.4, active: 1 / 2 };
  const BORNES = { hydratation: [55, 70], sel: [2, 3.2], temperature: [16, 28], heures: [3, 72], pizzas: [1, 40], paton: [180, 320], huile: [0, 3] };

  const borne = (v, [min, max]) => Math.min(max, Math.max(min, v));

  // Repos après la sortie du réfrigérateur : 6 h à 18 °C, 5 h à 20 °C, 4 h à 22 °C, 3 h au-delà de 24 °C.
  const appret = (t) => borne(6 - (t - 18) * 0.5, [3, 7]);

  // Étapes en heures depuis le pétrissage. Au-delà de 16 h, la pâte passe la nuit au réfrigérateur.
  // shortcut: saut de dose à 16 h (à 20 °C, 1,4 g/kg à 15,9 h contre 3,9 g/kg à 16 h), sans effet tant que seuls 3, 8 et 24 h sont proposés ; à lisser (froid partiel entre 8 et 16 h) avant d'ouvrir la durée libre.
  function etapes(h, t) {
    if (h >= 16) {
      const a = appret(t);
      return { froid: true, entreeFrigo: 1, sortieFrigo: h - a, heuresFrigo: h - 1 - a };
    }
    const boulage = borne(Math.round(h * 0.6) / 2, [1, 4]); // à la demi-heure près
    return { froid: false, boulage, heuresFrigo: 0 };
  }

  const forme = (s, i, t, h, pente = PENTE_TEMPERATURE) => (1 + s / 200) / ((4.2 * i - 80 - 0.0305 * i * i) * Math.exp(pente * (t - 20)) * Math.pow(h, EXPOSANT_TEMPS));
  const K = ANCRAGE.g_par_kg / 1000 / forme((ANCRAGE.sel / ANCRAGE.hydratation) * 1000, ANCRAGE.hydratation, ANCRAGE.temperature, ANCRAGE.heures);

  // Levure fraîche en g par g de farine.
  function tauxLevure({ heures, temperature, hydratation, sel }) {
    const s = (sel / hydratation) * 1000;
    const i = Math.min(hydratation, 68.85); // au-delà, le terme d'hydratation de la formule s'inverse
    const e = etapes(heures, temperature);
    const hEff = heures - (1 - POIDS_FROID) * e.heuresFrigo;
    return forme(s, i, temperature, hEff) * K;
  }

  function calcule(r) {
    const p = {
      pizzas: Math.round(borne(r.pizzas ?? 6, BORNES.pizzas)),
      paton: borne(r.paton ?? 260, BORNES.paton),
      heures: borne(r.heures ?? 24, BORNES.heures),
      temperature: borne(r.temperature ?? 20, BORNES.temperature),
      hydratation: borne(r.hydratation ?? 62, BORNES.hydratation),
      sel: borne(r.sel ?? 3, BORNES.sel),
      huile: borne(r.huile ?? 0, BORNES.huile), // % du poids de farine, en plus de la recette : sans effet sur la levure
      levure: LEVURES[r.levure] ? r.levure : "fraiche",
    };
    const total = p.pizzas * p.paton * MARGE;
    const farine = total / (1 + p.hydratation / 100 + p.sel / 100);
    const fraiche = tauxLevure(p) * farine;
    return {
      reglages: p,
      farine,
      eau: (farine * p.hydratation) / 100,
      sel: (farine * p.sel) / 100,
      huile: (farine * p.huile) / 100,
      levure: fraiche * LEVURES[p.levure],
      levureFraicheParKg: (fraiche / farine) * 1000,
      etapes: etapes(p.heures, p.temperature),
    };
  }

  return { calcule, tauxLevure, etapes, appret, BORNES };
});
