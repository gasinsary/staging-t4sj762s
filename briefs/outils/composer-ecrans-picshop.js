// Mise en scène des captures de la démonstration PICSHOP pour le portfolio.
// Reprend le module partagé mise-en-scene.js. NODE_PATH doit contenir sharp.
// Usage : node briefs/picshop/capturer.js, puis node composer-ecrans-picshop.js
const path = require('path');
const { creer } = require('./mise-en-scene');
const source = path.resolve(__dirname, '../picshop/captures');
const sortie = path.resolve(__dirname, '../../portfolio/boutique-en-ligne-mockups-picshop/img');
// Fond clair avec deux taches reprenant le jaune et le rouge du diaphragme du logo, très adoucis
const S = creer({ fond: '#f1efea', tache1: '#fbe6ae', tache2: '#f6d3c8', ombre: '#1d1d1f' });
const f = nom => path.join(source, nom + '.png');

(async () => {
  // Couverture : accueil sur ordinateur et sur téléphone
  const fen = await S.fenetre(f('accueil'), 800);
  const tel = await S.telephone(f('mobile-accueil'), 220);
  const couverture = [];
  await S.poser(couverture, fen, 32, 70);
  await S.poser(couverture, tel, 750, 120);
  await S.enregistrer(couverture, sortie, 'couverture', true);

  // Écrans seuls, centrés
  for (const [capture, nom] of [['accueil', 'accueil-boutique'], ['catalogue', 'catalogue-filtres'], ['produit', 'fiche-produit']]) {
    const el = await S.fenetre(f(capture), 920); const calques = [];
    await S.poser(calques, el, (S.W - el.w) / 2, (S.H - el.h) / 2);
    await S.enregistrer(calques, sortie, nom);
  }

  // Panier : page panier avec code promo et panier latéral sur téléphone
  {
    const page = await S.fenetre(f('panier'), 760), mobile = await S.telephone(f('mobile-panier'), 210), calques = [];
    await S.poser(calques, page, 40, (S.H - page.h) / 2 - 20);
    await S.poser(calques, mobile, 770, 110);
    await S.enregistrer(calques, sortie, 'panier-code-promo');
  }

  // Paiement simulé puis confirmation
  {
    const etape = await S.fenetre(f('paiement'), 640), fin = await S.fenetre(f('confirmation'), 640), calques = [];
    await S.poser(calques, etape, 40, 40);
    await S.poser(calques, fin, S.W - fin.w - 40, S.H - fin.h - 40);
    await S.enregistrer(calques, sortie, 'paiement-confirmation');
  }

  // Version mobile : accueil, filtres en tiroir, paiement
  {
    const calques = [];
    const t1 = await S.telephone(f('mobile-accueil'), 222), t2 = await S.telephone(f('mobile-filtres'), 222), t3 = await S.telephone(f('mobile-paiement'), 222);
    await S.poser(calques, t1, 132, 70);
    await S.poser(calques, t2, 397, 40);
    await S.poser(calques, t3, 662, 70);
    await S.enregistrer(calques, sortie, 'version-mobile');
  }
})().catch(e => { console.error(e); process.exit(1); });
