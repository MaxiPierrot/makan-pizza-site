// Page de remerciement : récapitulatif de l'estimation saisie sur « Estimer mon tarif » (copie gardée dans l'onglet, sans cookie).
(() => {
  const bloc = document.getElementById('recap');
  if (!bloc) return;
  let r;
  try { r = JSON.parse(sessionStorage.getItem('estimation-recap')); } catch (e) { return; }
  if (!r || !r.lignes || !r.lignes.length) return;
  const dl = document.getElementById('recap-lignes');
  r.lignes.forEach(([cls, dt, dd]) => {
    const row = document.createElement('div');
    if (cls) row.className = cls;
    const t = document.createElement('dt'); t.textContent = dt; row.appendChild(t);
    if (dd) { const d = document.createElement('dd'); d.textContent = dd; row.appendChild(d); }
    dl.appendChild(row);
  });
  const texte = ['Bonjour, voici mon estimation depuis makanpizza.com :']
    .concat(r.lignes.map(([, dt, dd]) => (dd ? `${dt} : ${dd.replace(/\n/g, ' ')}` : dt)));
  const wa = document.getElementById('recap-wa');
  wa.href = `${bloc.dataset.wa}?text=${encodeURIComponent(texte.join('\n'))}`;
  bloc.hidden = false;
})();
