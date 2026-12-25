// Page « Préparer mon atelier » : estimation en direct, adresse avec suggestions,
// distance par la route et frais de déplacement. Services publics de la Géoplateforme (IGN),
// sans clé ni cookie. Si le calcul échoue, le formulaire s'envoie quand même.
(() => {
  const form = document.getElementById('prep');
  if (!form) return;

  const cfg = form.dataset;
  const P = {
    bases: Number(cfg.bases),
    initiation: Number(cfg.initiation),
    min: Number(cfg.min),
    max: Number(cfg.max),
    maxPossible: Number(cfg.maxPossible),
    rayon: Number(cfg.rayon),
    tarifKm: Number(cfg.tarifKm),
    acompte: Number(cfg.acompte) / 100,
    hoteSeuil: Number(cfg.hoteSeuil),
    hote2: Number(cfg.hoteDeux),
    hote3: Number(cfg.hoteTrois),
  };
  const [oLon, oLat] = cfg.origine.split(',').map(Number);
  const API = 'https://data.geopf.fr';

  const $ = (id) => document.getElementById(id);
  const eur = (n) => n.toLocaleString('fr-FR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + '\u00a0€';
  const nbInput = $('p-nb');
  const lieu = $('p-lieu');
  const suggest = $('p-suggest');
  const kmLine = $('p-km');

  // Déplacement : null = pas encore calculé ; sinon { km, frais, approx }
  let trajet = null;

  const formuleKey = () => {
    const r = form.querySelector('input[name="formule"]:checked');
    return r ? r.dataset.key : 'initiation';
  };
  const nb = () => Math.max(1, Math.round(Number(nbInput.value) || 0));

  function update() {
    const key = formuleKey();
    const n = nb();
    const isAtelier = key === 'bases' || key === 'initiation';

    $('p-structure-row').hidden = form.querySelector('input[name="vous_etes"]:checked')?.value === 'Particulier';
    $('p-adresse-devis-row').hidden = $('p-meme').checked;
    $('p-bases-row').hidden = key !== 'bases';
    $('p-hote-row').hidden = !isAtelier;

    const hint = $('p-nb-hint');
    if (isAtelier) {
      hint.hidden = false;
      hint.classList.toggle('prep__hint--warn', n > P.maxPossible);
      hint.textContent = n > P.maxPossible
        ? `Au-delà de ${P.maxPossible} personnes, une pizza party convient mieux qu'un atelier ; nous pourrons en parler ensemble.`
        : `Un atelier réunit de ${P.min} à ${P.maxPossible} personnes. Il est facturé au minimum pour ${P.min} personnes, y compris pour un groupe de 2 ou 3.`;
    } else {
      hint.hidden = true;
    }

    const frais = trajet ? trajet.frais : 0;
    let base = null;
    let label = '';
    let hoteOffre = null;
    let baseAffichee = null;
    if (isAtelier) {
      const pu = key === 'bases' ? P.bases : P.initiation;
      // Hôte offert : il compte dans le nombre de personnes ; sa place n'est pas facturée dès P.hoteSeuil participants payants.
      const hote = $('p-hote').checked && n - 1 >= P.hoteSeuil;
      const payants = hote ? n - 1 : n;
      const factures = Math.max(payants, P.min);
      base = factures * pu;
      hoteOffre = hote ? { pu, payants } : null;
      baseAffichee = hote ? base + pu : base; // avec la place de l'hôte, avant la remise
      label = `${key === 'bases' ? 'Bases de la pizza maison' : 'Initiation à la pizza napolitaine'} · ${hote ? factures + 1 : factures}\u00a0×\u00a0${eur(pu)}`
        + (n < P.min ? ` (tarif de ${P.min} personnes)` : '');
    } else if (key === 'pizza-party') {
      label = `Pizza party · ${n} personnes`;
    } else {
      label = 'Atelier sur mesure';
    }

    $('p-l-formule').textContent = label;
    $('p-v-formule').textContent = base !== null ? eur(baseAffichee)
      : 'sur devis';

    $('p-v-km').textContent = !trajet ? `inclus jusqu'à ${P.rayon} km`
      : trajet.frais === 0 ? 'inclus' : eur(trajet.frais);

    let total = '';
    if (base !== null) total = eur(base + frais);
    else total = 'sur devis';
    $('p-v-total').textContent = total;

    // Acompte calculé après la remise de Noël sur l'Initiation (décision de Pierre, 16 nov. 2026)
    const noelEl = $('p-noel');
    const remisePct = noelEl && key === 'initiation' ? Number(noelEl.dataset.remise) : 0;
    const acompteBase = base !== null ? base * (1 - remisePct / 100) + frais : null;
    $('p-v-acompte').textContent = acompteBase === null ? 'sur devis'
      : eur(Math.round(acompteBase * P.acompte * 100) / 100);

    // Offre « hôte » : lignes d'information, le total tient déjà compte de la place offerte.
    const hl = $('p-hote-ligne');
    hl.hidden = !hoteOffre;
    form.querySelectorAll('.js-cadeau').forEach((r) => r.remove());
    $('p-h-hote').value = '';
    if (hoteOffre) {
      const suf = key === 'bases' ? 'Bases' : 'Initiation';
      $('p-v-hote').textContent = `\u2212${eur(hoteOffre.pu)}`;
      let cadeau = '';
      if (hoteOffre.payants >= P.hote3) cadeau = cfg[`cadeaux${suf}`];
      else if (hoteOffre.payants >= P.hote2) cadeau = cfg[`cadeau2${suf}`];
      const palier = hoteOffre.payants >= P.hote3 ? 'p3' : hoteOffre.payants >= P.hote2 ? 'p2' : '';
      const lignes = palier ? JSON.parse(cfg.lignes)[suf.toLowerCase()][palier] : [];
      if (lignes.length) {
        const total = form.querySelector('.prep__total');
        const ligne = (cls, t, d) => {
          const row = document.createElement('div');
          row.className = `${cls} js-cadeau`;
          const dt = document.createElement('dt');
          dt.textContent = t;
          row.appendChild(dt);
          if (d) { const dd = document.createElement('dd'); dd.textContent = d; row.appendChild(dd); }
          total.before(row);
        };
        ligne('prep__hote', lignes.length > 1 ? 'Cadeaux pour l\'hôte' : 'Cadeau pour l\'hôte');
        lignes.forEach((l) => ligne('prep__cadeau', l.t, l.d));
      }
      $('p-h-hote').value = `Place de l'hôte offerte (${hoteOffre.payants} payants)` + (cadeau ? `, cadeau : ${cadeau.replace('\n', ' : ')}` : '');
    }

    $('p-h-km').value = trajet ? `${trajet.km.toFixed(1)}${trajet.approx ? ' (à vol d\'oiseau x1,3)' : ''}` : '';
    $('p-h-frais').value = trajet ? String(trajet.frais) : '';
    $('p-h-total').value = total;

    // Offre de Noël (bloc présent seulement pendant l'offre) : une ligne d'information, le total reste le même.
    const noel = $('p-noel');
    if (noel) {
      const remise = Number(noel.dataset.remise);
      const txt = key === 'bases' ? "Pierre à pizza offerte à l'hôte"
        : key === 'initiation' ? `Remise de ${remise}\u00a0%, soit -${eur(Math.round(base * remise) / 100)}, déduite sur le devis`
        : '';
      noel.hidden = !txt;
      $('p-v-noel').textContent = txt;
      $('p-h-noel').value = txt;
    }
  }

  // Préremplissage avec ?atelier=bases|initiation|pizza-party|autre (mêmes valeurs que /contact)
  const wanted = new URLSearchParams(window.location.search).get('atelier');
  if (wanted) {
    const r = form.querySelector(`input[name="formule"][data-key="${CSS.escape(wanted)}"]`)
      || form.querySelector('input[name="formule"][data-key="autre"]');
    r.checked = true;
  }

  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.querySelectorAll('[data-step]').forEach((b) => {
    b.addEventListener('click', () => {
      nbInput.value = Math.max(1, nb() + Number(b.dataset.step));
      update();
    });
  });

  // ---------- Adresse et distance ----------
  const fraisPour = (km) => (km <= P.rayon ? 0 : Math.ceil((km - P.rayon) * 2 * P.tarifKm));
  const vol = (lon, lat) => {
    const R = 6371;
    const rad = (d) => (d * Math.PI) / 180;
    const dLat = rad(lat - oLat);
    const dLon = rad(lon - oLon);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(oLat)) * Math.cos(rad(lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  };

  let calcId = 0;
  async function calculer(lon, lat, label) {
    const id = ++calcId;
    kmLine.classList.remove('prep__hint--warn');
    kmLine.textContent = 'Calcul de la distance…';
    let km;
    let approx = false;
    try {
      const url = `${API}/navigation/itineraire?resource=bdtopo-osrm&profile=car&optimization=fastest`
        + `&start=${oLon},${oLat}&end=${lon},${lat}&distanceUnit=kilometer&getSteps=false&geometryFormat=geojson`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      km = Number(data.distance);
      if (!Number.isFinite(km)) throw new Error('distance');
    } catch (e) {
      km = vol(lon, lat) * 1.3;
      approx = true;
    }
    if (id !== calcId) return;
    trajet = { km, frais: fraisPour(km), approx };
    const kmTxt = `${approx ? 'environ ' : ''}${Math.round(km)} km par la route depuis Lyon 9e`;
    kmLine.textContent = trajet.frais === 0
      ? `${label} : ${kmTxt}. Le déplacement est inclus.`
      : `${label} : ${kmTxt}. Au-delà des ${P.rayon} km inclus, ${Math.round(km - P.rayon)} km × 2 (aller et retour) à ${eur(P.tarifKm)} le km, soit ${eur(trajet.frais)}, hors péages éventuels.`;
    update();
  }

  function fermer() {
    suggest.hidden = true;
    suggest.textContent = '';
    lieu.setAttribute('aria-expanded', 'false');
  }

  let timer;
  let ctrl;
  lieu.setAttribute('aria-expanded', 'false');
  lieu.addEventListener('input', () => {
    trajet = null;
    update();
    kmLine.textContent = `Le déplacement est inclus jusqu'à ${P.rayon} km de Lyon 9e. Au-delà, ses frais figurent sur le devis.`;
    clearTimeout(timer);
    const q = lieu.value.trim();
    if (q.length < 4) { fermer(); return; }
    timer = setTimeout(async () => {
      try {
        ctrl?.abort();
        ctrl = new AbortController();
        const res = await fetch(`${API}/geocodage/search?q=${encodeURIComponent(q)}&autocomplete=1&limit=5&index=address`, { signal: ctrl.signal });
        if (!res.ok) throw new Error(res.status);
        const data = await res.json();
        const feats = (data.features || []).filter((f) => f.geometry && f.properties);
        suggest.textContent = '';
        if (!feats.length) { fermer(); return; }
        feats.forEach((f) => {
          const li = document.createElement('li');
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = f.properties.label;
          b.addEventListener('click', () => {
            lieu.value = f.properties.label;
            fermer();
            const [lon, lat] = f.geometry.coordinates;
            calculer(lon, lat, f.properties.city || f.properties.label);
            lieu.focus();
          });
          li.appendChild(b);
          suggest.appendChild(li);
        });
        suggest.hidden = false;
        lieu.setAttribute('aria-expanded', 'true');
      } catch (e) {
        if (e.name !== 'AbortError') fermer();
      }
    }, 250);
  });

  // Adresse tapée sans choisir de suggestion : on prend la meilleure correspondance
  lieu.addEventListener('change', () => {
    setTimeout(async () => {
      if (trajet || !suggest.hidden) return;
      const q = lieu.value.trim();
      if (q.length < 4) return;
      try {
        const res = await fetch(`${API}/geocodage/search?q=${encodeURIComponent(q)}&limit=1&index=address`);
        const data = await res.json();
        const f = (data.features || [])[0];
        if (!f) throw new Error('aucune');
        const [lon, lat] = f.geometry.coordinates;
        calculer(lon, lat, f.properties.label);
      } catch (e) {
        kmLine.classList.add('prep__hint--warn');
        kmLine.textContent = "Je n'ai pas reconnu cette adresse ; je calculerai moi-même le déplacement pour le devis.";
      }
    }, 300);
  });

  lieu.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') fermer();
    if (e.key === 'ArrowDown' && !suggest.hidden) {
      e.preventDefault();
      suggest.querySelector('button')?.focus();
    }
  });
  suggest.addEventListener('keydown', (e) => {
    const items = [...suggest.querySelectorAll('button')];
    const i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[Math.min(i + 1, items.length - 1)]?.focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); (i <= 0 ? lieu : items[i - 1]).focus(); }
    if (e.key === 'Escape') { fermer(); lieu.focus(); }
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.prep__address')) fermer();
  });

  // Copie locale, envoi avec nouvel essai, export et bandeau rouge : form-sauvegarde.js (chargé avant ce fichier).
  // Le lien WhatsApp reprend les réponses principales à chaque saisie.
  const wa = $('p-wa');
  const majWhatsApp = () => {
    const r = Object.fromEntries(new FormData(form));
    const lignes = ["Bonjour, voici mon estimation depuis makanpizza.com :"];
    if (r.formule) lignes.push(`Formule : ${r.formule}`);
    if (r.nombre_de_personnes) lignes.push(`Personnes : ${r.nombre_de_personnes}`);
    if (r.adresse_atelier) lignes.push(`Lieu : ${r.adresse_atelier}`);
    if (r.estimation_totale) lignes.push(`Estimation : ${r.estimation_totale}`);
    wa.href = `${wa.href.split('?')[0]}?text=${encodeURIComponent(lignes.join('\n'))}`;
  };
  // À l'envoi : l'estimation affichée est gardée dans l'onglet pour la page de remerciement.
  form.addEventListener('submit', () => {
    const lignes = [...form.querySelectorAll('.prep__lines > div:not([hidden])')].map((d) => [
      d.className.replace('js-cadeau', '').trim(),
      d.querySelector('dt').textContent.trim(),
      (d.querySelector('dd')?.textContent || '').trim(),
    ]);
    try { sessionStorage.setItem('estimation-recap', JSON.stringify({ lignes })); } catch (e) { /* sans importance */ }
  });
  form.addEventListener('input', majWhatsApp);
  form.addEventListener('change', majWhatsApp);
  update();
  majWhatsApp();
})();
