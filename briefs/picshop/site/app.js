// PICSHOP — fonctions communes de la démonstration : état local, en-tête, panier latéral, cartes produits.
// Aucune requête réseau : tout reste dans le navigateur (localStorage).
(function () {
  'use strict';
  const PRODUITS = window.PRODUITS, CATEGORIES = window.CATEGORIES;
  const TVA = 0.2;
  const PROMOS = { BIENVENUE10: { taux: 0.10, libelle: 'Code BIENVENUE10 : −10 %' } };
  const LICENCES = {
    personnelle: { nom: 'Licence personnelle', court: 'Personnelle', texte: 'Projets personnels et présentations non commerciales.' },
    commerciale: { nom: 'Licence commerciale', court: 'Commerciale', texte: 'Projets clients, boutiques et supports publicitaires.' }
  };

  // ---------- Stockage local (protégé : navigation privée, stockage bloqué) ----------
  const stockage = {
    lire(cle, defaut) { try { const v = localStorage.getItem('picshop.' + cle); return v ? JSON.parse(v) : defaut; } catch (e) { return defaut; } },
    ecrire(cle, valeur) { try { localStorage.setItem('picshop.' + cle, JSON.stringify(valeur)); } catch (e) { /* démonstration : on continue sans mémoire */ } },
    tout_effacer() { try { ['panier', 'favoris', 'promo', 'commandes'].forEach(c => localStorage.removeItem('picshop.' + c)); } catch (e) { } }
  };
  const etat = {
    panier: stockage.lire('panier', []),
    favoris: stockage.lire('favoris', []),
    promo: stockage.lire('promo', null),
    commandes: stockage.lire('commandes', [])
  };
  // Nettoyage : on ne garde que des produits connus
  etat.panier = etat.panier.filter(l => produit(l.id) && LICENCES[l.licence]);
  etat.favoris = etat.favoris.filter(id => produit(id));

  function sauver() {
    stockage.ecrire('panier', etat.panier); stockage.ecrire('favoris', etat.favoris);
    stockage.ecrire('promo', etat.promo); stockage.ecrire('commandes', etat.commandes);
    majCompteurs();
    document.dispatchEvent(new CustomEvent('picshop:maj'));
  }

  // ---------- Outils ----------
  function produit(id) { return PRODUITS.find(p => p.id === id); }
  function categorie(id) { return CATEGORIES.find(c => c.id === id); }
  const arrondi = n => Math.round(n * 100) / 100;
  const euros = n => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
  const prixAffiche = p => p.prix.personnelle === 0 ? 'Gratuit' : euros(p.prix.personnelle);
  const image = (p, n = 1) => `images/produits/${p.id}-${n}.webp`;
  const echapper = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const ICONES = {
    recherche: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    coeur: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
    sac: '<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    compte: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    fermer: '<path d="M6 6l12 12M18 6 6 18"/>',
    filtre: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    coche: '<path d="m5 12 5 5 9-10"/>',
    telecharger: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>',
    calques: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
    eclair: '<path d="M13 3 5 14h6l-1 7 8-11h-6l1-7Z"/>',
    licence: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    commandes: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    carte: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>',
    fleche: '<path d="M5 12h14m-5-5 5 5-5 5"/>'
  };
  const icone = (nom, classe = '') => `<svg class="icone ${classe}" viewBox="0 0 24 24" aria-hidden="true">${ICONES[nom]}</svg>`;

  // ---------- Panier ----------
  const prixLigne = l => produit(l.id).prix[l.licence] * l.qte;
  function totaux() {
    const sousTotal = arrondi(etat.panier.reduce((s, l) => s + prixLigne(l), 0));
    const promo = etat.promo && PROMOS[etat.promo] ? PROMOS[etat.promo] : null;
    const remise = promo ? arrondi(sousTotal * promo.taux) : 0;
    const ttc = arrondi(sousTotal - remise);
    const ht = arrondi(ttc / (1 + TVA));
    return { sousTotal, remise, promo, ttc, ht, tva: arrondi(ttc - ht), articles: etat.panier.reduce((s, l) => s + l.qte, 0) };
  }
  function ajouter(id, licence = 'personnelle', qte = 1) {
    const ligne = etat.panier.find(l => l.id === id && l.licence === licence);
    if (ligne) ligne.qte = Math.min(10, ligne.qte + qte); else etat.panier.push({ id, licence, qte: Math.min(10, qte) });
    sauver();
    notifier(`« ${produit(id).nom} » ajouté au panier`);
  }
  function changerQuantite(index, delta) {
    const l = etat.panier[index]; if (!l) return;
    l.qte = Math.max(1, Math.min(10, l.qte + delta)); sauver();
  }
  function changerLicence(index, licence) {
    const l = etat.panier[index]; if (!l) return;
    const doublon = etat.panier.findIndex((x, i) => i !== index && x.id === l.id && x.licence === licence);
    if (doublon >= 0) { etat.panier[doublon].qte = Math.min(10, etat.panier[doublon].qte + l.qte); etat.panier.splice(index, 1); }
    else l.licence = licence;
    sauver();
  }
  function retirer(index) {
    const l = etat.panier[index]; if (!l) return;
    etat.panier.splice(index, 1);
    if (!etat.panier.length) etat.promo = null;
    sauver(); notifier(`« ${produit(l.id).nom} » retiré du panier`);
  }
  function appliquerPromo(code) {
    const c = String(code || '').trim().toUpperCase();
    if (!c) return { ok: false, message: 'Saisissez un code.' };
    if (!PROMOS[c]) return { ok: false, message: 'Ce code n’existe pas dans la démonstration. Essayez BIENVENUE10.' };
    if (!etat.panier.length) return { ok: false, message: 'Ajoutez d’abord un mockup au panier.' };
    etat.promo = c; sauver();
    return { ok: true, message: PROMOS[c].libelle + ' appliqué.' };
  }
  function retirerPromo() { etat.promo = null; sauver(); }

  function basculerFavori(id) {
    const i = etat.favoris.indexOf(id);
    if (i >= 0) etat.favoris.splice(i, 1); else etat.favoris.push(id);
    sauver(); notifier(i >= 0 ? 'Retiré des favoris' : 'Ajouté aux favoris');
    return i < 0;
  }

  // Commande simulée : on ne conserve que les produits et les montants, jamais les coordonnées
  function passerCommande(moyen) {
    const t = totaux();
    const numero = 'PS-' + String(Date.now()).slice(-6);
    const commande = { numero, date: new Date().toISOString(), moyen, lignes: etat.panier.map(l => ({ ...l, prix: produit(l.id).prix[l.licence] })), ...t, promo: etat.promo };
    delete commande.articles;
    etat.commandes.unshift(commande);
    etat.panier = []; etat.promo = null; sauver();
    return commande;
  }

  // ---------- Rendus réutilisables ----------
  function lignesHTML(compact) {
    return etat.panier.map((l, i) => {
      const p = produit(l.id);
      return `<div class="ligne" data-index="${i}">
        <a href="produit.html?id=${p.id}"><img src="${image(p)}" alt="" width="76" height="76" loading="lazy"></a>
        <div><h3><a href="produit.html?id=${p.id}">${echapper(p.nom)}</a></h3>
          <div class="info">${p.formats.join(' + ')} · ${categorie(p.categorie).nom}</div>
          <div class="ligne-controles">
            <label class="sr" for="licence-${compact ? 't' : 'p'}${i}">Licence</label>
            <select class="licence-select" id="licence-${compact ? 't' : 'p'}${i}" data-action="licence">${Object.keys(LICENCES).map(k => `<option value="${k}" ${k === l.licence ? 'selected' : ''}>${LICENCES[k].court} · ${p.prix[k] === 0 ? 'gratuit' : euros(p.prix[k])}</option>`).join('')}</select>
            <span class="quantite" title="Nombre de postes"><button type="button" data-action="moins" aria-label="Retirer un poste">−</button><span aria-live="polite">${l.qte}</span><button type="button" data-action="plus" aria-label="Ajouter un poste">+</button></span>
            <button type="button" class="supprimer" data-action="retirer">Supprimer</button>
          </div></div>
        <div class="prix-ligne">${prixLigne(l) === 0 ? 'Gratuit' : euros(prixLigne(l))}</div></div>`;
    }).join('');
  }
  function totauxHTML() {
    const t = totaux();
    return `<div class="totaux">
      <div><span>Sous-total</span><span>${euros(t.sousTotal)}</span></div>
      ${t.promo ? `<div class="remise"><span>${t.promo.libelle} <button type="button" class="lien" data-action="retirer-promo">retirer</button></span><span>−${euros(t.remise)}</span></div>` : ''}
      <div><span>Total HT</span><span>${euros(t.ht)}</span></div>
      <div><span>TVA (20 %)</span><span>${euros(t.tva)}</span></div>
      <div class="total"><span>Total TTC</span><span data-total>${euros(t.ttc)}</span></div></div>`;
  }
  function brancherLignes(racine) {
    racine.addEventListener('click', e => {
      const b = e.target.closest('[data-action]'); if (!b || b.tagName === 'SELECT') return;
      const ligne = b.closest('.ligne'); const i = ligne ? +ligne.dataset.index : -1;
      if (b.dataset.action === 'plus') changerQuantite(i, 1);
      if (b.dataset.action === 'moins') changerQuantite(i, -1);
      if (b.dataset.action === 'retirer') retirer(i);
      if (b.dataset.action === 'retirer-promo') retirerPromo();
    });
    racine.addEventListener('change', e => {
      if (e.target.dataset.action === 'licence') changerLicence(+e.target.closest('.ligne').dataset.index, e.target.value);
    });
  }

  function carteHTML(p) {
    const fav = etat.favoris.includes(p.id);
    return `<article class="carte">
      <a class="carte-image" href="produit.html?id=${p.id}"><img src="${image(p)}" alt="Aperçu du mockup ${echapper(p.nom)}" width="400" height="400" loading="lazy">
        <span class="carte-badges">${p.prix.personnelle === 0 ? '<span class="pastille gratuit">Gratuit</span>' : ''}${p.nouveau ? '<span class="pastille nouveau">Nouveau</span>' : ''}</span></a>
      <button type="button" class="carte-favori" data-favori="${p.id}" aria-pressed="${fav}" aria-label="${fav ? 'Retirer des favoris' : 'Ajouter aux favoris'}">${icone('coeur')}</button>
      <div class="carte-corps"><span class="cat">${categorie(p.categorie).nom}</span>
        <h3><a href="produit.html?id=${p.id}">${echapper(p.nom)}</a></h3>
        <div class="carte-pied"><span class="prix">${p.prix.personnelle === 0 ? 'Gratuit' : `<small>dès</small> ${euros(p.prix.personnelle)}`}</span>
          <span class="formats">${p.formats.map(f => `<span class="format">${f}</span>`).join('')}</span>
          <button type="button" class="ajout-rapide" data-ajout="${p.id}" aria-label="Ajouter ${echapper(p.nom)} au panier (licence personnelle)">${icone('plus')}</button></div></div></article>`;
  }
  // Délégation pour toutes les cartes de la page
  document.addEventListener('click', e => {
    const f = e.target.closest('[data-favori]');
    if (f) { const actif = basculerFavori(f.dataset.favori); $$(`[data-favori="${f.dataset.favori}"]`).forEach(b => { b.setAttribute('aria-pressed', actif); b.setAttribute('aria-label', actif ? 'Retirer des favoris' : 'Ajouter aux favoris'); }); }
    const a = e.target.closest('[data-ajout]');
    if (a) { ajouter(a.dataset.ajout); ouvrirTiroir('tiroir-panier'); }
  });

  // ---------- Notifications ----------
  let minuteur;
  function notifier(texte) {
    let n = $('#notification');
    if (!n) { n = document.createElement('div'); n.id = 'notification'; n.className = 'notification'; n.setAttribute('role', 'status'); document.body.appendChild(n); }
    n.textContent = texte; n.classList.add('visible');
    clearTimeout(minuteur); minuteur = setTimeout(() => n.classList.remove('visible'), 2600);
  }

  // ---------- Tiroirs ----------
  let dernierFocus = null;
  function ouvrirTiroir(id) {
    const t = document.getElementById(id); if (!t) return;
    dernierFocus = document.activeElement;
    $$('.tiroir.ouvert, .filtres.ouvert').forEach(x => x.classList.remove('ouvert'));
    t.classList.add('ouvert'); $('#voile').classList.add('ouvert'); document.body.classList.add('verrou');
    t.setAttribute('aria-hidden', 'false');
    const focus = t.querySelector('button, a, input'); if (focus) setTimeout(() => focus.focus(), 50);
  }
  function fermerTiroirs() {
    $$('.tiroir.ouvert, .filtres.ouvert').forEach(x => { x.classList.remove('ouvert'); if (x.classList.contains('tiroir')) x.setAttribute('aria-hidden', 'true'); });
    $('#voile').classList.remove('ouvert'); document.body.classList.remove('verrou');
    if (dernierFocus && dernierFocus.focus) dernierFocus.focus();
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') fermerTiroirs(); });

  function majTiroirPanier() {
    const corps = $('#tiroir-panier .tiroir-corps'), pied = $('#tiroir-panier .tiroir-pied');
    if (!corps) return;
    if (!etat.panier.length) {
      corps.innerHTML = `<div class="vide">${icone('sac')}<p>Votre panier est vide.</p><a class="bouton" href="catalogue.html">Parcourir les mockups</a></div>`;
      pied.hidden = true; return;
    }
    corps.innerHTML = lignesHTML(true); pied.hidden = false;
    $('#tiroir-totaux').innerHTML = totauxHTML();
  }

  function majCompteurs() {
    const t = totaux();
    $$('[data-compteur="panier"]').forEach(c => { c.textContent = t.articles; c.dataset.vide = t.articles ? 0 : 1; });
    $$('[data-compteur="favoris"]').forEach(c => { c.textContent = etat.favoris.length; c.dataset.vide = etat.favoris.length ? 0 : 1; });
    majTiroirPanier();
  }

  // ---------- En-tête et pied de page communs ----------
  function enTete(page) {
    const lien = (href, texte, id) => `<a href="${href}" ${page === id ? 'aria-current="page"' : ''}>${texte}</a>`;
    const liens = lien('index.html', 'Accueil', 'accueil') + lien('catalogue.html', 'Catalogue', 'catalogue') + lien('catalogue.html?prix=gratuit', 'Mockups gratuits', 'gratuits') + lien('compte.html', 'Mon compte (démo)', 'compte');
    return `<a class="sr" href="#contenu">Aller au contenu</a>
    <div class="demo"><strong>Démonstration</strong> · Boutique fictive : aucun paiement, aucun compte et aucun téléchargement réels.</div>
    <header class="entete"><div class="conteneur">
      <button type="button" class="action burger" data-ouvrir="tiroir-menu" aria-label="Ouvrir le menu">${icone('menu')}</button>
      <a class="marque" href="index.html"><img src="images/logo.webp" alt="PICSHOP, accueil" width="480" height="181"></a>
      <nav class="menu" aria-label="Navigation principale">${liens}</nav>
      <form class="recherche-entete" action="catalogue.html" role="search"><label class="sr" for="recherche-globale">Rechercher un mockup</label>${icone('recherche')}<input id="recherche-globale" name="q" type="search" placeholder="T-shirt, casquette, étiquette…"></form>
      <div class="actions">
        <a class="action" href="compte.html#favoris" aria-label="Favoris">${icone('coeur')}<span class="compteur" data-compteur="favoris"></span></a>
        <button type="button" class="action" data-ouvrir="tiroir-panier" aria-label="Ouvrir le panier">${icone('sac')}<span class="compteur" data-compteur="panier"></span></button>
      </div></div></header>
    <div class="voile" id="voile"></div>
    <aside class="tiroir gauche" id="tiroir-menu" aria-label="Menu" aria-hidden="true"><div class="tiroir-tete"><img src="images/logo.webp" alt="PICSHOP" width="480" height="181" style="height:36px;width:auto"><button type="button" class="action" data-fermer aria-label="Fermer le menu">${icone('fermer')}</button></div>
      <div class="tiroir-corps"><form action="catalogue.html" role="search" class="recherche-entete" style="display:block;max-width:none;margin:0 0 10px"><label class="sr" for="recherche-mobile">Rechercher un mockup</label>${icone('recherche')}<input id="recherche-mobile" name="q" type="search" placeholder="Rechercher un mockup"></form>
      <nav class="menu-mobile" aria-label="Navigation mobile">${liens}${CATEGORIES.slice(0, 5).map(c => `<a href="catalogue.html?categorie=${c.id}" style="font-weight:500;font-size:16px">${c.nom}</a>`).join('')}</nav></div></aside>
    <aside class="tiroir" id="tiroir-panier" aria-label="Panier" aria-hidden="true"><div class="tiroir-tete"><h2>Votre panier</h2><button type="button" class="action" data-fermer aria-label="Fermer le panier">${icone('fermer')}</button></div>
      <div class="tiroir-corps"></div>
      <div class="tiroir-pied"><div id="tiroir-totaux"></div><a class="bouton plein" href="paiement.html">Commander ${icone('fleche')}</a><a class="bouton clair plein" href="panier.html">Voir le panier et le code promo</a></div></aside>`;
  }
  function piedDePage() {
    return `<footer class="pied"><div class="conteneur"><div class="colonnes">
      <div><img src="images/logo-clair.webp" alt="PICSHOP" width="480" height="181"><p>Des mockups mode et accessoires pour présenter vos créations : t-shirts, sweats, casquettes, sacs et étiquettes.</p></div>
      <div><h3>Catalogue</h3><ul>${CATEGORIES.slice(0, 5).map(c => `<li><a href="catalogue.html?categorie=${c.id}">${c.nom}</a></li>`).join('')}</ul></div>
      <div><h3>Boutique</h3><ul><li><a href="catalogue.html?prix=gratuit">Mockups gratuits</a></li><li><a href="panier.html">Panier</a></li><li><a href="compte.html">Mon compte (démo)</a></li></ul></div>
      <div><h3>À propos de cette démo</h3><p>Maquette d’une boutique en ligne conçue par le studio Gas’in Sary. Produits, prix et commandes sont fictifs.</p></div></div>
      <div class="bas"><span>PICSHOP · Projet du studio Gas’in Sary, non commercialisé</span><span>Paiements et téléchargements simulés</span></div></div></footer>`;
  }

  function demarrer() {
    const page = document.body.dataset.page;
    const haut = $('#haut'), bas = $('#bas');
    if (haut) haut.outerHTML = enTete(page === 'catalogue' && new URLSearchParams(location.search).get('prix') === 'gratuit' ? 'gratuits' : page);
    if (bas) bas.outerHTML = piedDePage();
    document.addEventListener('click', e => {
      const o = e.target.closest('[data-ouvrir]'); if (o) ouvrirTiroir(o.dataset.ouvrir);
      if (e.target.closest('[data-fermer]') || e.target.id === 'voile') fermerTiroirs();
    });
    brancherLignes($('#tiroir-panier'));
    majCompteurs();
  }

  window.PS = { PRODUITS, CATEGORIES, LICENCES, PROMOS, etat, stockage, produit, categorie, euros, prixAffiche, image, echapper, icone, $, $$,
    totaux, ajouter, retirer, appliquerPromo, retirerPromo, basculerFavori, passerCommande, lignesHTML, totauxHTML, brancherLignes, carteHTML,
    notifier, ouvrirTiroir, fermerTiroirs, sauver };
  demarrer();
})();
