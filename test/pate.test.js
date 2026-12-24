// Contrôle du module de calcul : node test/pate.test.js
const assert = require("assert");
const P = require("../src/assets/js/pate.js");
const kg = (r) => P.tauxLevure(r) * 1000;
const proche = (a, b, tol, msg) => assert(Math.abs(a - b) <= tol, `${msg} : ${a.toFixed(2)} au lieu de ${b}`);

// Formule seule, sans réfrigérateur : valeurs recoupées de sources publiées (levure fraîche, g par kg de farine, 62 % d'eau, 3 % de sel)
const ref = (heures, temperature) => kg({ heures, temperature, hydratation: 62, sel: 3 });
proche(ref(8, 20), 3.77, 0.02, "ancrage : 8 h à 20 °C (PizzApp 3,77 ; Weekend Bakery 3,8)");
proche(ref(3, 20), 15.5, 0.5, "express 3 h à 20 °C (PizzApp 15,5)");
proche(ref(3, 24), 7.4, 0.3, "3 h à 24 °C (PizzApp 7,4)");
proche(ref(3, 18), 22.3, 0.7, "3 h à 18 °C (PizzApp 22,3)");
proche(ref(8, 24), 1.8, 0.1, "8 h à 24 °C (PizzApp 1,8)");
proche(ref(8, 18), 5.45, 0.2, "8 h à 18 °C (PizzApp 5,45)");
proche(ref(4, 20), 9.6, 0.9, "4 h à 20 °C (Weekend Bakery 9,6)");
proche(ref(8.9, 22), 2.56, 0.4, "8,9 h à 22 °C (Pandough 2,56)");
// Réfrigérateur : 24 h dont 18 h au froid à 20 °C (pizzaiolo de réseau 4, Doughminator 4,7)
proche(kg({ heures: 24, temperature: 20, hydratation: 62, sel: 3 }), 3.06, 0.2, "24 h dont 18 h au froid à 20 °C (PizzApp 3,06)");
proche(kg({ heures: 24, temperature: 18, hydratation: 62, sel: 3 }), 3.7, 0.2, "24 h au froid, pièce à 18 °C (PizzApp 3,7)");
proche(kg({ heures: 24, temperature: 24, hydratation: 62, sel: 3 }), 1.97, 0.2, "24 h au froid, pièce à 24 °C (PizzApp 1,97)");
// Plus la pièce est chaude, moins il faut de levure ; plus c'est long, moins il en faut
assert(ref(8, 18) > ref(8, 22), "température");
assert(ref(8, 20) > ref(12, 20) && ref(3, 20) > ref(8, 20), "durée");
// Pas de saut brutal entre 4 h 45 et 5 h
for (const t of [16, 20, 24, 28]) assert(ref(4.75, t) / ref(5, t) < 1.4, `saut à 5 h à ${t} °C`);
// Le sel ralentit la levure : plus de sel, un peu plus de levure
assert(kg({ heures: 8, temperature: 20, hydratation: 62, sel: 3 }) > kg({ heures: 8, temperature: 20, hydratation: 62, sel: 2.5 }), "sel");
// Le réfrigérateur : 24 h dont une nuit au froid demandent plus de levure que 24 h à température ambiante
assert(P.etapes(24, 20).froid && P.etapes(8, 20).froid === false);
// Quantités : 6 pâtons de 260 g, marge de 2 %
const r = P.calcule({ pizzas: 6, paton: 260, heures: 24, temperature: 20 });
proche(r.farine + r.eau + r.sel, 6 * 260 * 1.02, 0.5, "poids total");
proche(r.eau / r.farine, 0.62, 0.001, "hydratation par défaut");
// Levure sèche en sachet : 40 % de la fraîche
const s = P.calcule({ pizzas: 6, heures: 24, levure: "instantanee" });
proche(s.levure / 0.4, r.levure, 0.001, "levure sèche");
// Bornes
assert.strictEqual(P.calcule({ heures: 200 }).reglages.heures, 72);
assert.strictEqual(P.calcule({ hydratation: 90 }).reglages.hydratation, 70);
console.log("pate.js : tous les contrôles passent.", "24 h à 20 °C :", r.levureFraicheParKg.toFixed(2), "g/kg ; froid", r.etapes.heuresFrigo, "h");

// Les chiffres écrits en dur dans l'introduction du calculateur suivent le calcul
const fs = require("fs");
const page = fs.readFileSync(__dirname + "/../src/calculateur-pate-a-pizza.njk", "utf8");
const d = require("../src/_data/pate.js").defaut;
for (const v of [`${d.farine} g de farine`, `${d.eau} g d'eau`, `${d.sel} g de sel`, `${d.levure.replace(",0", "")} g de levure`]) assert(page.includes(v), `Introduction du calculateur à mettre à jour : « ${v} » attendu`);
const recette = fs.readFileSync(__dirname + "/../src/recettes/pate-a-pizza-napolitaine.njk", "utf8");
const rr = require("../src/_data/pate.js").recette;
for (const v of [`${rr.farine} g de farine`, `${rr.eau} g d'eau`, `${rr.sel} g de sel`, `${rr.levure} g de levure`]) assert(recette.includes(v), `Introduction de la recette à mettre à jour : « ${v} » attendu`);

// Huile d'olive : facultative, en plus de la recette, sans effet sur la levure
const sansHuile = P.calcule({ pizzas: 4, heures: 24 });
const avecHuile = P.calcule({ pizzas: 4, heures: 24, huile: 2 });
assert.strictEqual(sansHuile.huile, 0);
proche(avecHuile.huile, avecHuile.farine * 0.02, 0.001, "huile à 2 %");
proche(avecHuile.levure, sansHuile.levure, 0.0001, "la levure ne dépend pas de l'huile");
proche(avecHuile.farine, sansHuile.farine, 0.0001, "la farine ne dépend pas de l'huile");
assert.strictEqual(P.calcule({ huile: 20 }).reglages.huile, 3);
console.log("huile d'olive : contrôles passés.");
