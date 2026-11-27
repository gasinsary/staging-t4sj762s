// Vérifie la fiche Jekyll de PICSHOP sans Ruby : en-tête YAML, images, lien de service.
// Dépendances externes au dépôt (NODE_PATH) : js-yaml, sharp, liquidjs.
const fs = require('fs'); const path = require('path'); const assert = require('node:assert/strict');
const YAML = require('js-yaml'); const sharp = require('sharp'); const { Liquid } = require('liquidjs');
const root = path.resolve(__dirname, '../..');
(async () => {
  const slug = 'boutique-en-ligne-mockups-picshop';
  const source = fs.readFileSync(path.join(root, '_projets', slug + '.md'), 'utf8');
  const page = YAML.load(source.split(/^---\s*$/m)[1]);
  for (const champ of ['title', 'titre_court', 'titre_seo', 'description', 'intro', 'date_projet', 'contexte', 'resultat', 'appel', 'service_url', 'service_libelle', 'alt'])
    assert.ok(page[champ], champ);
  assert.equal(page.studio, true); assert.equal(page.concept, undefined);
  assert.equal(page.published, true); assert.equal(page.sitemap, true);
  assert.equal(page.categorie, 'web'); assert.equal(page.badge, 'Sites & applications');
  assert.equal(page.date_projet, 'Mai 2025'); assert.equal(page.etapes.length, 4);
  assert.ok(page.description.includes('Antananarivo, Madagascar'));
  assert.ok(page.description.length <= 160, 'description de ' + page.description.length + ' caractères');
  assert.ok(!/agence de|notre agence/i.test(source), 'Gas\'in Sary n\'est pas une agence');
  const categories = YAML.load(fs.readFileSync(path.join(root, '_data/categories.yml'), 'utf8'));
  assert.ok(categories[page.categorie], 'catégorie connue');
  const fichiers = [page.image, ...page.galerie.map(i => { assert.ok(i.alt, 'alt ' + i.image); return i.image; })];
  for (const f of [...fichiers, page.image_partage]) {
    const p = path.join(root, f); assert.ok(fs.existsSync(p), f);
    const m = await sharp(p).metadata();
    assert.equal(m.width, 1024, f); assert.equal(m.height, 683, f);
    assert.equal(m.format, f.endsWith('.jpg') ? 'jpeg' : 'webp', f);
    assert.ok(fs.statSync(p).size < 150000, f + ' trop lourd');
  }
  assert.ok(fs.existsSync(path.join(root, page.service_url, 'index.html')));
  const modele = fs.readFileSync(path.join(root, '_layouts/projet.html'), 'utf8');
  const bloc = modele.match(/\{%- if page\.service_url and page\.service_libelle %\}[\s\S]*?\{%- endif %\}/)[0];
  for (const base of ['', '/staging-t4sj762s']) {
    const moteur = new Liquid(); moteur.registerFilter('relative_url', u => base + u);
    assert.ok((await moteur.parseAndRender(bloc, { page })).includes('href="' + base + '/creation-site-web/"'));
  }
  const service = fs.readFileSync(path.join(root, 'creation-site-web/index.html'), 'utf8');
  assert.ok(service.includes('"slug", "' + slug + '"'), 'carte sur la page de service');
  console.log(`Fiche YAML valide (projet du studio, Mai 2025, catégorie web, 4 étapes) ; ${fichiers.length + 1} images 1024 × 683 sous 150 Ko ; lien de service correct en production et sous le dossier de test ; carte ajoutée à /creation-site-web/.`);
})().catch(e => { console.error(e); process.exit(1); });
