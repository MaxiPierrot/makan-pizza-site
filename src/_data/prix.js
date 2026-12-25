// Prix et chiffres de l'offre : un seul endroit à modifier.
// Utilisé par les pages du site (gabarits Nunjucks : {{ prix.bases }}),
// par les textes en en-tête de page et d'article (jeton {prix.bases}),
// et par les articles du blog ({{ prix.bases }} dans le texte).
const bases = 59; // atelier Bases, euros par personne
const initiation = 69; // initiation napolitaine, euros par personne
// Pizza party : aucun prix affiché, uniquement « sur devis » (décision de Pierre, 25 déc. 2026 : 15 € par personne était trop bas).
const minPersonnes = 4;
const maxPersonnes = 6;
// Offre de Noël : seules dates à changer si la sortie du site glisse (format "AAAA-MM-JJ", entre guillemets :
// la tâche quotidienne GitHub reconstruit le site ces jours-là). Tout le reste en découle, CGV comprises.
const noelDebut = "2026-11-16"; // premier jour de l'offre, 2 jours après la sortie du site (décision de Pierre, 10 nov. 2026)
const noelFin = "2026-12-25"; // premier jour sans l'offre
const minuitParis = (jour) => new Date(`${jour}T00:00:00+01:00`); // novembre et décembre : heure d'hiver
const jourFr = (date) => date.toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" });
const maintenant = new Date();

module.exports = {
  bases,
  initiation,
  minPersonnes,
  maxPersonnes,
  basesGroupeMin: bases * minPersonnes,
  basesGroupeMax: bases * maxPersonnes,
  initiationGroupeMin: initiation * minPersonnes,
  initiationGroupeMax: initiation * maxPersonnes,
  accessoiresBases: 50, // kit pour débutants (pierre, pelle, coupe-pâte), à acheter avant l'atelier : 40 à 50 € dans l'article matériel
  fourMin: 300, // budget minimum d'un four qui convient (information de Pierre)
  rayonKm: 10,
  maxPossible: 8, // atelier : de minPersonnes à maxPossible personnes (texte du site : « de 4 à 8 personnes »)
  // Déplacement au-delà de rayonKm : (distance route - rayonKm) x 2 (aller et retour) x tarifKm.
  // tarifKm = barème kilométrique 2026 (identique à 2025), voiture 4 CV, jusqu'à 5 000 km : 0,606 €/km.
  // Citroën C3 diesel 2006 de Pierre : 4 CV à confirmer sur la carte grise (case P.6).
  tarifKm: 0.606,
  // Point de départ du calcul : mairie du 9e (place du Marché), pas l'adresse personnelle.
  origine: { lat: 45.7745, lon: 4.8059 },
  acomptePct: 30,
  // Bons cadeaux (page /bon-cadeau, CGV, FAQ, bandeau de l'accueil). Valeurs à confirmer par Pierre (9 nov. 2026).
  bonValiditeMois: 12,
  bonMontantMin: 50, // bon à montant libre (décision de Pierre, 26 nov. 2026 ; minimum de 50 € à confirmer)
  // Offre de Noël : bandeau de l'accueil et de /bon-cadeau jusqu'au 24 décembre inclus.
  // Calculé à la construction du site : le bandeau disparaît à la reconstruction du 25 décembre (jour d'article).
  // NOEL=1 force l'affichage pour un aperçu local, jamais sur Netlify.
  noel: process.env.NOEL === "1" || (maintenant >= minuitParis(noelDebut) && maintenant < minuitParis(noelFin)),
  noelDateDebut: jourFr(minuitParis(noelDebut)), // « 16 novembre »
  noelDateLimite: jourFr(new Date(minuitParis(noelFin) - 12 * 3600e3)), // dernier jour : « 24 décembre »
  noelAnnee: noelFin.slice(0, 4),
  // Offres validées par Pierre le 9 nov. 2026 (atelier réservé ou offert jusqu'au 24 décembre inclus). Pizza party : pas d'offre.
  noelRemiseInitiation: 10, // en %
  // Offre permanente « hôte » (décision de Pierre, 25 déc. 2026) : participants payants, hôte non facturé dès le premier seuil.
  // L'hôte fait partie des 8 personnes au maximum. Les cadeaux s'ajoutent d'un palier à l'autre.
  hoteSeuil: 4,
  hotePalier2: 6,
  hotePalier3: 7,
  // Mêmes seuils en personnes à table, place offerte comprise (c'est ce que montrent la jauge et le simulateur).
  hoteTable1: 5,
  hoteTable2: 7,
  hoteTable3: 8,
  // p2 : cadeau dès le palier 2 ; p3 : cadeau complet dès le palier 3 (il remplace p2, il ne s'y ajoute pas).
  // Lignes affichées dans l'estimation « Préparer mon atelier » : t = intitulé, d = détail à droite.
  hoteLignes: {
    bases: { p2: [{ t: "Une pierre à pizza" }], p3: [{ t: "Le kit pour débutants", d: "pierre, pelle et coupe-pâte" }] },
    initiation: { p2: [{ t: "Une balance ou une caisse à pâtons", d: "au choix" }], p3: [{ t: "Le kit « accro de la pizza »", d: "balance, caisses à pâtons et spatule" }] },
  },
  hoteCadeaux: {
    bases: { p2: "une pierre à pizza", p3: "le kit pour débutants (une pierre à pizza, une pelle à pizza et un coupe-pâte)", court: "le kit pour débutants\npierre, pelle et coupe-pâte" },
    initiation: { p2: "une balance de précision ou une caisse à pâtons, au choix", p3: "le kit « accro de la pizza » (une balance de précision, des caisses à pâtons et une spatule)", court: "le kit « accro de la pizza »\nbalance, caisses à pâtons, spatule" },
  },
};
