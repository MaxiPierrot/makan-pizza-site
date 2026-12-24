/* Calculateur de pâte : relie le formulaire au module Pate (pate.js).
   Les réglages sont recopiés dans l'adresse après # (n, p, h, t, l, f, hy, s, e, o) : un lien partagé redonne la même recette. */
(function () {
  "use strict";
  const form = document.getElementById("calc");
  if (!form || !window.Pate) return;
  const $ = (id) => document.getElementById(id);
  const repas = $("c-repas");
  const sortiePate = $("c-pate");
  // La pâte se déduit du repas : on l'affiche en phrase, pas dans un champ.
  const pate = { set value(v) { sortiePate.textContent = quand(new Date(v)); } };
  const HEURE = 3600e3;

  const nf = (v, d) => v.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
  // Valeur d'un <input type="datetime-local"> en heure locale
  const versChamp = (date) => {
    const z = new Date(date.getTime() - date.getTimezoneOffset() * 60e3);
    return z.toISOString().slice(0, 16);
  };
  const lireChamp = (input) => (input.value ? new Date(input.value) : null);
  const jour = (d) => new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" }).format(d);
  const heure = (d) => `${d.getHours()} h${d.getMinutes() ? " " + String(d.getMinutes()).padStart(2, "0") : ""}`;
  const quand = (d) => `${jour(d)}, ${heure(d)}`;
  const duree = (h) => {
    const r = Math.round(h * 2) / 2;
    return `${Math.floor(r)} h${r % 1 ? " 30" : ""}`;
  };

  function heuresChoisies() {
    // Mode débutant : trois durées (3 h, 8 h, 24 h) ; l'heure de la pâte s'en déduit, elle ne se saisit pas.
    // shortcut: durée libre, 3 à 72 h, dans le futur mode avancé (le module Pate la gère déjà).
    const choisi = [...form.elements.h].find((x) => x.checked);
    return choisi ? Number(choisi.value) : 24;
  }

  function lireReglages() {
    const val = (name) => form.elements[name].value;
    return {
      pizzas: Number($("c-n").value),
      paton: Number($("c-p").value),
      heures: heuresChoisies(),
      temperature: Number($("c-t").value),
      levure: val("l"),
      hydratation: Number($("c-hy").value),
      sel: Number(String($("c-s").value).replace(",", ".")),
      huile: $("c-o").checked ? Number(String($("c-op").value).replace(",", ".")) || 2 : 0,
    };
  }

  function planning(res, debut) {
    const e = res.etapes, h = res.reglages.heures, fin = new Date(debut.getTime() + h * HEURE);
    const a = (heures) => new Date(debut.getTime() + heures * HEURE);
    const huile = res.reglages.huile > 0 ? ` Ajoutez les ${nf(res.huile, 0)} g d'huile d'olive en fin de pétrissage, quand la pâte est lisse.` : "";
    const lignes = [[debut, "Pétrissez la pâte 15 à 20 minutes, puis laissez-la reposer en boule, couverte." + huile]];
    if (e.froid) {
      lignes.push([a(e.entreeFrigo), "Formez les pâtons et mettez-les au réfrigérateur, dans une boîte fermée."]);
      lignes.push([a(e.sortieFrigo), "Sortez les pâtons du réfrigérateur et laissez-les à température ambiante, toujours couverts."]);
    } else {
      lignes.push([a(e.boulage), "Formez les pâtons et laissez-les lever, couverts, à température ambiante."]);
    }
    lignes.push([a(h - 1), "Allumez le four à sa température maximale, avec la pierre ou la plaque à l'intérieur."]);
    lignes.push([fin, "Étalez à la main, garnissez, enfournez."]);
    return lignes;
  }

  let ecrireAdresse = /=/.test(location.hash); // un lien vers une question (#express) reste intact jusqu'au premier réglage

  function affiche() {
    const reg = lireReglages();
    const res = Pate.calcule(reg);
    if (String(res.reglages.pizzas) !== $("c-n").value) $("c-n").value = res.reglages.pizzas;
    $("r-farine").textContent = `${nf(res.farine, 0)} g`;
    $("r-eau").textContent = `${nf(res.eau, 0)} g`;
    $("r-sel").textContent = `${nf(res.sel, 0)} g`;
    $("r-levure-label").textContent = { fraiche: "Levure fraîche", instantanee: "Levure sèche en sachet", active: "Levure sèche active" }[res.reglages.levure];
    $("r-levure").textContent = `${nf(res.levure, 1)} g`;
    // Huile d'olive : facultative, avec un message selon la durée
    $("c-o-dose").hidden = !$("c-o").checked;
    $("r-huile-ligne").hidden = !$("c-o").checked;
    $("r-huile").textContent = `${nf(res.huile, 0)} g`;
    $("c-o-hint").textContent = (reg.heures >= 16
      ? "Avec une pâte de 24 heures, l'huile est facultative : la fermentation longue rend déjà la pâte souple."
      : reg.heures <= 3 ? "Utile avec une pâte rapide : elle aide à garder une pâte souple." : "Utile surtout avec un four de maison, dont la cuisson est plus longue.")
      + " Avec un four à 500 °C, elle n'apporte presque rien.";
    // Température de l'eau : un conseil affiché, sans effet sur la dose de levure (la formule suit la pièce)
    const eauT = Math.round(Math.min(40, Math.max(4, Number($("c-e").value) || 22)));
    $("r-eau-t").textContent = eauT;

    const h = reg.heures;
    const msg = $("c-duree");
    msg.classList.toggle("prep__hint--warn", !(h >= 3 && h <= 72));
    if (!(h >= 3)) msg.textContent = "Il faut au moins 3 heures entre le pétrissage et le repas : la recette affichée est celle de 3 h.";
    else if (h > 72) msg.textContent = "Au-delà de 72 heures, la pâte s'épuise : la recette affichée est celle de 72 h.";
    else if (res.etapes.froid) msg.textContent = `Pâte préparée ${duree(h)} avant le repas, dont ${duree(res.etapes.heuresFrigo)} au réfrigérateur. Le froid ralentit la levure : il en faut donc à peu près autant que pour une pâte de quelques heures.`;
    else msg.textContent = `Pâte préparée ${duree(h)} avant le repas, sans passage au réfrigérateur.`;
    if (h < 5 && eauT < 28) msg.textContent += " Pour une pâte aussi courte, prenez une eau tiède, vers 30 °C : elle lèvera plus vite.";

    const n = res.reglages.pizzas;
    const contexte = `Pour ${n} pizza${n > 1 ? "s" : ""} de ${res.reglages.paton} g, pâte préparée ${duree(res.reglages.heures)} avant le repas.`;
    $("r-contexte").textContent = contexte;

    const r = lireChamp(repas);
    const passe = $("c-passe");
    passe.hidden = true;
    $("r-plan").hidden = !r;
    if (r) {
      const debut = new Date(r.getTime() - res.reglages.heures * HEURE);
      if (debut < Date.now() - 15 * 60e3) {
        passe.hidden = false;
        passe.textContent = `Pour cette durée, il aurait fallu commencer la pâte ${quand(debut)}. Repoussez l'heure du repas ou choisissez une pâte plus courte.`;
      }
      $("r-plan").innerHTML = "";
      for (const [d, texte] of planning(res, debut)) {
        const li = document.createElement("li");
        const b = document.createElement("strong");
        b.textContent = quand(d);
        li.append(b, " " + texte);
        $("r-plan").append(li);
      }
    }
    for (const radio of form.elements.h) radio.checked = Math.abs(Number(radio.value) - h) < 0.01;

    const p = res.reglages;
    if (ecrireAdresse) history.replaceState(null, "", `#n=${p.pizzas}&p=${p.paton}&h=${Math.round(h * 4) / 4}&t=${p.temperature}&l=${p.levure}&hy=${p.hydratation}&s=${p.sel}&e=${eauT}${p.huile ? `&o=${p.huile}` : ""}`);
  }

  // Réglages lus dans l'adresse
  const q = new URLSearchParams(location.hash.slice(1));
  // Une valeur absente d'un menu le viderait (puis 0, puis la borne minimale) : on l'ignore
  const set = (id, key) => {
    const el = $(id), v = q.get(key);
    if (v !== null && (el.tagName !== "SELECT" || [...el.options].some((o) => o.value === v))) el.value = v;
  };
  set("c-n", "n"); set("c-p", "p"); set("c-t", "t"); set("c-hy", "hy"); set("c-s", "s"); set("c-e", "e");
  if (q.get("o") !== null && Number(q.get("o")) > 0) { $("c-o").checked = true; $("c-op").value = q.get("o"); }
  const l = [...form.elements.l].find((radio) => radio.value === q.get("l"));
  if (l) l.checked = true;

  // Repas par défaut : demain à 20 h
  const r0 = new Date();
  r0.setDate(r0.getDate() + 1);
  r0.setHours(20, 0, 0, 0);
  repas.value = versChamp(r0);
  const h0 = [3, 8, 24].includes(Number(q.get("h"))) ? Number(q.get("h")) : 24;
  pate.value = versChamp(new Date(r0.getTime() - h0 * HEURE));

  form.addEventListener("submit", (ev) => ev.preventDefault());
  form.addEventListener("input", (ev) => {
    ecrireAdresse = true;
    if (ev.target.name === "h") {
      const r = lireChamp(repas);
      if (r) pate.value = versChamp(new Date(r.getTime() - Number(ev.target.value) * HEURE));
    } else if (ev.target === repas) {
      // Le repas bouge : la pâte garde le même écart
      const choisi = [...form.elements.h].find((x) => x.checked);
      const r = lireChamp(repas);
      if (r && choisi) pate.value = versChamp(new Date(r.getTime() - Number(choisi.value) * HEURE));
    }
    affiche();
  });
  form.addEventListener("change", affiche);
  form.querySelectorAll(".prep__step").forEach((b) =>
    b.addEventListener("click", () => {
      const n = $(b.dataset.cible || "c-n");
      if (n.tagName === "SELECT") n.selectedIndex = Math.min(n.options.length - 1, Math.max(0, n.selectedIndex + Number(b.dataset.step)));
      else n.value = Math.min(Number(n.max), Math.max(Number(n.min), Number(n.value) + Number(b.dataset.step)));
      ecrireAdresse = true;
      affiche();
    })
  );
  $("c-print").addEventListener("click", () => window.print());
  // Partage natif sur téléphone ; sinon, le lien (avec les réglages) est copié
  $("c-share").addEventListener("click", async () => {
    ecrireAdresse = true;
    affiche(); // l'adresse partagée porte les réglages
    const data = { title: "Ma recette de pâte à pizza, calculée sur makanpizza.com", text: `${$("r-contexte").textContent} ${$("r-farine").textContent} de farine, ${$("r-eau").textContent} d'eau, ${$("r-sel").textContent} de sel, ${$("r-levure").textContent} de ${$("r-levure-label").textContent.toLowerCase()}.`, url: location.href };
    try {
      if (navigator.share) return await navigator.share(data);
      await navigator.clipboard.writeText(location.href);
      $("c-share-ok").textContent = "Lien copié : collez-le dans un message.";
    } catch (e) {
      if (e.name !== "AbortError") $("c-share-ok").textContent = "Copiez l'adresse de la page : elle contient vos réglages.";
    }
  });
  affiche();
})();
