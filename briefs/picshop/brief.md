# Boutique en ligne PICSHOP

PICSHOP est une boutique en ligne de mockups pour graphistes, imaginée par le studio pour son propre compte et jamais lancée. La fiche du portfolio la présente comme un **projet du studio** (`studio: true`), avec la date « Mai 2025 » demandée par le propriétaire. Préparation des fichiers du portfolio : novembre 2026.

## Objectif et public

Montrer aux entreprises et aux agences francophones notre façon de concevoir une boutique en ligne complète : catalogue filtrable, fiche produit, panier, paiement en étapes et espace client, sur ordinateur et sur téléphone. L'exemple porte sur des produits numériques (fichiers de mockups), mais le parcours vaut pour toute boutique. La page ne cherche pas à vendre de mockups.

## Positionnement de la boutique (fictive)

- Spécialité : **mockups mode et accessoires** (t-shirts, sweats, casquettes, bonnets, tote bags, sacs, chaussettes, étiquettes de vêtements). Catégories secondaires : packaging, papeterie, écrans.
- 16 produits, dont 5 gratuits en licence personnelle. Deux licences par produit : personnelle et commerciale (prix différent). Formats PSD et Figma.
- Prix en euros, TTC, TVA de 20 % : tout est fictif.

## Direction artistique

- Logo du propriétaire (fichiers d'origine hors dépôt, `PICSHOP/HTML/PicShop/img/logo.png`) : caddie et diaphragme d'appareil photo, « shop » manuscrit. Converti en `site/images/logo.webp`, une version claire pour le pied de page et une icône d'onglet tirée du diaphragme.
- Palette reprise du diaphragme : noir `#111113`, blanc, rouge `#ff0000` (compteurs, survols ; `#d40000` pour le texte), orange `#ff9500`, jaune `#ffcc00` (mises en avant), gris `#616160` et `#b3b3b1`.
- Police système (Segoe UI, puis Arial), sans police distante. Boutons arrondis noirs, cartes à fond clair.
- **Visuels produits dessinés pour la démo** par `preparer-images.js` (SVG rendu en WebP) : silhouettes de vêtements et d'objets sur fond studio, motifs et noms inventés (SOLEA, KORA, LUMEN, ATELIER 09, NORVA, MORA). Trois vues par produit (deux coloris et un détail). Aucune photo ni aucun fichier PSD de l'ancienne maquette (ressources de tiers aux droits incertains) n'est repris.

## Écrans et comportement

- **Accueil** : bannière, catégories, nouveautés, mockups gratuits, avantages (licence, téléchargement immédiat, calques modifiables).
- **Catalogue** : filtres par catégorie, gratuit ou payant, prix maximum et format ; recherche sans accents ; tri ; « Voir plus » (9 par 9) ; puces des filtres actifs ; filtres en tiroir sur mobile ; adresses du type `catalogue.html?prix=gratuit`.
- **Fiche produit** : galerie à trois vues, licence personnelle ou commerciale, nombre de postes, description, contenu du fichier, caractéristiques, mockups associés, favoris.
- **Panier** : panier latéral et page panier ; changement de licence, postes, suppression ; code `BIENVENUE10` (−10 %) ; totaux HT, TVA et TTC.
- **Paiement** en trois étapes : coordonnées (fictives, vérifiées dans la page), moyen de paiement simulé (carte, PayPal, virement), confirmation avec numéro de commande et téléchargements simulés. Une commande uniquement gratuite saute le choix du moyen de paiement.
- **Mon compte (démo)** : accès direct par le menu, sans connexion ni mot de passe ; commandes, téléchargements, favoris ; bouton de réinitialisation.

## Limites de la démonstration

- Aucun paiement, aucun compte, aucun téléchargement, aucun envoi d'e-mail. Aucun champ ne demande de numéro de carte ou de coordonnées bancaires.
- Aucune requête réseau : le panier, les favoris, le code promo et les commandes restent dans le `localStorage` du navigateur (lecture et écriture protégées par try/catch). Les coordonnées saisies ne sont jamais enregistrées et sont effacées à la confirmation.
- Bandeau « Démonstration » sur toutes les pages, rappel sur la fiche produit et à l'étape de paiement. Pages en `noindex`.
- Ne pas annoncer de chiffres de vente, de visites, d'avis ou de clients : il n'y en a pas.

## Dossiers

- `briefs/picshop/site/` : maquette HTML, CSS et JavaScript (`produits.js` pour les données, `app.js` pour l'état et les éléments communs, `pages.js` pour chaque page).
- `briefs/picshop/preparer-images.js` : dessin des aperçus de mockups et conversion du logo (sharp).
- `briefs/picshop/capturer.js` : contrôle du parcours complet (ordinateur, 390 et 320 px, stockage bloqué) et captures dans `captures/` ; résultat dans `verification.txt`.
- `briefs/picshop/verifier-fiche.js` : contrôle de la fiche Jekyll sans Ruby.
- `briefs/outils/composer-ecrans-picshop.js` : mise en scène avec `mise-en-scene.js`.
- `_projets/boutique-en-ligne-mockups-picshop.md` et `portfolio/boutique-en-ligne-mockups-picshop/img/` : fiche et images (couverture WebP et JPG, six visuels de galerie 1024 × 683).

Ordre d'exécution : `node preparer-images.js`, `node capturer.js`, `node ../outils/composer-ecrans-picshop.js`, `node verifier-fiche.js`, avec `NODE_PATH` pointant vers un dossier contenant sharp, puppeteer-core, js-yaml et liquidjs. Le dossier `briefs/` est exclu du site Jekyll, mais le dépôt est public : n'y mettre aucune donnée privée.

## Rédaction et référencement

Expression principale : création de boutique en ligne (e-commerce). Expressions secondaires : catalogue avec filtres, fiche produit, panier et code promo, paiement en ligne, boutique adaptée au mobile, produits numériques. Le titre SEO et la description nomment le service et le lieu (Antananarivo, Madagascar). La fiche explique le contexte, les choix d'interface, la démonstration et ses limites, et renvoie vers `/creation-site-web/`, où la carte PICSHOP est ajoutée à la liste des réalisations web. Les balises canoniques, de partage et les données structurées viennent des modèles existants.

## Validation

Parcours vérifié avec puppeteer (voir `verification.txt`). Reste à vérifier le rendu Jekyll sur la version de test après accord du propriétaire pour le commit et la publication.
