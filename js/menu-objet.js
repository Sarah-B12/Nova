/* ===========================================================
   MENU OBJET — au clic sur un objet du sac : petite fenêtre de choix.
   - Consommer (si consommable)   - Équiper (si équipement)
   - Vendre au marché (redirige)  - Brader (vente immédiate au prix min / 2)
   =========================================================== */

// Valeur de référence pour brader : prix min du marché, sinon prix Boutique (graines/bébés).
/* ⚠ PRIX DE RÉFÉRENCE, PAS PRIX PAYÉ. Le bradage rapporte la MOITIÉ de ce que
   renvoie cette fonction : l'affichage divise par deux (voir plus bas) et le
   serveur paie d'après la table `prix_brade`, qui contient `valeurBrade()/2`.
   ⚠ Les deux se modifient ENSEMBLE — toucher au taux ici sans resynchroniser
   `prix_brade` ferait payer au serveur autre chose que ce qui est annoncé.
   Un Cristal de Nyx se brade donc à 500 ₡, pas 1000. */
function valeurBrade(id){
  if(id === "cape_voleur") return 100;   // v1.67 : prix_brade 50 ₡ (= valeurBrade / 2, H63) ; invendable au marché
  if(typeof PRIX_ITEM!=="undefined" && PRIX_ITEM[id]) return PRIX_ITEM[id].min;
  const b = (typeof BOUTIQUE!=="undefined") ? BOUTIQUE.find(a=>a.id===id) : null;
  return b ? b.prix : null;
}

/* v3.31 — ce que la brade PAIE vraiment, calculé comme le serveur (`brader`) : la moitié du prix de
   référence (table `prix_brade`), × 1,15 avec Négociant (no3), × la boisson « crédits », arrondi une fois
   sur le total, au moins 1 ₡. Avant, l'écran annonçait le prix sans Négociant ni boisson. */
function bradeTotal(id, n){
  const v = valeurBrade(id); if(v==null) return null;
  const u = Math.max(1, Math.round(v/2));
  const nego = (typeof _apt==="function" && _apt("no3")) ? 1.15 : 1;
  const mult = (typeof boissonMod==="function") ? boissonMod("credits", 1) : 1;
  return Math.max(1, Math.round(u * Math.max(1, n|0) * nego * mult));
}

let _menuMonte=false;
function monterMenuObjet(){
  if(_menuMonte) return;
  const m=document.createElement("div"); m.id="menu-objet"; m.hidden=true;
  document.body.appendChild(m);
  m.addEventListener("click", e=>{ if(e.target===m) fermerMenuObjet(); });
  _menuMonte=true;
}
function fermerMenuObjet(){ const m=document.querySelector("#menu-objet"); if(m) m.hidden=true; }

/* v3.93 (K403) — `acquis` : la date de l'exemplaire dont on a cliqué la case (sac) ; « Équiper » prend celui-là. */
let _menuAcquis = null;
function ouvrirMenuObjet(id, acquis){
  _menuAcquis = (acquis != null && isFinite(acquis)) ? acquis : null;
  monterMenuObjet();
  const it=item(id); if(!it || (etat.sac[id]||0)<=0) return;
  const conso = (typeof effetConso==="function") && effetConso(id);
  const equip = (typeof slotEquip==="function") && slotEquip(id);
  const vais = (typeof estVaisseau==="function") && estVaisseau(id);
  const prixMarche = (typeof PRIX_ITEM!=="undefined") && PRIX_ITEM[id];
  const brade = valeurBrade(id);
  // v0.91 : le Kit de réparation a sa propre action, hors du système de conso.
  const kit = (typeof KITS_PV !== "undefined") ? (id in KITS_PV) : (id === "kit_reparation");   // v2.79 : + le kit lourd
  const caisse = /^caisse_arepo_[3-6]$/.test(id);   // v1.65 : la caisse scellée d'AREPO (H54)
  const maison = _menuMaison(id);   // v3.88 : « Ranger à la maison »
  if(!conso && !equip && !vais && !prixMarche && !kit && !caisse && brade==null && !maison) return;   // rien à faire

  let html = `<div class="menu-cadre"><div class="menu-tete"><span class="menu-ic">${iconeItem(id)}</span><b>${it.nom}</b> <span class="qte">×${etat.sac[id]}</span><button class="mini" data-fermer="1">✕</button></div>`;
  /* v1.33 — Au doigt, l'infobulle n'existe pas (pas de survol) : la fiche la
     reprend EN ENTIER. À la souris, seule la mention de niveau est ajoutée. */
  if(typeof _estTactile==="function" && _estTactile() && typeof infoItemHTML==="function"){
    const inf = infoItemHTML(id); if(inf) html += `<div class="menu-infos">${inf}</div>`;
  } else if(typeof mentionNiveauHtml==="function"){ const mn=mentionNiveauHtml(id); if(mn) html += `<div class="menu-niveau">${mn}</div>`; }   // v1.33
  if(conso)      html += `<button class="menu-act" data-act="consommer">Consommer</button>`;
  if(caisse)     html += `<button class="menu-act" data-act="ouvrir-caisse">Ouvrir</button>`;
  if(kit)        html += `<button class="menu-act" data-act="kit-coque">Réparer la coque (+${(typeof KITS_PV!=="undefined" && KITS_PV[id]) ? KITS_PV[id] : 40} PV)</button>`;
  if(equip)      html += `<button class="menu-act" data-act="equiper">Équiper</button>`;
  if(vais)       html += `<button class="menu-act" data-act="equiper-vaisseau">Équiper (vaisseau)</button>`;
  if(prixMarche) html += `<button class="menu-act" data-act="vendre">Vendre au marché — fixe ton prix…</button>`;
  if(maison) html += _menuMaisonHtml(id, maison);   // v3.88 (K389)
  /* Bradage : au-delà d'une unité, on propose une quantité plutôt que d'obliger
     à recommencer objet par objet. Les retraits sont FIFO côté serveur
     (inv_retirer), donc ce sont TOUJOURS les lots les plus anciens — donc les
     plus proches de la péremption — qui partent en premier. */
  if(brade!=null){
    const u = bradeTotal(id, 1);   // v3.31 : Négociant et boisson compris
    const dispo = etat.sac[id]||0;
    /* ⚠ La quantité est ENCADRÉE avec le bouton Brader. Posée seule entre
       « Vendre au marché… » et « Brader », elle se lisait comme un réglage de
       la vente. Le cadre et l'intitulé lèvent l'ambiguïté. */
    if(dispo > 1){
      html += `<div class="menu-groupe">
        <div class="menu-groupe-t">Brader — vente immédiate, ${u} ₡ l'unité</div>
        <div class="menu-qte">
          <button class="mini" data-q="-1">−</button>
          <input id="brade-q" type="number" inputmode="numeric" min="1" max="${dispo}" value="1">
          <button class="mini" data-q="1">+</button>
          <button class="mini" data-q="max">Tout (${dispo})</button>
        </div>
        <button class="menu-act brader" data-act="brader">Brader <span id="brade-n">1</span> — <span id="brade-t">${u}</span> ₡</button>
      </div>`;
    } else {
      html += `<button class="menu-act brader" data-act="brader">Brader — ${u} ₡</button>`;
    }
  }
  html += `</div>`;

  const m=document.querySelector("#menu-objet"); m.innerHTML=html; m.hidden=false;
  m.querySelector("[data-fermer]").addEventListener("click", fermerMenuObjet);
  m.querySelectorAll("[data-act]").forEach(b=>b.addEventListener("click", ()=>menuActionObjet(b.dataset.act, id)));

  _menuMaisonBrancher(m, id, maison);   // v3.88
  const champ = m.querySelector("#brade-q");
  if(champ){
    const dispo = etat.sac[id]||0;
    const maj = ()=>{
      let n = parseInt(champ.value,10); if(!Number.isFinite(n)) n = 1;
      n = Math.max(1, Math.min(dispo, n));
      champ.value = n;
      m.querySelector("#brade-n").textContent = n;
      m.querySelector("#brade-t").textContent = bradeTotal(id, n);   // v3.31 : arrondi sur le total, comme le serveur
    };
    champ.addEventListener("input", maj);
    m.querySelectorAll("[data-q]").forEach(b=>b.addEventListener("click", ()=>{
      champ.value = b.dataset.q==="max" ? dispo : (parseInt(champ.value,10)||1) + parseInt(b.dataset.q,10);
      maj();
    }));
    maj();
  }
}

let _brdQte = 1;   // lue AVANT fermerMenuObjet(), qui vide le menu et perd le champ
let _maisonQte = 1;   // v3.88 : idem pour « Ranger à la maison »
function menuActionObjet(act, id){
  if(act==="brader"){
    const c=document.querySelector("#brade-q");
    _brdQte = c ? Math.max(1, parseInt(c.value,10)||1) : 1;
  }
  if(act==="ranger-maison"){
    const c=document.querySelector("#maison-q");
    _maisonQte = c ? Math.max(1, parseInt(c.value,10)||1) : 1;
  }
  fermerMenuObjet();
  if(act==="consommer" && typeof utiliser==="function") utiliser(id);
  if(act==="ouvrir-caisse" && typeof ouvrirCaisseArepo==="function") ouvrirCaisseArepo(id);   // v1.65
  else if(act==="kit-coque" && typeof utiliserKitReparation==="function") utiliserKitReparation(id);
  else if(act==="equiper" && typeof equiper==="function") equiper(id, undefined, _menuAcquis);   // v3.93 : l'exemplaire cliqué
  else if(act==="equiper-vaisseau" && typeof equiperVaisseau==="function") equiperVaisseau(id);
  else if(act==="brader") braderObjet(id, _brdQte);
  else if(act==="vendre") vendreDepuisMenu(id);
  else if(act==="ranger-maison") rangerALaMaison(id, _maisonQte);   // v3.88
}

/* ⚠ v3.88 (K389) — « RANGER À LA MAISON » depuis le sac. Demande d'un joueur (19/12) : pour mettre au chaud ce qu'on vient
   de fabriquer, miner ou récolter, il fallait aller au terrain, puis dans la maison. Maquette choisie par l'autrice (A) :
   un bloc à part, entre « Vendre » et « Brader », avec sa quantité et la place qui reste.
   - Le serveur range déjà (ranger(…, 'coffre', 'sac')) et n'accepte que dans le cercle de la cité de sa faction
     (_terrain_chez_soi, v335) : hors de chez soi, le bloc reste visible, grisé, avec une phrase (« … dans ta faction »,
     mot de l'autrice). Pas de maison : pas de bloc. Objet lié : pas de bloc (il ne quitte pas le sac).
   - Maison pleine : « pleine (N/N) » ; « Agrandis ta maison… » SEULEMENT si elle peut encore l'être (pas au dernier palier).
   - Les places se comptent en unités (capaciteMaison − itemsCoffre), comme le serveur (coffre_capacite − coffre_utilise). */
function _menuMaison(id){
  if(!etat || !etat.maison || !(etat.maison.palier > 0)) return null;
  if(typeof estObjetLie === "function" && estObjetLie(id)) return null;
  if(typeof capaciteMaison !== "function" || typeof itemsCoffre !== "function") return null;
  const cap = capaciteMaison(), libres = Math.max(0, cap - itemsCoffre());
  const ici = (typeof coffreAccessible === "function") && coffreAccessible();
  const maxPalier = (typeof MAISON_PALIERS !== "undefined") ? MAISON_PALIERS.length : 5;
  return { cap, libres, ici, agrandir: (etat.maison.palier || 0) < maxPalier };
}
function _menuMaisonHtml(id, mz){
  const dispo = etat.sac[id] || 0, n = Math.min(dispo, mz.libres);
  const titre = mz.libres > 0 ? `Ranger à la maison — ${mz.libres} place${mz.libres > 1 ? "s" : ""} libre${mz.libres > 1 ? "s" : ""} sur ${mz.cap}`
                              : `Ranger à la maison — pleine (${mz.cap}/${mz.cap})`;
  if(!mz.ici || mz.libres <= 0){
    const note = !mz.ici ? "Ta maison est dans ta faction : rejoins-la pour y ranger."
               : (mz.agrandir ? "Agrandis ta maison pour y ranger davantage." : "");
    return `<div class="menu-groupe menu-maison off"><div class="menu-groupe-t">🏠 ${titre}</div>${note ? `<p class="menu-maison-note">${note}</p>` : ""}</div>`;
  }
  if(n > 1) return `<div class="menu-groupe menu-maison">
      <div class="menu-groupe-t">🏠 ${titre}</div>
      <div class="menu-qte">
        <button class="mini" data-mq="-1">−</button>
        <input id="maison-q" type="number" inputmode="numeric" min="1" max="${n}" value="1">
        <button class="mini" data-mq="1">+</button>
        <button class="mini" data-mq="max">Tout (${n})</button>
      </div>
      <button class="menu-act ranger" data-act="ranger-maison">Ranger <span id="maison-n">1</span> à la maison</button>
    </div>`;
  return `<div class="menu-groupe menu-maison"><div class="menu-groupe-t">🏠 ${titre}</div>
      <button class="menu-act ranger" data-act="ranger-maison">Ranger à la maison</button></div>`;
}
function _menuMaisonBrancher(m, id, mz){
  const champ = m.querySelector("#maison-q"); if(!champ || !mz) return;
  const max = Math.min(etat.sac[id] || 0, mz.libres);
  const maj = () => { let n = parseInt(champ.value, 10); if(!Number.isFinite(n)) n = 1;
    n = Math.max(1, Math.min(max, n)); champ.value = n; m.querySelector("#maison-n").textContent = n; };
  champ.addEventListener("input", maj);
  m.querySelectorAll("[data-mq]").forEach(b => b.addEventListener("click", () => {
    champ.value = b.dataset.mq === "max" ? max : (parseInt(champ.value, 10) || 1) + parseInt(b.dataset.mq, 10); maj(); }));
  maj();
}
async function rangerALaMaison(id, n){
  const dispo = etat.sac[id] || 0; if(dispo <= 0) return;
  n = Math.max(1, Math.min(n || 1, dispo));
  const ts = etat.sacDate && etat.sacDate[id];
  const r = await rangerServeur(id, n, "coffre", "sac");   // refus (loin, plein, pause…) : rangerServeur l'écrit au journal
  if(!r) return;
  const fait = (typeof r.deplace === "number") ? r.deplace : n;
  if(typeof reporterDate === "function"){ etat.coffreDate = etat.coffreDate || {}; reporterDate(etat.coffreDate, id, ts || Date.now()); }
  const it = item(id);
  journal(`${it ? it.nom : id}${fait > 1 ? ` ×${fait}` : ""} rangé à la maison.`);   // même tournure que la brade
  if(typeof apresAction === "function") apresAction(); else if(typeof afficher === "function") afficher();
  if(typeof sauverMaintenant === "function") sauverMaintenant();
}

async function braderObjet(id, qte){
  const v=valeurBrade(id); if(v==null) return;
  const dispo = etat.sac[id]||0; if(dispo<=0) return;
  const n = Math.max(1, Math.min(dispo, parseInt(qte,10)||1));
  /* ⚠ v0.58 — BRADE SERVEUR. Avant : agir() retirait l'objet, puis le gain
     partait par crediter(), plafonné à 2 000 ₡ par appel. Au-delà (drones,
     cockpit blindé, vaisseau maître, ou 30 lingots d'un coup), le serveur
     REFUSAIT le gain en silence : objet détruit, zéro crédit. La RPC brader()
     retire et paie dans la même transaction, au prix de la table prix_brade
     (copie serveur de valeurBrade()/2 — à resynchroniser si PRIX_ITEM change). */
  const { data:res, error } = await rpcAvecSolde("brader", { p_item:id, p_qte:n });
  if(error || !res || !res.ok){
    const e = res && res.err;
    if(res && res.etat && typeof _appliquerEtatStocks==="function") _appliquerEtatStocks(res.etat);   // v3.31 : lots périmés retirés
    if(e==="mort" && typeof ouvrirCouloirMort==="function"){ ouvrirCouloirMort(); return; }
    if(e==="manque")          journal("Tu n'as plus assez de cet objet dans le sac.","alerte");
    else if(e==="perime")     journal(`Cet objet a périmé : il ne t'en reste que ${res.possede}.`,"alerte");   // v3.31 (K320)
    else if(e==="pause")      journal("Tu es en pause : sors de pause pour commercer.","alerte");               // v3.31 (K321)
    else if(e==="invendable") journal("Cet objet ne se brade pas.","alerte");
    else if(e==="prison")     journal("Tu es en prison — impossible d'agir jusqu'à ta libération.","alerte");
    else                      journal("Brade refusée par le serveur.","alerte");
    return;
  }
  if(res.etat && typeof _appliquerEtatStocks==="function") _appliquerEtatStocks(res.etat);
  if(etat.pas) etat.pas.vendu=true;
  journal(`${item(id).nom}${n>1?` ×${n}`:""} bradé — +${res.gain} ₡.`,"gain");
  apresAction();
}

function vendreDepuisMenu(id){
  if(typeof marcheFaction==="function" && !marcheFaction()){
    journal("Il faut être dans une ville de faction pour vendre au marché (sinon « Brader »).","alerte"); return;
  }
  const ong=document.querySelector('[data-onglet="planete"]'); if(ong) ong.click();
  setTimeout(()=>{ if(typeof changerHub==="function") changerHub("marche"); if(typeof ouvrirVente==="function") ouvrirVente(); }, 0);
}
