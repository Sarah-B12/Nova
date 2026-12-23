/* ===========================================================
   INVENTAIRE — Sac à dos : capacité, ajout/retrait, réordonnancement par glisser-déposer.
   =========================================================== */
const SAC_MAX = 50;

/* ===========================================================
   PHASE 4 — Les stocks sont détenus par le SERVEUR.
   etat.sac / etat.coffre / etat.soute ne sont plus la vérité : ce sont des
   REFLETS locaux, réécrits à partir de la réponse du serveur après chaque
   action. Le client n'additionne plus rien lui-même.
   Tout passe par agirServeur() : énergie + retraits + ajouts en UN appel
   atomique (soit tout réussit, soit rien ne bouge).
   =========================================================== */

/* Les LOTS sont détenus par le serveur : un lot = (objet, lieu, minute
   d'acquisition). Le client ne tient plus aucune date — etat.sacDate,
   coffreDate et souteDate ne servent plus qu'à l'affichage historique et
   seront retirés. La péremption se calcule sur etat.lots. */
/* ⚠⚠ v1.17 — LECTURE PÉRIMÉE (bug « équipement incohérent », 24/09).
   `chargerStocksServeur()` part toutes les 60 s ET au retour au premier plan.
   Si un `ranger`/`agir` est appliqué PENDANT qu'une lecture est en vol, la
   lecture revient avec l'état d'AVANT et l'écrasait : l'objet qu'on vient
   d'équiper réapparaissait dans le sac, le joueur le rééquipait, et le serveur
   répondait `manque` (« Tu n'as pas cet objet là où tu crois »).
   Règle : toute application qui N'EST PAS une lecture incrémente ce compteur ;
   une lecture partie avant un changement est jetée (la réponse de la mutation
   fait déjà foi, et la prochaine lecture repassera). */
let _stocksGen = 0;
/* v2.09 — l'empreinte du sac que la veille a envoyé en dernier. Le serveur ne renvoie le sac
   que s'il a changé depuis. ⚠ Toute AUTRE source qui applique un sac (une action, une
   relecture directe) l'efface : la veille suivante renverra alors le sac entier. */
let _sacEmpreinte = null;
function _appliquerEtatStocks(e, opt){
  if(!e) return;
  if(!(opt && opt.veille)) _sacEmpreinte = null;
  if(!(opt && opt.lecture)) _stocksGen++;
  // Les lots viennent TOUJOURS du serveur : jamais de localStorage, jamais de donnees.
  etat.sac    = e.sac    || {};
  etat.coffre = e.coffre || {};
  etat.soute  = e.soute  || {};
  etat.lots   = e.lots   || [];     // [{item, lieu, qte, acquis}] — dates serveur
  etat.equipeServeur = e.equipe || {};                  // ce que le SERVEUR croit porté
  if(typeof e.force_combat === "number") etat.forceCombatServeur = e.force_combat;
  etat._lotsSynchro = true;         // à partir d'ici, la péremption peut agir
  // sacOrdre : on conserve l'ordre choisi par le joueur, on retire les piles
  // vides et on ajoute les nouvelles à la fin.
  etat.sacOrdre = (etat.sacOrdre||[]).filter(id => (etat.sac[id]||0) > 0);
  Object.keys(etat.sac).forEach(id => { if(!etat.sacOrdre.includes(id)) etat.sacOrdre.push(id); });
  /* v1.17 — les EMPLACEMENTS (etat.equipement, dans donnees) suivent ce que le
     serveur porte réellement (lieu `equipe`). Seulement si la réponse contient
     `equipe` : une réponse sans ce champ ne dit rien de l'équipement. */
  if(Object.prototype.hasOwnProperty.call(e, "equipe") && typeof reconcilierEquipement === "function") reconcilierEquipement();
  /* v2.90 (v292, K263) — le VAISSEAU ÉQUIPÉ est le lot du lieu `vaisseau` (le hangar) : etat.vaisseau et
     etat.vaisseauDate en sont le reflet. Seulement si la réponse contient `vaisseau` (serveur d'avant v292 :
     on ne touche à rien). L'âge : la date du lot (elle suit le vaisseau), ou la garde d'âge si elle est plus
     ancienne ; la Navette de réserve garde son échéance absolue. */
  if(Object.prototype.hasOwnProperty.call(e, "vaisseau")){
    const v = e.vaisseau || null;
    etat.vaisseau = v;
    if(!v){ etat.vaisseauDate = null; }
    else {
      const lot = etat.lots.filter(l => l && l.lieu === "vaisseau" && l.item === v && typeof l.acquis === "number")
                           .sort((a, b) => a.acquis - b.acquis)[0];
      let t = lot ? lot.acquis : (etat.vaisseauDate || Date.now());
      const garde = etat.vaisseauAge && etat.vaisseauAge[v];
      if(typeof garde === "number") t = Math.min(t, garde);
      if(typeof NAVETTE_CADEAU !== "undefined" && v === NAVETTE_CADEAU && etat.navetteFin && typeof dureeVie === "function")
        t = etat.navetteFin - dureeVie(v) * ((typeof JOUR_MS !== "undefined") ? JOUR_MS : 86400000);
      etat.vaisseauDate = t;
      if(typeof _noterAgeVaisseau === "function") _noterAgeVaisseau(v, t);
    }
  }
}

// Action atomique. Renvoie la réponse du serveur, ou null si refusée.
/* v1.35 — les actions de terrain (mine, batir, planter, arroser, recolte,
   elever, nourrir, tonte, chantier) ne passent plus par agir() depuis le
   client : leur coût est calculé AU SERVEUR (_terrain_cout, même formule que
   aptEnergieAction). La liste est vide ; elle reste pour toute action future
   qui aurait droit à la remise d'Endurance / de zone. */
const MOTIFS_ACTION = new Set([]);  // v1.22 : "vol" retiré — le vol passe par vol_preparer, qui reçoit le coût déjà réduit (_coutVol)
let _agirManqueDer = 0;
async function _agirManqueRelire(){
  if(Date.now() - _agirManqueDer < 5000) return;   // une fois suffit, même si plusieurs refus s'enchaînent
  _agirManqueDer = Date.now();
  try{
    if(typeof syncEffetsCombat === "function") await syncEffetsCombat();       // le journal d'abord (le vol, la Poste…)
    if(typeof chargerStocksServeur === "function") await chargerStocksServeur(); // puis le vrai sac
    if(typeof afficher === "function") afficher();
  }catch(e){ if(typeof _catchLog === "function") _catchLog(e, "inventaire.js#manque"); }
}
async function agirServeur(o){
  o = o || {};
  if(typeof sb === "undefined"){ journal("Serveur indisponible.","alerte"); return null; }
  try{
    /* v0.59 — Endurance (sv4) et zones thermiques s'appliquent aux ACTIONS.
       Le déplacement a son propre calcul (coutTrajet) : il n'est pas dans la liste. */
    let cout = o.cout || 0;
    if(cout > 0 && MOTIFS_ACTION.has(o.motif) && typeof aptEnergieAction === "function") cout = aptEnergieAction(cout);
    const args = {
      p_cout:    cout,
      p_retirer: o.retirer || {},
      p_ajouter: o.ajouter || {},
      p_motif:   o.motif   || null,
      p_tout_ou_rien: !!o.toutOuRien,
      p_jauges:  o.jauges || {},
      p_en_prison: !!o.enPrison        // réservé à l'évasion
    };
    let { data, error } = await sb.rpc("agir", args);
    /* v0.60 — session perdue : agir() répond « non_connecte » AVANT tout effet,
       on peut donc reprendre la session et rejouer l'appel une fois, sans risque. */
    if(!error && data && data.err === "non_connecte" && typeof reprendreSession === "function" && await reprendreSession()){
      ({ data, error } = await sb.rpc("agir", args));
    }
    /* v2.08 (v232) — un objet a quitté le sac PENDANT l'action (vol, autre onglet) :
       le serveur annule tout et lève « manque ». On le dit comme un refus ordinaire. */
    if(error && error.message === "manque"){
      const it = (typeof item === "function") ? item(error.details) : null;
      journal(`Il te manque : ${it ? it.nom : (error.details || "un objet")}.`,"alerte");
      if(typeof _agirManqueRelire === "function") _agirManqueRelire();
      return null;
    }
    if(error){ journal("Le serveur n'a pas répondu — réessaie.","alerte"); return null; }
    if(!data || !data.ok){
      const err = data && data.err;
      if(err === "energie")      journal("Pas assez d'énergie. Attends (+10 %/h) ou monte de niveau.","alerte");
      else if(err === "prison")  journal("Tu es en prison — impossible d'agir jusqu'à ta libération.","alerte");
      else if(err === "manque"){
        // Le serveur nomme l'objet fautif : on l'affiche, sinon on cherche à l'aveugle.
        const it = (typeof item === "function") ? item(data.item) : null;
        journal(`Il te manque : ${it ? it.nom : (data.item || "un objet")}.`,"alerte");
        console.warn("[agir] manque :", data.item, "| sac serveur :", (data.etat && data.etat.sac));
        /* v2.07 — l'écran croyait l'objet là : il a pu être volé, posté, périmé depuis la
           dernière relecture. On relit AUSSITÔT le journal (« on t'a fait les poches… »)
           puis le sac, pour que le joueur voie ce qui s'est passé et ce qui lui reste. */
        if(typeof _agirManqueRelire === "function") _agirManqueRelire();
      }
      else if(err === "sac_plein") journal("Sac plein — fais de la place d'abord.","alerte");
      else if(err === "mort"){ if(typeof ouvrirCouloirMort === "function") ouvrirCouloirMort(); }
      else if(err === "non_connecte"){ if(typeof alerteSessionPerdue === "function") alerteSessionPerdue(); else journal("Session expirée — recharge la page.","alerte"); }
      else { // le code du refus s'affiche : un retour de testeur devient diagnosticable
        journal(`Action refusée par le serveur (${err || "réponse vide"}).`,"alerte");
        console.warn("[agir] refus :", data, "| motif :", o.motif);
      }
      return null;
    }
    _appliquerEtatStocks(data.etat);
    if(typeof data.energie === "number"){ etat.energie = data.energie; etat.energieMaj = Date.now(); }
    // Les jauges appartiennent au serveur : on applique ce qu'il renvoie.
    if(data.jauges){ etat.jauges = etat.jauges || {};
      etat.jauges.o2 = data.jauges.o2; etat.jauges.sante = data.jauges.sante; etat.jauges.moral = data.jauges.moral; }
    if(data.mort && typeof ouvrirCouloirMort === "function") ouvrirCouloirMort();
    // Le serveur vient de débiter quelque chose d'irréversible (énergie, objets).
    // L'effet côté client — carburant, croissance, chantier, points de métier —
    // doit être écrit TOUT DE SUITE : la sauvegarde normale attend 2,5 s, et un
    // rechargement dans cet intervalle perdait l'effet en gardant le coût.
    const irreversible = (o.cout > 0) || (o.retirer && Object.keys(o.retirer).length > 0);
    if(irreversible && typeof sauverSurServeur === "function"){
      try{ sauverSurServeur(); }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "inventaire.js#1"); }
    }
    return data;
  }catch(e){ journal("Connexion au serveur perdue — réessaie.","alerte"); return null; }
}

// Déplace un objet entre sac / coffre / soute (le sac est toujours l'intermédiaire).
/* v3.93 (v354, K403) — `acquis` (facultatif) : la date (ms) de l'exemplaire CHOISI par le joueur (case du sac, ligne de
   la fenêtre d'équipement) : le serveur déplace celui-là en premier. Sans lui : le plus neuf vers l'équipement. */
async function rangerServeur(id, n, vers, depuis, acquis){
  if(typeof sb === "undefined") return null;
  // v0.97 — un objet lié ne quitte pas le sac (le serveur le refuserait de toute façon).
  if((depuis||"sac") === "sac" && typeof estObjetLie==="function" && estObjetLie(id)){
    const it = (typeof item==="function") ? item(id) : null;
    journal(`${it ? it.nom : "Cet objet"} ne quitte pas ton sac.`,"alerte"); return null;
  }
  try{
    const args = { p_item:id, p_qte:n, p_vers:vers, p_depuis:depuis||"sac" };
    if(acquis != null && isFinite(acquis)) args.p_acquis = new Date(acquis).toISOString();
    const { data, error } = await sb.rpc("ranger", args);
    if(error || !data || !data.ok){
      const err = data && data.err;
      if(err === "coffre_plein")   journal("Rangement plein — agrandis ton logement.","alerte");
      else if(err === "soute_plein") journal("Soute pleine.","alerte");
      else if(err === "niveau")      journal(`Niveau ${data.requis} requis (tu es niveau ${data.niveau}).`,"alerte");   // v1.33 : refus serveur
      else if(err === "coffre_loin") journal("Ton coffre est chez toi : rejoins ta ville sur la carte pour t'en servir.","alerte");   // v3.47 (v335) : la cité, comme le jeu
      else if(err === "pause")       journal("Tu es en pause : ton coffre t'attend, rien ne bouge d'ici ton retour.","alerte");   // v3.47 (v335, K358)
      else if(err === "prison")      journal("Tu es en prison — impossible d'agir jusqu'à ta libération.","alerte");
      else if(err === "mort"){ if(typeof ouvrirCouloirMort === "function") ouvrirCouloirMort(); }
      else if(err === "sac_plein")   journal("Sac plein.","alerte");
      else if(err === "manque"){
        /* v1.17 — l'écran était en retard sur le serveur : on relit tout de
           suite (la relecture réaligne aussi les emplacements d'équipement). */
        journal("Ton inventaire n'était pas à jour à l'écran — il vient d'être relu. Réessaie.","alerte");
        if(typeof _diagSync === "function") _diagSync("ranger_manque", { item:id, vers, depuis:depuis||"sac", ecran:(etat[depuis||"sac"]||{})[id]||0 }, true);
        chargerStocksServeur().then(()=>{ if(typeof afficher==="function") afficher(); if(typeof majEquipement==="function") majEquipement(); });
      }
      else journal("Déplacement refusé par le serveur.","alerte");
      return null;
    }
    _appliquerEtatStocks(data.etat);
    if(typeof sauverSurServeur === "function"){ try{ sauverSurServeur(); }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "inventaire.js#2"); } }
    return data;
  }catch(e){ journal("Connexion au serveur perdue — réessaie.","alerte"); return null; }
}

// Garantit n unités DANS LE SAC, en les remontant du coffre ou de la soute si besoin.
// Remplace l'ancien consommerStock() qui piochait directement dans le coffre.
async function assurerDansSac(id, n){
  n = n || 1;
  if((etat.sac[id]||0) >= n) return true;
  for(const lieu of ["coffre","soute"]){
    const manque = n - (etat.sac[id]||0);
    const dispo  = (etat[lieu] && etat[lieu][id]) || 0;
    if(dispo > 0){
      const r = await rangerServeur(id, Math.min(manque, dispo), "sac", lieu);
      if(!r) return false;
      if((etat.sac[id]||0) >= n) return true;
    }
  }
  return (etat.sac[id]||0) >= n;
}

// Chargement initial des trois stocks (à la connexion).
/* ⚠ Cette fonction ignorait `error` et avalait ses exceptions dans un catch
   muet. Quand sac_lire échouait — typiquement au démarrage, le jeton de
   session n'étant pas encore restauré — le sac restait VIDE sans un mot dans
   la console, et le joueur croyait avoir tout perdu. La première action
   (acheter une graine) déclenchait un agir() dont la réponse contient
   l'inventaire complet : tout réapparaissait d'un coup, ce qui rendait le bug
   incompréhensible.
   Trois corrections : on attend que la session existe, on réessaie, et un
   échec définitif est DIT au joueur au lieu de lui montrer un sac vide comme
   si c'était la vérité. */
/* v0.91 — le SERVEUR ne connaît que les identifiants (`inventaire.item_id` est
   du texte libre, il n'existe aucun catalogue en base) : ses messages disaient
   « 1× fab_lingot_de_silite ». Plutôt que de dupliquer les noms français côté
   serveur — deux tables à tenir d'accord —, on traduit à l'affichage.
   ⚠ La carte est construite au PREMIER appel, donc après que formations.js et
   vaisseau.js aient fini de remplir TOUS_ITEMS. */
let _nomsItems = null;
function joliserItems(t){
  if(typeof t !== "string" || !t) return t;
  if(!_nomsItems){
    _nomsItems = {};
    (typeof TOUS_ITEMS!=="undefined" ? TOUS_ITEMS : []).forEach(i=>{ if(i && i.id && i.nom) _nomsItems[i.id] = i.nom; });
  }
  /* v1.76 — un identifiant d'UN SEUL MOT (« bouture », « cuir », « cristal »…) est
     aussi un mot français : on ne le remplace que derrière un « × » (« 4× cuir »,
     « 4 × cuir »), forme de tous les messages d'objets. Avant, « La bouture a bu »
     devenait « La Bouture de silène a bu ». Les identifiants à « _ » ne changent pas. */
  return t.replace(/(×\s?)?\b([a-z][a-z0-9_]{2,})\b/g, (tout, fois, m) =>
    (_nomsItems[m] && (fois || m.includes("_"))) ? (fois || "") + _nomsItems[m] : tout);
}

async function chargerStocksServeur(){
  if(typeof sb === "undefined") return null;
  const MAX = 3;
  for(let i = 0; i < MAX; i++){
    try{
      // Le jeton peut ne pas être prêt juste après le chargement de la page.
      if(typeof sessionActuelle === "function"){
        const ses = await sessionActuelle();
        if(!ses){ await new Promise(r=>setTimeout(r, 400 * (i+1))); continue; }
      }
      const gen0 = _stocksGen;
      const { data, error } = await sb.rpc("sac_lire");
      if(error) throw error;
      if(!data) throw new Error("sac_lire : réponse vide");
      if(_stocksGen !== gen0){
        // v1.17 : un changement est arrivé pendant la lecture → elle est périmée.
        if(typeof _diagSync === "function") _diagSync("sac_lire_perime", { gen0, gen:_stocksGen });
        return data;
      }
      _appliquerEtatStocks(data, { lecture:true });
      etat._sacEchec = false;
      return data;
    }catch(e){
      console.warn(`[sac_lire] tentative ${i+1}/${MAX} :`, (e && e.message) || e);
      if(typeof _catchLog === "function") _catchLog(e, "inventaire.js#sac_lire");
      await new Promise(r=>setTimeout(r, 500 * (i+1)));
    }
  }
  /* Échec définitif : surtout ne pas laisser croire que le sac est vide.
     `_lotsSynchro` reste faux, donc la péremption ne touchera à rien. */
  etat._sacEchec = true;
  journal("Ton sac n'a pas pu être chargé — recharge la page. Il n'est pas vide, le serveur n'a simplement pas répondu.", "alerte");
  return null;
}
                                             // places dans le sac
function placesUtilisees(){ return Object.values(etat.sac).reduce((a,b)=>a+b,0); }
function placesLibres(){ return capaciteSac() - placesUtilisees(); }
// Ajoute n unités au sac dans la limite de la capacité. Renvoie le nombre réellement ajouté.
/* ⚠ VESTIGES Phase 3. Le stock appartient au serveur : écrire dans etat.sac
   crée des objets FANTÔMES (visibles à l'écran, inexistants pour le serveur),
   qui disparaissent au rechargement et provoquent des « il te manque… » plus
   tard. On les laisse pour ne rien casser, mais ils avertissent bruyamment.
   Utiliser agirServeur() / rangerServeur() à la place. */
function ajouterAuSac(id, n){
  console.warn("[obsolète] ajouterAuSac : utiliser agirServeur({ajouter:{...}}) — crée des objets fantômes.");
  const place = Math.max(0, Math.min(n, placesLibres()));
  if (place > 0) {
    if(!(etat.sac[id]>0)){ if(!etat.sacDate) etat.sacDate={}; etat.sacDate[id]=Date.now(); }  // nouvelle pile : date d'acquisition
    etat.sac[id] = (etat.sac[id]||0) + place; if(!etat.sacOrdre.includes(id)) etat.sacOrdre.push(id);
  }
  return place;
}
// Réordonne le sac (glisser-déposer) : place dragId à l'emplacement de cibleId.
let dragId=null;
function reordonnerSac(dId, cibleId){
  let ordre = etat.sacOrdre.filter(id => (etat.sac[id]||0)>0);
  const from = ordre.indexOf(dId); if(from<0) return;
  ordre.splice(from,1);
  let to = cibleId ? ordre.indexOf(cibleId) : ordre.length;
  if(to<0) to = ordre.length;
  ordre.splice(to,0,dId);
  etat.sacOrdre = ordre; sauvegarder(); majSac();
}



/* Jours restants pour un objet dans un lieu : on regarde le lot le PLUS ANCIEN,
   puisque c'est lui qui périra d'abord (et que les retraits sont FIFO). */
function lotsDe(id, lieu){
  return (etat.lots||[]).filter(l => l.item===id && l.lieu===(lieu||"sac"));
}
function joursRestantsLot(id, lieu){
  // On cherche d'abord dans le lieu demandé ; à défaut, PARTOUT. Sans ce repli,
  // l'infobulle d'un objet rangé dans le coffre ou la soute n'affichait aucun
  // temps restant (la fonction ne regardait que le sac).
  let l = lotsDe(id, lieu || "sac").sort((a,b)=>a.acquis-b.acquis)[0];
  if(!l){
    l = (etat.lots||[]).filter(x=>x.item===id && x.qte>0).sort((a,b)=>a.acquis-b.acquis)[0];
  }
  if(!l || typeof dureeVie!=="function") return null;
  const reste = (l.acquis + dureeViePerso(id)*JOUR_MS - Date.now()) / JOUR_MS;   // v2.04 : Entretien
  return Math.max(0, reste);
}


/* v3.68 — une tuile par objet ET par jour d'échéance AFFICHÉ (le badge « Xj »), et non plus une par lot.
   Retour d'un joueur : six tuiles « Givrite · 30j » côte à côte, alors que l'aide dit « les objets identiques
   s'empilent ». Chaque ramassage est un lot (sa propre heure d'acquisition, donc sa propre péremption) ; ceux
   qui affichent le même nombre de jours sont maintenant réunis. Des lots qui ne périssent pas le même jour
   restent séparés (on voit toujours ce qui part en premier). v3.93 : équiper depuis une case prend CET exemplaire
   (le menu reçoit sa date) ; le reste (glisser, vendre, consommer) travaille par objet, du plus ancien au plus récent. */
function _joursLotAffiche(lot){
  if(!lot || lot.acquis==null || typeof dureeVie!=="function") return "?";
  if(typeof estObjetLie==="function" && estObjetLie(lot.item)) return "lie";
  return Math.ceil(Math.max(0, dureeViePerso(lot.item) - (Date.now()-lot.acquis)/JOUR_MS));
}
function fusionLotsMemeJour(lots){
  const vus = new Map(), out = [];
  for(const l of lots){
    if(!l) continue;
    const cle = l.item + "|" + _joursLotAffiche(l);
    const d = (l.acquis!=null) ? vus.get(cle) : null;
    if(d){ d.qte += l.qte; continue; }
    const c = Object.assign({}, l); out.push(c); if(l.acquis!=null) vus.set(cle, c);
  }
  return out;
}
/* Liste des lots d'un lieu, du plus ancien au plus récent, pour l'affichage (réunis par jour : v3.68).
   Repli sur les totaux tant que la synchro serveur n'a pas eu lieu. */
function lotsAffichage(lieu){
  const l = (etat.lots||[]).filter(x => x && x.lieu===lieu && x.qte>0);
  if(l.length) return fusionLotsMemeJour(l.slice().sort((a,b)=>a.acquis-b.acquis));
  const tot = (lieu==="coffre" ? etat.coffre : lieu==="soute" ? etat.soute : etat.sac) || {};
  return Object.keys(tot).filter(id=>tot[id]>0).map(id=>({ item:id, lieu, qte:tot[id], acquis:null }));
}
/* Badge « Xj » d'un lot précis (et non du plus ancien de l'objet). */
function badgeLot(lot){
  if(!lot || lot.acquis==null || typeof dureeVie!=="function") return "";
  if(typeof estObjetLie==="function" && estObjetLie(lot.item)) return "";   // v0.97 : ne périt pas
  const jr = Math.max(0, dureeViePerso(lot.item) - (Date.now()-lot.acquis)/JOUR_MS);   // v2.04
  const cls = jr<1 ? "critique" : (jr < dureeViePerso(lot.item)/2 ? "faible" : "");
  return `<span class="usure ${cls}">${Math.ceil(jr)}j</span>`;
}


/* Jauges : lecture serveur (à la connexion et après une action hors agir()).
   ⚠ Même défaut que sac_lire : `error` ignoré et catch muet. Un échec laissait
   les jauges aux DÉFAUTS CLIENT — 100/100/100 — alors que le serveur pouvait
   en compter 20. Le joueur partait affronter une patrouille en se croyant
   intact. Ici l'affichage faux est plus dangereux que dans le sac, donc mêmes
   réessais et même aveu d'échec. */
async function chargerJaugesServeur(){
  if(typeof sb === "undefined") return null;
  const MAX = 3;
  for(let i = 0; i < MAX; i++){
    try{
      if(typeof sessionActuelle === "function"){
        const ses = await sessionActuelle();
        if(!ses){ await new Promise(r=>setTimeout(r, 400 * (i+1))); continue; }
      }
      const { data, error } = await sb.rpc("jauges_lire");
      if(error) throw error;
      if(!data || !data.ok) throw new Error("jauges_lire : réponse inutilisable");
      etat.jauges = etat.jauges || {};
      etat.jauges.o2 = data.o2; etat.jauges.sante = data.sante; etat.jauges.moral = data.moral;
      // v0.58 : l'énergie venait de `donnees` au chargement (copie client périmée).
      if(typeof data.energie === "number"){ etat.energie = data.energie; etat.energieMaj = Date.now(); }
      etat._jaugesEchec = false;
      return data;
    }catch(e){
      console.warn(`[jauges_lire] tentative ${i+1}/${MAX} :`, (e && e.message) || e);
      if(typeof _catchLog === "function") _catchLog(e, "inventaire.js#jauges_lire");
      await new Promise(r=>setTimeout(r, 500 * (i+1)));
    }
  }
  etat._jaugesEchec = true;
  journal("Tes jauges n'ont pas pu être lues — recharge la page avant d'agir. Les valeurs affichées ne sont pas fiables.", "alerte");
  return null;
}
