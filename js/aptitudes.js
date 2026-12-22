/* ===========================================================
   APTITUDES — Écran de l'arbre + économie de points (PA).
   L'écran s'INJECTE lui-même dans l'onglet Profil, juste sous le bloc
   Compétences : aucune structure HTML à ajouter dans index.html.
   Les EFFETS des nœuds ne sont pas encore branchés (étape suivante) ;
   ici on gère l'affichage, l'achat en chaîne stricte, le respec et les PA.
   =========================================================== */

/* ---------- État (auto-initialisé, compatible anciennes sauvegardes) ---------- */
function aptEtat(){
  if(!etat.aptitudes || typeof etat.aptitudes !== "object") etat.aptitudes = { pa:0, pris:[] };
  if(typeof etat.aptitudes.pa !== "number") etat.aptitudes.pa = 0;
  if(!Array.isArray(etat.aptitudes.pris)) etat.aptitudes.pris = [];
  _aptMigrer(etat.aptitudes);
  return etat.aptitudes;
}
/* v1.25 — MIGRATION UNIQUE de l'arbre remanié (inversions Survie, Combativité,
   Rouage ; Fléau du Protocole supprimé). Les choix sont enregistrés par
   IDENTIFIANT et la chaîne est stricte : après une inversion, un joueur peut
   tenir un nœud sans celui qui le précède désormais. Règle : tr4 disparaît
   (2 PA rendus) ; dans chaque chaîne, tout nœud pris APRÈS un trou est rendu
   (au coût de sa nouvelle position). Marqueur `v` dans l'objet aptitudes
   lui-même : une sauvegarde plus ancienne rechargée repasse ici. */
/* v2.54 (K188) — 2ᵉ remaniement : la voie de la Toundra. Trempe (to2, 2ᵉ nœud, 1 PA) disparaît : 1 PA rendu ;
   la Veine de cristal (to4) passe de 4ᵉ (2 PA) à 3ᵉ (1 PA) : 1 PA rendu à qui l'avait. Puis la règle des trous (nouvel
   ordre). Qui avait toute l'ancienne voie (5 PA) garde Isolation, Réserves d'hiver, Veine (3 PA) et retrouve 2 PA :
   de quoi prendre Cœur de givre. */
const APT_VERSION = 254;
function _aptMigrer(e){
  if((e.v|0) >= APT_VERSION || typeof APT_TRONC==="undefined") return;
  const v0 = e.v|0;
  let rendu = 0;
  if(v0 < 125 && e.pris.includes("tr4")){ e.pris = e.pris.filter(x=>x!=="tr4"); rendu += 2; }
  if(v0 < 254){
    if(e.pris.includes("to2")){ e.pris = e.pris.filter(x=>x!=="to2"); rendu += 1; }
    if(e.pris.includes("to4")) rendu += 1;
  }
  for(const c of aptToutesChaines()){
    let trou = false;
    c.noeuds.forEach((n, i)=>{
      const a = e.pris.includes(n.id);
      if(trou && a){ e.pris = e.pris.filter(x=>x!==n.id); rendu += aptCout(i); }
      else if(!a) trou = true;
    });
  }
  e.v = APT_VERSION;
  if(rendu > 0){
    e.pa += rendu;
    setTimeout(()=>{ if(typeof journal==="function") journal(`L'arbre d'Aptitudes a été remanié : ${rendu} point${rendu>1?"s":""} d'Aptitude t'${rendu>1?"ont":"a"} été rendu${rendu>1?"s":""}, à replacer.`,"gain");
                     if(typeof sauvegarder==="function") sauvegarder(); }, 0);
  }
}
function aptPris(id){ return aptEtat().pris.includes(id); }

// Toutes les chaînes (tronc + toutes factions) — sert au calcul du coût pour le respec.
function aptToutesChaines(){ return [...APT_TRONC, ...Object.values(APT_FACTIONS)]; }
function aptCoutParId(id){
  for(const c of aptToutesChaines()){ const i=c.noeuds.findIndex(n=>n.id===id); if(i>=0) return aptCout(i); }
  return 1;
}
// Branche de faction visible = uniquement la sienne (les autres sont masquées).
function aptBranche(){ return etat.faction ? APT_FACTIONS[etat.faction] : null; }

/* ---------- Achat / respec / gain ---------- */
/* v1.72 — CHASSEUR OU VOLEUR (H80). Traque (dernier nœud de Combativité)
   exclut TOUTE la voie de la Furtivité (`ombre`, om1..om4 — Discrétion ouvre le
   vol) et réciproquement. Le serveur le vérifie aussi (v193 : vol_preparer,
   traque_refus, a_aptitude_traque, _mission_refus). */
const APT_FURTIVITE = ["om1","om2","om3","om4"];
function aptFurtivitePrise(){ return APT_FURTIVITE.some(aptPris); }
function aptExclu(chaine, n){
  if(aptPris(n.id)) return null;
  if(chaine.id === "ombre" && aptPris("traque")) return "Un chasseur de primes ne suit pas la voie de la Furtivité.";
  if(n.id === "traque" && aptFurtivitePrise()) return "Un voleur ne suit pas la voie de la traque.";
  return null;
}
function aptConflit(){ return aptPris("traque") && aptFurtivitePrise(); }
/* Ceux qui étaient déjà dans les deux camps choisissent (points rendus). */
function aptChoisirCamp(chasseur){
  const e = aptEtat(); let rendu = 0;
  const retirer = chasseur ? APT_FURTIVITE : ["traque"];
  for(const id of retirer) if(e.pris.includes(id)){ rendu += aptCoutParId(id); e.pris = e.pris.filter(x => x !== id); }
  e.pa += rendu;
  journal(chasseur ? `Tu restes chasseur de primes : la voie de la Furtivité est retirée, +${rendu} PA à replacer.`
                   : `Tu restes voleur : Traque est retirée, +${rendu} PA à replacer.`, "gain");
  sauvegarder(); majAptitudes();
  if(typeof afficher==="function") afficher();
}
function aptAvertirConflit(){
  if(aptConflit()) journal("Chasseur ou voleur : un choix t'attend dans tes Aptitudes (onglet Profil).", "alerte");
}
function acheterApt(chaine, idx){
  const n = chaine.noeuds[idx]; const e = aptEtat();
  if(aptPris(n.id)) return;
  const ex = aptExclu(chaine, n); if(ex){ journal(ex, "alerte"); return; }   // v1.72
  if(idx > 0 && !aptPris(chaine.noeuds[idx-1].id)){ journal("Il faut d'abord le nœud précédent.","alerte"); return; }
  const cout = aptCout(idx);
  if(e.pa < cout){ journal("Pas assez de points d'Aptitude.","alerte"); return; }
  e.pa -= cout; e.pris.push(n.id);
  journal(`Aptitude acquise : ${n.nom}.`,"gain");
  sauvegarder(); majAptitudes();
  // Beaucoup d'écrans dépendent des aptitudes (vol/hack, capacité du sac,
  // coûts du terrain) : sans redessin, ils restaient sur l'état d'avant.
  if(typeof afficher==="function") afficher();
  if(typeof majVoler==="function") majVoler();
}
/* v0.94 — LA PREMIÈRE RÉATTRIBUTION EST OFFERTE. La chaîne est stricte et les
   PA sont rares : un débutant qui se trompe de branche reste coincé jusqu'à
   50 000 ₡, ce qui est une frustration, pas une difficulté. Une fois, gratuit ;
   ensuite, plein tarif.
   v2.95 (v297) — c'est le SERVEUR qui décide du prix (`perso_base.respec_offert`, repris de `respecOffert`) ;
   `etat.respecOffert` ne sert plus qu'à l'affichage du bouton et de la question. */
function respecGratuit(){ return !etat.respecOffert; }
/* v3.91 (v351, K398) — le prix vient du SERVEUR (`aptitudes_reattribution_cout`) : un admin peut offrir de nouveau une
   réattribution (console), ce que le drapeau de la sauvegarde ne savait pas. Relu à l'ouverture des Aptitudes (une fois
   par minute au plus) et juste avant de réattribuer. */
let _aptCoutLu = 0;
async function _aptRafraichirCout(force){
  if(!force && Date.now() - _aptCoutLu < 60000) return;
  if(typeof sb === "undefined" || !sb || typeof SERVEUR_DISPO !== "undefined" && !SERVEUR_DISPO) return;
  _aptCoutLu = Date.now();
  let r = null;
  try{ r = (await sb.rpc("aptitudes_reattribution_cout", {})).data; }catch(e){ r = null; }
  if(!r || !r.ok || typeof r.cout !== "number") return;
  const offert = r.cout > 0;
  if(etat.respecOffert !== offert){ etat.respecOffert = offert; if(typeof majAptitudes === "function") majAptitudes(); }
}
function respecCout(){ return respecGratuit() ? 0 : APT_RESPEC; }
async function respecApt(){
  await _aptRafraichirCout(true);   // v3.91 (K398)
  const e = aptEtat();
  if(e.pris.length === 0){ journal("Aucune aptitude à réattribuer.","alerte"); return; }
  const cout = respecCout();
  if(etat.credits < cout){ journal(`Réattribution : ${cout} ₡ nécessaires.`,"alerte"); return; }
  const question = (cout === 0)
    ? `Réattribuer toutes tes aptitudes ? C'est OFFERT — une seule fois. Les suivantes coûteront ${APT_RESPEC.toLocaleString("fr-FR")} ₡.`
    : `Réattribuer toutes tes aptitudes pour ${cout} ₡ ? Tes points seront rendus, à replacer.`;
  if(!await confirmerJoli("Réattribuer les aptitudes", question, "Réattribuer")) return;
  /* v2.95 (v297, K268) — le SERVEUR prend le prix (`aptitudes_reattribution` : 1ʳᵉ offerte, puis 50 000 ₡) et pose un
     jeton que la sauvegarde suivante consomme : sans lui, il refuse qu'on retire des aptitudes. Avant : crédits retirés
     ici puis poussés par crediter(), et la gratuité tenait dans la sauvegarde. */
  let r = null;
  try{ const rep = await rpcAvecSolde("aptitudes_reattribution", {}, "solde"); if(rep && rep.error) throw new Error(rep.error.message); r = rep && rep.data; }
  catch(err){ if(typeof _catchLog === "function") _catchLog(err, "aptitudes.js#respec"); }
  if(!r || !r.ok){
    const er = r && r.err;
    journal(er === "credits" ? `Réattribution : ${r.cout} ₡ nécessaires (le serveur compte ${r.solde} ₡).`
          : er === "rien" ? "Aucune aptitude à réattribuer (selon le serveur)."
          : "Le serveur n'a pas répondu — réessaie.", "alerte");
    return;
  }
  const paye = r.cout|0;
  const rendu = e.pris.reduce((a,id)=>a+aptCoutParId(id), 0);
  e.pa += rendu; e.pris = [];
  // ⚠ Le drapeau se pose APRÈS le confirm : une annulation ne doit pas
  // consommer la gratuité.
  etat.respecOffert = true;
  journal((paye === 0)
    ? `Aptitudes réattribuées — ${r.deja ? "déjà réglée" : "réattribution offerte"}, +${rendu} PA à replacer.`
    : `Aptitudes réattribuées : −${paye} ₡, +${rendu} PA à replacer.`, "gain");
  if(typeof sauverMaintenant === "function") sauverMaintenant(); else sauvegarder();   // le jeton se consomme à la sauvegarde
  afficher();
}
// Appelée à la fin d'une quête (à venir) — et par le bouton debug.
function gagnerPA(n=1){ aptEtat().pa += n; sauvegarder(); majAptitudes(); }
/* v1.26 — DONS DE PA (console dev → admin_donner_pa). Le serveur ne peut pas
   écrire dans donnees : il dépose le don dans `dons_pa`, le client le retire
   et l'ajoute lui-même. Relevé au démarrage puis toutes les 2 minutes.
   v3.50 (v339, K371 A) — AVEC ACCUSÉ DE RÉCEPTION. Avant : consommer_dons_pa effaçait le don en le
   remettant ; une réponse perdue en route, et les PA étaient perdus (le serveur, lui, les comptait déjà).
   Désormais dons_pa_recevoir renvoie les dons ({id, n}) tant que la dernière sauvegarde ACCEPTÉE ne
   les déclare pas reçus : `aptitudes.donsVus`, leurs numéros, DANS les aptitudes — si le serveur corrige
   la fiche, les aptitudes d'avant reviennent avec leur liste, et le don revient lui aussi. Même règle
   d'oubli que les nouvelles (gouvernement.js, _evFiltrer, _accuseTrier) : un numéro qu'une relève ne
   renvoie plus a été effacé par le serveur ; une relève en retard est écartée. Les PA du don
   comptent dans la limite de la fiche dès que le staff le fait (admin_donner_pa). Serveur d'avant v339 :
   consommer_dons_pa, comme avant. */
let _donsReleve = 0, _donsTraitee = 0, _donsAncien = false;
function _donsAppliquer(dons, releve){
  if(releve < _donsTraitee) return; _donsTraitee = releve;
  const a = aptEtat();
  const r = _accuseTrier((Array.isArray(dons) ? dons : []).filter(d => d && (d.n|0) > 0), a.donsVus, d => d.id);
  a.donsVus = r.liste;
  const n = r.neufs.reduce((s, d) => s + (d.n|0), 0);
  if(n > 0){
    a.pa += n;
    journal(`Tu reçois ${n} point${n>1?"s":""} d'Aptitude.`, "gain");
    if(typeof majAptitudes==="function") majAptitudes();
    if(typeof sauverMaintenant === "function") sauverMaintenant(); else sauvegarder();
  } else if(r.change) sauvegarder();
}
async function aptConsommerDons(){
  if(typeof sb==="undefined" || !sb) return;
  try{
    if(!_donsAncien && typeof _accuseTrier === "function"){   // _accuseTrier : gouvernement.js
      const releve = ++_donsReleve;
      const r = await sb.rpc("dons_pa_recevoir");
      if(r && r.error && typeof _fnManque === "function" && _fnManque(r.error)) _donsAncien = true;
      else { if(r && !r.error && r.data && r.data.ok) _donsAppliquer(r.data.dons, releve); return; }
    }
    const { data, error } = await sb.rpc("consommer_dons_pa");   // serveur d'avant v339
    if(error || !(data > 0)) return;
    aptEtat().pa += data;
    journal(`Tu reçois ${data} point${data>1?"s":""} d'Aptitude.`, "gain");
    sauvegarder(); if(typeof majAptitudes==="function") majAptitudes();
  }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "aptitudes.js#dons"); }
}
function _aptDonsSiConnecte(){ if((typeof _pretASynchro === "function" && !_pretASynchro())) return; return aptConsommerDons(); }   // v3.59 : joueur connecté seulement (voir debris.js)
if(typeof window!=="undefined"){ setTimeout(_aptDonsSiConnecte, 15000); rythme("dons_pa", 120000, _aptDonsSiConnecte); }   // v2.07 : le rythme (serveur.js)
/* Remboursement de la seule branche de FACTION — le tronc n'est jamais touché.
   ⚠ v0.92 — CÂBLÉE (parametres.js, changement de faction). Elle était écrite
   depuis des mois et appelée nulle part : les aptitudes d'une faction quittée
   restaient prises, leurs PA perdus, et le joueur se retrouvait avec des nœuds
   d'une branche à laquelle il n'appartenait plus.
   ⚠ APPELER AVANT d'écrire `etat.faction` : `aptBranche()` lit la faction
   COURANTE. Après, elle rendrait la branche de la NOUVELLE faction — donc
   rembourserait des points jamais dépensés.
   Renvoie le total rendu, pour pouvoir l'annoncer au joueur. */
function aptRembourserFaction(){
  const e = aptEtat(); const br = aptBranche(); if(!br) return 0;
  const ids = br.noeuds.map(n=>n.id);
  const rendu = e.pris.filter(id=>ids.includes(id)).reduce((a,id)=>a+aptCoutParId(id), 0);
  e.pris = e.pris.filter(id=>!ids.includes(id)); e.pa += rendu;
  return rendu;
}

/* ---------- Écran (injection unique + mises à jour) ---------- */
let _aptMonte = false;
function monterAptitudes(){
  if(_aptMonte) return;
  const panneau = document.querySelector('[data-panneau="aptitudes"]'); if(!panneau) return;
  panneau.innerHTML =
    `<h2>Aptitudes <span class="pts" id="apt-pa"></span></h2>
     <p class="vide" style="margin:0 0 12px">Les points d'Aptitude se gagnent en accomplissant des quêtes ; certaines en donnent plus que d'autres. Chaîne stricte : chaque nœud exige le précédent. Réattribution : ${respecGratuit() ? "<b>la première est offerte</b>, puis " : ""}${APT_RESPEC.toLocaleString("fr-FR")} ₡.</p>
     <div class="apt-sous-menu sous-menu">   <!-- v3.19 : le visuel commun des sous-onglets (niveau 2) -->
       <button class="apt-sous-lien sous-lien actif" data-apt="communes">Aptitudes communes</button>
       <button class="apt-sous-lien sous-lien" data-apt="speciales">Aptitudes spéciales</button>
     </div>
     <div class="apt-vue" id="apt-vue-communes"></div>
     <div class="apt-vue" id="apt-vue-speciales" hidden></div>
     <div class="apt-boutons">
       <button class="mini" id="apt-respec">Réattribuer (${respecGratuit() ? "offert" : APT_RESPEC.toLocaleString("fr-FR")+" ₡"})</button>
     </div>`;
  panneau.querySelector("#apt-respec").addEventListener("click", respecApt);
  panneau.querySelectorAll(".apt-sous-lien").forEach(b => b.addEventListener("click", ()=>{
    panneau.querySelectorAll(".apt-sous-lien").forEach(x=>x.classList.toggle("actif", x===b));
    panneau.querySelector("#apt-vue-communes").hidden = b.dataset.apt !== "communes";
    panneau.querySelector("#apt-vue-speciales").hidden = b.dataset.apt !== "speciales";
  }));
  _aptMonte = true;
}
function aptCarte(chaine, idx){
  const n = chaine.noeuds[idx]; const cout = aptCout(idx); const e = aptEtat();
  const acquis = aptPris(n.id);
  const prereqOk = idx === 0 || aptPris(chaine.noeuds[idx-1].id);
  let cls, bas;
  const ex = aptExclu(chaine, n);   // v1.72 : voie fermée (H80) — grisée, avec son infobulle
  if(ex){ cls = "verrou exclu"; bas = `<span class="apt-tag reg-note" tabindex="0">🚫 Voie fermée<span class="tip" role="tooltip">${ex}</span></span>`; }
  else if(acquis){ cls = "acquis"; bas = `<span class="apt-tag">✓ acquis</span>`; }
  else if(!prereqOk){ cls = "verrou"; bas = `<span class="apt-tag">🔒 ${chaine.noeuds[idx-1].nom}</span>`; }
  else { cls = "dispo"; bas = `<button class="mini apt-buy" ${e.pa>=cout?"":"disabled"}>Acheter · ${cout} PA</button>`; }
  const div = document.createElement("div"); div.className = "apt-noeud " + cls;
  div.innerHTML =
    `<div class="apt-n-tete"><b>${n.nom}</b>${acquis?"":`<span class="apt-cout">${cout} PA</span>`}</div>
     <div class="apt-n-effet">${n.effet}</div>
     ${n.deblocage?`<div class="apt-n-type">déblocage</div>`:""}
     <div class="apt-n-bas">${bas}</div>`;
  const b = div.querySelector(".apt-buy"); if(b) b.addEventListener("click", ()=>acheterApt(chaine, idx));
  return div;
}
const ICONE_VOIE = { sv:"🫁", pr:"⛏️", ar:"🔧", tr:"🎯", om:"🌑", ig:"🔥", cu:"🌿", to:"❄️", ro:"⚙️", no:"🐫" };
function aptColonne(chaine){
  const col = document.createElement("div"); col.className = "apt-voie";
  const cle = ((chaine.noeuds[0] && chaine.noeuds[0].id) || "").slice(0,2);
  const ico = ICONE_VOIE[cle] || "◆";
  col.innerHTML = `<div class="apt-voie-tete"><span class="apt-voie-ico">${ico}</span><span class="apt-voie-nom">${chaine.nom}</span></div>`;
  chaine.noeuds.forEach((n,i)=>col.appendChild(aptCarte(chaine, i)));
  return col;
}
function majAptitudes(){
  monterAptitudes();
  const panneau = document.querySelector('[data-panneau="aptitudes"]'); if(!panneau) return;
  const e = aptEtat();
  const pa = panneau.querySelector("#apt-pa"); if(pa) pa.textContent = `${e.pa} PA`;

  // Aptitudes communes = tronc (5 voies)
  const com = panneau.querySelector("#apt-vue-communes"); com.innerHTML = "";
  // v1.72 — déjà dans les deux camps : le choix (H80).
  if(aptConflit()){
    const c = document.createElement("div"); c.className = "apt-conflit";
    c.innerHTML = `<p style="margin:0 0 8px"><b>Chasseur ou voleur ?</b> Tu as à la fois Traque et la voie de la Furtivité : il faut choisir.
      <i>Chasseur</i> : tes nœuds de Furtivité sont retirés, leurs points rendus. <i>Voleur</i> : Traque est retirée, ses 2 points rendus.
      Tant que tu n'as pas choisi, ni le vol, ni le piratage, ni la traque ne te sont ouverts.</p>
      <div class="actions"><button class="mini" data-camp="chasseur">Je reste chasseur</button><button class="mini" data-camp="voleur">Je reste voleur</button></div>`;
    c.querySelectorAll("[data-camp]").forEach(b => b.addEventListener("click", () => aptChoisirCamp(b.dataset.camp === "chasseur")));
    com.appendChild(c);
  }
  const grille = document.createElement("div"); grille.className = "apt-grille";
  APT_TRONC.forEach(v => grille.appendChild(aptColonne(v)));
  com.appendChild(grille);

  // Aptitudes spéciales = uniquement ta branche de faction (les autres sont masquées)
  const spe = panneau.querySelector("#apt-vue-speciales"); spe.innerHTML = "";
  const br = aptBranche();
  if(br){
    const info = document.createElement("p"); info.className = "vide"; info.style.margin = "0 0 10px";
    info.textContent = `Réservées à ta faction (${br.nom}). Les autres factions n'y ont pas accès — l'info se partage en jeu.`;
    spe.appendChild(info);
    spe.appendChild(aptColonne(br));   // v3.19 : une seule chaîne, sur toute la largeur, paliers l'un sous l'autre (CSS)
  } else {
    spe.innerHTML = `<p class="vide">Rejoins une faction pour débloquer tes aptitudes spéciales.</p>`;
  }

  const rb = panneau.querySelector("#apt-respec"); if(rb){ rb.disabled = e.pris.length === 0 || etat.credits < respecCout();
    rb.textContent = `Réattribuer (${respecGratuit() ? "offert" : APT_RESPEC.toLocaleString("fr-FR")+" ₡"})`; }   // v3.91 : le prix peut changer
  if(panneau.offsetParent !== null) _aptRafraichirCout(false);   // seulement quand l'onglet Aptitudes est à l'écran
}
// Note : pas d'appel au chargement — `etat` n'existe qu'après bootstrap.js.
// Le premier rendu (et tous les suivants) passe par afficher() dans rendu.js.
