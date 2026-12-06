/* ===========================================================
   VAISSEAU — Vaisseau actif + soute (cargo). Un seul vaisseau équipé à la fois.
   - S'équipe/se déséquipe depuis le sac (comme un gros objet) ; l'onglet Vaisseau
     affiche l'image, les stats de vol et la soute.
   - On ne peut PAS déséquiper un vaisseau dont la soute contient des objets.
   - On ne range PAS un vaisseau dans une soute.
   - Stats de vol (conso carburant/énergie, PV) : inertes pour l'instant,
     branchées avec la carte spatiale (à venir). Le hacking pourra cibler le
     vaisseau (comme la maison ou le sac) — à venir aussi.
   =========================================================== */
const VAISSEAUX = {
  // carb = type de carburant · reservoir = litres max · conso = L par unité de vol · pv = coque
  /* v1.93d — décision de l'autrice (choix A) : le cargo consommait 6 L/u d'un carburant
     presque deux fois plus cher au litre — 11 fois le coût d'une navette par trajet, pour
     4 fois sa soute, et moins d'autonomie qu'elle. Désormais 2 L/u : ~4 fois le coût
     d'une navette pour 4 fois sa soute (même prix par objet transporté), autonomie 100.
     Le maître passe aussi à 2 L/u (~4 fois, autonomie 50) : il se paie en énergie (3/u). */
  fab_navette_legere:  { nom:"Navette légère",  soute:5,  img:"images/vaisseaux/navette_legere.png",  carb:"fab_biocarburant",         reservoir:40,  conso:1, energie:1, pv:120 },
  fab_vaisseau_cargo:  { nom:"Vaisseau Cargo",  soute:20, img:"images/vaisseaux/vaisseau_cargo.png",  carb:"fab_biocarburant_raffine", reservoir:200, conso:2, energie:2, pv:260 },   // v1.93d : conso 6 → 2 (autrice, choix A)
  fab_vaisseau_maitre: { nom:"Vaisseau maître", soute:10, img:"images/vaisseaux/vaisseau_maitre.png", carb:"fab_biocarburant_raffine", reservoir:100, conso:1.5, energie:3, pv:340, canon:1 }    // v1.93d : conso 3 → 2 · v1.93e : canon de bord (+1 salve contre les sondes) · v2.56 (K190) : conso 2 → 1,5
};
/* ===========================================================
   NAVETTE DE RÉSERVE — cadeau de fin de Q5 (v0.91)
   Celle du quai, vieille de trois cents ans. Elle permet de monter TOUT DE
   SUITE, sans attendre qu'un Constructeur en mette une au marché — mais elle
   tombe en poussière au bout de vingt jours (dix avant la v3.09, K279), ce qui laisse le métier vivant.
   ⚠ Ni fabricable (pas de préfixe `fab_`, aucune recette) ni vendable
   (aucune entrée dans PRIX_ITEM : le marché ne propose que ce qui a un prix).
   ⚠ Coque plus faible que la Navette légère : ce n'est pas un vaisseau neuf.
   =========================================================== */
const NAVETTE_CADEAU = "navette_reserve";
/* ⚠ v0.92 — NAVETTE_CADEAU_JOURS (= 10) vivait ici EN PLUS de
   DUREE_VIE_ITEM.navette_reserve (usure.js), et les deux étaient lues. Deux
   copies d'un même chiffre qui pouvaient diverger sans un mot. La durée de vie
   d'un objet a UN seul domicile : usure.js. */
VAISSEAUX[NAVETTE_CADEAU] = { nom:"Navette de réserve", soute:5, img:"images/vaisseaux/navette_legere.png",
                              carb:"fab_biocarburant", reservoir:40, conso:1, energie:1, pv:90, cadeau:true };
if(typeof TOUS_ITEMS !== "undefined" && !TOUS_ITEMS.some(i => i.id === NAVETTE_CADEAU)){
  TOUS_ITEMS.push({ id:NAVETTE_CADEAU, nom:"Navette de réserve", type:"fabrique", cat:"fabrique" });
  if(typeof IMG_ITEM !== "undefined") IMG_ITEM[NAVETTE_CADEAU] = "images/items/navette_legere.png";
}
/* Échéance ABSOLUE, posée à la fin de Q5 et jamais remise à zéro.
   ⚠ Sans elle, déséquiper puis rééquiper relancerait sa durée à chaque fois
   (`vaisseauDate` repart à maintenant, et le retour au sac crée un lot neuf) :
   le cadeau deviendrait un vaisseau gratuit et éternel. */
function navetteCadeauPosee(){
  if(!etat.navetteFin){
    /* ⚠ v0.92 — C'EST JOUR_MS, PAS 86400000. L'expiration d'une navette est une
       usure d'objet, donc du TEMPS DE JEU (§0bis de la PASSATION). Avec un jour
       réel en dur, `usure.js` (qui divise par JOUR_MS) et cette ligne donnaient
       deux échéances différentes dès que JOUR_MS quittait 24 h : la navette
       devenait immortelle d'un côté et périmée de l'autre. C'est le seul
       interrupteur pour tester vite, il doit rester fiable.
       ⚠ Si usure.js n'est pas encore chargé, on ne pose RIEN : mieux vaut
       réessayer au prochain appel qu'inscrire une échéance fausse à vie. */
    if(typeof dureeVie !== "function" || typeof JOUR_MS === "undefined") return 0;
    etat.navetteFin = Date.now() + dureeVie(NAVETTE_CADEAU) * JOUR_MS;
  }
  return etat.navetteFin;
}
/* ⚠ `navetteCadeauJours()` a été SUPPRIMÉE (v0.92) : elle n'était appelée nulle
   part, et le décompte qu'elle calculait est déjà affiché par `majVaisseau()`
   — `vaisseauDate` étant antidatée, le « Xj » générique tombe juste tout seul. */

// Litres apportés par une unité de carburant, lors d'un plein.
const CARBURANT_LITRES = { fab_biocarburant:20, fab_biocarburant_raffine:60 };
function estVaisseau(id){ return !!VAISSEAUX[id]; }

/* ===========================================================
   ÂGE RÉEL D'UN VAISSEAU (v0.91 — correction)
   ⚠ Contrairement à l'équipement (corrigé en v0.64), équiper un vaisseau ne le
   DÉPLACE pas vers un lieu serveur : il est RETIRÉ de l'inventaire, et recréé
   neuf au déséquipement. Il n'existe donc aucun lot dont lire la date, et le
   compteur d'usure repartait à zéro — deux fois :
     · déséquiper / rééquiper rendait n'importe quel vaisseau éternel ;
     · un vaisseau acheté vieux de 25 jours au marché repartait à 30 une fois porté.
   On garde donc l'âge nous-mêmes, dans `etat.vaisseauAge`, indexé par modèle.
   ⚠ Limite assumée : deux exemplaires du MÊME modèle d'âges différents sont
   confondus — on retient le plus ancien. Le cas est rare et joue contre le
   joueur, ce qui est le bon sens de l'erreur. L'entrée est effacée dès qu'il ne
   reste plus aucun exemplaire du modèle (vente, péremption) : un rachat repart
   donc bien à neuf. */
function ageVaisseau(id){
  if(!estVaisseau(id)) return null;
  const garde = etat.vaisseauAge && etat.vaisseauAge[id];
  let plusVieux = (typeof garde === "number") ? garde : null;
  // Lots serveur (sac, coffre, soute) : on prend la date la plus ancienne.
  (etat.lots||[]).forEach(l => {
    if(l && l.item===id && l.qte>0 && typeof l.acquis==="number"){
      if(plusVieux==null || l.acquis < plusVieux) plusVieux = l.acquis;
    }
  });
  return plusVieux;
}
function _noterAgeVaisseau(id, ts){
  if(!estVaisseau(id) || typeof ts !== "number") return;
  etat.vaisseauAge = etat.vaisseauAge || {};
  const a = etat.vaisseauAge[id];
  etat.vaisseauAge[id] = (typeof a==="number") ? Math.min(a, ts) : ts;
}
/* Un modèle dont il ne reste aucun exemplaire (vendu, périmé, posté) perd sa
   garde d'âge : sinon un rachat hériterait de l'âge de l'ancien. */
function purgerAgesVaisseaux(){
  if(!etat.vaisseauAge) return;
  for(const id in etat.vaisseauAge){
    if(etat.vaisseau === id) continue;
    const reste = (etat.lots||[]).some(l => l && l.item===id && l.qte>0);
    if(!reste) delete etat.vaisseauAge[id];
  }
}
function vaisseauActif(){ return etat.vaisseau ? VAISSEAUX[etat.vaisseau] : null; }
function capaciteSoute(){ const v=vaisseauActif(); return v ? v.soute : 0; }
function itemsSoute(){ return Object.values(etat.soute||{}).reduce((a,b)=>a+b,0); }

/* ---------- Équiper / déséquiper ---------- */
/* v2.90 (v292, K263, anti-triche) — LE VAISSEAU ÉQUIPÉ EST UN LOT DU SERVEUR, au lieu « vaisseau » (le hangar).
   `vaisseau_equiper(p_item)` le passe du sac au hangar (l'ancien repart au sac, soute vide) et
   `vaisseau_ranger()` le rend au sac ; la DATE DU LOT SUIT, comme pour l'équipement porté. etat.vaisseau et
   etat.vaisseauDate ne sont plus qu'un reflet de sac_lire() (_appliquerEtatStocks, inventaire.js).
   Avant : agir() retirait le vaisseau à l'équipement et en RECRÉAIT un au déséquipement — un client modifié
   créait un vaisseau à partir de rien, et le serveur croyait `donnees.vaisseau` (Fléau, soute). */
const VAISSEAU_REFUS = {
  soute:     "Vide la soute de ton vaisseau actuel avant d'en changer.",
  sac_plein: "Sac plein.",
  permis:    "Il te faut un permis de vaisseau pour piloter : il s'obtient avec la quête « L'appareil de réserve ».",
  manque:    "Ce vaisseau n'est plus dans ton sac.",
  type:      "Ce n'est pas un vaisseau.",
  aucun:     "Aucun vaisseau équipé.",
  prison:    "Tu es en prison — impossible d'agir jusqu'à ta libération.",
  pause:     "Personnage en pause.",                                       // v3.48 (v337)
  perime:    "Ce vaisseau avait fait son temps : il est tombé en poussière."
};
let _vaisseauEnCours = false;
async function _vaisseauRpc(nom, args){
  if(_vaisseauEnCours) return null;
  _vaisseauEnCours = true;
  try{
    const { data, error } = await sb.rpc(nom, args || {});
    if(error){ journal("Le serveur n'a pas répondu — réessaie.","alerte"); return null; }
    if(!data || !data.ok){
      const err = data && data.err;
      if(err === "mort"){ if(typeof ouvrirCouloirMort==="function") ouvrirCouloirMort(); }
      else if(err === "niveau") journal(`Niveau ${data.requis} requis.`,"alerte");
      else if(err === "non_connecte"){ if(typeof alerteSessionPerdue==="function") alerteSessionPerdue(); }
      else journal(VAISSEAU_REFUS[err] || `Refusé par le serveur (${err || "réponse vide"}).`,"alerte");
      return null;
    }
    if(data.etat && typeof _appliquerEtatStocks==="function") _appliquerEtatStocks(data.etat);   // pose etat.vaisseau
    return data;
  }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "vaisseau.js#" + nom); journal("Le serveur n'a pas répondu — réessaie.","alerte"); return null; }
  finally{ _vaisseauEnCours = false; }
}
async function equiperVaisseau(id){
  if(!estVaisseau(id) || (etat.sac[id]||0)<=0) return;
  if(typeof verifierNiveau==="function" && !verifierNiveau(id)) return;   // v1.33 : niveau requis
  if(!etat.permisVaisseau){ journal("Il te faut un permis de vaisseau pour piloter : il s'obtient avec la quête « L'appareil de réserve ».","alerte"); return; }
  if(id===etat.vaisseau) return;
  if(etat.vaisseau && itemsSoute()>0){ journal("Vide la soute de ton vaisseau actuel avant d'en équiper un autre.","alerte"); return; }
  if(typeof sauverMaintenant==="function") await sauverMaintenant();   // le permis est lu dans la sauvegarde
  const r = await _vaisseauRpc("vaisseau_equiper", { p_item:id });
  if(!r) return;
  if(!etat.vaisseau) etat.vaisseau = id;   // (serveur d'avant v292 : pas de champ `vaisseau` dans l'état)
  // le réservoir peut être plus petit — v3.01 (v303) : le serveur le plafonne et renvoie la valeur
  etat.carburant = (r.carburant != null && isFinite(Number(r.carburant))) ? Number(r.carburant) : Math.min(etat.carburant||0, VAISSEAUX[id].reservoir);
  journal(`${VAISSEAUX[id].nom} équipé. Soute : ${VAISSEAUX[id].soute} places.`,"gain");
  apresAction(); majVaisseau();
}
async function desequiperVaisseau(){
  if(!etat.vaisseau) return;
  if(itemsSoute()>0){ journal("Impossible : vide d'abord la soute.","alerte"); return; }
  const id=etat.vaisseau;
  const r = await _vaisseauRpc("vaisseau_ranger");
  if(!r) return;
  _noterAgeVaisseau(id, etat.vaisseauDate || Date.now());   // la garde d'âge reste (la date du lot suit, désormais)
  etat.vaisseau=null; etat.vaisseauDate=null;
  journal(`${VAISSEAUX[id].nom} rangé dans le sac.`);
  apresAction(); majVaisseau();
}

/* ---------- Soute (charger / décharger) ---------- */
async function deposerSoute(id){
  if(!etat.vaisseau){ journal("Équipe un vaisseau d'abord.","alerte"); return; }
  if(estVaisseau(id)){ journal("On ne range pas un vaisseau dans une soute.","alerte"); return; }
  if(!etat.sac[id]) return;
  // Mouvement serveur : le lot conserve sa date d'acquisition.
  if(!await rangerServeur(id, 1, "soute", "sac")) return;
  apresAction(); majVaisseau();
}
async function retirerSoute(id){
  if(!etat.soute||!etat.soute[id]) return;
  if(!await rangerServeur(id, 1, "sac", "soute")) return;
  apresAction(); majVaisseau();
}

/* ---------- Ravitaillement ---------- */
/* ===========================================================
   PV DE COQUE — v0.91
   ⚠ LES PV NE SONT PAS UNE VIE, C'EST UN ÉTAT DE NAVIGABILITÉ.
   La DURÉE DE VIE détruit déjà les vaisseaux. Si les PV les détruisaient
   aussi, on aurait deux mécaniques jumelles, une double peine, et le joueur ne
   saurait jamais laquelle l'a tué. Donc : à 0 PV le vaisseau est CLOUÉ, jamais
   détruit. La durée de vie reste la seule chose qui tue une coque.

   ⚠ Stockés par MODÈLE, comme `vaisseauAge`, et pour la même raison : équiper
   un vaisseau le RETIRE de l'inventaire et le déséquiper en recrée un neuf, il
   n'existe donc aucun lot serveur où accrocher son état.
   =========================================================== */
const PV_SEUIL_AVARIE    = 0.30;   // sous ce ratio : avarie
const PV_MALUS_CARBURANT = 1.5;    // conso majorée en avarie
const PV_REMORQUAGE      = 0.25;   // navigabilité rendue par le remorquage

function pvMax(id){ const v = VAISSEAUX[id || etat.vaisseau]; return v ? Math.round((v.pv || 100) * (moduleActif() ? MODULE_COQUE : 1)) : 0; }   // v1.68 : module d'AREPO (+20 %)
function pvVaisseau(id){
  id = id || etat.vaisseau; if(!id) return 0;
  const v = (etat.vaisseauPv || {})[id];
  return (typeof v === "number") ? Math.max(0, Math.min(pvMax(id), v)) : pvMax(id);
}
function pvRatio(id){ const mx = pvMax(id); return mx ? pvVaisseau(id)/mx : 1; }
function vaisseauCloue(){ return !!etat.vaisseau && pvVaisseau() <= 0; }
function vaisseauAvarie(){ return !!etat.vaisseau && pvRatio() < PV_SEUIL_AVARIE; }
/* Majoration de carburant en avarie : la falaise doit se voir venir. */
function malusCarburant(){ return (vaisseauAvarie() ? PV_MALUS_CARBURANT : 1) * (regulateurActif() ? REGULATEUR_FACTEUR : 1); }   // v1.64 : régulateur d'AREPO

/* ===========================================================
   v1.64 — MODULES DE VAISSEAU (régulateur d'AREPO, H41 ; le module du
   satellite s'ajoutera). Serveur : vaisseau_modules_lire / vaisseau_installer
   (v186). Attachés au JOUEUR, pas au vaisseau. La date vit côté serveur ;
   le client n'en garde qu'une copie en mémoire (jamais dans `donnees`).
   =========================================================== */
const REGULATEUR_FACTEUR = 0.8;          // −20 % de carburant (D3)
let _modulesVaisseau = {};               // { regulateur: "ISO d'expiration" }
async function modulesVaisseauCharger(){
  if(typeof sb === "undefined") return;
  try{ const { data } = await sb.rpc("vaisseau_modules_lire"); if(data && data.ok) _modulesVaisseau = data.modules || {}; }
  catch(e){ if(typeof _catchLog === "function") _catchLog(e, "vaisseau.js#modules"); }
}
function moduleJoursRestants(type){
  const e = _modulesVaisseau[type]; if(!e) return 0;
  return Math.max(0, Math.ceil((new Date(e).getTime() - Date.now()) / 86400000));
}
function regulateurActif(){ const e = _modulesVaisseau.regulateur; return !!e && new Date(e).getTime() > Date.now(); }
/* v1.68 — le module d'AREPO (S3, H72) : +3 places de soute (comptées par le
   SERVEUR, soute_capacite v190) et +20 % de coque (ici, pvMax). Usé : la coque
   se plafonne d'elle-même (pvVaisseau borne à pvMax). */
const MODULE_COQUE = 1.2;
/* v3.44 (v332, K340) — mort, en pause ou en prison, on n'installe rien : le serveur le dit, la page aussi. */
function _installRefus(d){
  const e = d && d.err;
  return e === "pause" ? "Impossible pendant une pause." : e === "prison" ? "Impossible depuis la prison."
       : e === "mort" ? "Impossible pour l'instant." : "Installation impossible.";
}
function moduleActif(){ const e = (typeof _modulesVaisseau !== "undefined") && _modulesVaisseau.module; return !!e && new Date(e).getTime() > Date.now(); }
async function installerModule(){
  if(!(etat.sac.module_arepo > 0)) return;
  if(moduleActif() && !await confirmerJoli("Module d'AREPO",
      `Un module est déjà installé (encore ${moduleJoursRestants("module")} jours). Le remplacer ? L'ancien sera perdu.`, "Remplacer", true)) return;
  const { data, error } = await sb.rpc("vaisseau_installer", { p_item:"module_arepo" });
  if(error || !data || !data.ok){ journal(_installRefus(data), "alerte"); return; }
  if(data.etat && typeof _appliquerEtatStocks === "function") _appliquerEtatStocks(data.etat);
  _modulesVaisseau.module = data.expire_le;
  if(typeof chargerStocksServeur === "function") await chargerStocksServeur();   // la soute grandit côté serveur
  journal("Module d'AREPO installé : +3 places de soute, +20 % de coque pendant 20 jours.", "gain", "voyage");
  if(typeof afficher === "function") afficher();
}
async function installerRegulateur(){
  if(!(etat.sac.regulateur_arepo > 0)) return;
  if(regulateurActif() && !await confirmerJoli("Régulateur d'AREPO",
      `Un régulateur est déjà installé (encore ${moduleJoursRestants("regulateur")} jours). Le remplacer ? L'ancien sera perdu.`, "Remplacer", true)) return;
  const { data, error } = await sb.rpc("vaisseau_installer", { p_item:"regulateur_arepo" });
  if(error || !data || !data.ok){ journal(_installRefus(data), "alerte"); return; }
  if(data.etat && typeof _appliquerEtatStocks === "function") _appliquerEtatStocks(data.etat);
  _modulesVaisseau.regulateur = data.expire_le;
  journal("Régulateur d'AREPO installé : −20 % de carburant pendant 15 jours.", "gain", "voyage");
  if(typeof afficher === "function") afficher();
}
function _htmlModulesVaisseau(){
  let h = "";
  if(regulateurActif()) h += `<p style="margin:0 0 6px"><b>Régulateur d'AREPO</b> : encore ${moduleJoursRestants("regulateur")} jours.</p>`;
  if((etat.sac.regulateur_arepo||0) > 0) h += `<div class="actions" style="margin:0 0 8px"><button class="mini" id="vais-regulateur">Installer un régulateur d'AREPO</button></div>`;
  if(moduleActif()) h += `<p style="margin:0 0 6px"><b>Module d'AREPO</b> : encore ${moduleJoursRestants("module")} jours.</p>`;   // v1.68
  if((etat.sac.module_arepo||0) > 0) h += `<div class="actions" style="margin:0 0 8px"><button class="mini" id="vais-module">Installer un module d'AREPO</button></div>`;
  return h;
}

function _poserPv(id, n){
  if(!id) return;
  etat.vaisseauPv = etat.vaisseauPv || {};
  etat.vaisseauPv[id] = Math.max(0, Math.min(pvMax(id), Math.round(n)));
}
/* ===========================================================
   v3.00 (v302, K272, anti-triche) — LA COQUE APPARTIENT AU SERVEUR.
   `donnees.vaisseauPv` n'est plus écrit que par lui : la sauvegarde garde la valeur
   en base et la renvoie (« coque ») si la page envoie autre chose. Avant, la page
   baissait ET remontait la coque elle-même : une sauvegarde trafiquée la remettait
   à neuf sans rien payer.
   · Réparer : coque_reparer_kit, coque_reparateur, coque_remorquage, l'enfant
     mécano (enfant_coque_prendre répare directement).
   · Abîmer : le Gravier (gravier_miner) et le Fléau (fleau_tour) l'écrivent
     eux-mêmes ; les tirs de sonde, les éclats d'astéroïde et le choc du premier
     décollage sont encore tirés ici, appliqués ici tout de suite (l'affichage et
     le remorquage n'attendent pas), puis envoyés à coque_abimer (qui ne fait que
     baisser, dans les limites du jeu) — ils passeront au serveur avec les vols.
   ⚠ `_coqueSeq` avance au départ ET au retour de chaque appel qui touche la coque :
     une réponse de sauvegarde partie avant ne doit pas défaire ce qu'il a dit.
   =========================================================== */
let _coqueSeq = 0;
function adopterCoque(d){
  if(!d || !d.vaisseau || typeof d.coque !== "number") return;
  _poserPv(d.vaisseau, d.coque); _coqueSeq++;
}
function _adopterCoqueSauvegarde(carte, seq){
  if(seq !== _coqueSeq || !carte || typeof carte !== "object") return;
  const avant = JSON.stringify(etat.vaisseauPv || {});
  etat.vaisseauPv = Object.assign({}, carte);
  if(JSON.stringify(etat.vaisseauPv) === avant) return;
  console.warn("[serveur] coque gardée par le serveur :", carte);
  if(typeof majVaisseau === "function") majVaisseau();
}
const COQUE_REFUS = {
  aucun:     "Aucun vaisseau équipé.",
  intacte:   "La coque est déjà intacte.",
  fleau:     "Pas en plein combat contre le Fléau : finis-le ou romps-le d'abord.",
  lieu:      "Il faut être à La Carcasse pour ça.",
  manque:    "Ce kit n'est plus dans ton sac.",
  pas_cloue: "La coque n'est pas hors service.",
  secteur:   "Tu n'es ni dans l'espace ni sur une planète.",
  prison:    "Tu es en prison — impossible d'agir jusqu'à ta libération.",
  objet:     "Ce n'est pas un kit de réparation.",
  pause:     "Personnage en pause.",                                       // v3.48 (v337)
  perime:    "Ce kit était périmé : il est parti à la poubelle."
};
/* Un appel qui touche la coque : refus dits, sac et énergie appliqués, coque adoptée.
   avecSolde : rpcAvecSolde (crédits en attente poussés d'abord, solde renvoyé appliqué). */
async function _coqueRpc(nom, args, avecSolde, silencieux){
  if(typeof sb === "undefined") return null;
  _coqueSeq++;
  let d = null;
  try{
    const r = avecSolde ? await rpcAvecSolde(nom, args || {}, "solde") : await sb.rpc(nom, args || {});
    if(r && r.error) throw new Error(r.error.message);
    d = r && r.data;
  }catch(e){ if(typeof _catchLog === "function") _catchLog(e, "vaisseau.js#" + nom); d = null; }
  _coqueSeq++;
  if(!d){ if(!silencieux) journal("Le serveur n'a pas répondu — réessaie.","alerte"); return null; }
  if(!d.ok){
    if(silencieux) return null;
    const err = d.err;
    if(err === "mort"){ if(typeof ouvrirCouloirMort === "function") ouvrirCouloirMort(); }
    else if(err === "fonds") journal(`Il te faut ${d.cout|0} ₡ pour cette réparation.`,"alerte");
    else if(err === "non_connecte"){ if(typeof alerteSessionPerdue === "function") alerteSessionPerdue(); }
    else journal(COQUE_REFUS[err] || `Refusé par le serveur (${err || "réponse vide"}).`,"alerte");
    return null;
  }
  if(d.etat && typeof _appliquerEtatStocks === "function") _appliquerEtatStocks(d.etat);
  if(typeof d.energie === "number"){ etat.energie = d.energie; etat.energieMaj = Date.now(); }
  adopterCoque(d);
  return d;
}
/* Ce que le serveur renvoie après un dégât qu'il a tiré lui-même (Gravier) : mêmes
   annonces que abimerVaisseau (seuil d'avarie, coque clouée → remorquage). */
function annoncerCoqueServeur(d, raison){
  if(!d || !d.vaisseau || typeof d.coque !== "number") return;
  const id = d.vaisseau, avant = pvVaisseau(id);
  adopterCoque(d);
  _annoncerCoque(id, avant, raison);
}
/* Dégâts encore tirés par le jeu : la raison affichée → la raison connue du serveur. */
/* v3.48 (v337) : plus de « tir de sonde » (les sondes sont tirées par le serveur depuis v305) ; éclats et choc ne descendent
   jamais sous 1 PV, au serveur comme ici (avant : un choc répété clouait le vaisseau et le remorquage servait de taxi). */
const COQUE_RAISONS = { "éclats d'astéroïde":"asteroide", "sortie d'atmosphère":"choc" };
/* Abîme la coque équipée. Prévient au franchissement des deux seuils, et
   seulement là : un message à chaque éraflure deviendrait du bruit. */
function abimerVaisseau(n, raison){
  const id = etat.vaisseau; if(!id || !(n > 0)) return;
  const avant = pvVaisseau(id);
  _poserPv(id, COQUE_RAISONS[raison] ? Math.max(Math.min(avant, 1), avant - n) : avant - n);
  if(COQUE_RAISONS[raison]) _coqueRpc("coque_abimer", { p_points:Math.round(n), p_raison:COQUE_RAISONS[raison] }, false, true);
  _annoncerCoque(id, avant, raison);
  if(typeof sauvegarder==="function") sauvegarder();
}
function _annoncerCoque(id, avant, raison){
  if(!id || !VAISSEAUX[id]) return;
  const ratioAvant = avant / pvMax(id);
  const apres = pvVaisseau(id);
  const nom = VAISSEAUX[id].nom;
  if(apres <= 0){
    journal(`${nom} est CLOUÉ : coque hors service${raison?` (${raison})`:""}. Il faut la réparer avant de repartir.`,"alerte");
    /* ⚠ v0.91 — le remorquage part TOUT DE SUITE. Il n'était déclenché qu'au
       chargement de la page ou au retour d'onglet : il fallait faire Ctrl+R
       pour réapparaître au Perchoir, ce qui n'a aucun sens en jeu. */
    if(typeof secoursOrbite==="function") secoursOrbite();
  } else if(ratioAvant >= PV_SEUIL_AVARIE && apres/pvMax(id) < PV_SEUIL_AVARIE){
    journal(`⚠ ${nom} est en avarie — coque à ${Math.round(100*apres/pvMax(id))} %. La consommation de carburant augmente de moitié tant que ce n'est pas réparé.`,"alerte");
  }
  if(typeof majVaisseau==="function") majVaisseau();
}
/* (v3.00 : reparerPv retirée — toute réparation passe par le serveur, voir _coqueRpc.) */

/* PV rendus par un Kit de réparation. ⚠ Forfait et non pourcentage : trois kits
   pour une Navette (120 PV), neuf pour un Maître (340). Les gros vaisseaux
   coûtent plus cher à entretenir, ce qui est juste puisqu'ils rapportent plus. */
const KIT_PV = 40;
/* v2.79 (K250) — les kits et ce qu'ils rendent. Le lourd (Nid seul) : 150 PV pour une place. */
const KITS_PV = { kit_reparation:KIT_PV, kit_reparation_lourd:150 };
async function utiliserKitReparation(id = "kit_reparation"){
  if(!KITS_PV[id]) return;
  const nomKit = (typeof item === "function" && item(id)) ? item(id).nom : "Kit de réparation";
  if(!etat.vaisseau){ journal("Aucun vaisseau équipé à réparer.","alerte"); return; }
  if((etat.sac[id]||0) <= 0){ journal(`Tu n'as pas de ${nomKit} dans ton sac.`,"alerte"); return; }
  if(pvVaisseau() >= pvMax()){ journal("La coque est déjà intacte.","alerte"); return; }
  // v2.75 (K240) : pas en plein combat contre le Fléau (le serveur garde la coque du combat : le kit serait perdu).
  if(typeof fleauCombatEnCours === "function" && fleauCombatEnCours()){ journal("Pas en plein combat contre le Fléau : finis-le ou romps-le d'abord.","alerte"); return; }
  // v3.00 (v302) : le serveur retire le kit et répare (KITS_PV y est recopié : coque_reparer_kit).
  const d = await _coqueRpc("coque_reparer_kit", { p_item:id });
  if(!d) return;
  journal(`Coque rafistolée : +${d.gagne|0} PV (${d.coque}/${d.max}).`,"gain");
  apresAction(); majVaisseau();
}

/* Litres réellement disponibles : le réservoir PLUS tout ce qu'on transporte.
   ⚠ v0.91 — sert à décider si un vol est possible. Ignorer les unités en soute
   ferait refuser le départ à un joueur qui a dix unités dans sa cale, ce qu'il
   ne comprendrait pas ; et l'obligerait à un plein qui gaspille (remplir un
   réservoir à 38/40 avec une unité de 20 L en perd 18).
   ⚠ Légère SURESTIMATION assumée : une unité versée dans un réservoir presque
   plein perd le surplus. On préfère se tromper dans le sens permissif — un
   refus injustifié est bien plus agaçant qu'un départ risqué, qui a de toute
   façon le secours pour filet. */
function autonomieCarburant(){
  const v = vaisseauActif(); if(!v) return 0;
  const parUnite = CARBURANT_LITRES[v.carb] || 0;
  const unites = ((etat.sac && etat.sac[v.carb]) || 0) + ((etat.soute && etat.soute[v.carb]) || 0);
  return (etat.carburant || 0) + unites * parUnite;
}

async function ravitailler(){
  const v=vaisseauActif(); if(!v) return;
  if((etat.carburant||0) >= v.reservoir){ journal("Réservoir plein.","alerte"); return false; }
  /* v0.91 — la soute compte aussi. Du carburant rangé dans sa propre cale était
     inutilisable sans le remonter au sac à la main : un piège, pas une règle. */
  if((etat.sac[v.carb]||0) <= 0){
    if((etat.soute && etat.soute[v.carb]||0) > 0){
      // rangerServeur journalise déjà son propre refus : on ne double pas le message.
      if(typeof rangerServeur!=="function" || !await rangerServeur(v.carb, 1, "sac", "soute")) return false;
    } else { journal(`Il te faut du ${item(v.carb).nom} dans ton sac ou ta soute.`,"alerte"); return false; }
  }
  const litres = CARBURANT_LITRES[v.carb]||0;
  /* v3.01 (v303, K271) : le serveur verse le bidon (sac d'abord, puis soute) et écrit le
     réservoir (carburant_plein). Avant : agir retirait le bidon, la page remplissait. */
  const d = (typeof _espaceRpc === "function") ? await _espaceRpc("carburant_plein", {}) : null;
  if(!d) return false;
  if(!d.ok){
    if(d.err === "plein") journal("Réservoir plein.","alerte");
    else if(d.err === "manque") journal(`Il te faut du ${item(v.carb).nom} dans ton sac ou ta soute.`,"alerte");
    else if(d.err === "perime") journal(`Tes bidons de ${item(v.carb).nom} étaient périmés : ils sont partis à la poubelle.`,"alerte");   // v3.48 (v337)
    else if(typeof _refusEspace === "function") _refusEspace(d);
    return false;
  }
  journal(`Plein : +${litres} L de ${item(v.carb).nom}. Réservoir ${Math.round(etat.carburant)}/${v.reservoir} L.`,"gain");
  apresAction(); majVaisseau();
  return true;   // v0.91 : volVers() enchaîne les pleins tant qu'il en faut
}

/* ---------- Rendu (onglet Vaisseau) ---------- */
let _vaisStyle=false;
function _vaisMonterStyle(){
  if(_vaisStyle) return;
  const st=document.createElement("style");
  st.textContent=`
    .vais-tete{ display:flex; gap:16px; flex-wrap:wrap; align-items:flex-start; }
    .vais-vis{ flex:1 1 320px; max-width:520px; }
    .vais-vis img{ width:100%; height:auto; object-fit:contain; filter:drop-shadow(0 8px 20px rgba(0,0,0,.5)); }
    .vais-infos{ flex:1 1 220px; }
    .vais-stats{ display:grid; grid-template-columns:1fr 1fr; gap:4px 12px; font-family:"Space Mono",monospace; font-size:12px; color:var(--sourdine); }
    .vais-stats > div{ display:flex; justify-content:space-between; border-bottom:1px solid var(--line); padding:2px 0; }
    .vais-stats b{ color:var(--bleu); }
    .rangee2{ display:grid; grid-template-columns:1fr 1fr; gap:14px; }
    @media (max-width:640px){ .rangee2{ grid-template-columns:1fr; } }
  `;
  document.head.appendChild(st); _vaisStyle=true;
}
/* v1.93e — LE CANON DE BORD (choix A de l'autrice) : `canon` = salves EN PLUS dans le duel
   contre une sonde (sonde.js, _tirSalves). Seul le Vaisseau maître en a un (1).
   v2.06 (K83) — il tire des CELLULES D'ÉNERGIE (fab_cellule_d_energie), une par tir :
   la salve de plus contre une sonde se charge au début du duel (sonde.js) ; contre le
   Fléau, « charger le canon » est un choix à chaque passe (fleau.js, serveur v231). */
function canonVaisseau(){ const v = etat && etat.vaisseau && VAISSEAUX[etat.vaisseau]; return (v && v.canon) || 0; }
/* v2.47 — ÉQUIPER DEPUIS L'ONGLET VAISSEAU (suggestion d'une testeuse) : comme pour l'équipement, qui se
   fait depuis le sac OU depuis l'onglet Équipement. Les vaisseaux du sac sont listés ici, chacun avec son
   bouton ; c'est `equiperVaisseau()`, la même que le menu du sac (permis, niveau, soute vide, sac plein :
   mêmes règles, mêmes messages). */
function _vaisseauxAuSac(){ return Object.keys(etat.sac || {}).filter(id => (etat.sac[id] || 0) > 0 && typeof estVaisseau === "function" && estVaisseau(id) && id !== etat.vaisseau); }
function _htmlVaisseauxSac(){
  const L = _vaisseauxAuSac(); if(!L.length) return "";
  const soutePleine = !!etat.vaisseau && itemsSoute() > 0;
  const lignes = L.map(id => {
    const v = VAISSEAUX[id] || {}, j = (typeof joursRestants === "function") ? joursRestants(id) : null;
    const niv = (typeof mentionNiveauHtml === "function") ? mentionNiveauHtml(id) : "";
    return `<div class="vais-sac-ligne" style="display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid var(--line)">
      <span class="picker-ic">${typeof iconeItem === "function" ? iconeItem(id) : ""}</span>
      <span style="flex:1;min-width:0"><b>${item(id).nom}</b>${(etat.sac[id] || 0) > 1 ? ` <span class="qte">×${etat.sac[id]}</span>` : ""}
        <span class="itip-gris" style="display:block;font-size:12px">Soute ${v.soute || 0} · réservoir ${v.reservoir || 0} L${j != null ? ` · ${j} j` : ""}</span>${niv}</span>
      <button class="mini" data-vais-eq="${id}"${soutePleine ? " disabled" : ""} style="touch-action:manipulation">${etat.vaisseau ? "Équiper à la place" : "Équiper"}</button></div>`;
  }).join("");
  return `<div class="sous-carte" style="margin:14px 0 0"><h3>${etat.vaisseau ? "Autres vaisseaux dans ton sac" : "Vaisseaux dans ton sac"}</h3>
    ${soutePleine ? `<p class="vide" style="margin:0 0 6px">Vide d'abord la soute de ton vaisseau actuel pour en changer.</p>` : ""}${lignes}</div>`;
}
function _brancherVaisseauxSac(z){
  z.querySelectorAll("[data-vais-eq]").forEach(b => b.addEventListener("click", async () => {
    b.disabled = true; try{ await equiperVaisseau(b.dataset.vaisEq); } finally { if(typeof majVaisseau === "function") majVaisseau(); }
  }));
}
/* v1.93 — Q28 : l'indicatif MAAR-12/42 (etat.immatricule) s'affiche sous le nom du vaisseau. */
function majVaisseau(){
  const z=document.querySelector("#vaisseau-vue"); if(!z) return;
  _vaisMonterStyle();
  if(!etat.permisVaisseau){
    z.innerHTML=`<p class="vide">🔒 <b>Permis de vaisseau requis.</b> Il s'obtient avec la quête « L'appareil de réserve ». Sans lui : ni achat, ni construction, ni pilotage de vaisseau.</p>`;
    return;
  }
  if(!etat.vaisseau){
    if(_vaisseauxAuSac().length){   // v2.47 : on équipe d'ici
      z.innerHTML = `<p class="vide">Aucun vaisseau équipé. Choisis-en un dans ton sac :</p>${_htmlVaisseauxSac()}`;
      _brancherVaisseauxSac(z); return;
    }
    z.innerHTML=`<p class="vide">Aucun vaisseau équipé. Construis-en un (métier <b>Constructeur</b>), puis clique-le dans ton sac pour l'équiper. Sa soute te permettra de transporter davantage d'objets.</p>`;
    return;
  }
  const v=VAISSEAUX[etat.vaisseau]; const plein=itemsSoute()>0;
  const carb=etat.carburant||0;
  const _jm=(typeof JOUR_MS!=="undefined")?JOUR_MS:86400000;
  const jr=(typeof dureeVie==="function" && etat.vaisseauDate!=null) ? Math.max(0, ((typeof dureeViePerso==="function") ? dureeViePerso(etat.vaisseau) : dureeVie(etat.vaisseau)) - (Date.now()-etat.vaisseauDate)/_jm) : null;
  z.innerHTML=`
    <div class="vais-tete">
      <div class="vais-vis"><img src="${v.img}" alt="${v.nom}"></div>
      <div class="vais-infos">
        <h3 style="margin:0 0 8px">${v.nom}</h3>
        ${etat.immatricule ? `<p class="itip-gris" style="margin:-4px 0 8px">Indicatif <b>${etat.immatricule}</b> · connu d'AREPO</p>` : ""}
        <div class="vais-stats">
          <div><span>Soute</span><b>${itemsSoute()}/${v.soute}</b></div>
          <div><span>PV (coque)</span><b style="color:${pvRatio()<=0?"#ff5257":(vaisseauAvarie()?"#ff8a3d":"inherit")}">${pvVaisseau()}/${pvMax()} PV${vaisseauCloue()?" — CLOUÉ":(vaisseauAvarie()?" — avarie":"")}</b></div>
          <div><span>Conso carburant</span><b>${String(v.conso).replace(".", ",")} L/u${vaisseauAvarie()?` <span style="color:var(--coral,#ff5257)">×${PV_MALUS_CARBURANT}</span>`:""}${regulateurActif()?` <span style="color:var(--ok,#7bc47f)">−20 %</span>`:""}</b></div>
          <div><span>Conso énergie</span><b>${v.energie}/u</b></div>
          <div><span>Durée de vie</span><b>${jr!=null?Math.ceil(jr)+" j":"—"}</b></div>
          ${v.canon ? `<div><span>Armement</span><b>Canon de bord · une cellule d'énergie par tir</b></div>` : ""}
        </div>
        <div class="jauge" style="margin:12px 0 4px">
          <div class="jauge-tete"><span>Carburant · ${item(v.carb).nom}</span><span class="val">${Math.round(carb)} / ${v.reservoir} L</span></div>
          <div class="piste"><div class="remplissage" style="width:${v.reservoir?Math.round(carb/v.reservoir*100):0}%"></div></div>
        </div>
        <div class="actions" style="margin:0 0 6px; align-items:center; gap:10px">
          <button class="mini" id="vais-plein">Faire le plein (+${CARBURANT_LITRES[v.carb]||0} L)</button>
          <span class="qte">au sac : ${etat.sac[v.carb]||0}</span>
        </div>
        <p class="vide" style="margin:0 0 10px">Ce vaisseau consomme du <b>${item(v.carb).nom}</b> : garde toujours de quoi faire l'aller et le retour, on n'en trouve pas partout. Sa coque s'use avec le temps (voir sa durée de vie).</p>
        ${_htmlModulesVaisseau()}
        <button class="mini" id="vais-desequiper">${plein?"Vide la soute pour ranger":"Ranger dans le sac"}</button>
      </div>
    </div>
    ${_htmlVaisseauxSac()}
    <div class="rangee2" style="margin-top:14px">
      <div class="sous-carte" style="margin:0"><h3>Soute <span class="qte">${itemsSoute()}/${v.soute}</span></h3><div class="sac-grille" id="soute-grille"></div></div>
      <div class="sous-carte" style="margin:0"><h3>À charger (sac)</h3><div id="soute-depot"></div></div>
    </div>`;
  const bd=z.querySelector("#vais-desequiper"); if(bd){ bd.disabled=plein; bd.addEventListener("click",desequiperVaisseau); }
  _brancherVaisseauxSac(z);   // v2.47
  /* v2.58 — BOGUE (signalé le 08/11) : le bouton se grisait dès que le SAC était vide, alors que ravitailler()
     sait remonter un bidon de la SOUTE (v0.91). Il regarde maintenant les deux. */
  const bp=z.querySelector("#vais-plein"); if(bp){ bp.disabled = (carb>=v.reservoir) || (((etat.sac[v.carb]||0) + ((etat.soute && etat.soute[v.carb])||0)) <= 0); bp.addEventListener("click", ravitailler); }
  const br=z.querySelector("#vais-regulateur"); if(br) br.addEventListener("click", installerRegulateur);   // v1.64
  const bm=z.querySelector("#vais-module"); if(bm) bm.addEventListener("click", installerModule);   // v1.68

  // Grille de la soute (clic = décharger vers le sac)
  const g=z.querySelector("#soute-grille");
  // Une tuile par LOT, comme dans le sac et le coffre.
  const stacks = (typeof lotsAffichage==="function") ? lotsAffichage("soute") : [];
  const cible=Math.max(6, Math.ceil((stacks.length+1)/6)*6);
  for(let i=0;i<cible;i++){ const t=document.createElement("div");
    if(i<stacks.length){ const lot=stacks[i]; const iid=lot.item; t.className="tuile utilisable";
      t.dataset.item = iid;
      t.innerHTML=`<span class="icone">${iconeItem(iid)}</span><span class="compte">${lot.qte}</span>${(typeof badgeLot==="function")?badgeLot(lot):""}`;
      if(typeof montrerItemTip==="function"){ t.addEventListener("mouseenter",()=>montrerItemTip(t,iid)); t.addEventListener("mouseleave",cacherItemTip); }
      t.addEventListener("click",()=>{ if(typeof cacherItemTip==="function")cacherItemTip(); retirerSoute(iid); });
    } else t.className="tuile vide";
    g.appendChild(t);
  }
  // Liste « à charger » depuis le sac (hors vaisseaux)
  const dl=z.querySelector("#soute-depot");
  const dispo=TOUS_ITEMS.filter(a=>(etat.sac[a.id]||0)>0 && !estVaisseau(a.id) && !(typeof estObjetLie==="function" && estObjetLie(a.id)));   // v0.97
  if(!dispo.length){ dl.innerHTML=`<p class="vide">Rien à charger.</p>`; return; }
  for(const it of dispo){ const d=document.createElement("div"); d.className="item-ligne";
    d.innerHTML=`<span>${it.nom} <span class="qte">×${etat.sac[it.id]}</span></span>`;
    const b=document.createElement("button"); b.className="mini"; b.textContent="Charger"; b.disabled=itemsSoute()>=capaciteSoute();
    b.addEventListener("click",()=>deposerSoute(it.id)); d.appendChild(b); dl.appendChild(d);
  }
}
