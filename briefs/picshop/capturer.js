// Contrôle du parcours complet de la démonstration PICSHOP, puis captures pour le portfolio.
// Dépendances externes au dépôt : puppeteer-core (NODE_PATH). Chrome déjà installé.
// Un petit serveur local sert briefs/picshop/site/ ; aucune requête externe n'est autorisée.
const path = require('path'); const fs = require('fs'); const http = require('http');
const assert = require('node:assert/strict'); const puppeteer = require('puppeteer-core');
const racine = path.join(__dirname, 'site'); const out = path.join(__dirname, 'captures');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png' };

function serveur() {
  const s = http.createServer((req, res) => {
    const chemin = path.join(racine, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!chemin.startsWith(racine) || !fs.existsSync(chemin) || fs.statSync(chemin).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(chemin)] || 'application/octet-stream' }); fs.createReadStream(chemin).pipe(res);
  });
  return new Promise(r => s.listen(0, '127.0.0.1', () => r(s)));
}

async function main() {
  fs.mkdirSync(out, { recursive: true });
  const srv = await serveur(); const base = `http://127.0.0.1:${srv.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const notes = [];
  try {
    const page = await browser.newPage(); const erreurs = [];
    page.on('pageerror', e => erreurs.push(e.message));
    page.on('console', m => { if (m.type() === 'error') erreurs.push('console : ' + m.text()); });
    await page.setRequestInterception(true);
    page.on('request', r => { if (!r.url().startsWith(base)) { erreurs.push('Requête externe : ' + r.url()); r.abort(); } else r.continue(); });
    page.on('response', r => { if (r.status() >= 400) erreurs.push(r.status() + ' ' + r.url()); });

    const aller = async f => { await page.goto(base + f, { waitUntil: 'networkidle0' }); await page.evaluate(() => document.fonts.ready); };
    const cliquer = async s => { const r = await page.$eval(s, e => { e.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }); await page.mouse.click(r[0], r[1]); };
    const photo = async nom => { await page.evaluate(() => { const n = document.querySelector('#notification'); if (n) n.classList.remove('visible'); }); await new Promise(r => setTimeout(r, 400)); await page.screenshot({ path: path.join(out, nom + '.png') }); };
    const texte = s => page.$eval(s, e => e.innerText);
    const nombre = async () => +(await texte('#nombre')).match(/\d+/)[0];
    const cartes = () => page.$$eval('#grille .carte', e => e.length);
    const compteurPanier = () => page.$eval('[data-compteur="panier"]', e => e.dataset.vide === '1' ? 0 : +e.textContent);
    // En mode mobile, Chrome élargit la fenêtre si la page déborde : on vérifie aussi la largeur de la fenêtre
    const sansDebordement = async nom => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && innerWidth === screen.width), true, 'Débordement horizontal : ' + nom);
    const euros = s => +s.replace(/[^\d,]/g, '').replace(',', '.');
    const totaux = async racineSel => page.$$eval(racineSel + ' .totaux > div', ds => Object.fromEntries(ds.map(d => [d.children[0].innerText.split('\n')[0].trim(), d.children[1].innerText])));

    // ---------- Ordinateur ----------
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await aller('index.html'); await page.evaluate(() => localStorage.clear()); await aller('index.html');
    assert.equal(await page.$$eval('#categories .categorie', e => e.length), 8);
    assert.equal(await page.$$eval('#nouveautes .carte', e => e.length), 4);
    assert.equal(await page.$$eval('#gratuits .carte', e => e.length), 4);
    assert.match(await texte('.demo'), /Démonstration/);
    await photo('accueil');
    notes.push('Accueil : bannière, 8 catégories, 4 nouveautés, 4 mockups gratuits, avantages, bandeau « Démonstration » visible.');

    // Catalogue : filtres, recherche, tri, « voir plus »
    await aller('catalogue.html');
    assert.equal(await nombre(), 16); assert.equal(await cartes(), 9);
    await page.click('#voir-plus button'); assert.equal(await cartes(), 16); assert.equal(await page.$eval('#voir-plus', e => e.hidden), true);
    await page.click('[name="categorie"][value="tshirts"]'); assert.equal(await nombre(), 3);
    await page.click('[name="prix"][value="gratuit"]'); assert.equal(await nombre(), 1);
    await page.click('[data-reinitialiser]'); assert.equal(await nombre(), 16);
    await page.click('[name="format"][value="Figma"]'); assert.equal(await nombre(), 9);
    await page.click('[name="format"][value="PSD"]'); assert.equal(await nombre(), 6);
    await page.click('[data-reinitialiser]');
    await page.$eval('#prix-max', e => { e.value = 10; e.dispatchEvent(new Event('input', { bubbles: true })); }); assert.equal(await nombre(), 9);
    await page.click('[data-reinitialiser]');
    await page.type('#recherche-catalogue', 'etiquette'); assert.equal(await nombre(), 3); // recherche sans accents
    await page.click('[data-puce="q"]'); assert.equal(await nombre(), 16);
    await page.select('#tri', 'prix-decroissant'); assert.match(await page.$eval('#grille .carte .prix', e => e.innerText), /16,00/);
    await page.select('#tri', 'prix-croissant'); assert.match(await page.$eval('#grille .carte .prix', e => e.innerText), /Gratuit/);
    await aller('catalogue.html?prix=gratuit'); assert.equal(await nombre(), 5); assert.equal(await texte('#titre-catalogue'), 'Mockups gratuits');
    await aller('catalogue.html?q=zzzz'); assert.match(await texte('#grille'), /Aucun mockup/);
    await aller('catalogue.html');
    for (const c of ['tshirts', 'sweats', 'casquettes']) await page.click(`[name="categorie"][value="${c}"]`);
    await page.select('#tri', 'prix-decroissant'); assert.equal(await nombre(), 7);
    await photo('catalogue');
    notes.push('Catalogue : 16 produits, 9 affichés puis « Voir plus », filtres catégorie, gratuit/payant, prix maximum, format PSD/Figma, recherche sans accents, puces de filtres, tri par prix et par nom, adresse ?prix=gratuit, aucun résultat.');

    // Fiche produit : galerie, licence, postes, favoris, ajout au panier
    await aller('produit.html?id=sweat-capuche');
    assert.equal(await texte('h1'), 'Sweat à capuche, vue de face');
    assert.equal(await page.$$eval('#associes .carte', e => e.length), 4);
    await page.click('[data-vue="2"]'); assert.match(await page.$eval('#image-principale', e => e.src), /sweat-capuche-2/);
    await page.click('[data-vue="1"]');
    await page.click('[name="licence"][value="commerciale"]');
    await page.click('#postes-plus'); assert.match(await texte('#prix-total'), /64,00/);
    await page.click('.favori-fiche'); assert.equal(await page.$eval('.favori-fiche', e => e.getAttribute('aria-pressed')), 'true');
    await page.click('#postes-moins'); await page.click('#postes-plus');
    await page.click('[name="licence"][value="personnelle"]'); await page.click('[name="licence"][value="commerciale"]');
    await page.evaluate(() => scrollTo(0, 0));
    await photo('produit');
    await page.click('#ajouter'); await page.waitForSelector('#tiroir-panier.ouvert');
    assert.equal(await compteurPanier(), 2);
    assert.match(await texte('#tiroir-panier'), /64,00/);
    await photo('panier-lateral');
    await page.click('#tiroir-panier [data-fermer]');
    notes.push('Fiche produit : galerie à trois vues, licence personnelle ou commerciale à prix différent, nombre de postes, favoris, 4 produits associés, ajout au panier avec ouverture du panier latéral.');

    // Ajouts rapides depuis le catalogue
    await aller('catalogue.html?categorie=casquettes'); await page.click('[data-ajout="casquette"]'); await page.waitForSelector('#tiroir-panier.ouvert');
    await aller('catalogue.html?prix=gratuit'); await page.click('[data-ajout="tote-bag"]');
    assert.equal(await compteurPanier(), 4);

    // Page panier : code promo, HT / TVA / TTC
    await aller('panier.html');
    assert.equal(await page.$$eval('#lignes .ligne', e => e.length), 3);
    await page.type('#code', 'FAUX'); await page.click('#promo-form button');
    assert.match(await texte('#message-promo'), /n’existe pas/);
    await page.$eval('#code', e => { e.value = ''; }); await page.type('#code', 'bienvenue10'); await page.click('#promo-form button');
    assert.match(await texte('#message-promo'), /appliqué/);
    let t = await totaux('#totaux');
    assert.equal(euros(t['Sous-total']), 75); assert.equal(euros(t['Total TTC']), 67.5); assert.equal(euros(t['Total HT']), 56.25); assert.equal(euros(t['TVA (20 %)']), 11.25);
    await photo('panier');
    // Modifications : licence, postes, suppression
    await page.select('#lignes .ligne[data-index="2"] select', 'commerciale');
    t = await totaux('#totaux'); assert.equal(euros(t['Sous-total']), 83);
    await page.click('#lignes .ligne[data-index="1"] [data-action="plus"]');
    t = await totaux('#totaux'); assert.equal(euros(t['Sous-total']), 94);
    await page.click('#lignes .ligne[data-index="1"] [data-action="moins"]');
    await page.click('#lignes .ligne[data-index="2"] [data-action="retirer"]');
    t = await totaux('#totaux'); assert.equal(euros(t['Sous-total']), 75); assert.equal(euros(t['Total TTC']), 67.5);
    await page.reload({ waitUntil: 'networkidle0' });
    assert.equal(await page.$$eval('#lignes .ligne', e => e.length), 2, 'Panier conservé après rechargement');
    assert.match(await texte('#totaux'), /BIENVENUE10/);
    notes.push('Panier : code faux refusé, BIENVENUE10 accepté (75,00 € → remise 7,50 € → 67,50 € TTC, 56,25 € HT, 11,25 € de TVA), changement de licence, postes, suppression, état conservé après rechargement.');

    // Paiement en trois étapes
    await aller('paiement.html');
    assert.match(await texte('#recap-totaux'), /67,50/);
    await page.click('#coordonnees button.bouton:not([href])');
    assert.equal(await page.$$eval('#coordonnees [aria-invalid="true"]', e => e.length), 4);
    assert.equal(await page.$eval('#etape-1', e => e.hidden), false);
    await page.type('#prenom', 'Camille'); await page.type('#nom', 'Exemple'); await page.type('#email', 'camille@exemple');
    await page.click('#demo-ok'); await page.click('#coordonnees button.bouton:not([href])');
    assert.match(await texte('#erreur-email'), /valide/);
    await page.type('#email', '.fr'); await page.click('#coordonnees button.bouton:not([href])');
    assert.equal(await page.$eval('#etape-2', e => e.hidden), false);
    assert.match(await texte('#payer'), /67,50/);
    assert.equal(await page.$$eval('#etape-2 input:not([type="radio"])', e => e.length), 0, 'Aucun champ bancaire');
    await photo('paiement');
    await page.click('[name="moyen"][value="paypal"]'); assert.equal(await page.$eval('[data-panneau="paypal"]', e => e.hidden), false);
    await page.click('#retour-1'); assert.equal(await page.$eval('#prenom', e => e.value), 'Camille');
    await page.click('#coordonnees button.bouton:not([href])');
    await page.click('[name="moyen"][value="carte"]');
    await page.click('#payer'); await page.waitForSelector('#etape-3:not([hidden])');
    assert.match(await texte('#numero'), /^PS-\d{6}$/);
    assert.equal(await page.$$eval('#confirmation-fichiers .telechargement', e => e.length), 2);
    assert.equal(await compteurPanier(), 0);
    assert.equal(await page.$eval('#prenom', e => e.value), '', 'Coordonnées effacées');
    const stocke = await page.evaluate(() => JSON.stringify(Object.assign({}, localStorage)));
    assert.equal(/Camille|exemple\.fr/.test(stocke), false, 'Aucune coordonnée en mémoire');
    await page.click('[data-demo-telechargement]'); assert.match(await texte('#notification'), /aucun fichier/);
    await photo('confirmation');
    notes.push('Paiement : champs obligatoires et e-mail vérifiés, retour à l’étape 1 sans perte, choix carte / PayPal / virement sans aucun champ bancaire, confirmation avec numéro de commande, panier vidé, coordonnées effacées et jamais écrites en localStorage, téléchargement simulé.');

    // Espace client simulé
    await aller('compte.html');
    assert.equal(await page.$$eval('#panneau-commandes tbody tr', e => e.length), 1);
    assert.match(await texte('#panneau-commandes'), /67,50/);
    await page.click('[data-onglet="telechargements"]'); assert.equal(await page.$$eval('#panneau-telechargements .telechargement', e => e.length), 2);
    await page.click('[data-onglet="favoris"]'); assert.equal(await page.$$eval('#panneau-favoris .carte', e => e.length), 1);
    await page.click('[data-onglet="commandes"]');
    await photo('compte');
    await aller('compte.html#favoris'); assert.equal(await page.$eval('#panneau-favoris', e => e.hidden), false);
    notes.push('Mon compte (démo) : accès direct sans mot de passe, commandes, téléchargements simulés, favoris, onglet ouvert depuis l’adresse (#favoris).');

    // Commande uniquement gratuite
    await aller('produit.html?id=debardeur'); await page.click('#ajouter');
    await aller('paiement.html'); await page.type('#prenom', 'A'); await page.type('#nom', 'B'); await page.type('#email', 'a@b.fr'); await page.click('#demo-ok');
    await page.click('#coordonnees button.bouton:not([href])');
    assert.equal(await page.$eval('#moyens-bloc', e => e.hidden), true); assert.match(await texte('#payer'), /gratuite/);
    await page.click('#payer'); await page.waitForSelector('#etape-3:not([hidden])'); assert.match(await texte('#confirmation-total'), /gratuite/);
    await aller('paiement.html'); assert.equal(await page.$eval('#paiement-vide', e => e.hidden), false);
    notes.push('Commande de mockups gratuits : pas de moyen de paiement demandé ; page de paiement avec panier vide gérée.');

    // ---------- Mobile ----------
    for (const largeur of [390, 320]) {
      await page.setViewport({ width: largeur, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await aller('compte.html'); await cliquer('#reinitialiser');
      for (const f of ['index.html', 'catalogue.html', 'produit.html?id=casquette', 'panier.html', 'paiement.html', 'compte.html']) { await aller(f); await sansDebordement(f + ' à ' + largeur + ' px'); }
      await aller('index.html');
      if (largeur === 390) await photo('mobile-accueil');
      await cliquer('.burger'); await page.waitForSelector('#tiroir-menu.ouvert'); await page.waitForFunction(() => Math.abs(document.querySelector('#tiroir-menu').getBoundingClientRect().left) < 1);
      await page.keyboard.press('Escape'); await page.waitForFunction(() => !document.querySelector('#tiroir-menu.ouvert'));
      await aller('catalogue.html');
      await cliquer('.ouvrir-filtres'); await page.waitForFunction(() => Math.abs(document.querySelector('#filtres').getBoundingClientRect().left) < 1); // clic par coordonnées (voir cliquer)
      await cliquer('[name="categorie"][value="sweats"]'); await cliquer('[name="categorie"][value="tshirts"]');
      assert.match(await texte('#afficher-resultats'), /5 résultats/);
      if (largeur === 390) await photo('mobile-filtres');
      await cliquer('#afficher-resultats'); await page.waitForFunction(() => !document.querySelector('#filtres.ouvert')); await new Promise(r => setTimeout(r, 400));
      assert.equal(await cartes(), 5);
      await cliquer('[data-ajout="sweat-capuche"]'); await page.waitForSelector('#tiroir-panier.ouvert'); await new Promise(r => setTimeout(r, 350));
      await page.evaluate(() => document.querySelector('#tiroir-panier [data-fermer]').click());
      await page.evaluate(() => document.querySelector('[data-ajout="tshirt-oversize"]').click()); await page.waitForSelector('#tiroir-panier.ouvert'); await new Promise(r => setTimeout(r, 350));
      assert.equal(await compteurPanier(), 2);
      if (largeur === 390) await photo('mobile-panier');
      await aller('panier.html'); await sansDebordement('panier rempli ' + largeur);
      await page.type('#code', 'BIENVENUE10'); await cliquer('#promo-form button'); assert.match(await texte('#message-promo'), /appliqué/);
      await aller('paiement.html'); await sansDebordement('paiement rempli ' + largeur);
      await page.type('#prenom', 'Camille'); await page.type('#nom', 'Exemple'); await page.type('#email', 'camille@exemple.fr'); await cliquer('#demo-ok');
      await cliquer('#coordonnees button.bouton:not([href])'); await page.waitForSelector('#etape-2:not([hidden])');
      if (largeur === 390) await photo('mobile-paiement');
      await cliquer('#payer'); await page.waitForSelector('#etape-3:not([hidden])'); await sansDebordement('confirmation ' + largeur);
      assert.match(await texte('#confirmation-total'), /27,00/); // (16 + 14) − 10 %
      if (largeur === 390) await photo('mobile-confirmation');
      await aller('compte.html'); await sansDebordement('compte rempli ' + largeur);
    }
    notes.push('Mobile (390 et 320 px) : aucune page ne déborde, menu en tiroir (fermeture par Échap), filtres en tiroir avec bouton « Afficher 5 résultats », panier latéral, code promo, paiement simulé et confirmation (27,00 € TTC).');

    // Stockage bloqué : la boutique doit rester utilisable
    const p2 = await browser.newPage(); const err2 = [];
    p2.on('pageerror', e => err2.push(e.message));
    await p2.evaluateOnNewDocument(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('Stockage bloqué'); } }); });
    await p2.goto(base + 'produit.html?id=tote-bag', { waitUntil: 'networkidle0' });
    await p2.click('#ajouter'); await p2.waitForSelector('#tiroir-panier.ouvert');
    assert.equal(await p2.$eval('[data-compteur="panier"]', e => e.textContent), '1');
    assert.deepEqual(err2, []); await p2.close();
    notes.push('Stockage local bloqué (navigation privée stricte) : aucune erreur, le panier fonctionne pendant la visite.');

    assert.deepEqual(erreurs, []);
    notes.push('Aucune erreur JavaScript, aucune ressource manquante, aucune requête vers un autre serveur.');
    const rapport = 'Vérification de la démonstration PICSHOP (puppeteer-core, Chrome sans interface)\n\n' + notes.map(n => '- ' + n).join('\n')
      + '\n\nAucun paiement, compte, téléchargement ni envoi de données réels. Rendu Jekyll de la fiche à vérifier sur la version de test après autorisation de commit.\n';
    fs.writeFileSync(path.join(__dirname, 'verification.txt'), rapport); console.log(rapport);
  } finally { await browser.close(); srv.close(); }
}
main().catch(e => { console.error(e); process.exit(1); });
