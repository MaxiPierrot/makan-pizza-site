// Règles de prix du simulateur : un seul endroit à vérifier si l'offre change.
const assert = require('node:assert');
const { tarifAtelier } = require('../src/assets/js/tarif.js');
const prix = require('../src/_data/prix.js');

const t = (n, pu) => tarifAtelier({ n, pu, min: prix.minPersonnes, seuil: prix.hoteSeuil, max: prix.maxPossible });
// Atelier Bases : 3 et 4 personnes = tarif de 4 ; 5 = 4 payants + 1 offerte ; 7 = 6 payants ; 8 = 7 payants.
assert.strictEqual(t(3, prix.bases).base, 4 * prix.bases);
assert.strictEqual(t(4, prix.bases).base, 4 * prix.bases);
assert.strictEqual(t(5, prix.bases).base, 4 * prix.bases);
assert.strictEqual(t(5, prix.bases).hote, true);
assert.strictEqual(t(6, prix.bases).base, 5 * prix.bases);
assert.strictEqual(t(7, prix.bases).base, 6 * prix.bases);
assert.strictEqual(t(8, prix.initiation).base, 7 * prix.initiation);
// Les seuils des textes (personnes à table) suivent ceux du calcul.
assert.strictEqual(prix.hoteTable1, prix.hoteSeuil + 1);
assert.strictEqual(prix.hoteTable3, prix.hotePalier3 + 1);
assert.strictEqual(t(prix.hoteTable3, prix.bases).payants, prix.hotePalier3);
console.log('tarif atelier : contrôles passés.');
