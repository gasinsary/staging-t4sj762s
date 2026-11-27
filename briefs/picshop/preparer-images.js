// Prépare les images de la démonstration PICSHOP :
// - aperçus de mockups dessinés en SVG (silhouettes, motifs et marques fictifs), rendus en WebP ;
// - logo PICSHOP du propriétaire, converti en WebP léger (version noire et version claire).
// Aucune photo ni ressource de tiers. NODE_PATH doit contenir sharp. Usage : node preparer-images.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const sharp = require('sharp');

const site = path.join(__dirname, 'site');
const sortie = path.join(site, 'images', 'produits');
const logoSource = process.env.PICSHOP_LOGO_DIR || path.resolve(__dirname, '../../../PICSHOP/HTML/PicShop/img');
const contexte = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(site, 'produits.js'), 'utf8'), contexte);
const PRODUITS = contexte.window.PRODUITS;

const T = 800;
const POLICE = "font-family=\"Arial Black, Arial, sans-serif\" font-weight=\"900\"";
const ORANGE = '#ff9500', JAUNE = '#ffcc00', ROUGE = '#ff2d1f', GRIS = '#616160';

// Couleurs : [tissu, encre du motif, accent, fond studio]
const VARIANTES = {
  'tshirt-col-rond': [['#f4f1ea', '#1d1d1f', ORANGE, '#e9e6df'], ['#1f1f22', '#f4f1ea', JAUNE, '#e6e3dd']],
  'tshirt-oversize': [['#2b2b2e', '#f4f1ea', ROUGE, '#e8e4dc'], ['#a9b69c', '#1d1d1f', '#f4f1ea', '#eceee7']],
  'debardeur': [['#f2efe9', '#1d1d1f', ROUGE, '#ece3d9'], ['#d9573e', '#fff6e8', JAUNE, '#efe6dc']],
  'sweat-capuche': [['#9aa3ad', '#1d1d1f', JAUNE, '#e7e9ec'], ['#1f2a44', '#f4f1ea', ORANGE, '#e5e7eb']],
  'sweat-col-rond': [['#e8e1d3', '#2d3a2d', ORANGE, '#f0ece4'], ['#3d4a3d', '#efe8da', JAUNE, '#e7e9e2']],
  'casquette': [['#1f1f22', '#f4f1ea', JAUNE, '#e8e5df'], ['#f0ebe0', '#1d1d1f', ROUGE, '#ebe7e0']],
  'bonnet': [['#d6542f', '#1d1d1f', '#f4f1ea', '#efe7de'], ['#2d3a4a', '#f4f1ea', JAUNE, '#e6e8eb']],
  'tote-bag': [['#efe6d2', '#1d1d1f', ORANGE, '#e7e2d8'], ['#232325', '#f4f1ea', JAUNE, '#e8e6e1']],
  'sac-a-dos': [['#2f3437', '#f4f1ea', ORANGE, '#e7e7e4'], ['#b85c38', '#f4f1ea', JAUNE, '#eee6de']],
  'etiquette-tissee': [['#1d1d1f', '#f4f1ea', JAUNE, '#e9e6df'], ['#f3efe6', '#1d1d1f', ROUGE, '#e4e6e8']],
  'etiquette-cartonnee': [['#d8b98a', '#1d1d1f', ROUGE, '#ece8e1'], ['#f4f1ea', '#1d1d1f', ORANGE, '#e3e6e2']],
  'chaussettes': [['#f2efe9', '#1d1d1f', ORANGE, '#e6e4e0'], ['#1f2a44', '#f4f1ea', JAUNE, '#ece9e3']],
  'boite-expedition': [['#c99c6a', '#1d1d1f', ROUGE, '#ebe7e0'], ['#f2efe9', '#1d1d1f', ORANGE, '#e3e6ea']],
  'sac-shopping': [['#c79a66', '#1d1d1f', ORANGE, '#ece8e1'], ['#1f1f22', '#f4f1ea', JAUNE, '#e7e5e1']],
  'cartes-visite': [['#1d1d1f', '#f4f1ea', ORANGE, '#e5e2db'], ['#f4f1ea', '#1d1d1f', ROUGE, '#dfe3e6']],
  'ecran-smartphone': [['#1c1c1e', '#1d1d1f', ORANGE, '#e9e6df'], ['#1c1c1e', '#1d1d1f', JAUNE, '#e2e5e9']]
};

// ---------- Motifs fictifs, dessinés dans une boîte de 200 × 200 ----------
const MOTIFS = {
  soleil: (e, a) => `<circle cx="100" cy="78" r="58" fill="${a}"/><circle cx="100" cy="78" r="40" fill="none" stroke="${e}" stroke-width="6"/>
    <rect x="30" y="112" width="140" height="10" fill="${e}"/><rect x="48" y="128" width="104" height="8" fill="${e}"/>
    <text x="100" y="178" text-anchor="middle" ${POLICE} font-size="34" fill="${e}" letter-spacing="4">SOLEA</text>`,
  vague: (e, a) => `<path d="M20 70 Q45 45 70 70 T120 70 T170 70" fill="none" stroke="${a}" stroke-width="12" stroke-linecap="round"/>
    <path d="M20 100 Q45 75 70 100 T120 100 T170 100" fill="none" stroke="${e}" stroke-width="12" stroke-linecap="round"/>
    <text x="100" y="168" text-anchor="middle" ${POLICE} font-size="44" fill="${e}" letter-spacing="2">KORA</text>`,
  lumen: (e, a) => `<text x="100" y="80" text-anchor="middle" ${POLICE} font-size="50" fill="${e}">LUMEN</text>
    <text x="100" y="128" text-anchor="middle" ${POLICE} font-size="50" fill="none" stroke="${e}" stroke-width="2">LUMEN</text>
    <rect x="62" y="146" width="76" height="12" rx="6" fill="${a}"/>`,
  atelier: (e, a) => `<circle cx="100" cy="100" r="88" fill="none" stroke="${e}" stroke-width="6"/><circle cx="100" cy="100" r="74" fill="none" stroke="${e}" stroke-width="2"/>
    <text x="100" y="78" text-anchor="middle" ${POLICE} font-size="20" fill="${e}" letter-spacing="3">ATELIER</text>
    <text x="100" y="134" text-anchor="middle" ${POLICE} font-size="58" fill="${a}">09</text>`,
  damier: (e, a) => { let s = ''; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) s += `<rect x="${40 + i * 30}" y="${20 + j * 30}" width="30" height="30" fill="${e}"/>`;
    return s + `<circle cx="100" cy="80" r="22" fill="${a}"/><text x="100" y="178" text-anchor="middle" ${POLICE} font-size="28" fill="${e}" letter-spacing="3">DAMIER</text>`; },
  badge: (e, a) => `<path d="M100 14 L176 48 L168 128 Q150 172 100 190 Q50 172 32 128 L24 48 Z" fill="${e}"/>
    <path d="M100 52 L116 90 L156 92 L124 116 L136 156 L100 132 L64 156 L76 116 L44 92 L84 90 Z" fill="${a}"/>`,
  mora: (e, a) => `<rect x="20" y="60" width="160" height="80" rx="6" fill="${e}"/><text x="100" y="114" text-anchor="middle" ${POLICE} font-size="40" fill="${a}" letter-spacing="4">MORA</text>`
};
const motif = (nom, e, a, cx, cy, taille) => `<g transform="translate(${cx - taille / 2} ${cy - taille / 2}) scale(${taille / 200})">${MOTIFS[nom](e, a)}</g>`;

// ---------- Éléments communs ----------
function defs(tissu) {
  return `<defs>
    <radialGradient id="fond" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset="1" stop-color="#000000" stop-opacity=".06"/></radialGradient>
    <linearGradient id="volume" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".3" stop-color="#fff" stop-opacity=".10"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".20"/></linearGradient>
    <linearGradient id="hauteur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".10"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient>
    <filter id="flou" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
    <filter id="pli" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5"/></filter>
  </defs>`;
}
const ombreSol = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#000" opacity=".22" filter="url(#flou)"/>`;
const ombrePortee = d => `<path d="${d}" transform="translate(10 16)" fill="#000" opacity=".18" filter="url(#flou)"/>`;
const volume = d => `<path d="${d}" fill="url(#volume)"/><path d="${d}" fill="url(#hauteur)"/>`;
const plis = (lignes) => lignes.map(l => `<path d="${l}" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="7" filter="url(#pli)"/>`).join('');
const fonce = (c, o = .18) => `<path d="${c}" fill="#000" opacity="${o}"/>`;

// ---------- Dessins des produits ----------
function tshirt([t, e, a], { large = false, motifNom = 'soleil' } = {}) {
  const k = large ? 28 : 0;
  const d = `M${340 - k / 2} 165 L${250 - k} ${190 + k / 3} Q${190 - k} 215 ${150 - k} ${300 + k / 2} L${215 - k} ${345 + k} L${265 - k} ${300 + k} Q${262 - k} 470 ${262 - k} 640 Q400 652 ${538 + k} 640 Q${538 + k} 470 ${535 + k} ${300 + k} L${585 + k} ${345 + k} L${650 + k} ${300 + k / 2} Q${610 + k} 215 ${550 + k} ${190 + k / 3} L${460 + k / 2} 165 Q400 152 ${340 - k / 2} 165 Z`;
  return { corps: `${ombreSol(400, 655, 220 + k, 22)}${ombrePortee(d)}<path d="${d}" fill="${t}"/>
    ${fonce(`M${340 - k / 2} 165 Q400 152 ${460 + k / 2} 165 Q400 215 ${340 - k / 2} 165 Z`, .28)}
    <path d="M${338 - k / 2} 166 Q400 222 ${462 + k / 2} 166" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="12"/>
    ${motif(motifNom, e, a, 400, 335, large ? 190 : 160)}
    ${plis([`M${280 - k} 560 Q330 590 360 630`, `M${520 + k} 420 Q500 500 470 560`, `M${262 - k} 320 Q300 330 320 380`])}${volume(d)}`, zoom: [250, 185, 300] };
}
function debardeur([t, e, a]) {
  const d = 'M345 150 L328 150 Q322 250 262 300 Q262 470 262 640 Q400 652 538 640 Q538 470 538 300 Q478 250 472 150 L455 150 Q400 262 345 150 Z';
  return { corps: `${ombreSol(400, 655, 200, 22)}${ombrePortee(d)}<path d="${d}" fill="${t}"/>
    ${fonce('M345 150 Q400 190 455 150 Q400 262 345 150 Z', .25)}
    <path d="M343 152 Q400 270 457 152" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="9"/>
    ${motif('lumen', e, a, 400, 400, 170)}${plis(['M290 560 Q330 590 350 630', 'M520 420 Q505 500 480 560'])}${volume(d)}`, zoom: [250, 260, 300] };
}
function sweat([t, e, a], capuche) {
  const d = 'M330 190 L240 215 Q185 240 165 330 L140 600 L205 612 L242 382 L262 362 Q262 500 265 650 Q400 662 535 650 Q538 500 538 362 L558 382 L595 612 L660 600 L635 330 Q615 240 560 215 L470 190 Q400 178 330 190 Z';
  const bords = `<path d="M140 600 L205 612 L200 650 L134 640 Z" fill="${t}"/><path d="M660 600 L595 612 L600 650 L666 640 Z" fill="${t}"/>
    <path d="M265 640 Q400 652 535 640 L535 682 Q400 694 265 682 Z" fill="${t}"/>
    ${fonce('M140 600 L205 612 L200 650 L134 640 Z', .14)}${fonce('M660 600 L595 612 L600 650 L666 640 Z', .2)}${fonce('M265 640 Q400 652 535 640 L535 682 Q400 694 265 682 Z', .12)}`;
  const haut = capuche
    ? `<path d="M318 205 Q300 105 400 92 Q500 105 482 205 Q400 245 318 205 Z" fill="${t}"/>${fonce('M318 205 Q300 105 400 92 Q500 105 482 205 Q400 245 318 205 Z', .12)}
       ${fonce('M346 200 Q346 138 400 126 Q454 138 454 200 Q400 246 346 200 Z', .38)}
       <path d="M380 236 L374 330" stroke="#f4f1ea" stroke-width="6" stroke-linecap="round"/><path d="M420 236 L426 330" stroke="#f4f1ea" stroke-width="6" stroke-linecap="round"/>
       <path d="M310 480 L490 480 L528 588 L272 588 Z" fill="none" stroke="#000" stroke-opacity=".16" stroke-width="5"/>`
    : `${fonce('M335 190 Q400 178 465 190 Q400 238 335 190 Z', .28)}<path d="M333 191 Q400 246 467 191" fill="none" stroke="#000" stroke-opacity=".14" stroke-width="14"/>`;
  return { corps: `${ombreSol(400, 690, 260, 24)}${ombrePortee(d)}<path d="${d}" fill="${t}"/>${bords}${haut}
    ${motif(capuche ? 'atelier' : 'damier', e, a, 400, capuche ? 400 : 360, capuche ? 120 : 160)}
    ${plis(['M200 420 Q215 480 205 560', 'M600 420 Q585 480 595 560', 'M300 600 Q340 620 360 640'])}${volume(d)}`, zoom: [260, 230, 280] };
}
function casquette([t, e, a]) {
  const calotte = 'M228 440 Q232 222 400 208 Q568 222 572 440 Z';
  const visiere = 'M206 438 Q400 486 594 438 Q612 482 566 502 Q400 552 234 502 Q190 482 206 438 Z';
  return { corps: `${ombreSol(400, 540, 230, 24)}${ombrePortee(calotte)}<path d="${calotte}" fill="${t}"/>
    <path d="M400 210 Q330 300 318 440 M400 210 Q470 300 482 440" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="3"/>
    ${motif('badge', e, a, 400, 335, 120)}${volume(calotte)}
    <path d="${visiere}" fill="${t}"/>${fonce(visiere, .22)}<path d="M228 470 Q400 512 572 470" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="3" stroke-dasharray="6 7"/>
    <ellipse cx="400" cy="210" rx="16" ry="9" fill="${t}"/>${fonce('M384 210 a16 9 0 0 0 32 0 Z', .25)}`, zoom: [260, 220, 280] };
}
function bonnet([t, e, a]) {
  const dome = 'M262 470 Q256 232 400 218 Q544 232 538 470 Z';
  const revers = 'M244 452 L556 452 L562 566 Q400 584 238 566 Z';
  let cotes = ''; for (let x = 262; x < 545; x += 16) cotes += `<path d="M${x} 458 L${x - 1} 570" stroke="#000" stroke-opacity=".10" stroke-width="5"/>`;
  return { corps: `${ombreSol(400, 590, 200, 20)}${ombrePortee(dome)}<path d="${dome}" fill="${t}"/>${volume(dome)}
    <path d="${revers}" fill="${t}"/>${fonce(revers, .08)}${cotes}${volume(revers)}
    ${motif('mora', e, a, 400, 510, 110)}<ellipse cx="400" cy="226" rx="34" ry="12" fill="#000" opacity=".08"/>`, zoom: [270, 380, 260] };
}
function tote([t, e, a]) {
  const d = 'M218 292 L582 292 L598 690 L202 690 Z';
  return { corps: `${ombreSol(400, 698, 230, 20)}<path d="M318 300 Q318 132 400 132 Q482 132 482 300" fill="none" stroke="${t}" stroke-width="20"/>
    <path d="M318 300 Q318 132 400 132 Q482 132 482 300" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="20"/>
    ${ombrePortee(d)}<path d="${d}" fill="${t}"/>${motif('soleil', e, a, 400, 485, 230)}
    <path d="M300 292 L300 330 M500 292 L500 330" stroke="#000" stroke-opacity=".15" stroke-width="18"/>
    ${plis(['M240 360 Q260 500 240 640', 'M560 360 Q545 520 565 650'])}${volume(d)}`, zoom: [250, 335, 300] };
}
function sacADos([t, e, a]) {
  const corps = 'M268 232 Q268 168 400 162 Q532 168 532 232 L546 640 Q546 672 514 674 L286 674 Q254 672 254 640 Z';
  const poche = 'M296 470 L504 470 L510 632 Q400 648 290 632 Z';
  return { corps: `${ombreSol(400, 684, 200, 20)}<path d="M372 168 Q372 120 400 120 Q428 120 428 168" fill="none" stroke="${t}" stroke-width="16"/>
    ${fonce('M372 168 Q372 120 400 120 Q428 120 428 168', 0)}${ombrePortee(corps)}<path d="${corps}" fill="${t}"/>
    <path d="${poche}" fill="${t}"/>${fonce(poche, .14)}<path d="M300 486 L500 486" stroke="#000" stroke-opacity=".35" stroke-width="4" stroke-dasharray="3 3"/>
    <rect x="474" y="478" width="10" height="26" rx="3" fill="#cfcfcf"/>
    ${motif('badge', e, a, 400, 330, 120)}${volume(corps)}`, zoom: [270, 210, 260] };
}
function etiquettesTissees([t, e, a]) {
  const etiquette = (y, rot, nom) => {
    let trame = ''; for (let i = 6; i < 130; i += 6) trame += `<path d="M10 ${i} L410 ${i}" stroke="${e}" stroke-opacity=".06" stroke-width="2"/>`;
    return `<g transform="translate(190 ${y}) rotate(${rot} 210 70)">
      <path d="M0 10 L-24 70 L0 130 L420 130 L444 70 L420 10 Z" fill="#000" opacity=".18" transform="translate(8 14)" filter="url(#flou)"/>
      <path d="M0 10 L-24 70 L0 130 Z" fill="${t}"/>${fonce('M0 10 L-24 70 L0 130 Z', .3)}<path d="M420 10 L444 70 L420 130 Z" fill="${t}"/>${fonce('M420 10 L444 70 L420 130 Z', .3)}
      <rect x="0" y="10" width="420" height="120" fill="${t}"/>${trame}
      <text x="210" y="${nom ? 84 : 66}" text-anchor="middle" ${POLICE} font-size="${nom ? 44 : 22}" fill="${e}" letter-spacing="8">${nom ? 'NORVA' : 'ATELIER TEXTILE'}</text>
      ${nom ? `<rect x="180" y="98" width="60" height="6" rx="3" fill="${a}"/>` : `<text x="210" y="100" text-anchor="middle" font-family="Arial" font-size="18" fill="${e}" letter-spacing="3">100 % COTON · TAILLE M</text>`}
      <rect x="0" y="10" width="420" height="120" fill="url(#hauteur)"/></g>`;
  };
  return { corps: etiquette(230, -6, true) + etiquette(430, 4, false), zoom: [170, 200, 460] };
}
function etiquetteCartonnee([t, e, a]) {
  const d = 'M300 250 L380 190 L500 190 Q520 190 520 210 L520 640 Q520 660 500 660 L320 660 Q300 660 300 640 Z';
  return { corps: `<path d="M440 222 Q470 120 560 90 Q620 70 650 110" fill="none" stroke="#8a7f6e" stroke-width="5"/>
    <g transform="rotate(-8 410 420)">${ombrePortee(d)}<path d="${d}" fill="${t}"/><circle cx="440" cy="232" r="14" fill="#e9e6df"/><circle cx="440" cy="232" r="14" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="3"/>
    ${motif('vague', e, a, 410, 390, 170)}<rect x="340" y="520" width="140" height="8" rx="4" fill="${e}" opacity=".7"/><rect x="360" y="545" width="100" height="8" rx="4" fill="${e}" opacity=".4"/>
    <text x="410" y="610" text-anchor="middle" ${POLICE} font-size="26" fill="${e}">29,00</text>${volume(d)}</g>`, zoom: [250, 230, 330] };
}
function chaussettes([t, e, a]) {
  const chaussette = (dx, dy) => {
    const d = 'M330 160 L430 160 L430 470 Q430 520 470 556 L560 608 Q604 640 574 680 Q548 702 500 682 L368 610 Q330 586 330 530 Z';
    return `<g transform="translate(${dx} ${dy})">${ombrePortee(d)}<path d="${d}" fill="${t}"/>
      <path d="M330 160 L430 160 L430 210 L330 210 Z" fill="#000" opacity=".1"/>
      <rect x="330" y="250" width="100" height="22" fill="${e}"/><rect x="330" y="282" width="100" height="22" fill="${a}"/><rect x="330" y="314" width="100" height="22" fill="${e}"/>
      <path d="M500 682 Q548 702 574 680 Q604 640 560 608 L540 596 Q570 650 500 682 Z" fill="${a}"/>
      <path d="M368 610 Q330 586 330 530 L330 500 Q350 580 410 600 Z" fill="${a}"/>${volume(d)}</g>`;
  };
  return { corps: ombreSol(440, 700, 230, 18) + chaussette(-90, -10) + chaussette(30, 30), zoom: [200, 180, 330] };
}
function boite([t, e, a]) {
  return { corps: `${ombreSol(400, 600, 250, 30)}
    <path d="M200 340 L400 430 L400 620 L200 530 Z" fill="${t}"/>${fonce('M200 340 L400 430 L400 620 L200 530 Z', .12)}
    <path d="M400 430 L600 340 L600 530 L400 620 Z" fill="${t}"/>${fonce('M400 430 L600 340 L600 530 L400 620 Z', .26)}
    <path d="M400 250 L600 340 L400 430 L200 340 Z" fill="${t}"/><path d="M400 250 L600 340 L400 430 L200 340 Z" fill="#fff" opacity=".08"/>
    <g transform="matrix(1 -0.45 1 0.45 200 340)"><g transform="translate(30 30) scale(.7)">${MOTIFS.atelier(e, a)}</g></g>
    <path d="M300 385 L300 576" stroke="#000" stroke-opacity=".08" stroke-width="22"/>`, zoom: [220, 220, 360] };
}
function sacShopping([t, e, a]) {
  const face = 'M250 300 L520 300 L520 680 L250 680 Z';
  return { corps: `${ombreSol(420, 690, 220, 20)}<path d="M320 300 Q320 180 385 180 Q450 180 450 300" fill="none" stroke="#5c4b38" stroke-width="7"/>
    <path d="M520 300 L600 282 L600 662 L520 680 Z" fill="${t}"/>${fonce('M520 300 L600 282 L600 662 L520 680 Z', .26)}<path d="M560 291 L560 671" stroke="#000" stroke-opacity=".12" stroke-width="3"/>
    ${ombrePortee(face)}<path d="${face}" fill="${t}"/><rect x="250" y="300" width="270" height="30" fill="#000" opacity=".08"/>
    <circle cx="320" cy="318" r="6" fill="#000" opacity=".4"/><circle cx="450" cy="318" r="6" fill="#000" opacity=".4"/>
    ${motif('lumen', e, a, 385, 490, 190)}${volume(face)}`, zoom: [230, 340, 310] };
}
function cartes([t, e, a]) {
  const verso = t === '#1d1d1f' ? '#f4f1ea' : '#1d1d1f';
  return { corps: `<g transform="rotate(-14 400 400)"><rect x="190" y="230" width="420" height="240" rx="12" fill="#000" opacity=".2" filter="url(#flou)" transform="translate(10 18)"/>
      <rect x="190" y="230" width="420" height="240" rx="12" fill="${verso}"/><rect x="230" y="380" width="160" height="10" rx="5" fill="${t}" opacity=".7"/><rect x="230" y="404" width="220" height="8" rx="4" fill="${t}" opacity=".4"/><rect x="230" y="424" width="180" height="8" rx="4" fill="${t}" opacity=".4"/></g>
    <g transform="rotate(8 420 470)"><rect x="220" y="350" width="420" height="240" rx="12" fill="#000" opacity=".24" filter="url(#flou)" transform="translate(10 18)"/>
      <rect x="220" y="350" width="420" height="240" rx="12" fill="${t}"/>${motif('atelier', e, a, 430, 470, 170)}<rect x="220" y="350" width="420" height="240" rx="12" fill="url(#hauteur)"/></g>`, zoom: [230, 300, 340] };
}
function smartphone([t, , a]) {
  const mini = 'M88 40 L66 46 Q52 52 46 72 L62 82 L72 72 L72 130 Q100 134 128 130 L128 72 L138 82 L154 72 Q148 52 134 46 L112 40 Q100 50 88 40 Z';
  return { corps: `${ombreSol(400, 712, 170, 20)}<rect x="250" y="90" width="300" height="610" rx="44" fill="#000" opacity=".25" filter="url(#flou)" transform="translate(8 14)"/>
    <rect x="250" y="90" width="300" height="610" rx="44" fill="${t}"/><rect x="264" y="104" width="272" height="582" rx="32" fill="#fbfaf7"/>
    <rect x="360" y="114" width="80" height="20" rx="10" fill="${t}"/>
    <rect x="284" y="150" width="70" height="12" rx="6" fill="#1d1d1f"/><circle cx="512" cy="156" r="10" fill="${a}"/>
    <rect x="284" y="180" width="232" height="230" rx="16" fill="#ece8e1"/><g transform="translate(300 192) scale(1)"><path d="${mini}" fill="${a}"/></g>
    <rect x="284" y="428" width="160" height="14" rx="7" fill="#1d1d1f"/><rect x="284" y="452" width="90" height="12" rx="6" fill="#9a9a98"/>
    <rect x="284" y="486" width="110" height="110" rx="12" fill="#e2e6e9"/><rect x="406" y="486" width="110" height="110" rx="12" fill="#efe3d6"/>
    <rect x="284" y="614" width="232" height="44" rx="22" fill="#1d1d1f"/><rect x="360" y="632" width="80" height="8" rx="4" fill="#fff"/>`, zoom: [250, 140, 300] };
}

const DESSINS = {
  'tshirt-col-rond': c => tshirt(c), 'tshirt-oversize': c => tshirt(c, { large: true, motifNom: 'vague' }), 'debardeur': debardeur,
  'sweat-capuche': c => sweat(c, true), 'sweat-col-rond': c => sweat(c, false), 'casquette': casquette, 'bonnet': bonnet,
  'tote-bag': tote, 'sac-a-dos': sacADos, 'etiquette-tissee': etiquettesTissees, 'etiquette-cartonnee': etiquetteCartonnee,
  'chaussettes': chaussettes, 'boite-expedition': boite, 'sac-shopping': sacShopping, 'cartes-visite': cartes, 'ecran-smartphone': smartphone
};

function svg(couleurs, dessin, vue) {
  const [x, y, s] = vue || [0, 0, T];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${T}" height="${T}" viewBox="${x} ${y} ${s} ${s}">${defs(couleurs[0])}
    <rect x="-100" y="-100" width="${T + 200}" height="${T + 200}" fill="${couleurs[3]}"/><rect x="-100" y="-100" width="${T + 200}" height="${T + 200}" fill="url(#fond)"/>
    ${dessin.corps}</svg>`;
}

(async () => {
  fs.mkdirSync(sortie, { recursive: true });
  let total = 0;
  for (const p of PRODUITS) {
    const dessiner = DESSINS[p.id];
    if (!dessiner) throw new Error('Dessin manquant : ' + p.id);
    const [v1, v2] = VARIANTES[p.id];
    const vues = [[v1, null], [v2, null], [v1, 'zoom']];
    for (let i = 0; i < vues.length; i++) {
      const [couleurs, mode] = vues[i];
      const dessin = dessiner(couleurs);
      const fichier = path.join(sortie, `${p.id}-${i + 1}.webp`);
      await sharp(Buffer.from(svg(couleurs, dessin, mode ? dessin.zoom : null))).webp({ quality: 80 }).toFile(fichier);
      total += fs.statSync(fichier).size;
    }
  }
  console.log(PRODUITS.length * 3, 'aperçus de mockups,', Math.round(total / 1024), 'Ko au total');

  // Logo du propriétaire (version noire et version claire pour fond sombre)
  const img = path.join(site, 'images');
  await sharp(path.join(logoSource, 'logo.png')).resize({ width: 480 }).webp({ quality: 90 }).toFile(path.join(img, 'logo.webp'));
  // Version claire pour fond sombre : le noir du logo devient blanc, les couleurs du diaphragme restent
  const { data, info } = await sharp(path.join(logoSource, 'logo.png')).resize({ width: 480 }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const max = Math.max(data[i], data[i + 1], data[i + 2]);
    if (max < 90) { const v = 255 - max; data[i] = data[i + 1] = data[i + 2] = Math.max(v, 230); }
  }
  await sharp(data, { raw: info }).webp({ quality: 90 }).toFile(path.join(img, 'logo-clair.webp'));
  // Diaphragme seul, extrait du logo, pour l'icône de l'onglet
  await sharp(path.join(logoSource, 'logo.png')).extract({ left: 225, top: 230, width: 590, height: 590 }).resize(64).png().toFile(path.join(img, 'icone.png'));
  console.log('Logo converti.');
})().catch(e => { console.error(e); process.exit(1); });
