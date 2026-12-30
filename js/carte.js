/* ===========================================================
   CARTE — Carte continue d'Maar : construction, mise à jour, voyage, ouverture/fermeture.
   =========================================================== */
/* ---------- Carte continue ---------- */
const PAS = 63;                        // unités par 1 % d'énergie (Toundra->Nomades ≈ 15 %)
const PAS_O2 = 80;                      // unités par 1 O₂ (déplacement à découvert) — 160 avant v0.53 : le coût
                                        // était 3× moindre que celui en énergie, or l'énergie se régénère seule
                                        // (+10 %/h) alors que l'O₂ ne revient que par objets. Doublé pour que
                                        // les recharges servent vraiment.
// Cercle (ville ou lieu) contenant un point, ou null. Le Protocole n'est pas une zone d'abri.
function cercleContenant(p){
  for(const fid in VILLES){ const v=VILLES[fid]; if(dist(p.x,p.y,v.x,v.y) < v.r) return v; }
  return null;
}
function bordVers(c, vers){ const a=Math.atan2(vers.y-c.y, vers.x-c.x); return { x:c.x+Math.cos(a)*c.r, y:c.y+Math.sin(a)*c.r }; }
// Longueur du trajet À DÉCOUVERT (hors cercles) : gratuit dans un cercle, mesuré depuis la peau au départ/arrivée.
function distanceOuverte(a, b){
  const ca=cercleContenant(a), cb=cercleContenant(b);
  if(ca && ca===cb) return 0;                                   // même cercle : gratuit
  const ea = ca ? bordVers(ca, b) : a;                          // départ effectif (peau du cercle)
  const eb = cb ? bordVers(cb, a) : b;                          // arrivée effective
  const dx=b.x-a.x, dy=b.y-a.y, sx=eb.x-ea.x, sy=eb.y-ea.y;
  if(dx*sx + dy*sy <= 0) return 0;                              // cercles jointifs/recouvrants
  return Math.min(dist(ea.x,ea.y,eb.x,eb.y), dist(a.x,a.y,b.x,b.y));
}

function construireCarte(){
  const svg=document.querySelector("#carte");
  svg.setAttribute("viewBox",`0 0 ${MONDE.w} ${MONDE.h}`);
  svg.setAttribute("preserveAspectRatio","xMidYMid meet");
  let html = `<image href="images/carte.jpg" x="0" y="0" width="${MONDE.w}" height="${MONDE.h}" preserveAspectRatio="none"/>`;
  // (anciens lieux ◎/★ statiques retirés)
  // Villes de faction
  for(const fid in VILLES){ const v=VILLES[fid]; const f=FACTIONS.find(x=>x.id===fid);
    html += `<g class="ville"><circle cx="${v.x}" cy="${v.y}" r="${v.r}" fill="${f.couleur}22" stroke="${f.couleur}" stroke-width="2.5"/>
      <text x="${v.x}" y="${v.y+6}" text-anchor="middle" class="vlabel" style="fill:${f.couleur}">${f.nom}</text></g>`;
  }
  // Zone de l'antagoniste (bas-gauche, électrique) — non interactive ; entrée interdite en jeu
  html += `<g class="antagoniste" style="pointer-events:none"><circle cx="${ZONE_PROTOCOLE.x}" cy="${ZONE_PROTOCOLE.y}" r="${ZONE_PROTOCOLE.r}" fill="#8a5cf018" stroke="#8a5cf0" stroke-opacity=".6" stroke-dasharray="5 10"/>
    <text x="${ZONE_PROTOCOLE.x}" y="${ZONE_PROTOCOLE.y + ZONE_PROTOCOLE.r + 38}" text-anchor="middle" class="vlabel" style="fill:#b9a0f0">Le Protocole</text></g>`;
  html += `<g id="carte-visee" style="pointer-events:none"></g>`;   // v1.11 : la croix du tap tactile
  html += `<g id="avatar"></g>`;
  svg.innerHTML = html;
  /* ⚠ v0.82 — CLIC HORS DE L'IMAGE. La carte fait 2400×1600 et
     preserveAspectRatio la centre SANS la déformer : dans une fenêtre plus
     large, il reste deux bandes vides à gauche et à droite, À L'INTÉRIEUR du
     SVG. L'écoute portait sur le SVG entier : cliquer dans le vide renvoyait
     des coordonnées valides (bornées au monde) et le voyage partait — d'où
     des déplacements vers le bord sans l'avoir voulu. On refuse désormais
     tout point hors des limites réelles du monde. */
  /* ⚠ v1.11 — AU DOIGT, ON VISE D'ABORD, ON PART ENSUITE.
     Sur écran tactile, `pointermove` et `click` arrivaient dans la même
     seconde : l'aperçu du coût clignotait et le voyage partait aussitôt. Un
     tap de travers coûtait de l'énergie et de l'O₂, sans retour possible.
     Désormais, au doigt : 1er tap = une croix + le coût + un bouton « Partir » ;
     2e tap au même endroit (ou sur le bouton) = départ. Taper ailleurs déplace
     la croix.
     ⚠ LA SOURIS ET LE TRACKPAD NE CHANGENT PAS : le tri se fait sur
     `pointerType === "touch"`, relevé au `pointerdown` (l'événement `click`
     n'expose pas ce champ partout). Un trackpad annonce "mouse". */
  let _dernierPointeur = "mouse";
  svg.addEventListener("pointerdown", e => { _dernierPointeur = e.pointerType || "mouse"; });
  svg.addEventListener("click", e => {
    const p = _carteCoord(svg, e); if(!p) return;
    if(!_dansLaCarte(p)) return;
    if(_dernierPointeur !== "touch"){ voyager(p.x, p.y); return; }
    const c = _aimante(p);                       // tolérance autour des lieux
    /* ⚠ v1.34d — Second toucher PRÈS de la visée (≤ 44 px d'écran) : on part,
       à tout moment, mais vers l'endroit EXACT de ce second toucher.
       Historique : avant v1.33c on partait vers l'ANCIENNE visée (44 px ≈ 290 u
       au téléphone : impossible de corriger de quelques dizaines d'unités — un
       testeur a tourné des heures autour de la bouture de Q15). La v1.33c
       exigeait un double toucher en < 700 ms : toucher le cercle orange plus
       tard ne faisait rien (retour testeur). Désormais : toucher le cercle =
       partir ; toucher juste à côté = partir juste là (précision gardée) ;
       toucher loin = déplacer la visée. Le bouton « Partir » reste là. */
    if(_visee && dist(c.x, c.y, _visee.x, _visee.y) < _toleranceTap()){ _effacerVisee(); voyager(c.x, c.y); return; }
    _poserVisee(c.x, c.y);
  });

  /* Aperçu du coût AVANT de cliquer. Reprend exactement le calcul de voyager()
     — même projection hors du cercle du Protocole, même distanceOuverte, mêmes
     aptitudes — sinon l'estimation mentirait. Le survol ne débite rien.
     `pointermove` couvre souris ET stylet ; sur écran tactile il n'y a pas de
     survol, l'aperçu s'affiche alors au premier contact avant le clic. */
  svg.addEventListener("pointermove", e => {
    if((e.pointerType||"mouse") === "touch") return;   // v1.11 : au doigt, c'est la visée qui affiche
    const p = _carteCoord(svg, e); if(!p) return;
    if(!_dansLaCarte(p)){ _apercuCout(null); return; }
    _apercuCout(p.x, p.y);
  });
  svg.addEventListener("pointerleave", () => { if(!_visee) _apercuCout(null); });
}

function _carteCoord(svg, e){
  const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  const m = svg.getScreenCTM(); if(!m) return null;
  return pt.matrixTransform(m.inverse());
}

/* Renvoie {coutE, coutO, dOpen} pour une destination — la vérité du calcul est
   ici, voyager() s'en sert aussi : deux formules séparées finiraient par
   diverger et l'aperçu deviendrait faux sans prévenir. */
/* ⚠ v0.94b — `depuis` (optionnel) : calculer un trajet depuis un AUTRE point
   que la position actuelle, pour savoir si le retour sera encore possible une
   fois arrivé. Tout le reste est inchangé, et surtout : la formule reste ICI,
   en un seul endroit (voir l'avertissement dans allerA). */
function coutTrajet(x, y, depuis){
  const src = depuis || etat.pos;
  if(!src || src.x===undefined) return null;
  x = Math.max(0, Math.min(MONDE.w, x));
  y = Math.max(0, Math.min(MONDE.h, y));
  const z = ZONE_PROTOCOLE, dp = dist(x, y, z.x, z.y);
  if(dp < z.r){ const a = Math.atan2(y - z.y, x - z.x); x = z.x + Math.cos(a)*z.r; y = z.y + Math.sin(a)*z.r; }
  const dFull = dist(src.x, src.y, x, y);
  if(dFull < 6) return null;
  const dOpen = distanceOuverte(src, {x, y});
  return {
    dOpen,
    coutE: dOpen>0 ? aptEnergieDeplacement(Math.max(1, Math.round(dOpen/PAS)))   : 0,
    coutO: dOpen>0 ? aptO2Deplacement(coutO2(Math.max(1, Math.round(dOpen/PAS_O2)))) : 0
  };
}

/* ===========================================================
   O₂ : LE RETOUR, ET L'APPEL DE DÉTRESSE (v0.94b)
   ⚠⚠ LE BLOCAGE QU'ON CORRIGE. L'O₂ ne remonte QUE dans le rayon de TA ville
   (`dans_zone_faction` joint `villes` sur ta faction — une cité étrangère ne
   te rend rien) ou par une Recharge / un Tank. Aucune régénération dans le
   temps, contrairement à l'énergie. Et la garde de la v0.58 refuse tout trajet
   dont le coût atteint l'O₂ restant. À 1 %, un joueur ne pouvait donc plus ni
   bouger, ni rentrer, ni mourir : le seul état du jeu dont on ne sortait pas
   en jouant. Un testeur y a passé la soirée.
   Deux réponses : on PRÉVIENT avant de franchir le point de non-retour, et on
   SECOURT ceux qui l'ont franchi.
   ⚠ Une seule destination, ta ville, sur toutes les cartes — présentes et à
     venir. « La ville la plus proche » déposerait le joueur au sec devant une
     porte qui ne s'ouvre pas pour lui. */
const SECOURS_SOL = 500;
/* ⚠ 500 et pas 200 comme en orbite : une Recharge rend 25 d'O₂ pour ~105 ₡ au
   marché (340 ₡ en boutique), donc refaire 100 % coûte 420 ₡ au marché. En
   dessous de ce prix, l'appel de détresse remplacerait l'achat de recharges et
   la survie n'aurait plus de coût. Plafonné à ce que le joueur possède : il
   repart quoi qu'il arrive, règle d'or de l'orbite. */

// Destination du remorquage : TA cité. Une escorte te ramène chez toi.
/* (v2.98 : villeRetour retirée — l'appel de détresse ramène dans SA cité par le serveur, secours_sol.) */

/* ⚠ v0.94b — LA CITÉ LA PLUS PROCHE, PAS LA SIENNE. L'air se refait dans le
   rayon de N'IMPORTE QUELLE cité (`air_respirable` côté serveur) : viser sa
   propre cité annoncerait « retour impossible » à un joueur planté à côté
   d'une ville étrangère parfaitement respirable. Deux questions distinctes :
   où puis-je respirer (n'importe où), et où me ramène-t-on (chez moi). */
function citeLaPlusProche(depuis){
  if(typeof VILLES!=="object" || !depuis) return null;
  let best = null;
  for(const f of Object.keys(VILLES)){
    const v = VILLES[f];
    const d = dist(depuis.x, depuis.y, v.x, v.y);
    if(!best || d < best.d) best = { d, f, x:v.x, y:v.y };
  }
  return best;
}
function nomCite(f){
  const e = (typeof FACTIONS!=="undefined" && Array.isArray(FACTIONS)) ? FACTIONS.find(z=>z.id===f) : null;
  return (e && e.nom) ? ((typeof facNom==="function") ? facNom(e.id) : e.nom) : "une cité";   // v3.51 : « rejoindre le Rhizome »
}

/* O₂ qu'il faudra pour rejoindre la cité respirable la plus proche depuis
   `depuis`. null si on ne sait pas, 0 si on y est déjà (trajet < 6 u). */
function coutRetourO2(depuis){
  const v = citeLaPlusProche(depuis); if(!v || !depuis) return null;
  const c = coutTrajet(v.x, v.y, depuis);
  return c ? c.coutO : 0;
}
// Une source d'O₂ dans le sac ? (la liste vient d'EFFET_CONSO, pas d'une copie)
function o2DansLeSac(){
  if(typeof EFFET_CONSO!=="object" || !etat.sac) return false;
  return Object.keys(etat.sac).some(id => (etat.sac[id]|0) > 0
      && EFFET_CONSO[id] && (EFFET_CONSO[id].o2|0) > 0);
}
/* ⚠ v0.94b — LE SECOURS NE S'OUVRE PAS QU'AUX PERDUS DÉFINITIFS. Première
   version : le bouton n'apparaissait qu'une fois le retour devenu impossible.
   C'était demander au joueur d'AGGRAVER sa situation — de s'éloigner encore —
   pour avoir le droit d'être secouru. Un seul refus d'O₂ suffit désormais.
   Les deux autres conditions tiennent l'abus fermé : hors d'une ville, et rien
   à respirer dans le sac. Se vider exprès pour 500 ₡ ne fait gagner que le
   trajet du retour, qui vaut moins que ça en Recharges. */
let _refusO2 = false;

// Retour devenu impossible : le cas grave, qui ouvre le secours sans attendre.
function retourImpossible(){
  const besoin = coutRetourO2(etat.pos);
  if(besoin==null) return false;
  return besoin > 0 && besoin >= (etat.jauges ? (etat.jauges.o2|0) : 0);
}
function bloqueSansO2(){
  if(typeof horsSilene==="function" && horsSilene()) return false;   // l'orbite et les planètes ont leurs propres règles (v0.98)
  if(typeof villeActuelle==="function" && villeActuelle()) return false;
  if(o2DansLeSac()) return false;                              // il lui reste de quoi respirer
  return _refusO2 || retourImpossible();
}

async function secoursSol(){
  if(!bloqueSansO2()){ journal("Tu n'es pas bloqué : tu peux encore rejoindre ta cité.","alerte"); return; }
  /* ⚠ Pas de dette (décision du 19/09) : on prend ce qu'il a, et l'affaire est
     close. Une dette supposerait un mécanisme entier — la retenir sur quoi, et
     jusqu'à quand — pour un joueur qui est, par définition, déjà à sec. */
  const frais = Math.min(SECOURS_SOL, Math.max(0, etat.credits||0));
  if(!await confirmerJoli("Appel de détresse", `Appel de détresse : une escorte vient te chercher et te ramène chez toi.\n\nCoût : ${frais} ₡${frais<SECOURS_SOL?" — tout ce qu'il te reste":` (tarif : ${SECOURS_SOL} ₡)`}.\n\nContinuer ?`, "Appeler")) return;
  /* ⚠ v2.98 (v300, K271, anti-triche) — L'APPEL PASSE PAR LE SERVEUR (secours_sol). Avant,
     ce code débitait les crédits en mémoire, posait le joueur chez lui et sauvegardait la
     position : la sauvegarde ne déplace plus personne. Le serveur vérifie les mêmes
     conditions que bloqueSansO2 (sur Silène, hors d'une cité, rien à respirer dans le sac,
     un trajet refusé faute d'O₂ ou le retour impossible), prend 500 ₡ ou ce qu'il reste,
     ramène dans SA cité et rend l'air. rpcAvecSolde pousse d'abord les crédits en attente,
     puis applique le solde renvoyé. */
  let r = null;
  try{ r = await rpcAvecSolde("secours_sol", {}, "solde"); }catch(e){ r = null; }
  const d = r && r.data;
  if(!d){ journal("Le serveur n'a pas répondu — réessaie.","alerte"); return; }
  if(!d.ok){
    if(d.err === "pas_bloque") journal("Tu n'es pas bloqué : tu peux encore rejoindre ta cité.","alerte");
    else if(d.err === "o2_sac") journal("Tu as encore de quoi respirer dans ton sac : utilise-le d'abord.","alerte");
    else if(d.err === "prison") journal("Tu es en prison — impossible d'agir jusqu'à ta libération.","alerte");
    else if(d.err === "pause") journal("Personnage en pause.","alerte");   // v3.48 (v337)
    else if(d.err === "patrouille"){ journal("Une patrouille du Protocole te barre la route : règle d'abord la rencontre.","alerte"); if(typeof ouvrirPatrouille === "function") ouvrirPatrouille(); }
    else if(d.err === "mort"){ if(typeof ouvrirCouloirMort === "function") ouvrirCouloirMort(); }
    else journal(`Appel de détresse refusé par le serveur (${d.err || "réponse vide"}).`,"alerte");
    _refusO2 = false; if(typeof majCarte==="function") majCarte();
    return;
  }
  etat.pos = { x:d.x, y:d.y };
  if(typeof d.energie === "number"){ etat.energie = d.energie; etat.energieMaj = Date.now(); }
  if(d.jauges){ etat.jauges = etat.jauges || {};
    etat.jauges.o2 = d.jauges.o2; etat.jauges.sante = d.jauges.sante; etat.jauges.moral = d.jauges.moral; }
  _refusO2 = false;   // il est rentré : le bouton se referme
  if(typeof sauvegarder==="function") sauvegarder();
  journal(`Appel de détresse : une escorte te ramène à ta cité. −${d.frais|0} ₡. Refais tes réserves d'O₂ avant de repartir.`,"alerte","voyage");
  if(typeof majApresDeplacement==="function") majApresDeplacement();
  if(typeof afficher==="function") afficher();
}

/* Le point est-il sur l'image, et non dans une bande vide du SVG ? */
function _dansLaCarte(p){ return p && p.x >= 0 && p.y >= 0 && p.x <= MONDE.w && p.y <= MONDE.h; }

/* ---------- v1.11 — Visée tactile ---------- */
/* ⚠ DEUX TOLÉRANCES, ET SURTOUT PAS LA MÊME (erreur corrigée le 23/09).
   · L'aimantation vers un lieu se mesure DANS LE MONDE : 40 unités ≈ 940 m.
   · Le second tap se mesure À L'ÉCRAN : reconnaître « le même endroit » au
     pixel du monde est impossible au doigt. Sur un téléphone, la carte fait
     ~322 px de large pour 2400 unités, donc 40 unités ≈ 5 px — personne ne
     retape là-dedans. On convertit 44 px (la cible tactile de référence) en
     unités de monde, selon la taille réelle de la carte à l'écran : ça vaut
     ~330 unités sur un téléphone et ~110 sur un grand écran. */
const VISEE_TOLERANCE = 40;          // aimantation vers les cités (unités du monde)
const VISEE_TAP_PX    = 44;          // marge du second tap (pixels d'écran)
function _uniteParPixel(){
  const svg = document.querySelector("#carte"); if(!svg) return 7.5;
  const r = svg.getBoundingClientRect();
  if(!r.width || !r.height) return 7.5;
  // preserveAspectRatio "meet" : l'échelle est la PLUS PETITE des deux.
  const ech = Math.min(r.width / MONDE.w, r.height / MONDE.h);
  return ech > 0 ? 1 / ech : 7.5;
}
function _toleranceTap(){ return Math.max(VISEE_TOLERANCE, VISEE_TAP_PX * _uniteParPixel()); }
let _visee = null;
function _lieuxAimantes(){
  const l = [];
  for(const fid in VILLES){ const v = VILLES[fid]; l.push({ x:v.x, y:v.y }); }
  return l;
}
function _aimante(p){
  let best = null, bd = VISEE_TOLERANCE;
  for(const l of _lieuxAimantes()){ const d = dist(p.x, p.y, l.x, l.y); if(d < bd){ bd = d; best = l; } }
  return best ? { x:best.x, y:best.y } : { x:p.x, y:p.y };
}
function _dessinerVisee(){
  const g = document.querySelector("#carte-visee"); if(!g) return;
  if(!_visee){ g.innerHTML = ""; return; }
  const a = etat.pos || posDefaut();
  g.innerHTML = `<line x1="${a.x}" y1="${a.y}" x2="${_visee.x}" y2="${_visee.y}"
      stroke="#ff9a44" stroke-width="3" stroke-dasharray="14 10" stroke-opacity=".85"/>
    <circle cx="${_visee.x}" cy="${_visee.y}" r="26" fill="none" stroke="#ff9a44" stroke-width="4"/>
    <line x1="${_visee.x-38}" y1="${_visee.y}" x2="${_visee.x+38}" y2="${_visee.y}" stroke="#ff9a44" stroke-width="3"/>
    <line x1="${_visee.x}" y1="${_visee.y-38}" x2="${_visee.x}" y2="${_visee.y+38}" stroke="#ff9a44" stroke-width="3"/>`;
}
function _poserVisee(x, y){
  _visee = { x, y };
  _dessinerVisee();
  _apercuCout(x, y);
  let b = document.querySelector("#carte-partir");
  if(!b){
    const z = document.querySelector("#carte-apercu");
    if(z && z.parentElement){
      b = document.createElement("button");
      b.id = "carte-partir"; b.className = "mini";
      b.addEventListener("click", _partirVisee);
      z.parentElement.appendChild(b);
    }
  }
  if(b){ const c = (typeof coutTrajet === "function") ? coutTrajet(x, y) : null;
    b.textContent = c ? `Partir (−${c.coutE} % én.${c.coutO ? ` · −${c.coutO} O₂` : ""})` : "Partir";
    b.hidden = false; }
}
function _effacerVisee(){
  _visee = null; _dessinerVisee(); _apercuCout(null);
  const b = document.querySelector("#carte-partir"); if(b) b.hidden = true;
}
function _partirVisee(){
  if(!_visee) return;
  const v = _visee; _effacerVisee();
  voyager(v.x, v.y);
}

let _apercuDer = "";
function _apercuCout(x, y){
  const z = document.querySelector("#carte-apercu"); if(!z) return;
  if(x === null){ if(_apercuDer!==""){ _apercuDer=""; z.innerHTML=""; } return; }
  const c = coutTrajet(x, y);
  let h = "";
  if(!c) h = "";
  else if(c.dOpen <= 0) h = `<span class="ap-ok">Trajet gratuit</span>`;
  else {
    const manqueE = (etat.energie|0) < c.coutE;
    const manqueO = (etat.jauges && (etat.jauges.o2|0) <= c.coutO);   // même règle que voyager()
    // v0.94b : le point de non-retour, annoncé AVANT le clic.
    const retour = manqueO ? null : coutRetourO2({ x, y });
    const resteApres = (etat.jauges ? (etat.jauges.o2|0) : 0) - c.coutO;
    const sansRetour = (retour != null && retour > 0 && retour >= resteApres);
    h = `<span class="${manqueE?"ap-ko":"ap-ok"}">−${c.coutE} énergie</span>`
      + `<span class="${manqueO?"ap-ko":"ap-ok"}">−${c.coutO} O₂</span>`
      + (manqueE||manqueO ? `<span class="ap-ko">insuffisant</span>`
         : sansRetour ? `<span class="ap-ko">retour impossible</span>` : "");
  }
  if(h !== _apercuDer){ _apercuDer = h; z.innerHTML = h; }   // évite de réécrire à chaque pixel
}
/* ===========================================================
   DISTANCES (v0.82) — le coût des trajets, sans survol.
   Deux tableaux : depuis TA position (ce qui sert à décider), puis la grille
   entre cités (fixe). Les chiffres passent par coutTrajet(), donc ils tiennent
   compte des aptitudes ET de la boisson en cours : afficher un barème brut
   mentirait à un Nomade qui a investi dans Voyageur.
   ⚠ Valeurs pour un trajet DIRECT : contourner l'anneau du Protocole coûte
   davantage, et coutTrajet() le reflète depuis ta position. */
function _coutEntre(a, b){
  const memo = etat.pos;
  etat.pos = { x:a.x, y:a.y };
  const c = coutTrajet(b.x, b.y);
  etat.pos = memo;
  return c || { coutE:0, coutO:0 };
}
function _cellCout(c){
  return c.coutE<=0 ? `<span class="itip-gris">—</span>`
                    : `${c.coutE} %<span class="itip-gris"> · ${c.coutO} O₂</span>`;
}
function ouvrirDistances(){
  const z=document.querySelector("#modale-distances"); if(!z) return;
  const ids=Object.keys(VILLES);
  const nom=id=>((FACTIONS.find(f=>f.id===id)||{}).nom)||id;

  // (a) depuis la position actuelle
  let h=`<h4 class="gsec">Depuis ta position</h4><div class="dist-depuis">`;
  const depuis=ids.map(id=>({ id, c:coutTrajet(VILLES[id].x, VILLES[id].y) }))
                  .sort((a,b)=>((a.c&&a.c.coutE)||0)-((b.c&&b.c.coutE)||0));
  for(const d of depuis){
    const c=d.c||{coutE:0,coutO:0};
    const trop=(etat.energie|0) < c.coutE || (etat.jauges && (etat.jauges.o2|0) <= c.coutO);
    h+=`<div class="dist-ligne${trop?" ko":""}"><b>${nom(d.id)}</b><span>${c.coutE<=0?"tu y es":`${c.coutE} % · ${c.coutO} O₂`}</span></div>`;
  }
  h+=`</div>`;

  // (b) grille entre cités
  h+=`<h4 class="gsec">Entre les cités</h4>
      <div class="dist-grille-boite"><table class="dist-grille"><tr><th></th>${ids.slice(0,-1).map(i=>`<th>${nom(i)}</th>`).join("")}</tr>`;
  for(let r=1;r<ids.length;r++){
    h+=`<tr><th>${nom(ids[r])}</th>`;
    for(let c=0;c<ids.length-1;c++){
      h+= c<r ? `<td>${_cellCout(_coutEntre(VILLES[ids[c]], VILLES[ids[r]]))}</td>` : `<td class="vide-c"></td>`;
    }
    h+=`</tr>`;
  }
  h+=`</table></div>
      <p class="vide" style="margin:10px 0 0">Énergie et O₂ pour un trajet <b>direct</b>, <b>avec tes aptitudes et ta boisson en cours</b>. Contourner l'anneau du Protocole coûte davantage.</p>`;

  z.querySelector("#distances-corps").innerHTML=h;
  z.classList.add("ouverte"); z.setAttribute("aria-hidden","false");
}
function fermerDistances(){
  const z=document.querySelector("#modale-distances"); if(!z) return;
  z.classList.remove("ouverte"); z.setAttribute("aria-hidden","true");
}

function majCarte(){
  if(!etat.pos || etat.pos.x===undefined) etat.pos=posDefaut();
  const ce=document.querySelector("#carte-energie"); if(ce){ const e=Math.floor(etat.energie); ce.textContent=e; document.querySelector("#cj-energie").classList.toggle("bas", e<20); }
  const co=document.querySelector("#carte-o2"); if(co){ const o=Math.floor(etat.jauges.o2); co.textContent=o; document.querySelector("#cj-o2").classList.toggle("bas", o<20); }
  /* v0.94b — le bouton n'apparaît QUE si le joueur est réellement coincé, et
     il est créé ici plutôt que dans index.html pour rester avec sa condition :
     un bouton toujours présent serait un taxi à 500 ₡. */
  const barre = document.querySelector("#carte-distances");
  let bs = document.querySelector("#carte-secours");
  if(bloqueSansO2()){
    if(!bs && barre && barre.parentElement){
      bs = document.createElement("button");
      bs.id = "carte-secours"; bs.className = "mini danger";
      bs.textContent = "Appel de détresse";
      bs.addEventListener("click", secoursSol);
      barre.parentElement.insertBefore(bs, barre);
    }
  } else if(bs){ bs.remove(); }
  const av=document.querySelector("#avatar");
  if(av){ const col=(FACTIONS.find(f=>f.id===etat.faction)||{}).couleur||"#ff9a44";
    av.innerHTML=`<circle cx="${etat.pos.x}" cy="${etat.pos.y}" r="15" fill="#0a1730" stroke="${col}" stroke-width="4"/><circle cx="${etat.pos.x}" cy="${etat.pos.y}" r="6" fill="${col}"/>`; }
  const ville=villeActuelle(); let t;
  /* ⚠ « Repos et comptoir disponibles » retiré : ces deux services n'existent
     plus. Et « Tu es à Les Nomades » était bancal — les noms de faction
     portent leur article, on n'en met donc pas devant. */
  if(ville){ const fc=FACTIONS.find(f=>f.id===ville); t=`<b style="color:${fc.couleur}">${fc.nom}</b> <span style="color:var(--sourdine)">— ta zone de faction.</span>`; }
  else if(surAnneauProtocole()){ t=`<b style="color:#b9a0f0">Anneau du Protocole.</b> <span style="color:var(--sourdine)">L'Ombre de ta faction peut hacker le Protocole ici. On ne peut pas entrer dans la zone.</span>`; }
  else { t=`Zone sauvage.`;
    /* Mention retirée : le minage/la chasse ne se font plus n'importe où en
       zone sauvage, seulement sur un `lieu` (filon, terrain de chasse), déjà
       signalé juste au-dessus. */ }
  document.querySelector("#region-info").innerHTML = t + ` <span style="color:var(--sourdine)">· pos. ${Math.round(etat.pos.x)}, ${Math.round(etat.pos.y)}</span>`;
  if(surAnneauProtocole()){ const ri=document.querySelector("#region-info"); if(ri){ const hb=document.createElement("button"); hb.className="mini"; hb.textContent="Hacker le Protocole"; hb.style.marginLeft="8px"; hb.addEventListener("click",()=>{ if(typeof hackerProtocoleDepuisCarte==="function") hackerProtocoleDepuisCarte(); }); ri.appendChild(hb); } }
  if(typeof majMarqueursQuete==="function") majMarqueursQuete();
  /* v1.33f — En-tête de la carte : version COURTE (une ligne). Le texte
     complet reste dans le bandeau du hub (#region-info) et au survol. */
  const cl=document.querySelector("#carte-lieu");
  if(cl){
    cl.innerHTML = (typeof surAnneauProtocole==="function" && !villeActuelle() && surAnneauProtocole())
      ? `<b style="color:#b9a0f0">Anneau du Protocole</b> <span style="color:var(--sourdine)">— zone interdite</span>`
      : t;
    const tmp=document.createElement("div"); tmp.innerHTML=t; cl.title = tmp.textContent.trim();
  }
  if(typeof majDebris==="function") majDebris();   // v1.31 : panneau des débris
  majHub();
}
async function voyager(x, y){
  if(!etat.pos || etat.pos.x===undefined) etat.pos=posDefaut();
  if(etat.enPause){ journal("Personnage en pause.","alerte"); return; }
  if(typeof enPrison==="function" && enPrison()){ journal("Tu es en prison — impossible d'agir jusqu'à ta libération.","alerte"); return; }
  // Reste dans les limites de la carte (pas de hors-image)
  x = Math.max(0, Math.min(MONDE.w, x));
  y = Math.max(0, Math.min(MONDE.h, y));
  // Clic sur (ou tout près d') un repère ★ de quête : on va à son centre (v0.61).
  const rq = (typeof repereQueteSous==="function") ? repereQueteSous(x, y) : null;
  if(rq){ x = rq.x; y = rq.y; }
  // Protocole : impossible d'entrer dans le cercle -> on est projeté sur l'anneau (le trait)
  const z = ZONE_PROTOCOLE, dp = dist(x, y, z.x, z.y);
  if(dp < z.r){ const a = Math.atan2(y - z.y, x - z.x); x = z.x + Math.cos(a) * z.r; y = z.y + Math.sin(a) * z.r; }
  // ⚠ Le calcul est délégué à coutTrajet(), la MÊME fonction que l'aperçu au
  //    survol : dupliquer la formule ici la ferait diverger tôt ou tard, et
  //    l'aperçu se mettrait à annoncer un prix différent de celui débité.
  const c = coutTrajet(x, y);
  if(!c) return;                                   // trop court (< 6 u) ou position inconnue
  /* ⚠⚠ v2.98 (v300, K271, anti-triche) — LE SERVEUR FAIT LE TRAJET. Avant, ce code
     calculait le prix, le faisait débiter (agir, motif « deplacement »), puis écrivait
     la nouvelle position dans la sauvegarde : une sauvegarde trafiquée posait le joueur
     n'importe où, sans rien payer. Désormais `deplacer(x, y)` calcule le prix depuis la
     position qu'IL connaît (même formule que coutTrajet, copiée et vérifiée sur 600
     trajets : node outils/o_banc.js . deplsrv), le débite et écrit la position ; la
     sauvegarde ne la change plus. coutTrajet reste ici pour l'aperçu et les distances.
     ⚠ Les deux gardes de la v0.58 et de la v0.94b sont maintenant au serveur, qui voit
     le VRAI niveau d'O₂ : refus « o2 » (le trajet coûterait tout l'O₂ — noté pour
     l'appel de détresse, comme `_refusO2`), et « non_retour » (rien n'est payé : on
     demande, puis on rappelle avec confirme). Mêmes phrases qu'avant. */
  let r = await _deplacerServeur(x, y, false);
  if(r && r.err === "non_retour"){
    /* ⚠ v0.94b — LE POINT DE NON-RETOUR. On AVERTIT, on n'interdit pas :
       interdire reproduirait le blocage un pas plus tôt, et le joueur peut avoir
       ses raisons (une Recharge dans le sac, un gisement à visiter). */
    if(!await confirmerJoli("Point de non-retour", `Après ce trajet il te restera ${Math.max(0, r.reste|0)} d'O₂, et il en faut ${r.retour|0} pour rejoindre ${r.cite?nomCite(r.cite):"une cité"}, la plus proche de là-bas.\n\nTu ne pourras plus respirer sans recharge. Continuer ?`, "Continuer", true)) return;
    r = await _deplacerServeur(x, y, true);
  }
  if(!r || !r.ok){ _refusDeplacement(r); return; }
  const dOpen = Number(r.d_ouverte) || 0, coutE = r.cout_e|0, coutO = r.cout_o|0;
  etat.pos = { x:r.x, y:r.y };
  if(typeof sauvegarder==="function") sauvegarder();
  if(etat.pas) etat.pas.deplace=true;
  // v0.91 : les déplacements ont leur propre catégorie de journal.
  journal((dOpen<=0 ? `Déplacement dans la zone (gratuit).`
                    : `Déplacement (${Math.round(dOpen)} u à découvert). −${coutE} % énergie, −${coutO} O₂.${r.air ? " L'air de la cité remplit tes réserves : O₂ au maximum." : ""}`)   // v4.07 (v364, K418)
          + (surAnneauProtocole()?" Tu es sur l'anneau du Protocole.":""), "", "voyage");
  apresAction();
  if(typeof queteArrivee==="function") queteArrivee();
  if(typeof debrisApresDeplacement==="function") debrisApresDeplacement();   // v1.31 : visière (chaud/froid)
  /* v3.48 (v337, K360) : la patrouille est tirée par le serveur à l'arrivée (réponse `patrouille`). */
  if(r.patrouille && typeof ouvrirPatrouille==="function") ouvrirPatrouille();
}

/* v2.98 (v300) — l'appel au serveur, et ce qu'il renvoie appliqué comme agirServeur le fait
   (énergie, jauges, sac, mort). null : pas de réponse (le message est déjà dit). */
async function _deplacerServeur(x, y, confirme){
  if(typeof sb === "undefined"){ journal("Le serveur n'a pas répondu — réessaie.","alerte"); return null; }
  const args = { p_x:x, p_y:y, p_confirme:!!confirme };
  try{
    let { data, error } = await sb.rpc("deplacer", args);
    // session perdue : refus AVANT tout effet, on peut reprendre la session et rejouer une fois (comme agirServeur)
    if(!error && data && data.err === "non_connecte" && typeof reprendreSession === "function" && await reprendreSession()){
      ({ data, error } = await sb.rpc("deplacer", args));
    }
    if(error || !data){ journal("Le serveur n'a pas répondu — réessaie.","alerte"); return null; }
    if(data.etat && typeof _appliquerEtatStocks === "function") _appliquerEtatStocks(data.etat);
    if(typeof data.energie === "number"){ etat.energie = data.energie; etat.energieMaj = Date.now(); }
    if(data.jauges){ etat.jauges = etat.jauges || {};
      etat.jauges.o2 = data.jauges.o2; etat.jauges.sante = data.jauges.sante; etat.jauges.moral = data.jauges.moral; }
    if(data.mort && typeof ouvrirCouloirMort === "function") ouvrirCouloirMort();
    return data;
  }catch(e){ journal("Connexion au serveur perdue — réessaie.","alerte"); return null; }
}
function _refusDeplacement(r){
  if(!r) return;
  const err = r.err;
  if(err === "o2"){
    /* v0.94b — le message disait de recharger sans dire OÙ : l'O₂ ne remonte
       que dans le rayon de TA cité, ou par une Recharge / un Tank. */
    if(etat.jauges && typeof r.o2 === "number") etat.jauges.o2 = r.o2;
    journal(`Pas assez d'O₂ pour ce trajet (−${r.cout_o|0}, il t'en reste ${r.o2|0}) : tu suffoquerais en route. Avance par étapes, respire une Recharge, ou entre dans une cité, la tienne ou non — c'est là que l'air se refait.`,"alerte");
    _refusO2 = true;   // v0.94b : un refus suffit à ouvrir l'appel de détresse (le serveur l'a noté aussi)
    if(bloqueSansO2()) journal(`Si tu ne peux plus rejoindre aucune cité, lance un appel de détresse depuis la carte (${SECOURS_SOL} ₡, ou ce qu'il te reste).`,"alerte");
    if(typeof majCarte==="function") majCarte();   // fait apparaître le bouton tout de suite
  }
  else if(err === "energie") journal("Pas assez d'énergie. Attends (+10 %/h) ou monte de niveau.","alerte");
  else if(err === "prison")  journal("Tu es en prison — impossible d'agir jusqu'à ta libération.","alerte");
  else if(err === "pause")   journal("Personnage en pause.","alerte");
  else if(err === "mort"){ if(typeof ouvrirCouloirMort === "function") ouvrirCouloirMort(); }
  else if(err === "court") return;                 // trop court (< 6 u) : rien, comme avant
  else if(err === "secteur") journal("Tu n'es pas sur Silène : cette carte ne te concerne pas pour l'instant.","alerte");
  else if(err === "patrouille"){ journal("Une patrouille du Protocole te barre la route : règle d'abord la rencontre.","alerte"); if(typeof ouvrirPatrouille === "function") ouvrirPatrouille(); }   // v3.48 (v337)
  else if(err === "non_connecte"){ if(typeof alerteSessionPerdue === "function") alerteSessionPerdue(); else journal("Session expirée — recharge la page.","alerte"); }
  else { journal(`Déplacement refusé par le serveur (${err || "réponse vide"}).`,"alerte"); console.warn("[deplacer] refus :", r); }
}

/* ---------- Inscription ---------- */
/* v1.11 : la visée tactile ne survit pas à l'ouverture ni à la fermeture —
   sinon un second tap, plus tard, partirait vers un point oublié. */
function ouvrirCarte(){ _effacerVisee(); document.querySelector("#modale-carte").classList.add("ouverte"); majCarte(); }
function fermerCarte(){ _effacerVisee(); document.querySelector("#modale-carte").classList.remove("ouverte"); }

/* ===========================================================
   v1.34e — VISÉE AU DOIGT pour les autres cartes (La Braise, Le Suaire,
   Triptolème), même règle que Silène (v1.34d) : 1er toucher = cercle + coût +
   bouton « Partir » ; second toucher à ≤ 44 px du cercle = partir vers
   l'endroit EXACT touché ; plus loin = le cercle se déplace. À la souris :
   un clic = un trajet (inchangé). Avant, au doigt, un toucher partait
   AUSSITÔT, sans voir le coût (au sol, l'O₂ compte double).
   o = { cout(x,y) → texte du bouton ou null, partir(x,y), nom(x,y) → nom du lieu ou null }.
   v1.88f — `nom` (facultatif) : au premier toucher, la barre dit OÙ l'on va
   (« La station — Partir (…) »), comme les étiquettes de Silène (retour des testeurs).
   Les cartes se redessinent en entier (innerHTML) : appeler .redessiner()
   à la fin de leur mise à jour.
   =========================================================== */
function viseeTactile(svg, o){
  let pointeur = "mouse", v = null, barre = null;
  svg.addEventListener("pointerdown", e => { pointeur = e.pointerType || "mouse"; });
  const upp = () => {   // unités de la carte par pixel d'écran
    const r = svg.getBoundingClientRect(), vb = svg.viewBox && svg.viewBox.baseVal;
    if(!r.width || !r.height || !vb || !vb.width) return 7.5;
    const e = Math.min(r.width / vb.width, r.height / vb.height); return e > 0 ? 1 / e : 7.5;
  };
  const NS = "http://www.w3.org/2000/svg";
  const dessiner = () => {
    let g = svg.querySelector(":scope > g.visee-tactile");
    if(!v){ if(g) g.remove(); return; }
    if(!g){ g = document.createElementNS(NS, "g"); g.setAttribute("class", "visee-tactile"); svg.appendChild(g); }
    const r = 14 * upp(), w = Math.max(1, 2 * upp());
    g.innerHTML = `<circle cx="${v.x}" cy="${v.y}" r="${r}" fill="rgba(255,138,61,.18)" stroke="#ff8a3d" stroke-width="${w}"/>`
      + `<circle cx="${v.x}" cy="${v.y}" r="${w*1.2}" fill="#ff8a3d"/>`;
  };
  const effacer = () => { v = null; dessiner(); if(barre) barre.hidden = true; };
  const partir = () => { if(!v) return; const p = v; effacer(); o.partir(p.x, p.y); };
  const poser = (x, y) => {
    v = { x, y }; dessiner();
    if(!barre){
      barre = document.createElement("div"); barre.className = "visee-barre";
      barre.innerHTML = `<span class="visee-nom"></span><button class="mini" type="button"></button>`;
      barre.querySelector("button").addEventListener("click", partir);
      (svg.parentElement || svg).insertAdjacentElement("afterend", barre);
    }
    const t = o.cout(x, y), n = o.nom ? o.nom(x, y) : null;
    barre.querySelector("button").textContent = t ? `Partir (${t})` : "Partir";
    const sn = barre.querySelector(".visee-nom"); if(sn){ sn.textContent = n || ""; sn.hidden = !n; }
    barre.hidden = false;
  };
  return {
    clic(x, y){
      if(pointeur !== "touch"){ effacer(); o.partir(x, y); return; }
      if(v && Math.hypot(x - v.x, y - v.y) < 44 * upp()){ effacer(); o.partir(x, y); return; }
      poser(x, y);
    },
    effacer, redessiner: dessiner,
    /* v1.34i — pour la barre de traque (traque.js) : poser la visée sur des
       coordonnées tapées, lire où elle est, partir vers un point exact. */
    poser, vise: () => v ? { x:v.x, y:v.y } : null,
    allerA: (x, y) => { effacer(); o.partir(x, y); }
  };
}

