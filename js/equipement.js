/* ===========================================================
   EQUIPEMENT — 6 emplacements sur le corps (hologramme).
   tete (casque) · torse (plastron) · jambes (jambières) · arme (mains) ·
   drone (droite tête : combat/récupérateur) · implant (gauche tête).
   Un objet par emplacement. Équiper sort l'objet du sac ; déséquiper le rend.
   Les effets (ci-dessous) sont un BROUILLON à ajuster : ils se cumulent avec
   les aptitudes via forceEffective / coutO2 / resoudreCombat / le butin.
   =========================================================== */

// Emplacements : position sur le corps en % (centrés), pour se caler sur l'image.
const EQUIP_SLOTS = [
  { id:"implant", nom:"Implant",  cat:"implant", x:12, y:14 },
  { id:"tete",    nom:"Casque",   cat:"tete",    x:50, y:18 },
  { id:"drone",   nom:"Drone",    cat:"drone",   x:88, y:14 },
  { id:"arme",    nom:"Arme",     cat:"arme",    x:12, y:36 },
  { id:"arme2",   nom:"Arme",     cat:"arme",    x:88, y:36 },
  { id:"torse",   nom:"Torse",    cat:"torse",   x:50, y:40 },   // v4.10 : « Plastron » → « Torse » (plastron, cape ou Combinaison)
  { id:"jambes",  nom:"Jambières",cat:"jambes",  x:50, y:62 }
];
// Armes à deux mains : occupent les deux emplacements (pas de double).
const ARME_DEUX_MAINS = new Set(["fab_fusil_a_ions","fab_canon_a_singularite","fab_ordinateur_de_hacking"]);
function estDeuxMains(id){ return ARME_DEUX_MAINS.has(id); }
function autreArme(slotId){ return slotId==="arme" ? "arme2" : (slotId==="arme2" ? "arme" : null); }
function armeSlotBloque(slotId){ const a=autreArme(slotId); return !!(a && etat.equipement[a] && estDeuxMains(etat.equipement[a])); }

// À quel emplacement va un objet (ou null si non équipable).
function slotEquip(id){
  const it = item(id); if(!it) return null;
  if(id === "fab_combinaison_pressurisee") return "torse";   // v4.10 (v367, K422) : elle prend la place du plastron
  if(id === "cape_voleur") return "torse";   // v1.67 : à la place du plastron (H63)
  const n = (it.nom||"").toLowerCase();
  if(n.includes("casque")) return "tete";
  if(n.includes("plastron")) return "torse";
  if(n.includes("jambi")) return "jambes";
  if(n.includes("implant")) return "implant";
  if(n.includes("drone de combat") || n.includes("drone récupérateur") || n.includes("drone recuperateur")) return "drone";
  if(n.includes("ordinateur") || n.includes("hacking")) return "arme";   // l'ordi de hacking s'équipe en main
  if(/couteau|pistolet|lame|fusil|canon/.test(n)) return "arme";
  return null;
}

/* v1.93n — ÉQUILIBRAGE DES DEUX MAINS (retour d'un testeur, choix A de l'autrice) : deux armes à
   une main s'ADDITIONNENT (inchangé) ; une arme à deux mains doit battre la paire de son rang.
   ⚠ Dupliqué côté serveur : table `equip_bonus` (v216). Changer l'un = changer l'autre. */
// Effets (BROUILLON) : force/agi/int = +compétence ; degats = multiplicateur de dégâts subis
// (0.9 = −10 %) ; o2 = +coût O₂ par action ; esquive = +% d'esquive ; double = +% de doubler une trouvaille.
const EQUIP_EFFETS = {
  fab_casque_leger:        { degats:0.94 },
  fab_casque_lourd:        { degats:0.88, o2:1 },
  fab_plastron_leger:      { degats:0.90 },
  fab_plastron_lourd:      { degats:0.80, o2:1 },
  fab_combinaison_pressurisee: { o2m:0.75 },      // v4.10 (v367, K422) : −25 % d'O₂ sur tout déplacement ; ne protège pas. ⚠ Au serveur : _combinaison_mult
  fab_jambieres_legeres:   { esquive:8 },
  fab_jambieres_lourdes:   { degats:0.92, o2:1 },
  fab_couteau_de_survie:   { force:2, agi:2 },
  fab_pistolet_cinetique:  { force:4 },
  fab_lame_a_plasma:       { force:3, agi:3 },
  fab_pistolet_a_plasma:   { force:8 },
  fab_fusil_a_ions:        { force:18 },          // v1.93n : 11 → 18 (deux mains > deux pistolets à plasma, +16)
  fab_lame_a_singularite:  { force:12, agi:8, o2:1 },
  fab_canon_a_singularite: { force:30, o2:2 },    // v1.93n : 18 → 30 (deux mains > deux lames à singularité, +24)
  fab_drone_de_combat:     { force:8 },
  fab_drone_recuperateur:  { double:5 },         // v2.51 (K179) : 15 → 5 ; la trouvaille doublée est rebranchée (minage, récolte, tonte)
  fab_implant_de_force:    { force:10 },
  fab_implant_d_agilite:   { agi:10 },
  fab_implant_maitre:      { force:5, agi:5, int:5 }
};

/* ---------- MUNITIONS (v0.59) ----------
   Un objet « Munitions … ×10 » est UN CHARGEUR de 10 tirs : 1 place de sac,
   vendu, bradé ou envoyé entier. Une arme à feu tire 1 balle par combat
   (patrouille, défi de quête). Le chargeur entamé vit au serveur depuis la v3.49
   (munitions_entamees, 0..9 balles ; etat.munEntamees en est le reflet) ; vide, le
   serveur en engage un neuf pris dans le SAC. Sans munition, l'arme ne donne AUCUN bonus de
   compétence. En expédition, le serveur exige un chargeur plein au sac et en
   consomme un (equip_bonus.munition + trigger expedition_participant_apres).
   ⚠ Pourquoi pas « 10 unités = 1 place » : il aurait fallu réécrire agir(),
   ranger() et les quatre calculs de capacité, les fonctions les plus centrales
   du jeu. Le chargeur donne les mêmes règles au joueur sans y toucher. */
const CHARGEUR = 10;
const MUNITION_ARME = {
  fab_pistolet_cinetique:  "fab_munitions_cinetiques",
  fab_pistolet_a_plasma:   "fab_munitions_a_plasma",
  fab_fusil_a_ions:        "fab_munitions_a_ions",
  fab_canon_a_singularite: "fab_cellule_d_energie"      // 1 cellule = 10 tirs
};
function munitionDe(id){ return (id && MUNITION_ARME[id]) || null; }
function balles(mun){ return ((etat.munEntamees||{})[mun]||0) + CHARGEUR * ((etat.sac||{})[mun]||0); }
function armeChargee(id){ const m=munitionDe(id); return !m || balles(m) > 0; }
/* v3.49 (v338, K363 A) — LE CHARGEUR ENTAMÉ EST TENU PAR LE SERVEUR (table munitions_entamees). Après un combat
   (patrouille_agir, quete_combat), le serveur tire une balle par arme à feu portée, engage un chargeur du sac quand
   il le faut (jamais un chargeur périmé) et renvoie {munitions, engages, vides}. Avant, la page décomptait les balles
   et les écrivait dans la sauvegarde (munEntamees) : une sauvegarde retouchée gardait l'arme chargée pour toujours.
   etat.munEntamees n'est plus que le reflet de munitions_lire (CLES_SERVEUR : jamais sauvegardé). */
function appliquerMunitions(info){
  if(!info || typeof info !== "object") return;
  const m = info.munitions;
  if(m && typeof m === "object") etat.munEntamees = Object.assign({}, m);
  for(const mu of (Array.isArray(info.engages) ? info.engages : []))
    journal(`Nouveau chargeur engagé : ${item(mu) ? item(mu).nom : mu}.`);
  for(const id of (Array.isArray(info.vides) ? info.vides : [])){
    const mu = munitionDe(id);
    journal(`${item(id) ? item(id).nom : id} à vide — plus de ${mu && item(mu) ? item(mu).nom : "munitions"} dans le sac : l'arme ne compte plus au combat.`,"alerte");
  }
}
async function chargerMunitions(){
  if(typeof sb === "undefined" || !sb) return;
  try{
    const { data } = await sb.rpc("munitions_lire");
    if(data && data.ok && data.munitions && typeof data.munitions === "object") etat.munEntamees = Object.assign({}, data.munitions);
  }catch(e){ if(typeof _catchLog === "function") _catchLog(e, "equipement.js#munitions"); }
}

/* ⚠ v0.64 — L'ÉQUIPEMENT VIEILLIT COMME LE RESTE. Avant, il s'usait depuis
   etat.equipementDate[slot], remis à zéro à CHAQUE fois qu'on l'équipait :
   déséquiper puis rééquiper rendait une pièce éternelle, et un objet vieux de
   20 jours acheté au marché repartait à neuf une fois porté. On lit désormais
   la date du lot (lieu « equipe »), que le serveur conserve à travers ranger()
   — la même que pour le sac, le coffre et la soute. equipementDate ne sert plus
   que de secours en mode local (sans serveur). */
function dateEquipe(slot){
  const id = etat.equipement && etat.equipement[slot]; if(!id) return null;
  if(typeof lotsDe === "function"){
    /* v1.93w — DEUX OBJETS IDENTIQUES PORTÉS (deux pistolets, deux lames) : chacun son
       exemplaire. Avant, les deux emplacements lisaient le lot le plus VIEUX : ils
       affichaient la même échéance et l'alerte de la veille partait deux fois, alors
       qu'un seul cassait. On range les exemplaires du plus vieux au plus jeune, et les
       emplacements qui portent cet objet dans l'ordre d'EQUIP_SLOTS : le premier prend
       le plus vieux. majUsure casse ce plus vieux (_detruireEquipeServeur) et libère
       justement cet emplacement-là ; l'autre lit ensuite l'exemplaire qui reste. */
    const unites = [];
    for(const l of lotsDe(id, "equipe").slice().sort((a,b)=>a.acquis-b.acquis))
      for(let k = 0; k < Math.max(1, l.qte|0); k++) unites.push(l.acquis);
    if(unites.length){
      const ordre = (typeof EQUIP_SLOTS !== "undefined" ? EQUIP_SLOTS.map(x => x.id) : Object.keys(etat.equipement))
        .filter(sl => etat.equipement[sl] === id);
      const rang = Math.max(0, ordre.indexOf(slot));
      return unites[Math.min(rang, unites.length - 1)];
    }
  }
  const t0 = etat.equipementDate && etat.equipementDate[slot];
  return (t0 == null) ? null : t0;
}
function joursRestantsEquipe(slot){
  const id = etat.equipement && etat.equipement[slot]; if(!id) return null;
  const t0 = dateEquipe(slot);
  if(t0 == null || typeof dureeVie !== "function" || typeof JOUR_MS === "undefined") return null;
  return Math.max(0, (t0 + ((typeof dureeViePerso === "function") ? dureeViePerso(id) : dureeVie(id))*JOUR_MS - Date.now()) / JOUR_MS);   // v2.04
}
function texteUsureEquipe(slot){
  /* v1.51 — l'affichage avait été éteint (« 27 j avant rupture » paraissait faux).
     v1.93o — RALLUMÉ (décision de l'autrice, K67) : TOUT ce qui s'équipe s'use au temps
     (armes, casque, torse, jambières, implant, drone), 30 jours au plus, depuis la date
     du LOT — conservée quand on l'équipe (ranger garde `acquis_le`) : un objet à 2 jours
     au sac reste à 2 jours une fois porté. La destruction, elle, n'avait jamais été
     coupée (majUsure → perimer, lieu « equipe »). */
  const j = joursRestantsEquipe(slot); if(j == null) return "";
  if(j < 1){  const h = Math.max(1, Math.round(j*24)); return `⚠ se casse dans ${h} h`; }
  const n = Math.floor(j);
  return `${n} jour${n>1?"s":""} avant rupture`;
}
function _classeUsure(slot){ /* v1.93o : rallumé */ const j=joursRestantsEquipe(slot); return (j!=null && j<1) ? " usure-critique" : ((j!=null && j<3) ? " usure-basse" : ""); }

/* ---------- Cumul des effets équipés ---------- */
// Arme à feu sans munition : ni force ni agilité ni intelligence (le reste — poids, O₂ — demeure).
function _equipEffets(){ return Object.values(etat.equipement||{}).filter(Boolean).map(id=>{
  const e = EQUIP_EFFETS[id]||{};
  return armeChargee(id) ? e : Object.assign({}, e, { force:0, agi:0, int:0 });
}); }
// Texte lisible des effets d'un objet (pour l'infobulle / le sélecteur).
function effetTexte(id){
  if(id==="fab_ordinateur_de_hacking") return "Permet de hacker les patrouilles du Protocole";
  const e = EQUIP_EFFETS[id]; if(!e) return "";
  const p=[];
  if(e.force)   p.push(`+${e.force} Force`);
  if(e.agi)     p.push(`+${e.agi} Agilité`);
  if(e.int)     p.push(`+${e.int} Intelligence`);
  if(e.degats)  p.push(`dégâts subis −${Math.round((1-e.degats)*100)} %`);
  if(e.esquive) p.push(`+${e.esquive} % esquive`);
  if(e.double)  p.push(`+${e.double} % de trouvailles doublées (mine, récolte, tonte)`);
  if(e.o2)      p.push(`+${e.o2} O₂/action`);
  if(e.o2m)     p.push(`−${Math.round((1-e.o2m)*100)} % d'O₂ en déplacement`);
  const m = munitionDe(id);
  if(m && typeof item==="function" && item(m)){
    const b = balles(m);
    p.push(b > 0 ? `1 tir par combat — ${b} en réserve (${item(m).nom})` : `⚠ À VIDE : il faut ${item(m).nom} dans le sac`);
  }
  return p.join(" · ");
}
function equipForce(){ return _equipEffets().reduce((s,e)=>s+(e.force||0),0); }
function equipAgi(){ return _equipEffets().reduce((s,e)=>s+(e.agi||0),0); }
function equipInt(){ return _equipEffets().reduce((s,e)=>s+(e.int||0),0); }
function equipO2(){ return _equipEffets().reduce((s,e)=>s+(e.o2||0),0); }
function equipO2Mult(){ return _equipEffets().reduce((m,e)=>m*(e.o2m||1),1); }   // v4.10 (K422) : la Combinaison pressurisée
function equipDegatsMult(){ return _equipEffets().reduce((m,e)=>m*(e.degats||1),1); }
function equipEsquive(){ return _equipEffets().reduce((s,e)=>s+(e.esquive||0),0); }
function equipDouble(){ return _equipEffets().reduce((s,e)=>s+(e.double||0),0); }

/* ---------- Équiper / déséquiper ---------- */
async function equiper(id, slot, acquis){   // v3.93 : acquis = l'exemplaire choisi (facultatif)
  const cat = slotEquip(id); if(!cat) return;
  if(typeof verifierNiveau==="function" && !verifierNiveau(id)) return;   // v1.33 : niveau requis
  // Armes à une main : sans emplacement précisé, on cherche une main LIBRE.
  // (Auparavant on visait toujours "arme", donc la seconde lame remplaçait la première.)
  if(!slot && cat === "arme" && !estDeuxMains(id)){
    if(!etat.equipement["arme"])       slot = "arme";
    else if(!etat.equipement["arme2"]) slot = "arme2";
  }
  slot = slot || cat;                                        // par défaut : emplacement = catégorie (case unique)
  const sdef = EQUIP_SLOTS.find(s=>s.id===slot); if(!sdef || sdef.cat!==cat) return;
  if((etat.sac[id]||0)<=0) return;
  if(cat==="arme"){
    if(estDeuxMains(id)){                                    // deux mains : occupe cette main, libère l'autre
      const autre = autreArme(slot); if(autre && etat.equipement[autre]){ if(!await desequiper(autre, true)) return; }
    } else if(armeSlotBloque(slot)){                         // l'autre main tient déjà une arme à deux mains
      journal("Une arme à deux mains occupe déjà les deux mains.","alerte"); return;
    }
  }
  if(etat.equipement[slot]){ if(!await desequiper(slot, true)) return; }   // libère l'emplacement d'abord
  // L'objet passe dans le lieu « equipe » : le serveur connaît l'arsenal porté
  // et peut calculer force_combat sans croire le client sur parole.
  _equipEnCours = true;   // v1.17 : la réconciliation ne doit pas placer l'objet ailleurs pendant ce temps
  let okR; try{ okR = await rangerServeur(id, 1, "equipe", "sac", acquis); } finally { _equipEnCours = false; }
  if(!okR) return;
  const ts = Date.now();
  etat.equipement[slot] = id;
  if(typeof reporterDate==="function"){ etat.equipementDate=etat.equipementDate||{}; etat.equipementDate[slot]=ts||Date.now(); }
  journal(`${item(id).nom} équipé.`,"gain");
  apresAction(); majEquipement();
}
async function desequiper(slot, silencieux){
  const id = etat.equipement[slot]; if(!id) return false;
  const ts = etat.equipementDate && etat.equipementDate[slot];
  const r = await rangerServeur(id, 1, "sac", "equipe");
  if(!r){ return false; }
  if(typeof reporterDate==="function"){ etat.sacDate=etat.sacDate||{}; reporterDate(etat.sacDate,id,ts||Date.now()); }
  if(!silencieux) journal(`${item(id).nom} rangé dans le sac.`,"gain");
  etat.equipement[slot] = null; if(etat.equipementDate) delete etat.equipementDate[slot];
  if(!silencieux){ apresAction(); majEquipement(); }
  return true;
}

/* ⚠⚠ v1.17 — RÉCONCILIATION DES EMPLACEMENTS (bug « équipement incohérent »).
   DEUX vérités cohabitaient sans jamais se comparer :
     · `etat.equipement` (quel objet dans quel emplacement) — dans `donnees`,
       écrit par sauver_profil ;
     · le lieu `equipe` de la table `inventaire` — ce que le SERVEUR croit porté,
       qui compte dans force_combat_serveur et que `ranger` exige.
   Qu'une sauvegarde soit refusée, qu'une lecture arrive en retard, et elles
   divergeaient : objet « équipé » à l'écran mais absent du serveur (→ `manque`
   en le retirant), ou porté pour le serveur mais dans aucun emplacement
   (→ invisible, et la Force affichée s'effondre).
   Le SERVEUR fait foi sur QUOI est porté ; le client ne garde que le choix de
   l'emplacement. Appelée par _appliquerEtatStocks() quand la réponse contient
   `equipe`. */
let _equipEnCours = false;
const _equipRenvoyes = new Set();   // objets déjà renvoyés au sac dans cette page (anti-boucle)
function _porteServeur(){
  const e = etat.equipeServeur;
  const m = {};
  if(Array.isArray(e)) e.forEach(l => { if(l && l.item) m[l.item] = (m[l.item]||0) + (Number(l.qte||l.quantite)||0); });
  else if(e && typeof e === "object") for(const k in e) m[k] = Number(e[k])||0;
  return m;
}
function _slotLibrePour(id){
  const cat = slotEquip(id); if(!cat) return null;
  if(cat === "arme"){
    if(estDeuxMains(id)) return (!etat.equipement.arme && !etat.equipement.arme2) ? "arme" : null;
    for(const s of ["arme","arme2"]) if(!etat.equipement[s] && !armeSlotBloque(s)) return s;
    return null;
  }
  const s = EQUIP_SLOTS.find(x => x.cat === cat);
  return (s && !etat.equipement[s.id]) ? s.id : null;
}
function reconcilierEquipement(){
  if(!etat || typeof EQUIP_SLOTS === "undefined") return;
  etat.equipement = etat.equipement || {};
  const porte = _porteServeur();
  const reste = Object.assign({}, porte);
  const retires = [], places = [], renvoyes = [];
  // 1. Emplacements qui montrent un objet que le serveur ne porte pas (ou plus).
  for(const s of EQUIP_SLOTS){
    const id = etat.equipement[s.id]; if(!id) continue;
    if((reste[id]||0) > 0) reste[id]--;
    else { etat.equipement[s.id] = null; if(etat.equipementDate) delete etat.equipementDate[s.id]; retires.push(id); }
  }
  // 2. Objets portés par le serveur qu'aucun emplacement ne montre.
  if(!_equipEnCours){
    for(const id in reste){
      for(let n = reste[id]; n > 0; n--){
        const slot = _slotLibrePour(id);
        if(slot){ etat.equipement[slot] = id; places.push(id); continue; }
        // Aucune place : on le rend au sac (une fois par page, sinon boucle).
        if(!_equipRenvoyes.has(id) && typeof rangerServeur === "function"){
          _equipRenvoyes.add(id); renvoyes.push(id);
          setTimeout(() => { rangerServeur(id, 1, "sac", "equipe"); }, 0);
        }
      }
    }
  }
  if(retires.length || places.length || renvoyes.length){
    console.warn("[equipement] réaligné sur le serveur :", { retires, places, renvoyes, porte });
    if(typeof _diagSync === "function") _diagSync("equip_reconcilie", { retires, places, renvoyes }, true);
    if(typeof majEquipement === "function") majEquipement();
  }
}

/* ---------- Rendu : corps centré + sélecteur au clic ---------- */
function majEquipement(){
  const z = document.querySelector("#equip-vue"); if(!z) return;
  monterPickerEquip();
  let html = `<div class="equip-corps-wrap"><div class="equip-corps">`;
  for(const s of EQUIP_SLOTS){
    const id = etat.equipement[s.id];
    const bloque = (s.cat==="arme" && !id && armeSlotBloque(s.id));
    const us = id ? texteUsureEquipe(s.id) : "";
    html += `<div class="equip-slot${id?" plein":""}${bloque?" bloque":""}${id?_classeUsure(s.id):""}" data-slot="${s.id}" style="left:${s.x}%;top:${s.y}%" title="${bloque?"Occupé par une arme à deux mains":s.nom+(id?" : "+item(id).nom+" — "+effetTexte(id)+(us?" — "+us:""):"")}">`
      + (id ? `<span class="icone">${iconeItem(id)}</span>` : `<span class="equip-lbl">${bloque?"2 mains":s.nom}</span>`)
      + `</div>`;
  }
  html += `</div></div>`;
  z.innerHTML = html;
  z.querySelectorAll(".equip-slot").forEach(el=>el.addEventListener("click",()=>ouvrirPicker(el.dataset.slot)));
}

let _pickerMonte = false;
function monterPickerEquip(){
  if(_pickerMonte) return;
  const m = document.createElement("div"); m.id="equip-picker"; m.hidden=true;
  document.body.appendChild(m);
  m.addEventListener("click", e=>{ if(e.target===m) m.hidden=true; });
  _pickerMonte = true;
}
function ouvrirPicker(slot){
  monterPickerEquip();
  const m = document.querySelector("#equip-picker"); const s = EQUIP_SLOTS.find(x=>x.id===slot);
  const equipe = etat.equipement[slot];
  // Seconde main bloquée par une arme à deux mains
  if(s.cat==="arme" && !equipe && armeSlotBloque(slot)){
    m.innerHTML = `<div class="picker-cadre"><div class="picker-tete"><b>${s.nom}</b><button class="mini" data-fermer="1">Fermer</button></div><p class="vide" style="margin:6px 0 0">Occupé : une <b>arme à deux mains</b> est équipée. Retire-la pour utiliser une seconde arme.</p></div>`;
    m.hidden=false; m.querySelector("[data-fermer]").addEventListener("click",()=>{m.hidden=true;}); return;
  }
  const dispo = TOUS_ITEMS.filter(a => (etat.sac[a.id]||0)>0 && slotEquip(a.id)===s.cat);
  let html = `<div class="picker-cadre"><div class="picker-tete"><b>${s.nom}</b><button class="mini" data-fermer="1">Fermer</button></div>`;
  if(equipe){
    html += `<div class="picker-ligne equipe" data-item="${equipe}"><span class="picker-ic">${iconeItem(equipe)}</span><span class="picker-nom"><b>${item(equipe).nom}</b> <span class="qte">équipé</span><span class="picker-effet">${effetTexte(equipe)}</span>${texteUsureEquipe(slot) ? `<span class="picker-usure${_classeUsure(slot)}">⏳ ${texteUsureEquipe(slot)}</span>` : ""}</span><button class="mini danger" data-retirer="1">Retirer</button></div>`;
  }
  if(dispo.length){
    /* v3.93 (K403) — une ligne par EXEMPLAIRE (réunis par jour, comme les cases du sac), du plus neuf au plus ancien,
       chacun avec ses jours avant rupture : on équipe celui qu'on choisit (le serveur reçoit sa date). */
    for(const it of dispo){
      const exs = (typeof fusionLotsMemeJour==="function" && typeof lotsDe==="function")
        ? fusionLotsMemeJour(lotsDe(it.id, "sac").filter(l => l.qte > 0).sort((a,b)=>b.acquis-a.acquis)) : [];
      if(exs.length > 1 || (exs.length === 1 && exs[0].acquis != null)){
        for(const ex of exs){
          const jr = (typeof _joursLotAffiche==="function") ? _joursLotAffiche(ex) : "?";
          const usure = (typeof jr === "number") ? `<span class="picker-usure${jr<1?" usure-critique":(jr<3?" usure-basse":"")}">⏳ ${jr} jour${jr>1?"s":""} avant rupture</span>` : "";
          html += `<div class="picker-ligne" data-eq="${it.id}" data-acquis="${ex.acquis}" data-item="${it.id}"><span class="picker-ic">${iconeItem(it.id)}</span><span class="picker-nom"><b>${it.nom}</b>${(typeof mentionNiveauHtml==="function") ? mentionNiveauHtml(it.id) : ""} <span class="qte">×${ex.qte}</span>${estDeuxMains(it.id)?' <span class="qte">· 2 mains</span>':''}<span class="picker-effet">${effetTexte(it.id)}</span>${usure}</span><button class="mini">Équiper</button></div>`;
        }
        continue;
      }
      html += `<div class="picker-ligne" data-eq="${it.id}" data-item="${it.id}"><span class="picker-ic">${iconeItem(it.id)}</span><span class="picker-nom"><b>${it.nom}</b>${(typeof mentionNiveauHtml==="function") ? mentionNiveauHtml(it.id) : ""} <span class="qte">×${etat.sac[it.id]}</span>${estDeuxMains(it.id)?' <span class="qte">· 2 mains</span>':''}<span class="picker-effet">${effetTexte(it.id)}</span></span><button class="mini">Équiper</button></div>`;
    }
  } else if(!equipe){
    html += `<p class="vide" style="margin:6px 0 0">Aucun objet pour cet emplacement dans ton sac. Fabriques-en à l'atelier.</p>`;
  } else {
    html += `<p class="vide" style="margin:6px 0 0">Rien d'autre à équiper ici.</p>`;
  }
  html += `</div>`;
  m.innerHTML = html; m.hidden = false; if(typeof brancherTips==="function") brancherTips(m);
  m.querySelector("[data-fermer]").addEventListener("click", ()=>{ m.hidden=true; });
  const br = m.querySelector("[data-retirer]"); if(br) br.addEventListener("click", ()=>{ desequiper(slot); m.hidden=true; });
  m.querySelectorAll("[data-eq]").forEach(el=>el.addEventListener("click", ()=>{ const a = el.dataset.acquis != null ? Number(el.dataset.acquis) : null; equiper(el.dataset.eq, slot, isFinite(a) ? a : null); m.hidden=true; }));   // v3.93 : l'exemplaire choisi
}
