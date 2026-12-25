// Règle de prix d'un atelier, sans dépendance au navigateur (testée par test/tarif.test.js).
// n = personnes à table, place offerte comprise. Dès seuil + 1 personnes, une place est offerte.
(function (root) {
  function tarifAtelier({ n, pu, min, seuil, max }) {
    const hote = n >= seuil + 1 && n <= max;
    const payants = hote ? n - 1 : n;
    const factures = Math.max(payants, min);
    const base = factures * pu;
    return { hote, payants, factures, base, baseAffichee: hote ? base + pu : base };
  }
  if (typeof module !== 'undefined') module.exports = { tarifAtelier };
  else root.tarifAtelier = tarifAtelier;
})(this);
