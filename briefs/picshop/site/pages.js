// PICSHOP — comportement propre à chaque page de la démonstration.
(function () {
  'use strict';
  const PS = window.PS;
  const { PRODUITS, CATEGORIES, LICENCES, etat, produit, categorie, euros, image, echapper, icone, $, $$ } = PS;
  const params = new URLSearchParams(location.search);
  const page = document.body.dataset.page;

  // ---------- Accueil ----------
  function accueil() {
    $('#categories').innerHTML = CATEGORIES.map(c => {
      const liste = PRODUITS.filter(p => p.categorie === c.id);
      return `<a class="categorie" href="catalogue.html?categorie=${c.id}"><img src="${image(liste[0])}" alt="" width="400" height="300" loading="lazy"><span>${c.nom}<small>${liste.length} mockup${liste.length > 1 ? 's' : ''}</small></span></a>`;
    }).join('');
    const nouveautes = PRODUITS.filter(p => p.nouveau).sort((a, b) => b.ajout - a.ajout).slice(0, 4);
    $('#nouveautes').innerHTML = nouveautes.map(PS.carteHTML).join('');
    $('#gratuits').innerHTML = PRODUITS.filter(p => p.prix.personnelle === 0).slice(0, 4).map(PS.carteHTML).join('');
  }

  // ---------- Catalogue : filtres, tri, recherche, « voir plus » ----------
  function catalogue() {
    const PAS = 9;
    const f = {
      categories: params.getAll('categorie').filter(c => categorie(c)),
      q: params.get('q') || '',
      prix: ['gratuit', 'payant'].includes(params.get('prix')) ? params.get('prix') : 'tous',
      max: 16,
      formats: [],
      tri: 'nouveautes',
      visibles: PAS
    };
    const form = $('#filtres-form');
    $('#filtre-categories').innerHTML = CATEGORIES.map(c => `<label class="choix"><input type="checkbox" name="categorie" value="${c.id}" ${f.categories.includes(c.id) ? 'checked' : ''}>${c.nom}<small>${PRODUITS.filter(p => p.categorie === c.id).length}</small></label>`).join('');
    $(`[name="prix"][value="${f.prix}"]`).checked = true;
    $('#recherche-catalogue').value = f.q;
    const globale = $('#recherche-globale'); if (globale) globale.value = f.q;

    const normaliser = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    function resultats() {
      const q = normaliser(f.q.trim());
      let liste = PRODUITS.filter(p =>
        (!f.categories.length || f.categories.includes(p.categorie)) &&
        (f.prix === 'tous' || (f.prix === 'gratuit') === (p.prix.personnelle === 0)) &&
        p.prix.personnelle <= f.max &&
        (!f.formats.length || f.formats.every(x => p.formats.includes(x))) &&
        (!q || normaliser(p.nom + ' ' + p.resume + ' ' + categorie(p.categorie).nom).includes(q)));
      const tris = {
        nouveautes: (a, b) => b.ajout - a.ajout,
        'prix-croissant': (a, b) => a.prix.personnelle - b.prix.personnelle || b.ajout - a.ajout,
        'prix-decroissant': (a, b) => b.prix.personnelle - a.prix.personnelle || b.ajout - a.ajout,
        nom: (a, b) => a.nom.localeCompare(b.nom, 'fr')
      };
      return liste.sort(tris[f.tri]);
    }
    function majAdresse() {
      const u = new URLSearchParams();
      f.categories.forEach(c => u.append('categorie', c));
      if (f.q) u.set('q', f.q);
      if (f.prix !== 'tous') u.set('prix', f.prix);
      try { history.replaceState(null, '', 'catalogue.html' + (u.toString() ? '?' + u : '')); } catch (e) { }
    }
    function afficher() {
      const liste = resultats();
      $('#nombre').textContent = `${liste.length} mockup${liste.length > 1 ? 's' : ''}`;
      $('#afficher-resultats').textContent = `Afficher ${liste.length} résultat${liste.length > 1 ? 's' : ''}`;
      $('#grille').innerHTML = liste.length ? liste.slice(0, f.visibles).map(PS.carteHTML).join('')
        : `<div class="vide" style="grid-column:1/-1"><p>Aucun mockup ne correspond à ces critères.</p><button type="button" class="bouton clair" data-reinitialiser>Effacer les filtres</button></div>`;
      const reste = liste.length - Math.min(f.visibles, liste.length);
      $('#voir-plus').hidden = reste <= 0;
      $('#voir-plus-texte').textContent = `${Math.min(f.visibles, liste.length)} sur ${liste.length} affichés`;
      const puces = [
        ...f.categories.map(c => [`categorie:${c}`, categorie(c).nom]),
        ...(f.prix !== 'tous' ? [['prix', f.prix === 'gratuit' ? 'Gratuits' : 'Payants']] : []),
        ...(f.max < 16 ? [['max', `Jusqu’à ${f.max} €`]] : []),
        ...f.formats.map(x => [`format:${x}`, x]),
        ...(f.q ? [['q', `« ${f.q} »`]] : [])];
      $('#puces').innerHTML = puces.map(([k, t]) => `<button type="button" class="puce" data-puce="${echapper(k)}">${echapper(t)} ${icone('fermer')}</button>`).join('')
        + (puces.length ? '<button type="button" class="puce" data-reinitialiser>Tout effacer</button>' : '');
      const titre = f.prix === 'gratuit' ? 'Mockups gratuits' : f.categories.length === 1 ? categorie(f.categories[0]).nom : 'Tous les mockups';
      $('#titre-catalogue').textContent = titre;
      majAdresse();
    }
    function lireFormulaire() {
      f.categories = $$('[name="categorie"]:checked', form).map(i => i.value);
      f.prix = $('[name="prix"]:checked', form).value;
      f.max = +$('#prix-max').value; $('#prix-max-valeur').textContent = f.max >= 16 ? 'Tous les prix' : `Jusqu’à ${f.max} €`;
      f.formats = $$('[name="format"]:checked', form).map(i => i.value);
      f.visibles = PAS; afficher();
    }
    function reinitialiser() {
      form.reset(); $('[name="prix"][value="tous"]').checked = true; $('#prix-max').value = 16;
      f.q = ''; $('#recherche-catalogue').value = ''; lireFormulaire();
    }
    form.addEventListener('change', lireFormulaire);
    $('#prix-max').addEventListener('input', lireFormulaire);
    $('#recherche-catalogue').addEventListener('input', e => { f.q = e.target.value; f.visibles = PAS; afficher(); });
    $('#recherche-catalogue').closest('form').addEventListener('submit', e => e.preventDefault());
    $('#tri').addEventListener('change', e => { f.tri = e.target.value; afficher(); });
    $('#voir-plus button').addEventListener('click', () => { f.visibles += PAS; afficher(); });
    $('#afficher-resultats').addEventListener('click', PS.fermerTiroirs);
    document.addEventListener('click', e => {
      if (e.target.closest('[data-reinitialiser]')) reinitialiser();
      const p = e.target.closest('[data-puce]'); if (!p) return;
      const [k, v] = p.dataset.puce.split(':');
      if (k === 'categorie') $(`[name="categorie"][value="${v}"]`).checked = false;
      if (k === 'format') $(`[name="format"][value="${v}"]`).checked = false;
      if (k === 'prix') $('[name="prix"][value="tous"]').checked = true;
      if (k === 'max') $('#prix-max').value = 16;
      if (k === 'q') { f.q = ''; $('#recherche-catalogue').value = ''; }
      lireFormulaire();
    });
    afficher();
  }

  // ---------- Fiche produit ----------
  function fiche() {
    const p = produit(params.get('id')) || PRODUITS[0];
    document.title = `${p.nom} · PICSHOP (démonstration)`;
    let licence = 'personnelle', postes = 1;
    const cat = categorie(p.categorie);
    const gratuitPerso = p.prix.personnelle === 0;
    $('#fil').innerHTML = `<a href="index.html">Accueil</a> / <a href="catalogue.html?categorie=${cat.id}">${cat.nom}</a> / ${echapper(p.nom)}`;
    $('#fiche').innerHTML = `
      <div class="galerie">
        <div class="galerie-principale"><img id="image-principale" src="${image(p, 1)}" alt="Mockup ${echapper(p.nom)}, vue principale" width="800" height="800"></div>
        <div class="miniatures">${[1, 2, 3].map(n => `<button type="button" data-vue="${n}" aria-current="${n === 1}" aria-label="Afficher la vue ${n}"><img src="${image(p, n)}" alt="" width="88" height="88"></button>`).join('')}</div>
      </div>
      <div class="fiche-infos">
        <span class="cat">${cat.nom}</span> ${gratuitPerso ? '<span class="pastille gratuit">Gratuit en usage personnel</span>' : ''} ${p.nouveau ? '<span class="pastille nouveau">Nouveau</span>' : ''}
        <h1>${echapper(p.nom)}</h1>
        <p class="resume">${echapper(p.resume)}</p>
        <div class="formats">${p.formats.map(x => `<span class="format">${x}</span>`).join('')}</div>
        <fieldset class="licences" style="border:0;padding:0"><legend class="sr">Choisir une licence</legend>
          ${Object.keys(LICENCES).map(k => `<label class="licence"><input type="radio" name="licence" value="${k}" ${k === 'personnelle' ? 'checked' : ''}><span><strong>${LICENCES[k].nom}</strong><small>${LICENCES[k].texte}</small></span><span class="prix">${p.prix[k] === 0 ? 'Gratuit' : euros(p.prix[k])}</span></label>`).join('')}
        </fieldset>
        <div class="postes"><span>Nombre de postes</span><span class="quantite"><button type="button" id="postes-moins" aria-label="Retirer un poste">−</button><output id="postes" aria-live="polite">1</output><button type="button" id="postes-plus" aria-label="Ajouter un poste">+</button></span><span id="prix-total" class="prix"></span></div>
        <div class="fiche-achat"><button type="button" class="bouton" id="ajouter">${icone('sac')} Ajouter au panier</button>
          <button type="button" class="favori-fiche" data-favori="${p.id}" aria-pressed="${etat.favoris.includes(p.id)}" aria-label="${etat.favoris.includes(p.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'}">${icone('coeur')}</button></div>
        <div class="garanties"><div>${icone('eclair')} Téléchargement après paiement</div><div>${icone('calques')} Calques modifiables</div><div>${icone('licence')} Licence nominative</div></div>
        <p class="mention" style="margin-top:14px">Démonstration : le panier fonctionne, mais aucun fichier n’est vendu ni téléchargé.</p>
      </div>`;
    $('#details').innerHTML = `
      <div><h2>Description</h2><p>${echapper(p.description)}</p>
        <dl class="caracteristiques"><dt>Catégorie</dt><dd>${cat.nom}</dd><dt>Formats</dt><dd>${p.formats.join(' et ')}</dd><dt>Calques</dt><dd>Nommés et groupés</dd><dt>Licences</dt><dd>Personnelle ou commerciale</dd></dl></div>
      <div><h2>Ce que contient le fichier</h2><ul>${p.contenu.map(c => `<li>${icone('coche')}<span>${echapper(c)}</span></li>`).join('')}</ul></div>`;
    const associes = PRODUITS.filter(x => x.id !== p.id && x.categorie === p.categorie)
      .concat(PRODUITS.filter(x => x.id !== p.id && x.categorie !== p.categorie).sort((a, b) => b.ajout - a.ajout)).slice(0, 4);
    $('#associes').innerHTML = associes.map(PS.carteHTML).join('');

    function majPrix() {
      const total = p.prix[licence] * postes;
      $('#postes').textContent = postes;
      $('#prix-total').textContent = total === 0 ? 'Gratuit' : `Total : ${euros(total)}`;
    }
    $$('[name="licence"]').forEach(r => r.addEventListener('change', () => { licence = r.value; majPrix(); }));
    $('#postes-plus').addEventListener('click', () => { postes = Math.min(10, postes + 1); majPrix(); });
    $('#postes-moins').addEventListener('click', () => { postes = Math.max(1, postes - 1); majPrix(); });
    $('#ajouter').addEventListener('click', () => { PS.ajouter(p.id, licence, postes); PS.ouvrirTiroir('tiroir-panier'); });
    $$('[data-vue]').forEach(b => b.addEventListener('click', () => {
      $('#image-principale').src = image(p, +b.dataset.vue);
      $('#image-principale').alt = `Mockup ${p.nom}, vue ${b.dataset.vue}`;
      $$('[data-vue]').forEach(x => x.setAttribute('aria-current', x === b));
    }));
    majPrix();
  }

  // ---------- Page panier ----------
  function panier() {
    const liste = $('#lignes');
    PS.brancherLignes(liste); PS.brancherLignes($('#resume'));
    function afficher() {
      const vide = !etat.panier.length;
      $('#panier-plein').hidden = vide; $('#panier-vide').hidden = !vide;
      if (vide) return;
      liste.innerHTML = PS.lignesHTML(false);
      $('#totaux').innerHTML = PS.totauxHTML();
      $('#code').value = etat.promo || '';
    }
    $('#promo-form').addEventListener('submit', e => {
      e.preventDefault();
      const r = PS.appliquerPromo($('#code').value);
      const m = $('#message-promo'); m.textContent = r.message; m.className = 'message-promo ' + (r.ok ? 'ok' : 'erreur');
    });
    document.addEventListener('picshop:maj', afficher);
    afficher();
  }

  // ---------- Paiement en trois étapes (simulé) ----------
  function paiement() {
    let etape = 1;
    const titres = ['Vos coordonnées', 'Paiement simulé', 'Confirmation'];
    function recap() {
      $('#recap-lignes').innerHTML = etat.panier.map(l => { const p = produit(l.id); return `<div class="recap-ligne"><img src="${image(p)}" alt="" width="52" height="52"><div>${echapper(p.nom)}<small>${LICENCES[l.licence].nom} · ${l.qte} poste${l.qte > 1 ? 's' : ''}</small></div><strong>${p.prix[l.licence] * l.qte === 0 ? 'Gratuit' : euros(p.prix[l.licence] * l.qte)}</strong></div>`; }).join('');
      $('#recap-totaux').innerHTML = PS.totauxHTML();
      const t = PS.totaux();
      $('#payer').innerHTML = t.ttc === 0 ? `${icone('coche')} Valider la commande gratuite` : `${icone('carte')} Simuler le paiement de ${euros(t.ttc)}`;
      $('#gratuit-info').hidden = t.ttc !== 0; $('#moyens-bloc').hidden = t.ttc === 0;
    }
    function aller(n) {
      etape = n;
      $$('.etapes li').forEach((li, i) => { li.className = i + 1 === n ? 'active' : i + 1 < n ? 'faite' : ''; if (i + 1 === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
      $('#etape-1').hidden = n !== 1; $('#etape-2').hidden = n !== 2; $('#etape-3').hidden = n !== 3;
      $('#colonne-recap').hidden = n === 3;
      $('#paiement-grille').style.gridTemplateColumns = n === 3 ? '1fr' : '';
      document.title = `${titres[n - 1]} · PICSHOP (démonstration)`;
      window.scrollTo({ top: 0, behavior: 'instant' });
      const h = $(`#etape-${n} h2`); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    }
    if (!etat.panier.length) { $('#paiement-vide').hidden = false; $('#paiement-grille').hidden = true; $('.etapes').hidden = true; return; }
    recap();
    document.addEventListener('picshop:maj', () => { if (etape < 3 && etat.panier.length) recap(); if (!etat.panier.length && etape < 3) location.reload(); });

    const form = $('#coordonnees');
    form.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      $$('[data-requis]', form).forEach(champ => {
        let message = '';
        if (champ.type === 'checkbox') { if (!champ.checked) message = 'Cochez cette case pour continuer.'; }
        else if (!champ.value.trim()) message = 'Ce champ est obligatoire.';
        else if (champ.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(champ.value.trim())) message = 'Saisissez une adresse e-mail valide (fictive).';
        champ.setAttribute('aria-invalid', message ? 'true' : 'false');
        const err = $(`#erreur-${champ.id}`); if (err) err.textContent = message;
        if (message && ok) { champ.focus(); ok = false; }
      });
      if (ok) aller(2);
    });
    $$('[name="moyen"]').forEach(r => r.addEventListener('change', () => {
      $$('[data-panneau]').forEach(p => { p.hidden = p.dataset.panneau !== r.value; });
    }));
    $('#retour-1').addEventListener('click', () => aller(1));
    $('#payer').addEventListener('click', () => {
      const moyen = PS.totaux().ttc === 0 ? 'gratuit' : $('[name="moyen"]:checked').value;
      const b = $('#payer'); b.disabled = true; b.textContent = 'Simulation en cours…';
      setTimeout(() => {
        etape = 3; // empêche le rechargement déclenché par le panier vidé
        const c = PS.passerCommande(moyen);
        form.reset(); // les coordonnées saisies sont effacées, rien n'est conservé
        $$('[aria-invalid]', form).forEach(x => x.removeAttribute('aria-invalid'));
        $('#numero').textContent = c.numero;
        $('#confirmation-total').textContent = c.ttc === 0 ? 'Commande gratuite' : `Total simulé : ${euros(c.ttc)} TTC`;
        $('#confirmation-fichiers').innerHTML = c.lignes.map(l => { const p = produit(l.id); return `<div class="telechargement"><img src="${image(p)}" alt="" width="56" height="56"><div><strong>${echapper(p.nom)}</strong><small>${p.formats.join(' + ')} · ${LICENCES[l.licence].nom}</small></div><button type="button" class="bouton clair" data-demo-telechargement>${icone('telecharger')} Télécharger</button></div>`; }).join('');
        aller(3);
      }, 600);
    });
    aller(1);
  }

  // ---------- Espace client simulé ----------
  function compte() {
    const onglets = ['commandes', 'telechargements', 'favoris'];
    const date = iso => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    const MOYENS = { carte: 'Carte (simulée)', paypal: 'PayPal (simulé)', virement: 'Virement (simulé)', gratuit: 'Gratuit' };
    function telechargements() {
      const vus = new Map();
      etat.commandes.forEach(c => c.lignes.forEach(l => { const k = l.id + l.licence; if (!vus.has(k)) vus.set(k, { ...l, numero: c.numero }); }));
      return [...vus.values()].filter(l => produit(l.id));
    }
    function afficher() {
      const tl = telechargements();
      $('#nb-commandes').textContent = etat.commandes.length; $('#nb-telechargements').textContent = tl.length; $('#nb-favoris').textContent = etat.favoris.length;
      $('#panneau-commandes').innerHTML = `<h2>Mes commandes</h2>` + (etat.commandes.length ? `<table class="tableau"><thead><tr><th>Commande</th><th>Date</th><th>Mockups</th><th>Paiement</th><th>Total TTC</th><th>Statut</th></tr></thead><tbody>
        ${etat.commandes.map(c => `<tr><td><strong>${c.numero}</strong></td><td>${date(c.date)}</td><td>${c.lignes.map(l => echapper(produit(l.id) ? produit(l.id).nom : l.id)).join('<br>')}</td><td>${MOYENS[c.moyen] || ''}</td><td><strong>${euros(c.ttc)}</strong></td><td><span class="statut">Validée (démo)</span></td></tr>`).join('')}</tbody></table>`
        : `<div class="vide"><p>Aucune commande pour l’instant. Passez une commande simulée pour la voir apparaître ici.</p><a class="bouton" href="catalogue.html">Parcourir le catalogue</a></div>`);
      $('#panneau-telechargements').innerHTML = `<h2>Mes téléchargements</h2>` + (tl.length ? `<div class="telechargements" style="margin-top:0">${tl.map(l => { const p = produit(l.id); return `<div class="telechargement"><img src="${image(p)}" alt="" width="56" height="56"><div><strong>${echapper(p.nom)}</strong><small>${p.formats.join(' + ')} · ${LICENCES[l.licence].nom} · commande ${l.numero}</small></div><button type="button" class="bouton clair" data-demo-telechargement>${icone('telecharger')} Télécharger</button></div>`; }).join('')}</div>`
        : `<div class="vide"><p>Vos fichiers apparaîtront ici après une commande simulée.</p></div>`);
      $('#panneau-favoris').innerHTML = `<h2>Mes favoris</h2>` + (etat.favoris.length ? `<div class="grille" style="grid-template-columns:repeat(auto-fill,minmax(190px,1fr))">${etat.favoris.map(id => PS.carteHTML(produit(id))).join('')}</div>`
        : `<div class="vide"><p>Ajoutez des mockups à vos favoris avec le cœur.</p><a class="bouton" href="catalogue.html">Parcourir le catalogue</a></div>`);
    }
    function ouvrir(nom) {
      if (!onglets.includes(nom)) nom = 'commandes';
      $$('[role="tab"]').forEach(t => { const actif = t.dataset.onglet === nom; t.setAttribute('aria-selected', actif); t.tabIndex = actif ? 0 : -1; });
      onglets.forEach(o => { $(`#panneau-${o}`).hidden = o !== nom; });
      try { history.replaceState(null, '', '#' + nom); } catch (e) { }
    }
    $$('[role="tab"]').forEach(t => t.addEventListener('click', () => ouvrir(t.dataset.onglet)));
    $('#reinitialiser').addEventListener('click', () => {
      PS.stockage.tout_effacer(); etat.panier.length = 0; etat.favoris.length = 0; etat.commandes.length = 0; etat.promo = null; PS.sauver();
      PS.notifier('Démonstration réinitialisée');
    });
    document.addEventListener('picshop:maj', afficher);
    window.addEventListener('hashchange', () => ouvrir(location.hash.slice(1)));
    afficher(); ouvrir(location.hash.slice(1));
  }

  // Téléchargements simulés (confirmation et espace client)
  document.addEventListener('click', e => {
    if (e.target.closest('[data-demo-telechargement]')) PS.notifier('Démonstration : aucun fichier n’est téléchargé.');
  });

  ({ accueil, catalogue, produit: fiche, panier, paiement, compte }[page] || (() => { }))();
})();
