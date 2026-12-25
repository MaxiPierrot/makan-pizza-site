// Liens vers les articles pas encore sortis : texte simple, puce retirée, liens des articles sortis intacts.
const assert = require('node:assert');
const { retirerLiensNonSortis } = require('../lib/blog');

const sortis = new Set(['sorti']);
const r = (html) => retirerLiensNonSortis(html, sortis);
assert.strictEqual(r('<a href="/blog/sorti">A</a>'), '<a href="/blog/sorti">A</a>');
assert.strictEqual(r('<p>Voir <a href="/blog/futur" class="x">B</a>.</p>'), '<p>Voir B.</p>');
assert.strictEqual(r('<ul><li><a href="/blog/futur">B</a></li><li><a href="/blog/sorti">A</a></li></ul>'), '<ul><li><a href="/blog/sorti">A</a></li></ul>');
assert.strictEqual(r('<a href="/blog/futur#suite"><img src="x.webp"><h3>T</h3></a>'), '<img src="x.webp"><h3>T</h3>');
assert.strictEqual(r('<a href="/blog">Tous</a><a href="/blog/">Blog</a>'), '<a href="/blog">Tous</a><a href="/blog/">Blog</a>');
console.log('liens des articles non sortis : contrôles passés.');
