// Blog : boutons de thème au-dessus de la liste. Sans JavaScript, la liste complète reste affichée.
(function () {
  const THEMES = [['pate', 'Pâte'], ['ingredients', 'Ingrédients'], ['four', 'Four et cuisson'], ['ateliers', 'Ateliers et fêtes']];
  const barre = document.getElementById('blog-filtre');
  const liste = document.getElementById('blog-liste');
  const vide = document.getElementById('blog-filtre-vide');
  if (!barre || !liste) return;
  const cartes = [...liste.children];
  const compte = (t) => cartes.filter((c) => !t || c.dataset.theme === t).length;
  const boutons = [['', 'Tous'], ...THEMES].filter(([t]) => compte(t) > 0).map(([t, nom]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'blog-filtre__bouton';
    b.dataset.theme = t;
    const n = compte(t);
    const titre = document.createElement('span');
    titre.textContent = nom;
    const nb = document.createElement('small');
    nb.textContent = `${n} article${n > 1 ? 's' : ''}`;
    b.append(titre, nb);
    b.addEventListener('click', () => choisir(t));
    barre.appendChild(b);
    return b;
  });
  function choisir(t) {
    cartes.forEach((c) => { c.hidden = !!t && c.dataset.theme !== t; });
    boutons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.theme === t)));
    vide.hidden = cartes.some((c) => !c.hidden);
    history.replaceState(null, '', t ? `#${t}` : location.pathname);
  }
  barre.hidden = false;
  choisir(THEMES.some(([t]) => t === location.hash.slice(1)) ? location.hash.slice(1) : '');
})();
