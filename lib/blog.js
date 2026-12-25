// Règles de publication du blog.
// Un article n'apparaît que si sa date est passée ET validé: true.
// En mode aperçu (BLOG_PREVIEW=1, jamais sur Netlify), les brouillons sont
// construits aussi, marqués « brouillon », en noindex et hors sitemap.
const PREVIEW = process.env.BLOG_PREVIEW === "1";

const isValidated = (data) => data["validé"] === true;
const isDue = (data, now = new Date()) => new Date(data.date) <= now;
const isPublished = (data, now) => isValidated(data) && isDue(data, now);
const isVisible = (data) => PREVIEW || isPublished(data);

// Lien vers un article pas encore sorti : du texte simple, ou rien s'il était seul dans une puce de liste.
function retirerLiensNonSortis(html, sortis) {
  const lien = (slug) => /^[a-z0-9-]+$/.test(slug) && !sortis.has(slug);
  return html
    .replace(/<li>\s*<a href="\/blog\/([^"#\/]+)\/?(?:#[^"]*)?"[^>]*>[^<]*<\/a>\s*<\/li>/g, (m, slug) => (lien(slug) ? "" : m))
    .replace(/<a href="\/blog\/([^"#/]+)\/?(?:#[^"]*)?"[^>]*>([\s\S]*?)<\/a>/g, (m, slug, texte) => (lien(slug) ? texte : m));
}

module.exports = { PREVIEW, isValidated, isDue, isPublished, isVisible, retirerLiensNonSortis };
