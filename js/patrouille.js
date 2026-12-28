/* ===========================================================
   PATROUILLE — Rencontres du Protocole pendant les déplacements à découvert.
   Déclenchée depuis voyager() (carte.js) quand le trajet sort des cercles
   (dOpen > 0). Une patrouille surgit avec une probabilité de base, réduite par
   l'aptitude Discrétion. Une fenêtre propose 4 options :
     • Combattre        — surtout la Force (moteur resoudreCombat).
     • Se faufiler      — surtout l'Agilité, + Discrétion ; échec = combat en embuscade.
     • Hacker           — si Ordinateur de hacking équipé ; surtout l'Intelligence, + Intrusion.
                          v2.61 (K201 → K203) : une sortie propre (XP, Registre), SANS butin ;
                          plafond 75 % ; échec = embuscade. (Brouiller une sonde garde sa formule : chanceHack, sonde.js.)
     • Créer une diversion — sacrifie un objet du sac, fuite assurée.
   Remplace l'ancienne action « Chasser une créature » (plus d'animaux).
   ⚠⚠ v3.48 (v337, K360, anti-triche) — LE SERVEUR TIRE ET RÈGLE LES PATROUILLES. La rencontre est tirée par
   `deplacer` (et `deplacer_sol` pendant une chute de débris) à l'arrivée d'un trajet à découvert, et ATTEND d'être
   réglée (patrouille_rencontre : ni trajet, ni changement de carte, ni secours d'ici là ; elle revient au
   rechargement, patrouille_etat). Les quatre choix passent par `patrouille_agir` : combat, se faufiler, pirater,
   diversion, avec les mêmes formules (recopiées dans _patrouille_cfg, comparées sur 600 cas : node outils/o_banc.js .
   patrsrv) ; le serveur donne l'XP, paie le butin, compte le Registre et applique les blessures. Avant : la page
   tirait tout, et patrouille_neutralisee payait sur sa parole (5 butins par jour, d'où qu'on soit).
   Ce fichier garde les chiffres (RÉFÉRENCE du barème serveur, lus par les outils), la fenêtre et les phrases.
   =========================================================== */
const PATROUILLE_TAUX          = 0.15;   // probabilité de base par déplacement à découvert
const PATROUILLE_TAUX_DISCRET  = 0.10;   // avec Discrétion (om1)
/* ⚠ v2.89 (v291) — LE BUTIN EST TIRÉ PAR LE SERVEUR (`patrouille_neutralisee`). Les trois constantes qui suivent
   (et PATROUILLE_DROPS) restent ici comme RÉFÉRENCE du barème, copiée au serveur (barème dupliqué, BACKEND_PLAN §6),
   et lue par outils/o_economie.js. Changer une valeur = changer aussi la fonction serveur. */
const PATROUILLE_DROP_TAUX     = 0.55;   // v1.11 : 0,35 → 0,55 (butin plus souvent)
const PATROUILLE_DROP_DOUBLE   = 0.25;   // v1.11 : et, dans ce cas, 1 fois sur 4 un SECOND objet
const PATROUILLE_CRISTAL       = 0.02;   // chance de lâcher un Cristal de Nyx (seule source ordinaire du jeu)
/* ⚠ v0.94b — L'XP DES PATROUILLES ÉTAIT DÉJÀ DONNÉE, mais INVISIBLE :
   `gagnerXp()` ne journalise rien, et le message ne parlait que des crédits.
   Un testeur a donc demandé « un peu d'XP en gagnant contre une patrouille »
   alors qu'il en recevait dix depuis toujours. Les montants ne changent pas,
   on les ANNONCE — et ils sont nommés ici plutôt qu'écrits en dur dans deux
   fichiers, pour ne pas créer un barème en double de plus. */
const XP_PATROUILLE      = 10;   // vaincue au combat (actions.js)
const XP_PATROUILLE_HACK = 8;    // piratée sans dégâts (ici)
const XP_PATROUILLE_FAUFILE = 5; // v3.76 (v345, K381) : se faufiler rapporte de l'XP (× Registre) ; avant : rien
const ITEM_HACK = "fab_ordinateur_de_hacking";
/* v4.01 (v360, K412) — LES TROIS COMPÉTENCES COMPTENT, CELLE DU CHOIX DOUBLE (demande de l'autrice, 27-28/12).
   Avant : la Force seule au combat, l'Agilité seule pour se faufiler, l'Intelligence seule pour pirater ; tout le monde perdait 3 combats
   sur 4, même au niveau 18. Note = (Force + Agilité + Intelligence + celle du choix) ÷ 4, compétences EFFECTIVES (équipement, boisson,
   moral à 0). La chance suit ces points, en ligne droite entre deux : [note, chance]. Repères : 10 = début du jeu, 30 = niveau 16,
   45 = niveau 30 équilibré (vers le 3ᵉ ou 4ᵉ mois), 60 et plus = niveau 40 ou spécialiste.
   RÉFÉRENCE : copiée dans _patrouille_cfg (`chances`), jouée par _patrouille_courbe. À changer aux DEUX (o_patrsrv compare). */
const PATR_CHANCES = {
  combat:   [[0,0.155],[10,0.22],[30,0.40],[45,0.62],[60,0.75],[80,0.87],[110,0.95]],
  faufiler: [[0,0.30], [10,0.33],[30,0.46],[45,0.60],[60,0.70],[80,0.80],[110,0.90]],
  pirater:  [[0,0.30], [10,0.32],[30,0.41],[45,0.52],[60,0.60],[80,0.67],[110,0.75]]
};
function patrChance(choix){
  const F = forceEffective(), A = agiliteEffective(), I = intelligenceEffective();
  const note = (F + A + I + (choix === "combat" ? F : choix === "faufiler" ? A : I)) / 4, t = PATR_CHANCES[choix];
  for(let k = 1; k < t.length; k++)
    if(note < t[k][0]) return t[k-1][1] + (t[k][1] - t[k-1][1]) * (note - t[k-1][0]) / (t[k][0] - t[k-1][0]);
  return t[t.length-1][1];
}
/* RÉFÉRENCE : la chance de pirater, avant la méfiance (_patrouille_chances) ; lue par o_patrsrv. */
function patrouillePirater(){ return Math.min(HACK_PLAFOND, patrChance("pirater") + (_apt("om4") ? HACK_INTRUSION : 0)); }
/* v2.61 (K202, K203) — la chance de BROUILLER UNE SONDE (v4.01 : elle ne sert plus aux patrouilles). Avant : 45 % + Intrusion 25, plafond 90 %
   (Intrusion et 100 d'Intelligence suffisaient à toucher le plafond). */
const HACK_BASE = 0.30, HACK_INTRUSION = 0.20, HACK_PLAFOND = 0.75;
function chanceHack(){
  const int = (typeof intelligenceEffective === "function") ? intelligenceEffective() : 10;
  const intrusion = (typeof _apt === "function") ? _apt("om4") : false;
  return Math.min(HACK_PLAFOND, HACK_BASE + (intrusion ? HACK_INTRUSION : 0) + int/500);
}
/* v1.11 — BUTIN ÉLARGI (demande de l'autrice : « que ça renfloue le marché »).
   Une patrouille vaincue lâchait 5 objets possibles ; elle en lâche désormais
   15, tous de DÉBUT ou de MILIEU de formation — lingots, fils, panneaux,
   consommables courants. ⚠ Volontairement AUCUN objet de fin de formation, ni
   arme lourde, ni vaisseau : ce sont des patrouilleurs dépouillés, pas un
   entrepôt. ⚠ Ces objets se revendent : garder la liste au ras des matières
   premières, sinon le marché n'a plus besoin des artisans. */
/* ⚠ v2.89 (v291) : RÉFÉRENCE — copiée dans `patrouille_neutralisee` (tableau `v_pool`), seule à tirer. */
const PATROUILLE_DROPS = [
  "fab_composant_simple","fab_circuit_imprime","fab_cablage","voltane","silite",
  "fab_fil","fab_lingot_de_voltane","fab_lingot_de_givrite","fab_lingot_de_cendrite",
  "fab_panneau_de_sylve","fab_plaque_de_coque","fab_biofil_renforce",
  "fab_panneau_composite","fab_composant_avance","fab_servomoteur"
];
/* ⚠ AUCUN CONSOMMABLE dans cette liste (décision du 23/09) : ration, kit de
   soin, recharge d'O₂ se consomment et se rachètent — les faire tomber gratuit
   couperait l'herbe sous le pied des Biotech, qui en vivent. Le butin doit être
   de la MATIÈRE et des PIÈCES, revendables et retransformables. */

/* v1.12 — LES HEURES NE SE VALENT PLUS. Le serveur tire six segments de 4 h par
   jour : calme ×0,5, ordinaire ×1, dense ×1,6 (table `patrouille_horaires`).
   Le client ne connaît que le facteur de L'HEURE EN COURS — on sent qu'il y a
   du monde dehors, on ne lit pas le programme. Celui-ci s'achète : c'est le
   guet du Stratège (`guet_payer`, Bureau).
   ⚠ `chancePatrouille()` est SYNCHRONE (appelée au milieu d'un déplacement) :
   on garde donc le facteur en mémoire et on le rafraîchit à part. En cas de
   doute — jamais chargé, hors ligne — il vaut 1 : le comportement d'avant. */
let _facteurPatrouille = 1;
async function chargerFacteurPatrouille(){
  chargerRegistre();                                                       // v1.45 : le palier, au même rythme
  if(typeof sb === "undefined" || !sb) return;
  try{ const { data } = await sb.rpc("patrouille_facteur");
    if(data && data.facteur) _facteurPatrouille = Number(data.facteur) || 1;
  }catch(e){ if(typeof _catchLog === "function") _catchLog(e, "patrouille.js#facteur"); }
}
/* Un segment dure 4 h : toutes les 10 min suffisent largement, et on relit
   au retour au premier plan (les minuteries d'un onglet caché sont gelées). */
rythme("patrouille", 600000, () => { if((typeof _pretASynchro === "function" && !_pretASynchro())) return; return chargerFacteurPatrouille(); }, { auRetour:true });   // v3.59 : joueur connecté seulement (voir debris.js)
/* (avant la v3.59 : appelée même sans joueur connecté.) */

/* ===========================================================
   v1.45 — LE REGISTRE DU PROTOCOLE (PASSATION F ; serveur v170).
   Une priorité par joueur, jamais montrée en chiffre : le serveur ne renvoie
   que le PALIER. Effets sur les patrouilles, par palier (F12, validés 03/10).
   Gains déclarés : registre_patrouille('battue' +3 | 'piratee' +2), 5 par jour.
   =========================================================== */
const REGISTRE_PALIERS = {
  inconnu:     { nom:"Inconnu du registre", freq:1,    durete:0, butin:1,    xp:1,    cristal:PATROUILLE_CRISTAL },
  signale:     { nom:"Signalé",             freq:1.08, durete:1, butin:1.15, xp:1.10, cristal:PATROUILLE_CRISTAL },
  recherche:   { nom:"Recherché",           freq:1.15, durete:2, butin:1.30, xp:1.20, cristal:0.025 },
  prioritaire: { nom:"Prioritaire",         freq:1.25, durete:4, butin:1.50, xp:1.30, cristal:0.03  }
};
let _registrePalier = "inconnu";
function registreEffets(){ return REGISTRE_PALIERS[_registrePalier] || REGISTRE_PALIERS.inconnu; }
/* v1.45b — infobulle du palier (même modèle que les compétences : survol à la
   souris, tap au doigt via TIP_SEL dans systeme.js). Elle dit aussi les deux
   plafonds : 5 patrouilles et 10 sondes comptées par jour. */
function _registreEffetsTexte(R){
  if(R.freq === 1) return "Aucun effet pour l'instant.";
  const pct = x => Math.round((x - 1) * 100);
  return `Patrouilles ${pct(R.freq)} % plus fréquentes, dureté +${R.durete}, crédits +${pct(R.butin)} %, XP +${pct(R.xp)} %, Cristal ${String(R.cristal * 100).replace(".", ",")} %.`;
}
function _majFicheRegistre(){
  const el = document.querySelector("#stat-registre"); if(!el) return;
  const R = registreEffets();
  el.hidden = false;
  el.innerHTML = `<span class="reg-note" tabindex="0">Registre du Protocole : <b>${R.nom}</b> <span class="reg-i">ⓘ</span>`
    + `<span class="tip" role="tooltip"><b>Le Registre du Protocole</b><br>`
    + `Le Protocole tient un registre de ceux qu'il cherche. Chaque action contre lui t'y fait monter ; le calme t'en fait redescendre, un peu chaque jour (pas pendant une pause ni au Couloir).<br>`
    + `Plus tu es haut, plus ses patrouilles te trouvent et résistent — mais plus elles rapportent.<br><br>`
    + `<b>Ton palier : ${R.nom}</b><br>${_registreEffetsTexte(R)}<br><br>`
    + `<b>Ce qui compte</b><br>Patrouille battue ou piratée (<b>5 par jour au plus</b>), expédition victorieuse contre le Protocole, hack de l'Ombre, sonde détruite (<b>10 par jour au plus</b>). Au-delà, le Registre ne compte plus.<br>Et après 5 patrouilles battues ou piratées dans la journée, les suivantes se méfient : <b>plus de butin</b> (ni crédits ni objets), et elles sont de plus en plus dures ; l'XP, elle, reste.<br><br>`   /* v3.78 : « tu gagnes toujours ton butin » était faux pour les patrouilles (méfiance, PATR_BUTIN_JOUR) — signalé par un joueur, 13/12 */
    + `Paliers : Inconnu du registre → Signalé → Recherché → Prioritaire.</span></span>`;
}
async function chargerRegistre(){
  try{ const { data } = await sb.rpc("registre_lire"); if(data && data.ok && REGISTRE_PALIERS[data.palier]) _registrePalier = data.palier; }
  catch(e){ if(typeof _catchLog==="function") _catchLog(e, "patrouille.js#registre"); }
  _majFicheRegistre();
}
// v3.48 (v337) — après une patrouille réglée par le serveur : le palier du Registre et les deux avis d'avant (plafond du
//   jour, palier qui monte). `d` : la réponse de patrouille_agir (registre = compté ou non, palier, palier_avant).
function _registreApres(d){
  if(!d) return;
  if(d.registre === false){
    const j = (typeof jourDeJeu === "function") ? jourDeJeu() : new Date().toDateString();
    if(etat._registrePlafond !== j){ etat._registrePlafond = j;
      journal("Registre du Protocole : 5 patrouilles comptées aujourd'hui. Les suivantes rapportent toujours leur butin, mais ne font plus monter ton palier avant demain.", "gain"); }   // v3.37 (K333) : en bleu
  }
  if(REGISTRE_PALIERS[d.palier]){
    const avant = REGISTRE_PALIERS[d.palier_avant] ? d.palier_avant : _registrePalier;
    _registrePalier = d.palier; _majFicheRegistre();
    const ordre = Object.keys(REGISTRE_PALIERS);
    if(avant !== d.palier && ordre.indexOf(d.palier) > ordre.indexOf(avant))
      journal(`Registre du Protocole : tu es désormais « ${registreEffets().nom} ». Les patrouilles te cherchent davantage — et rapportent plus.`, "alerte");
  }
}

/* RÉFÉRENCE (v3.48) : la chance de rencontre est calculée par le serveur (_patrouille_chance) ; lue par o_patrsrv. */
function chancePatrouille(){
  const base = (typeof _apt==="function" && _apt("om1")) ? PATROUILLE_TAUX_DISCRET : PATROUILLE_TAUX;
  const m = (typeof boissonMod==="function") ? boissonMod("patrouille", 1) : 1;   // v0.79 : Poussière de route / Le coup du départ
  const deb = (typeof debrisPatrouilleIci==="function" && debrisPatrouilleIci()) ? DEBRIS_PATR_FREQ : 1;   // v1.31 : carte des débris ×1,5
  const len = (typeof fleauLentille==="function") ? fleauLentille() : 1;   // v2.06 (K123) : éclat de lentille du Fléau, ×⅔
  return Math.max(0, Math.min(0.6, base * m * _facteurPatrouille * deb * registreEffets().freq * len));   // v1.45 : Registre
}
// L'Ordinateur de hacking doit être ÉQUIPÉ (en main) pour pouvoir hacker.
function ordiHackEquipe(){ return !!(etat.equipement && (etat.equipement.arme===ITEM_HACK || etat.equipement.arme2===ITEM_HACK)); }

// Butin technologique d'une patrouille neutralisée (chance + place au sac). Renvoie l'id lâché ou null.
/* ⚠ Renvoie un TABLEAU d'identifiants depuis la v1.11 (0, 1 ou 2 objets) :
   les appelants (actions.js, le hack de patrouille) l'affichent en liste. */
/* ===========================================================
   v1.83 — LES PATROUILLES SE MÉFIENT (H90). Contre l'enchaînement de
   patrouilles pour le butin : par JOUR DE JEU, seules les 5 premières
   patrouilles neutralisées (combat ou piratage) rapportent crédits et objets ;
   ensuite, plus que l'XP. Et à partir de la 6ᵉ, chacune est un peu plus dure
   POUR CE JOUEUR : +4 de dureté au combat et −5 points de chance de piratage
   par patrouille au-delà de 5 (plafonds +40 et −40). Tout repart à zéro le
   lendemain. (Compteur côté client, comme le combat lui-même — chantier
   anti-triche.)
   =========================================================== */
const PATR_BUTIN_JOUR = 5, PATR_DURETE_PAS = 4, PATR_DURETE_MAX = 40, PATR_HACK_PAS = 0.05, PATR_HACK_MAX = 0.40;
function _patrJour(){
  const j = (typeof jourDeJeu === "function") ? jourDeJeu() : new Date().toISOString().slice(0, 10);
  if(!etat.patrJour || etat.patrJour.jour !== j) etat.patrJour = { jour:j, n:0 };
  return etat.patrJour;
}
function patrouilleMefianceDurete(){ return Math.min(PATR_DURETE_MAX, Math.max(0, _patrJour().n - PATR_BUTIN_JOUR + 1) * PATR_DURETE_PAS); }
function patrouilleMefianceHack(){ return Math.min(PATR_HACK_MAX, Math.max(0, _patrJour().n - PATR_BUTIN_JOUR + 1) * PATR_HACK_PAS); }
/* (v3.48, v337 : patrouilleNeutraliseeServeur retirée — patrouille_agir compte, paie et donne l'XP.) */
/* { fab_fil:2, voltane:1 } → [ "fab_fil", "fab_fil", "voltane" ] (pour _butinTexte). */
function _butinListe(objets){
  const liste = [];
  for(const id in (objets || {})) for(let k = 0; k < (objets[id]|0); k++) liste.push(id);
  return liste;
}
/* Rend « 2× Fil, 1× Lingot de voltane » à partir de la liste. */
function _butinTexte(liste){
  if(!liste || !liste.length) return "";
  const n = {}; for(const id of liste) n[id] = (n[id]||0) + 1;
  return Object.keys(n).map(id => `+${n[id]} ${item(id) ? item(id).nom : id}`).join(", ");
}

/* v3.48 (v337, K360) — la rencontre est tirée par le serveur (deplacer, deplacer_sol, piratage raté du Protocole) : on
   ouvre la fenêtre quand il le dit (`patrouille: true`). Au chargement, une rencontre en attente revient. Vrai si la
   fenêtre s'est ouverte. (Le bouton « Patrouilles On/Off » de la console vaut pour un compte dev : le serveur lit
   `protocoleActif` dans sa sauvegarde.) */
async function patrouilleReprendre(){
  if(typeof sb === "undefined" || !sb) return false;
  let d = null;
  try{ const r = await sb.rpc("patrouille_etat"); d = r && r.data; }
  catch(e){ if(typeof _catchLog === "function") _catchLog(e, "patrouille.js#etat"); d = null; }
  if(!d || !d.ok || !d.attente) return false;
  ouvrirPatrouille();
  return true;
}

/* ---------- Modale ---------- */
let _patrMonte = false;
function monterPatrouille(){
  if(_patrMonte) return;
  const st = document.createElement("style");
  st.textContent = `
    #patrouille-modale{ position:fixed; inset:0; z-index:200; background:rgba(4,8,20,.82); display:grid; place-items:center; padding:20px; }
    #patrouille-modale[hidden]{ display:none; }
    .patr-cadre{ width:min(460px,96vw); max-height:92vh; overflow:auto; background:var(--surface,#0d1e30); border:1px solid var(--coral,#ff5257); border-radius:var(--r-s,14px 6px 14px 6px); padding:18px 20px; box-shadow:0 20px 60px rgba(0,0,0,.6); color:var(--texte,#dfe8f2); font-family:"Exo 2",sans-serif; }
    .patr-tete{ font-family:"Space Mono",monospace; letter-spacing:.10em; text-transform:uppercase; color:var(--coral,#ff5257); font-size:13px; margin-bottom:6px; }
    .patr-desc{ font-size:14px; margin:0 0 14px; line-height:1.4; }
    .patr-choix{ display:flex; flex-direction:column; gap:8px; }
    .patr-opt{ text-align:left; background:rgba(16,41,78,.5); border:1px solid var(--line,#243a52); border-left:2px solid var(--line,#243a52); border-radius:10px 4px 10px 4px; padding:10px 12px; cursor:pointer; color:var(--texte,#dfe8f2); font-family:inherit; }
    .patr-opt:hover:not(:disabled){ border-left-color:var(--orange,#ff8a3d); background:rgba(255,138,61,.06); }
    .patr-opt:disabled{ opacity:.45; cursor:not-allowed; }
    .patr-opt b{ display:block; font-size:14px; font-weight:600; }
    .patr-opt .patr-sous{ font-family:"Space Mono",monospace; font-size:10.5px; color:var(--sourdine,#7f93a8); }
    .patr-div-liste{ display:flex; flex-direction:column; gap:6px; max-height:min(46vh,320px); overflow-y:auto; margin-top:4px; padding-right:4px; }
    .patr-div-ligne{ display:flex; align-items:center; gap:8px; background:rgba(16,41,78,.5); border:1px solid var(--line,#243a52); border-radius:8px; padding:7px 10px; cursor:pointer; color:var(--texte,#dfe8f2); }
    .patr-div-ligne:hover{ border-color:var(--orange,#ff8a3d); }
    .patr-div-ligne .qte{ margin-left:auto; font-family:"Space Mono",monospace; font-size:11px; color:var(--sourdine,#7f93a8); }
    #patrouille-modale .mini{ background:rgba(16,41,78,.7); border:1px solid var(--line,#243a52); color:var(--texte,#dfe8f2); border-radius:8px; padding:7px 12px; font-family:inherit; font-size:12px; cursor:pointer; margin-top:10px; }
    #patrouille-modale .mini:hover{ border-color:var(--orange,#ff8a3d); }
  `;
  document.head.appendChild(st);
  const m = document.createElement("div"); m.id="patrouille-modale"; m.hidden=true;
  document.body.appendChild(m);
  _patrMonte = true;
}
function fermerPatrouille(){ const m=document.querySelector("#patrouille-modale"); if(m) m.hidden=true; }

function ouvrirPatrouille(){
  monterPatrouille();
  const m = document.querySelector("#patrouille-modale");
  const aHack  = ordiHackEquipe();
  // v0.97 — un objet lié ne se sacrifie pas : il ne compte pas comme « de quoi faire diversion ».
  const aObjet = (etat.sacOrdre||[]).some(id => (etat.sac[id]||0)>0 && !(typeof estObjetLie==="function" && estObjetLie(id)));
  m.innerHTML = `<div class="patr-cadre">
    <div class="patr-tete">⚠ Patrouille du Protocole</div>
    <p class="patr-desc">Une patrouille de sentinelles du Protocole te barre la route. Que fais-tu ?</p>
    <div class="patr-choix">
      <button class="patr-opt" data-p="combattre"><b>Combattre</b><span class="patr-sous">Surtout la Force · butin possible</span></button>
      <button class="patr-opt" data-p="faufiler"><b>Se faufiler</b><span class="patr-sous">Surtout l'Agilité · +${XP_PATROUILLE_FAUFILE} XP · échec = embuscade</span></button>
      <button class="patr-opt" data-p="hacker" ${aHack?"":"disabled"}><b>Hacker la patrouille</b><span class="patr-sous">${aHack?"Surtout l'Intelligence · passer sans dégât, sans butin · échec = embuscade":"Équipe un Ordinateur de hacking"}</span></button>
      <button class="patr-opt" data-p="diversion" ${aObjet?"":"disabled"}><b>Créer une diversion</b><span class="patr-sous">${aObjet?"Sacrifie un objet du sac · fuite assurée":"Aucun objet à sacrifier"}</span></button>
    </div>
  </div>`;
  m.hidden = false;
  m.querySelectorAll("[data-p]").forEach(b=>b.addEventListener("click", ()=>patrouilleChoix(b.dataset.p)));
}

/* v3.48 (v337, K360) — un choix, réglé par le serveur (patrouille_agir). Refus dits ; la rencontre attend toujours. */
const PATROUILLE_REFUS = {
  pause:    "Personnage en pause.",
  prison:   "Tu es en prison — impossible d'agir jusqu'à ta libération.",
  materiel: "Équipe un Ordinateur de hacking pour pirater la patrouille.",
  objet:    "Cet objet n'est plus dans ton sac.",
  lie:      "Cet objet ne se sacrifie pas.",
  perime:   "Cet objet était périmé : il est parti à la poubelle. Choisis-en un autre.",
  manque:   "Cet objet n'est plus dans ton sac.",
  choix:    "Choix inconnu."
};
let _patrEnCours = false;
async function _patrouilleAgir(choix, item){
  if(_patrEnCours) return;
  _patrEnCours = true;
  let d = null;
  try{
    const r = await rpcAvecSolde("patrouille_agir", { p_choix: choix, p_item: item || null }, "solde");
    if(r && r.error) throw new Error(r.error.message);
    d = r && r.data;
  }catch(e){ if(typeof _catchLog === "function") _catchLog(e, "patrouille.js#agir"); d = null; }
  finally{ _patrEnCours = false; }
  if(!d){ journal("Le serveur n'a pas répondu — réessaie.","alerte"); return; }
  if(d.etat && typeof _appliquerEtatStocks === "function") _appliquerEtatStocks(d.etat);
  if(d.jauges){ etat.jauges = etat.jauges || {}; ["o2","sante","moral"].forEach(g => { if(typeof d.jauges[g] === "number") etat.jauges[g] = d.jauges[g]; }); }
  if(typeof d.xp_total === "number" && typeof adopterXpTotal === "function") adopterXpTotal(d.xp_total);
  if(!d.ok){
    if(d.err === "pas_de_patrouille"){ fermerPatrouille(); return; }
    if(d.err === "mort"){ fermerPatrouille(); if(typeof ouvrirCouloirMort === "function") ouvrirCouloirMort(); return; }
    if(d.err === "non_connecte"){ if(typeof alerteSessionPerdue === "function") alerteSessionPerdue(); return; }
    journal(PATROUILLE_REFUS[d.err] || `Refusé par le serveur (${d.err || "réponse vide"}).`,"alerte");
    if(d.err === "perime" || d.err === "objet" || d.err === "manque") patrouilleDiversionListe();
    return;
  }
  fermerPatrouille();
  /* v3.69 — tout le compte rendu de la rencontre dans UN encart de résultat (il reste jusqu'au clic, même quand la
     fenêtre de la rencontre se ferme et change de vue ; avant, ses deux ou trois bulles disparaissaient aussitôt). */
  const _encX = { xp:d.xp|0, type: d.issue === "defaite" ? "alerte" : "gain" };
  if(d.issue === "victoire" && d.butin){ _encX.objets = d.objets || {}; _encX.credits = d.credits|0; }
  else if(d.issue === "diversion") _encX.moins = [`−1 ${item(d.item) ? item(d.item).nom : d.item}`];
  else if(d.issue === "defaite") _encX.moins = [`−${d.sante|0} santé`, `−${d.moral|0} moral`];
  const _encT = d.issue === "victoire" ? "Patrouille neutralisée" : d.issue === "defaite" ? "Patrouille : défaite"
              : d.issue === "pirate" ? "Patrouille piratée" : "Patrouille évitée";
  (typeof avecEncart==="function" ? avecEncart : (t,x,f)=>f())(_encT, _encX, ()=>{
    if(typeof d.n === "number"){
      const j = (typeof jourDeJeu === "function") ? jourDeJeu() : new Date().toISOString().slice(0, 10);
      etat.patrJour = { jour: j, n: d.n|0 };
      if((d.n|0) === PATR_BUTIN_JOUR && d.issue === "victoire") journal("Les patrouilles commencent à se méfier de toi : celles qui suivront aujourd'hui n'auront plus rien sur elles, et elles seront de plus en plus dures.", "alerte");
    }
    if(d.issue === "faufile") journal(`Tu te faufiles hors de portée de la patrouille. Rien perdu${d.xp ? `, +${d.xp} XP` : ""}.`,"gain");   // v3.76 (K381) : + XP
    else if(d.issue === "diversion") journal(`Diversion : tu abandonnes 1 ${item(d.item) ? item(d.item).nom : d.item}. La patrouille se détourne, tu files.`,"gain");
    else if(d.issue === "pirate") journal(`Patrouille piratée : ses capteurs te perdent et elle passe son chemin. Aucun dégât. +${d.xp|0} XP.`, "gain");   // v3.42 : sans « rien à prendre »
    else {
      if(d.embuscade) journal(choix === "pirater" ? "Le piratage échoue — repéré ! La patrouille te tombe dessus." : "Repéré ! La patrouille te tombe dessus.","alerte");
      if(d.issue === "victoire"){
        if(d.butin){
          const btn = _butinTexte(_butinListe(d.objets));
          journal(`Patrouille du Protocole neutralisée : +${d.credits|0} ₡${btn?`, ${btn}`:""}, +${d.xp|0} XP.`,"gain");
        } else journal(`Patrouille du Protocole neutralisée : les patrouilles se méfient de toi, rien à prendre sur celle-ci. +${d.xp|0} XP.`,"gain");
      } else if(d.issue === "defaite"){
        journal(`La patrouille a pris le dessus : −${d.sante|0} santé${(d.absorbe|0)>0?` (armure : −${d.absorbe|0})`:""}, −${d.moral|0} moral${d.esquive?" (esquive !)":""}${d.embuscade?" (embuscade !)":""}. +${d.xp|0} XP quand même.`,"alerte");
        if(d.mort && typeof ouvrirCouloirMort === "function") ouvrirCouloirMort();
      }
      if(typeof appliquerMunitions === "function") appliquerMunitions(d.munitions);   // v3.49 (K363 A) : la balle est tirée par le serveur
    }
  });
  if(d.issue === "victoire" || d.issue === "pirate") _registreApres(d);
  apresAction();
}
async function patrouilleChoix(p){
  if(p === "diversion"){ patrouilleDiversionListe(); return; }
  if(p === "hacker" && !ordiHackEquipe()){ journal(PATROUILLE_REFUS.materiel,"alerte"); return; }
  await _patrouilleAgir(p === "hacker" ? "pirater" : p);
}
/* RÉFÉRENCE (v3.48) : la chance de se faufiler est calculée par le serveur (_patrouille_chances) ; lue par o_patrsrv. */
function patrouilleFaufiler(){ return Math.min(0.90, patrChance("faufiler") + (_apt("om1")?0.15:0)); }

function patrouilleDiversionListe(){
  const m = document.querySelector("#patrouille-modale");
  const stacks = (etat.sacOrdre||[]).filter(id => (etat.sac[id]||0)>0 && !(typeof estObjetLie==="function" && estObjetLie(id)));   // v0.97
  let html = `<div class="patr-cadre">
    <div class="patr-tete">⚠ Créer une diversion</div>
    <p class="patr-desc">Choisis un objet à abandonner pour détourner la patrouille et filer.</p>
    <div class="patr-div-liste">`;
  for(const id of stacks){ const it=item(id); if(!it) continue;
    html += `<div class="patr-div-ligne" data-div="${id}"><span>${it.nom}</span><span class="qte">×${etat.sac[id]}</span></div>`;
  }
  html += `</div><button class="mini" data-retour="1">← Retour</button></div>`;
  m.innerHTML = html;
  m.hidden = false;
  m.querySelectorAll("[data-div]").forEach(b=>b.addEventListener("click", ()=>patrouilleDiversion(b.dataset.div)));
  m.querySelector("[data-retour]").addEventListener("click", ouvrirPatrouille);
}
async function patrouilleDiversion(id){
  if((etat.sac[id]||0) <= 0) return;
  await _patrouilleAgir("diversion", id);
}
