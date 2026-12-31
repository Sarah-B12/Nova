/* ===========================================================
   GOUVERNEMENT — vue « Le Centre → Gouvernement » (Étape 5.1 : caisse + dons).
   Caisse par faction (alimentée par la taxe du marché + les dons, plafond 500 ₡/24 h).
   Visible seulement par les membres de la faction (RLS serveur).
   =========================================================== */
(function(){ if(document.querySelector("#gouv-style")) return;
  const st=document.createElement("style"); st.id="gouv-style";
  st.textContent=`
    .gouv-caisse{ display:flex; justify-content:space-between; align-items:center; gap:12px; border:1px solid var(--line); border-radius:10px; padding:12px 14px; background:rgba(15,24,48,.4); margin:6px 0 4px; }
    .gouv-caisse b{ font-size:20px; }
    .gouv-don{ display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-top:10px; }
    .gouv-don input{ width:120px; background:#0f1830; border:1px solid var(--line); border-radius:var(--r-s,10px); color:var(--texte,#dfe8f2); padding:8px 10px; }
    .gouv-don input:focus{ outline:none; border-color:var(--orange,#ff8a3d); }
    .gouv-role{ display:flex; justify-content:space-between; align-items:center; border:1px solid var(--line); border-radius:8px; padding:8px 12px; margin:5px 0; }
    .bur-menu{ display:flex; gap:6px; margin-bottom:12px; flex-wrap:wrap; }
    .reg-prive{ font-family:"Space Mono",monospace; font-size:11px; color:#ffb37a; border:1px solid rgba(255,150,80,.45); border-radius:4px; padding:1px 6px; }
    .reg-tous{ font-family:"Space Mono",monospace; font-size:11px; color:#8fd8ff; border:1px solid rgba(90,168,230,.4); border-radius:4px; padding:1px 6px; }
    .poste-ligne.reg-envoye{ border-left:3px solid rgba(255,150,80,.5); }
    .bur-lien{ padding:5px 12px; border-radius:8px 3px 8px 3px; background:rgba(16,40,37,.7); color:var(--sourdine); border:1px solid var(--line); cursor:pointer; }
    .bur-lien.actif{ color:var(--orange-hi,#ffb060); border-color:var(--orange,#ff8a3d); }
    .def-slots{ display:flex; gap:10px; margin:6px 0 12px; }
    .def-slot{ width:64px; height:64px; border:1px solid var(--line); border-radius:10px; display:grid; place-items:center; position:relative; background:rgba(15,24,48,.4); }
    .def-slot.vide{ color:var(--sourdine); font-size:20px; }
    .def-slot.rempli{ cursor:pointer; border-color:var(--orange,#ff8a3d); }
    .def-img{ width:100%; height:100%; object-fit:contain; border-radius:10px; }
    .def-emoji{ place-items:center; font-size:26px; }
    .def-j{ position:absolute; bottom:2px; right:4px; font-size:10px; background:rgba(0,0,0,.6); padding:0 3px; border-radius:4px; }
    .coffre-cases{ display:flex; flex-wrap:wrap; gap:6px; margin:6px 0 12px; }
    .coffre-case{ width:44px; height:44px; border:1px solid var(--line); border-radius:8px; display:grid; place-items:center; position:relative; background:rgba(15,24,48,.4); }
    .coffre-case svg{ width:26px; height:26px; }
    .coffre-case img{ width:100%; height:100%; object-fit:contain; padding:3px; box-sizing:border-box; }
    .coffre-case.defobj{ cursor:pointer; border-color:var(--orange,#ff8a3d); }
    .cc-n{ position:absolute; bottom:1px; right:3px; font-size:11px; font-weight:700; }
    .cc-j{ position:absolute; bottom:1px; right:2px; font-size:9px; background:rgba(0,0,0,.6); padding:0 2px; border-radius:3px; }
    #def-tip{ position:fixed; z-index:400; background:#0f1830; border:1px solid var(--orange,#ff8a3d); border-radius:8px; padding:8px 10px; font-size:13px; pointer-events:none; max-width:230px; line-height:1.5; }
    #def-tip[hidden]{ display:none; }
    /* .gsec (titres orange des sections) : dans css/composants.css depuis la v3.55 — le même partout. */
    .frag-slots{ display:flex; gap:10px; margin:6px 0 4px; }
    .frag-slot{ width:112px; height:112px;   /* v3.52 : 56 → 112 px (demande de l'autrice) */ border:1px solid var(--line); border-radius:10px; display:grid; place-items:center; background:rgba(15,24,48,.4); }
    .frag-slot.rempli{ border-color:var(--orange,#ff8a3d); }
    .frag-slot.vide{ color:var(--sourdine); font-size:32px; }
    .frag-img{ width:100%; height:100%; object-fit:contain; border-radius:10px; padding:3px; box-sizing:border-box; }
    .frag-emoji{ place-items:center; font-size:48px; }
    .gouv-annonce{ border:1px solid var(--orange,#ff8a3d); border-radius:10px; padding:10px 12px; margin-bottom:12px; background:rgba(255,138,61,.08); }
    .gouv-annonce-txt{ margin-top:4px; white-space:pre-wrap; line-height:1.5; }
    .reg-compose{ display:flex; flex-direction:column; gap:8px; max-width:520px; margin-bottom:12px; }
    .exp-aide{ border:1px solid var(--line); border-radius:10px; padding:10px 12px; margin-top:12px; font-size:12px; line-height:1.7; color:var(--sourdine); background:rgba(15,24,48,.4); }
    .rep-badges{ display:flex; justify-content:center; gap:18px; margin:12px 0 4px; flex-wrap:wrap; }
    .rep-badge{ display:flex; flex-direction:column; align-items:center; gap:2px; }
    .rep-ic{ font-size:22px; line-height:1; }
    .rep-img{ width:34px; height:34px; object-fit:contain; display:block;
      filter:drop-shadow(0 1px 2px rgba(0,0,0,.55)); }
    .rep-badge{ cursor:pointer; position:relative; }
    /* v1.88g — le nom du blason : écrit sur la page profil, en bulle ailleurs. */
    .rep-nom{ display:none; }   /* v1.91 : plus écrit sous les blasons (retour de l'autrice) : bulle partout */
    .rep-bulle{ display:none; position:absolute; top:calc(100% + 4px); left:50%; transform:translateX(-50%); z-index:30;
      white-space:nowrap; font-size:12px; padding:4px 8px; border-radius:8px 3px 8px 3px;
      background:#0f1830; border:1px solid var(--line); color:var(--texte); box-shadow:0 4px 12px rgba(0,0,0,.4); }
    .rep-badge:hover .rep-bulle,
    .rep-badge.ouvert .rep-bulle{ display:block; }
    /* v2.62 (K216) — la bulle de la réputation de faction dit le prochain palier :
       une phrase, donc à la ligne, et calée à gauche (premier blason de la rangée). */
    .rep-bulle.rep-large{ left:0; transform:none; }
    .rep-bulle .rep-palier{ display:inline-block; white-space:normal; width:230px; max-width:72vw;
      margin-top:3px; font-size:11px; line-height:1.35; opacity:.85; }
    /* v1.11 — SUR LA PAGE PROFIL (la sienne et celle qu'on visite), les blasons
       sont dessinés : 34 px les rendait illisibles. Le bandeau du HUD, lui, ne
       bouge pas — il doit rester compact. La classe "grand" est posée par
       profil-page.js. (Pas d'accent grave ici : on est dans un gabarit.) */
    .rep-badges.grand{ gap:14px; }
    .rep-badges.grand .rep-img{ width:64px; height:64px;
      filter:drop-shadow(0 2px 4px rgba(0,0,0,.6)); }
    .rep-badges.grand .rep-ic{ font-size:40px; }
    .rep-badges.grand .rep-n{ font-size:15px; }
    /* Six blasons (faction + cinq Cercles) doivent tenir sur UNE ligne en
       390 px : 6 × 46 + 5 × 8 = 316 px. Au-delà, la 6e passe seule à la ligne. */
    @media (max-width:420px){ .rep-badges.grand{ gap:8px; }
      .rep-badges.grand .rep-img{ width:46px; height:46px; }
      .rep-badges.grand .rep-ic{ font-size:28px; }
      .rep-badges.grand .rep-n{ font-size:13px; } }
    .conc-fil{ max-height:340px; overflow-y:auto; display:flex; flex-direction:column; gap:7px;
      border:1px solid var(--line); border-radius:10px; background:#0b1224; padding:10px; }
    .conc-msg{ background:#0f1830; border:1px solid var(--line); border-radius:9px 3px 9px 3px;
      padding:7px 10px; max-width:82%; align-self:flex-start; }
    .conc-msg.moi{ align-self:flex-end; border-color:rgba(90,168,230,.45); background:rgba(90,168,230,.08); }
    .conc-tete{ font-family:"Space Mono",monospace; font-size:11px; color:var(--orange-hi,#ffb060); margin-bottom:3px; }
    .conc-msg.moi .conc-tete{ color:#7cc4f5; }
    .conc-txt{ font-size:13px; line-height:1.5; white-space:pre-wrap; word-break:break-word; }
    .conc-saisie{ display:flex; gap:7px; align-items:flex-end; margin-top:9px; }
    .conc-saisie textarea{ flex:1; background:#0f1830; border:1px solid var(--line); border-radius:10px 4px 10px 4px;
      color:var(--texte); padding:9px 11px; font-family:inherit; font-size:13px; resize:vertical; }
    .conc-saisie textarea:focus{ outline:none; border-color:var(--orange); }
    .ann-carte{ border:1px solid var(--line); border-left:3px solid var(--orange,#ff8a3d);
      border-radius:12px 4px 12px 4px; background:rgba(255,138,61,.05); padding:13px 15px; margin-top:6px; }
    .ann-tete{ font-size:12px; letter-spacing:.05em; text-transform:uppercase; color:var(--orange-hi,#ffb060); margin-bottom:9px; }
    .ann-txt{ font-size:14px; line-height:1.6; white-space:pre-wrap; word-break:break-word; }
    .centre-pastille{ display:inline-block; min-width:17px; padding:0 5px; margin-left:6px;
      background:var(--orange,#ff8a3d); color:#0a1020; border-radius:9px;
      font-family:"Space Mono",monospace; font-size:11px; font-weight:700; text-align:center; }
    .gouv-blason{ display:flex; justify-content:center; margin:10px 0 14px; }
    .gouv-blason img{ width:132px; height:132px; object-fit:contain;
      filter:drop-shadow(0 3px 10px rgba(0,0,0,.55)); }
    @media (max-width:560px){ .gouv-blason img{ width:96px; height:96px; } }
    .rep-n{ font-size:14px; font-weight:700; color:var(--orange-hi,#ffb060); }
    .gouv-textarea{ width:100%; box-sizing:border-box; background:#0f1830; border:1px solid var(--line); border-radius:var(--r-s,10px); color:var(--texte,#dfe8f2); padding:10px; font-family:inherit; font-size:14px; resize:vertical; margin-bottom:10px; }
  `;
  document.head.appendChild(st);
})();
function _gouvFacNom(fid){ const f=(typeof FACTIONS!=="undefined")?FACTIONS.find(x=>x.id===fid):null; return f?f.nom:"ta faction"; }
const CERCLES = [
  // `ic` = repli si le blason images/blasons/<id>.png manque (onerror).
  { id:"eclats",      nom:"Les Éclats",            ic:"💠" },
  { id:"racines",     nom:"Les Racines",           ic:"🌿" },
  { id:"veilleurs",   nom:"Les Veilleurs",         ic:"🔭" },
  { id:"langues",     nom:"Les Langues-violacées", ic:"👅" },
  { id:"assembleurs", nom:"Les Assembleurs",       ic:"⚙️" }
];
/* Badges de réputation : blasons dessinés (images/blasons/<id>.png).
   ⚠ 3e paramètre AJOUTÉ : la faction, pour choisir le bon blason du premier
   badge. Sans elle on retombe sur la médaille 🎖️ générique.
   Chaque image a un repli emoji via onerror, donc un blason manquant
   n'efface pas le badge. */
/* Blason de faction en grand, sous le titre de l'onglet Gouvernement.
   Repli silencieux : sans faction ou sans fichier, on n'affiche rien plutôt
   qu'un cadre vide (l'emoji 🎖️ n'aurait aucun sens à cette taille). */
function _blasonFaction(fac){
  if(!fac) return "";
  const f = (typeof FACTIONS!=="undefined") ? FACTIONS.find(x=>x.id===fac) : null;
  return `<div class="gouv-blason"><img src="images/blasons/${fac}.png"
      alt="${f?f.nom:fac}" title="${f?f.nom:fac}" onerror="this.parentNode.remove()"></div>`;
}

/* v2.62 (K211 → K216) — LES PALIERS DE LA RÉPUTATION DE FACTION. Rien ne se
   dépense : un palier atteint reste acquis tant qu'on garde la réputation.
   ⚠ BARÈME PARTAGÉ (BACKEND_PLAN §6) : 65 et 95 sont aussi au serveur (v275 :
   `enroler`, `_expe_facteur_zone`) ; 25 n'existe qu'ici (orbite.js). */
const REP_PALIERS = [
  { n:25, txt:"rapatriement moins cher quand tu n'as plus le choix (plus de vaisseau, panne sèche)" },
  { n:65, txt:"s'enrôler coûte 3 % d'énergie de moins" },
  { n:95, txt:"hors de ta cité, tu combats en expédition à −5 % au lieu de −10 %" },
];
const REP_PALIER_RAPATRIEMENT = 25, REP_PALIER_ENROLEMENT = 65, REP_PALIER_MALUS = 95;
function repPalier(n){ return (etat.reputation || 0) >= n; }
function _repProchainPalier(val){
  const p = REP_PALIERS.find(x => (val || 0) < x.n);
  return p ? `Prochain palier, ${p.n} : ${p.txt}.` : "Les trois paliers sont atteints.";
}
function _badgesReput(repFaction, cercles, faction){
  cercles = cercles || {};
  const fac = (typeof FACTIONS!=="undefined") ? FACTIONS.find(f=>f.id===faction) : null;
  const badges = [ { id:faction||null, ic:"🎖️", nom:fac?`Réputation — ${fac.nom}`:"Réputation de faction", val:(repFaction||0) } ];
  CERCLES.forEach(c=>badges.push({ id:c.id, ic:c.ic, nom:c.nom, val:(cercles[c.id]||0) }));
  return badges.map(b=>{
    const vis = b.id
      ? `<img class="rep-img" src="images/blasons/${b.id}.png" alt="" loading="lazy"
             onerror="this.outerHTML='<span class=\\'rep-ic\\'>${b.ic}</span>'">`
      : `<span class="rep-ic">${b.ic}</span>`;
    /* v1.88g — retour des testeurs : sur iPad et téléphone, `title` ne s'affiche jamais,
       on ne voyait que des icônes. Sur la page profil (.grand), le nom court est écrit
       sous chaque blason ; ailleurs (bandeau compact), un toucher ou le survol ouvre
       une bulle avec le nom complet. */
    const court = b.id === faction || !b.id ? "Réputation" : b.nom.replace(/^Les /, "");
    const suite = (b.id === faction || !b.id) ? `<br><span class="rep-palier">${_repProchainPalier(b.val)}</span>` : "";   // v2.62 (K216)
    return `<div class="rep-badge" tabindex="0" role="button" aria-label="${b.nom} : ${b.val}">${vis}<span class="rep-nom">${court}</span><span class="rep-n">${b.val}</span><span class="rep-bulle${suite ? " rep-large" : ""}">${b.nom} : ${b.val}${suite}</span></div>`;
  }).join("");
}
/* v1.88g — un toucher sur un blason ouvre sa bulle ; un autre, ou ailleurs, la ferme. */
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest(".rep-badge");
  document.querySelectorAll(".rep-badge.ouvert").forEach(x => { if(x !== b) x.classList.remove("ouvert"); });
  if(b) b.classList.toggle("ouvert");
});
const GOUV_ROLES = [ {id:"regent",nom:"Régent"}, {id:"architecte",nom:"Architecte"}, {id:"chef_guerre",nom:"Stratège"}, {id:"espion",nom:"Ombre"} ];
async function _chargerGouvernement(fac, G){
  try{
    const { data:rows } = G ? { data:G.roles } : await sb.from("gouvernement").select("*").eq("faction", fac);
    const parRole={}; (rows||[]).forEach(r=>{ parRole[r.role]=r.profil_id; });
    const ids=[...new Set((rows||[]).map(r=>r.profil_id).filter(Boolean))];
    const noms = await nomsDe(ids);   /* v4.00 */
    return { parRole, noms };
  }catch(e){ return { parRole:{}, noms:{} }; }
}

/* ⚠ COURSE DE RENDU. Cette fonction est `async` et enchaîne plusieurs `await`
   entre la réinitialisation de `el.innerHTML` et l'ajout de ses blocs
   (gouvernement, fragments, annonce). Deux appels rapprochés — par exemple
   `apresAction()` puis le `majCentre()` explicite après un don — se
   chevauchaient : chacun repartait de zéro, puis TOUS DEUX ajoutaient leurs
   blocs au contenu final. D'où les sections « Gouvernement » et « Fragments »
   en double, voire en triple.
   Parade : un jeton de version. Après chaque `await`, un rendu abandonne s'il
   n'est plus le plus récent. */
let _gouvRendu = 0;
async function majGouvernement(el){
  const _jeton = ++_gouvRendu;
  const _perime = () => _jeton !== _gouvRendu;
  if(!el) return;
  /* ⚠ On affiche le gouvernement de la faction où l'on SE TROUVE, pas la
     sienne : en visite chez Ignis, c'est le gouvernement d'Ignis qui compte.
     Hors de toute ville (en pleine zone sauvage), on retombe sur la sienne. */
  const ville = (typeof villeActuelle==="function") ? villeActuelle() : null;
  const fac = ville || etat.faction;
  const chezMoi = (fac === etat.faction);
  if(typeof SERVEUR_DISPO==="undefined" || !SERVEUR_DISPO){ el.innerHTML = `<h3>Gouvernement — ${_gouvFacNom(fac)}</h3><p class="vide">Serveur indisponible.</p>`; return; }
  /* ⚠ `solde = null` signifie « je n'ai PAS LE DROIT de savoir », pas « zéro ».
     La policy `caisse_voir` réserve la lecture aux membres de la faction :
     hors de chez soi, la requête renvoie une liste vide sans erreur. Afficher
     0 ₡ laissait croire à une caisse épuisée — information fausse, et
     précieuse pour qui la croirait. */
  /* v4.11 (v368, K423) — toute la page en un appel (avant : jusqu'à sept). `caisse_voir` et les autres règles d'accès valent toujours. */
  const G = await lirePage("gouv_page_lire", { p_faction:fac }); if(_perime()) return;
  if(G && Array.isArray(G.regents)){ _regentsCache = G.regents; _regentsTs = Date.now(); }
  let solde = (G && typeof G.solde === "number") ? G.solde : null, donEtat = (G && G.don && G.don.ok) ? G.don : null;
  if(!G) try{ const { data } = await sb.from("caisses").select("solde").eq("faction", fac).maybeSingle(); if(data && typeof data.solde==="number") solde = data.solde; }catch(e){ console.warn("[gouv] caisse:", e.message); }
  /* ⚠ v0.92 — LE PLAFOND DE DON APPARTIENT AU SERVEUR. Il était écrit « 500 »
     en dur ici, et le déjà-donné se comptait sur une fenêtre GLISSANTE de 24 h
     (`Date.now() - 24*3600*1000`). Or `caisse_don()` applique 500 OU 750 selon
     le Fragment Générosité, et compte par JOUR CIVIL à Paris (`jour_jeu()`).
     Deux divergences silencieuses : entre minuit et 2 h le reste affiché était
     faux, et un porteur du Fragment se voyait refuser par l'écran un don que le
     serveur aurait accepté.
     `caisse_don_etat()` renvoie exactement ce que `caisse_don()` appliquera :
     une seule règle, plus aucune copie à tenir à jour.
     ⚠ En cas d'échec on n'affiche PAS « 0 » — leçon §4quindecies : « je ne sais
     pas » et « zéro » ne sont pas la même information. */
  if(!G && solde !== null){
    try{ const { data } = await sb.rpc("caisse_don_etat"); if(data && data.ok) donEtat = data; }
    catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#1"); }
  }
  const reste = donEtat ? donEtat.reste : 0;
  el.innerHTML = `<h3>Gouvernement — ${_gouvFacNom(fac)}</h3>
    ${chezMoi ? "" : `<p class="itip-gris" style="margin:0 0 8px">Tu consultes le gouvernement d'une faction qui n'est pas la tienne.</p>`}
    ${_blasonFaction(fac)}
    ${(!chezMoi && solde===null) ? "" : `<div class="gouv-caisse"><span>Caisse de la faction</span>${solde===null
      ? `<b class="itip-gris" title="Réservée aux membres de cette faction">— non communiqué</b>`
      : `<b class="or">${solde.toLocaleString("fr-FR")} ₡</b>`}</div>`}
    ${(!chezMoi && solde===null) ? "" : `<p class="itip-gris">${solde===null
      ? `Le montant d'une caisse n'est connu que de sa faction. L'Ombre peut tenter de l'apprendre par espionnage.`
      : `Alimentée par les <b>taxes du marché</b> de la faction et les <b>dons</b> des membres.`}</p>`}
    ${solde===null ? "" : `<div class="gouv-don">
      <input type="number" id="gouv-don-montant" min="1" max="${reste}" value="${Math.min(100,reste)}" ${reste<=0?"disabled":""}>
      <button class="mini" id="gouv-don-btn" ${reste<=0?"disabled":""}>Faire un don</button>
      <span class="itip-gris">${donEtat
        ? `Reste aujourd'hui : <b>${reste} ₡</b> / ${donEtat.plafond}`
        : `Plafond du jour <b>indisponible</b> — réessaie dans un instant.`}</span>
    </div>`}`;
    /* ⚠ Pas de bloc de don hors de sa faction : caisse_don() verse toujours
       dans SA PROPRE caisse, quelle que soit la page consultée. L'afficher
       ici laissait croire qu'on finançait la faction visitée. */
  const b = el.querySelector("#gouv-don-btn"); if(b) b.addEventListener("click", faireDon);
  /* ⚠ L'annonce du Régent a quitté ce panneau : elle a son propre onglet
     « Annonce » (majAnnonceFaction, plus bas). Un rectangle coincé en tête du
     Gouvernement passait inaperçu et alourdissait la vue. */
  const gouv = await _chargerGouvernement(fac, G);
  const s2 = await sessionActuelle(); const moiId = s2?s2.user.id:null;
  const jeSuisRegent = gouv.parRole["regent"] && gouv.parRole["regent"]===moiId;
  /* v0.64 — « vacant » n'a de sens que chez soi : chez les autres, c'est un
     renseignement militaire (la Toundra n'a pas de Stratège) qu'on ne donne
     pas. Ailleurs, un poste vide est simplement masqué.
     (chezMoi est déjà calculé plus haut dans cette fonction.) */
  const rolesHtml = GOUV_ROLES.map(r=>{
    const id=gouv.parRole[r.id]; const nom=id?(gouv.noms[id]||"(?)"):null;
    if(!nom && !chezMoi) return "";
    let ctrl="";
    /* Le Régent peut transmettre sa charge — RPC à part, car il y perd son
       pouvoir et le poste ne peut pas rester vacant. */
    if(jeSuisRegent && r.id==="regent"){ ctrl += `<button class="mini" data-transmettre="1">Transmettre la charge</button>`; }
    if(jeSuisRegent && r.id!=="regent"){ ctrl += `<button class="mini" data-nommer="${r.id}">${nom?"Changer":"Nommer"}</button>`; if(nom) ctrl += `<button class="mini danger" data-demrole="${r.id}">Démettre</button>`; }
    if(id===moiId && r.id!=="regent") ctrl += `<button class="mini danger" data-demission="${r.id}">Démissionner</button>`;
    return `<div class="gouv-role"><span>${r.nom} : ${nom?`<button class="comm-nom" data-profil="${echapper(nom)}">${echapper(nom)}</button>`:'<span class="itip-gris">vacant</span>'}</span><span class="comm-btns">${ctrl}</span></div>`;
  }).join("");
  if(_perime()) return;
  const bloc = document.createElement("div");
  const aucunRole = !rolesHtml.trim();
  // v1.51 — le Régent de chaque faction est public (regents_factions, v177).
  const regents = await _chargerRegents(); if(_perime()) return;
  const nomReg = (regents.find(x => x.faction === fac) || {}).nom;
  const regentHtml = nomReg ? `<div class="gouv-role"><span>Régent : <button class="comm-nom" data-profil="${echapper(nomReg)}">${echapper(nomReg)}</button></span></div>`
                            : '<p class="vide">Pas de Régent pour l\'instant.</p>';
  const tousRegents = `<h4 class="gsec">Régents des Factions</h4>` + regents.map(x =>
    `<div class="gouv-role"><span>${echapper(_gouvFacNom(x.faction))} : ${x.nom ? `<button class="comm-nom" data-profil="${echapper(x.nom)}">${echapper(x.nom)}</button>` : '<span class="itip-gris">vacant</span>'}</span></div>`).join("");
  bloc.innerHTML = `<h4 class="gsec">Gouvernement</h4>${aucunRole?regentHtml:rolesHtml}${jeSuisRegent?'<p class="itip-gris" style="margin-top:6px">Tu es Régent : tu peux nommer ou démettre les autres rôles.</p>':""}`;
  if(chezMoi && regents.length) bloc.insertAdjacentHTML("beforeend", tousRegents);   // v1.51 : visible de tous, dans son Gouvernement
  el.appendChild(bloc);
  bloc.querySelectorAll("[data-profil]").forEach(x=>x.addEventListener("click",()=>{ if(typeof ouvrirPageProfil==="function") ouvrirPageProfil(x.dataset.profil); }));
  bloc.querySelectorAll("[data-nommer]").forEach(b=>b.addEventListener("click",()=>_regentNommer(b.dataset.nommer)));
  bloc.querySelectorAll("[data-transmettre]").forEach(b=>b.addEventListener("click", _regentTransmettre));
  bloc.querySelectorAll("[data-demrole]").forEach(b=>b.addEventListener("click",()=>_regentDemettre(b.dataset.demrole)));
  bloc.querySelectorAll("[data-demission]").forEach(b=>b.addEventListener("click",()=>_demissionner(b.dataset.demission)));
  /* v3.34 (v330, K330) — « Dernières batailles » : les 5 dernières batailles terminées de SA faction (menées, subies,
     Protocole), pour tous les membres. Avant, seul le bureau du Stratège montrait UNE bataille : la dernière expédition
     menée ; les attaques subies n'apparaissaient nulle part hors du journal. */
  if(chezMoi){
    try{
      const { data:bt } = G ? { data:G.batailles } : await sb.rpc("faction_batailles", { p_limite:5 });
      if(_perime()) return;
      const b3 = document.createElement("div"); b3.innerHTML = _bataillesHtml(bt); el.appendChild(b3);
    }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#batailles"); }
  }
  try{
    const { data:frags } = G ? { data:G.fragments } : await sb.from("fragments").select("*");
    if(_perime()) return;
    const tous=frags||[]; const mine=tous.filter(f=>f.detenteur===fac);
    let fh=`<h4 class="gsec">Fragments du Protocole (${mine.length}/2)</h4>`;
    fh+=`<div class="frag-slots">`;
    for(let i=0;i<2;i++){ const f=mine[i];
      if(f) fh+=`<div class="frag-slot rempli" title="${(f.nom+' — '+f.effet).replace(/"/g,'&quot;')}"><img src="images/items/${f.id}.png" class="frag-img" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'"><span class="frag-emoji" style="display:none">🧩</span></div>`;
      else fh+=`<div class="frag-slot vide">·</div>`;
    }
    fh+=`</div>`;
    if(mine.length) fh+=`<p class="itip-gris" style="font-size:12px">`+mine.map(f=>`<b>${f.nom}</b> : ${f.effet}`).join("<br>")+`</p>`;
    if(tous.length) fh+=`<p class="itip-gris" style="margin-top:6px;font-size:12px">Localisation : `+tous.map(f=>`${f.nom.replace(/Fragment (de l'|d'|de |du )/,"")} → <b>${f.detenteur==="protocole"?"Protocole":_gouvFacNom(f.detenteur)}</b>`).join(" · ")+`</p>`;
    const b2=document.createElement("div"); b2.innerHTML=fh; el.appendChild(b2);
  }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#3"); }
}
/* ===========================================================
   ANNONCE — onglet dédié, réservé à SA PROPRE faction (masqué ailleurs,
   voir `masque.annonce` dans formations.js). Marque l'annonce comme lue,
   ce qui éteint la pastille de l'onglet.
   =========================================================== */
/* Pastilles des onglets du Centre : une annonce non lue, une expédition
   programmée. Interrogées à part du rendu pour que l'information apparaisse
   même quand le joueur est sur un autre onglet. */
let _pastLues = { faction:null, t:0 };
async function majPastillesCentre(force){
  const fac = etat.faction; if(!fac) return;
  if(!force && _pastLues.faction === fac && Date.now() - _pastLues.t < 120000) return;   // v4.00 (K411)
  if(typeof SERVEUR_DISPO==="undefined" || !SERVEUR_DISPO) return;
  const pose = (onglet, libelle, n) => {
    const b = document.querySelector(`#hub-centre [data-centre="${onglet}"]`);
    if(b) b.innerHTML = libelle + (n ? `<span class="centre-pastille">${n}</span>` : "");
  };
  try{
    const C = await lirePage("centre_lire", { p_faction:fac });   // v4.11 (v368, K423) : avec mes charges, en un appel
    const [a, e] = C ? [{ data:C.annonce_le ? { cree_le:C.annonce_le } : null }, { data:Array(C.expeditions||0).fill(0) }] : await Promise.all([
      sb.from("annonce_faction").select("cree_le").eq("faction",fac).maybeSingle(),
      sb.from("expeditions").select("id").eq("faction",fac).eq("resolue",false).limit(5)
    ]);
    _pastLues = { faction:fac, t:Date.now() };
    const nouvelle = a.data && a.data.cree_le && etat.annonceFactionVue !== a.data.cree_le;
    pose("annonce", "Transmission", nouvelle ? 1 : 0);
    pose("guerres", "Expéditions", (e.data||[]).length);
  }catch(err){ if(typeof _catchLog==="function") _catchLog(err, "gouvernement.js#pastilles"); }
}

let _annRendu = 0;
async function majAnnonceFaction(el){
  const jeton = ++_annRendu;
  const fac = etat.faction;
  el.innerHTML = `<h3>Transmission — ${_gouvFacNom(fac)}</h3><p class="vide">Chargement…</p>`;
  if(typeof SERVEUR_DISPO==="undefined" || !SERVEUR_DISPO){ el.innerHTML += `<p class="vide">Serveur indisponible.</p>`; return; }

  let ann = null;
  try{
    const { data, error } = await sb.from("annonce_faction").select("*").eq("faction",fac).maybeSingle();
    if(error) throw error;
    ann = data;
  }catch(e){
    if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#annonce");
    if(jeton === _annRendu) el.innerHTML = `<h3>Transmission — ${_gouvFacNom(fac)}</h3><p class="vide">Lecture impossible.</p>`;
    return;
  }
  if(jeton !== _annRendu) return;   // un autre rendu a pris la main

  let h = `<h3>Transmission — ${_gouvFacNom(fac)}</h3>${_blasonFaction(fac)}`;
  if(ann && ann.texte && ann.texte.trim()){
    const rendu = (typeof _formatMur==="function") ? _formatMur(ann.texte) : ann.texte.replace(/</g,"&lt;");
    const quand = ann.cree_le ? new Date(ann.cree_le).toLocaleString("fr-FR") : "";
    h += `<div class="ann-carte">
        <div class="ann-tete">📡 Transmission du Régent${quand?` <span class="itip-gris">· ${echapper(quand)}</span>`:""}</div>
        <div class="ann-txt">${rendu}</div></div>`;
    // Marquée comme lue : c'est ce qui éteint la pastille de l'onglet.
    if(etat.annonceFactionVue !== ann.cree_le){
      if(!(typeof NOVA_CONTROLE !== "undefined" && NOVA_CONTROLE)) etat.annonceFactionVue = ann.cree_le;   // v2.21c : regarder en contrôle ne marque rien « vu »
      if(typeof sauvegarder==="function") sauvegarder();
    }
  } else {
    h += `<p class="vide">Aucune transmission en cours. Le Régent peut en diffuser une depuis son Bureau.</p>`;
  }
  // v1.50 — les transmissions ÉPINGLÉES (2 au plus), sous la transmission du moment (annonces_epinglees, v176).
  let ep = []; try{ const { data } = await sb.rpc("annonces_epinglees"); if(data && data.ok) ep = data.liste || []; }catch(e){}
  if(jeton !== _annRendu) return;
  if(ep.length){
    h += `<h4 class="gsec">📌 Épinglées</h4>` + ep.map(a => `<div class="ann-carte ann-epinglee">
        <div class="ann-txt">${(typeof _formatMur==="function") ? _formatMur(a.texte) : echapper(a.texte)}</div></div>`).join("");
  }
  el.innerHTML = h;
  if(typeof majPastillesCentre==="function") majPastillesCentre(true);
}

let _bureauVue = null;
function _bureauNom(b){ return {regent:"Régent",architecte:"Architecte",chef_guerre:"Stratège",espion:"Ombre",concertation:"Concertation",chronique:"Chronique"}[b]||b; }

/* ===========================================================
   CONCERTATION — discussion entre les quatre charges d'une faction.
   Les MP ne permettent pas un échange à quatre, et un successeur n'en
   hériterait pas : l'historique est attaché à la FACTION.
   Serveur : gouv_chat_lire / gouv_chat_ecrire, qui revérifient l'appartenance
   au gouvernement à chaque appel — perdre son poste, c'est perdre l'accès.
   Messages effacés au bout de 5 jours (gouv_chat_purge, cron horaire).
   =========================================================== */
let _concRendu = 0, _concTimer = null;

/* ===========================================================
   v1.66 — DRONES DE SURVEILLANCE (C4, C15, C21). Le Régent seul les achète,
   avec la caisse : 3 au plus, 1 000 / 2 000 / 3 000 ₡, 20 jours chacun.
   Serveur : regent_drones_lire / regent_drone_acheter (v188) ; l'achat et
   l'usure vont à la Chronique. Ils renforcent la surveillance du marché de
   la cité contre un casse (+20 % chacun, C17).
   =========================================================== */
async function _rendreDronesRegent(z){
  if(!z) return;
  let d = null; try{ ({ data:d } = await sb.rpc("regent_drones_lire")); }catch(e){ return; }
  if(!d || !d.ok){ z.innerHTML = ""; return; }
  const jours = iso => Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000));
  let h = `<h4 class="gsec">Drones de surveillance</h4>
    <p class="itip-gris" style="margin:0 0 6px">Ils veillent sur le marché de ta cité : plus il y en a, plus un casse y est difficile. Trois au plus, 20 jours chacun, payés par la caisse.</p>`;
  h += (d.drones || []).length ? `<p style="margin:0 0 6px">${d.drones.map((e, i) => `Drone ${i + 1} — encore ${jours(e)} jour${jours(e) > 1 ? "s" : ""}`).join(" · ")}</p>`
                               : `<p class="vide" style="margin:0 0 6px">Aucun drone ne veille.</p>`;
  h += d.prix ? `<div class="actions"><button class="mini" id="reg-drone-acheter"${(d.caisse || 0) < d.prix ? " disabled" : ""}>Acheter un drone — ${d.prix} ₡</button>${(d.caisse || 0) < d.prix ? ` <span class="itip-gris">La caisse n'y suffit pas (${d.caisse || 0} ₡).</span>` : ""}</div>`
              : `<p class="vide">Trois drones veillent déjà.</p>`;
  z.innerHTML = h;
  const b = z.querySelector("#reg-drone-acheter");
  if(b) b.addEventListener("click", async () => {
    const ok = (typeof confirmerJoli === "function")
      ? await confirmerJoli("Drone de surveillance", `Acheter un drone de surveillance pour ${d.prix} ₡ (caisse de la faction) ? Il veillera 20 jours.`, "Acheter")
      : confirm("Acheter ?");
    if(!ok) return;
    b.disabled = true;
    const { data:r } = await sb.rpc("regent_drone_acheter");
    if(!r || !r.ok){ journal(r && r.err === "caisse" ? `La caisse de la faction n'y suffit pas (${r.prix} ₡).` : (_gouvRefus(r) || "Achat impossible."), "alerte", "faction"); }
    else journal(`Drone de surveillance acheté (${r.prix} ₡) : ${r.actifs} actif${r.actifs > 1 ? "s" : ""}.`, "gain", "faction");
    _rendreDronesRegent(z);
  });
}

/* ===========================================================
   v1.62 — CHRONIQUE (G18, H19-H22) : ce que les charges ont fait, ligne par
   ligne, et ce qui est arrivé aux plaintes et aux fragments. Serveur :
   chronique_lire() (v184), qui revérifie l'appartenance au gouvernement.
   Toute la Chronique de la faction, prédécesseurs compris ; 20 jours.
   Chaque ligne garde le nom et la charge de son auteur AU MOMENT DES FAITS ;
   les lignes sans auteur sont des faits, pas des actes (classement d'office,
   capture, fragment). ⚠ Texte serveur : rendreLibelles + joliserItems.
   =========================================================== */
async function _rendreChronique(z, fac){
  z.innerHTML = `<h3>Chronique — ${_gouvFacNom(fac)}</h3>
    <p class="itip-gris" style="margin:0 0 8px">Ce que le gouvernement a fait, visible des seules charges de ta faction. Les lignes s'effacent au bout de <b>20 jours</b>.</p>
    <div id="chro-liste"><p class="vide">Chargement…</p></div>`;
  const zl = z.querySelector("#chro-liste");
  let d = null;
  try{ const r = await sb.rpc("chronique_lire"); if(r.error) throw r.error; d = r.data; }
  catch(e){ zl.innerHTML = `<p class="vide">Chronique indisponible.</p>`; if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#chronique"); return; }
  if(!d || !d.ok){ zl.innerHTML = `<p class="vide">La Chronique est réservée aux charges du gouvernement.</p>`; return; }
  const lignes = d.lignes || [];
  if(!lignes.length){ zl.innerHTML = `<p class="vide">Rien n'a encore été consigné.</p>`; return; }
  const quand = s => new Date(s).toLocaleString("fr-FR", { weekday:"short", day:"2-digit", month:"2-digit", hour:"2-digit", minute:"2-digit" });
  const rendre = t => { let x = echapper(String(t||"")); if(typeof rendreLibelles==="function") x = rendreLibelles(x); if(typeof joliserItems==="function") x = joliserItems(x); return x; };
  zl.innerHTML = lignes.map(l => `<div class="chro-ligne"><span class="chro-quand">${quand(l.quand)}</span>
      ${l.auteur ? `<b>${echapper(l.auteur)}</b>${l.role ? ` <span class="itip-gris">(${_bureauNom(l.role)})</span>` : ""} — ` : ""}${rendre(l.texte)}</div>`).join("");
}
(function(){
  const st = document.createElement("style");
  st.textContent = `.chro-ligne{ padding:6px 0; border-bottom:1px solid var(--line); line-height:1.45; }
    .chro-quand{ display:inline-block; min-width:9.5em; margin-right:6px; font-family:"Space Mono",monospace; font-size:12px; color:var(--sourdine,#8b95a8); }`;
  document.head.appendChild(st);
})();

async function _rendreConcertation(z, fac){
  const jeton = ++_concRendu;
  z.innerHTML = `<h3>Concertation — ${_gouvFacNom(fac)}</h3>
    <p class="itip-gris" style="margin:0 0 8px">Visible des seules charges de ta faction. Les messages s'effacent au bout de <b>5 jours</b>.</p>
    <div class="conc-fil" id="conc-fil"><p class="vide">Chargement…</p></div>
    <div class="conc-saisie">
      <textarea id="conc-txt" rows="2" maxlength="800" placeholder="Écrire au gouvernement…"></textarea>
      <button class="mini" id="conc-envoi">Envoyer</button>
    </div>`;

  const envoyer = async () => {
    const c = z.querySelector("#conc-txt"); const t = (c.value||"").trim();
    if(!t) return;
    const b = z.querySelector("#conc-envoi"); if(b) b.disabled = true;
    const { data:r, error } = await sb.rpc("gouv_chat_ecrire", { p_texte: t });
    if(b) b.disabled = false;
    if(error || !r || !r.ok){
      const e = r && r.err;
      if(e==="pas_membre")      journal("Tu n'es plus membre du gouvernement.","alerte");
      else if(e==="trop_vite")  journal("Trop de messages coup sur coup — laisse passer un moment.","alerte");
      else if(e==="trop_long")  journal("Message trop long (800 caractères).","alerte");
      else journal("Envoi impossible.","alerte");
      return;
    }
    c.value = "";
    await _concCharger(z, true);
  };
  z.querySelector("#conc-envoi").addEventListener("click", envoyer);
  z.querySelector("#conc-txt").addEventListener("keydown", e => {
    if(e.key==="Enter" && (e.ctrlKey||e.metaKey)) envoyer();   // Ctrl+Entrée : envoyer
  });

  await _concCharger(z, true);
  // Rafraîchissement pendant qu'on reste sur l'onglet.
  clearInterval(_concTimer);
  _concTimer = setInterval(() => {
    if(jeton !== _concRendu || !document.querySelector("#conc-fil")){ clearInterval(_concTimer); return; }
    _concCharger(z, false);
  }, 20000);
}

async function _concCharger(z, forcerBas){
  const fil = z.querySelector("#conc-fil"); if(!fil) return;
  const { data:r, error } = await sb.rpc("gouv_chat_lire", { p_limite: 60 });
  if(error || !r || !r.ok){
    fil.innerHTML = `<p class="vide">${(r && r.err==="pas_membre") ? "Réservé aux charges du gouvernement." : "Lecture impossible."}</p>`;
    return;
  }
  const liste = r.liste || [];
  if(!liste.length){ fil.innerHTML = `<p class="vide">Aucun message. Ouvre la discussion.</p>`; return; }

  // Ne recoller en bas que si l'on y était déjà : sinon on arrache la lecture.
  const enBas = forcerBas || (fil.scrollHeight - fil.scrollTop - fil.clientHeight < 40);
  fil.innerHTML = liste.map(m => {
    const q = m.cree_le ? new Date(m.cree_le).toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}) : "";
    return `<div class="conc-msg${m.moi?" moi":""}">
        <div class="conc-tete">${echapper(m.nom)} <span class="itip-gris">${echapper(q)}</span></div>
        <div class="conc-txt">${echapper(m.texte)}</div></div>`;
  }).join("");
  if(enBas) fil.scrollTop = fil.scrollHeight;
}
async function compterAnnonce(){
  if(typeof SERVEUR_DISPO==="undefined" || !SERVEUR_DISPO) return;
  try{
    const { data } = await sb.from("annonce_faction").select("cree_le,texte").eq("faction",etat.faction).maybeSingle();
    _annonceAppliquer(data);
  }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#4"); }
}
/* v2.09 — le badge « Gouvernement », que l'annonce vienne d'ici ou de la veille (veille.js). */
function _annonceAppliquer(data){
  try{
    const b=document.querySelector('#hub-centre [data-centre="gouvernement"]'); if(!b) return;
    const nouvelle = data && data.texte && data.texte.trim() && data.cree_le && (!etat.annonceFactionVue || new Date(data.cree_le)>new Date(etat.annonceFactionVue));
    b.innerHTML = "Gouvernement" + (nouvelle?` <span style="background:var(--orange,#ff8a3d);color:#0a1020;border-radius:9px;padding:0 6px;font-size:11px;font-weight:700">1</span>`:"");
  }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#4"); }
}
/* v4.00 (K411) : mes charges, gardées 2 min (Le Centre les relisait à chaque redessin). Nommer, démettre, transmettre, démissionner : relues. */
let _rolesLus = { faction:null, t:0, r:[] };
async function _chargerMesRolesGouv(){
  if(_rolesLus.faction === etat.faction && Date.now() - _rolesLus.t < 120000) return _rolesLus.r.slice();
  try{ const s=await sessionActuelle(); if(!s) return [];
    const C = await lirePage("centre_lire", { p_faction:etat.faction });   // v4.11 : le même appel que les pastilles du Centre
    const { data } = C ? { data:(C.roles||[]).map(role=>({ role })) } : await sb.from("gouvernement").select("role").eq("faction",etat.faction).eq("profil_id",s.user.id);
    if(data) _rolesLus = { faction:etat.faction, t:Date.now(), r:data.map(r=>r.role) };
    return (data||[]).map(r=>r.role);
  }catch(e){ return []; }
}
const OBJECTIFS=[{id:"pillage",nom:"Pillage"},{id:"sabotage",nom:"Sabotage"},{id:"raid",nom:"Raid éclair"},{id:"assaut",nom:"Assaut"}];
function _expObjNom(id){ return (OBJECTIFS.find(o=>o.id===id)||{}).nom||id; }
function _htmlObjectifsExplication(){
  return `<div class="exp-aide"><b>Les objectifs d'expédition :</b><br>
    <b>Pillage</b> — voler des crédits du coffre adverse : 20 % vont au coffre de ta faction, le reste est partagé entre les enrôlés.<br>
    <b>Sabotage</b> — endommager la défense adverse (ronge la péremption ; ne détruit un objet que s'il est déjà très usé).<br>
    <b>Raid éclair</b> — opération rapide et peu risquée : petits gains, faibles pertes en cas d'échec.<br>
    <b>Assaut</b> — grande offensive : gros gains possibles, mais coûteuse et risquée.</div>`;
}
function _expCibleNom(id){ if(id==="protocole") return "Le Protocole"; return ((typeof FACTIONS!=="undefined"?FACTIONS:[]).find(f=>f.id===id)||{}).nom||id; }
// Brouillon du formulaire d'expédition : les rafraîchissements périodiques
// redessinent Le Centre, on ne veut pas perdre les choix du Stratège.
let _expForm = { cible:"", obj:"", jours:"1", desc:"" };
// Mêmes brouillons pour les autres zones de saisie du Gouvernement.
let _regForm = { annonce:null, dest:"", msg:"" };
let _candForm = { prog:null };
function _brouillon(el, id, cle, obj, evt){
  const n = el.querySelector(id); if(!n) return;
  if(obj[cle]!=null) n.value = obj[cle];
  n.addEventListener(evt||"input", ()=>{ obj[cle]=n.value; });
}
async function _chargerExpedition(fac){
  let exp=null, enroles=[], moiEnrole=false, moiParticipe=false, nbParticipants=0;
  try{ const { data } = await sb.from("expeditions").select("*").eq("faction",fac).eq("resolue",false)
        .order("date_prevue",{ascending:true}).limit(1);
    exp=(data&&data[0])||null; }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#5"); }
  if(exp){ try{
    const { data } = await sb.from("expedition_enroles").select("profil_id").eq("expedition_id",exp.id);
    const ids=(data||[]).map(r=>r.profil_id);
    const s=await sessionActuelle(); const moiId=s?s.user.id:null; moiEnrole=ids.includes(moiId);
    const noms = await nomsDe(ids);   /* v4.00 */
    enroles=ids.map(id=>noms[id]||"(?)");
    try{ const { data:pp } = await sb.from("expedition_participants").select("profil_id").eq("expedition_id",exp.id); const pids=(pp||[]).map(r=>r.profil_id); nbParticipants=pids.length; moiParticipe=pids.includes(moiId); }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#6"); }
  }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#7"); } }
  const enResolution = !!(exp && !exp.resolue && exp.date_prevue && new Date(exp.date_prevue)<=Date.now());
  return { exp, enroles, moiEnrole, moiParticipe, nbParticipants, enResolution };
}
async function _htmlProtoDef(exp){
  // Renseignement classé : la défense du jour ne se lit qu'en console dev.
  // Pour les joueurs, c'est à l'Ombre d'aller la chercher en hackant le Protocole.
  return "";
}
function _htmlExpeditionInfo(exp, enroles){
  const date=exp.date_prevue?((typeof _dateHeure==="function")?_dateHeure(exp.date_prevue):new Date(exp.date_prevue).toLocaleString("fr-FR")):"non fixée";
  return `<div class="gouv-annonce"><b>${_expObjNom(exp.objectif)}</b> → cible : <b>${_expCibleNom(exp.cible)}</b><br><span class="itip-gris">Prévu : ${date}</span>${exp.description?`<div style="margin-top:6px">${exp.description.replace(/</g,"&lt;")}</div>`:""}<div class="itip-gris" style="margin-top:6px">Enrôlés (${enroles.length}) : ${enroles.length?enroles.join(", "):"personne"}</div></div>`;
}
async function _htmlDefenseConsult(fac){
  try{
    const { data } = await sb.from("reserve").select("*").eq("faction",fac).eq("en_defense",true);
    const objs=data||[]; let defAll={};
    try{ const { data:d } = await sb.from("defense_objets").select("*"); (d||[]).forEach(x=>defAll[x.id]=x); }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#8"); }
    let sd=0,sr=0,se=0; const noms=[];
    objs.forEach(o=>{ const d=defAll[o.item_id]; if(d){ sd+=d.def; sr+=d.riposte; se+=d.detection; noms.push(d.nom); } });
    return `<p>Total : 🛡️ <b>${sd}</b> · ⚔️ <b>${sr}</b> · 👁️ <b>${se}</b> <span class="itip-gris">(${objs.length}/4 cases)</span></p>${noms.length?`<p class="itip-gris">${noms.join(", ")}</p>`:'<p class="vide">Aucun objet en défense.</p>'}`;
  }catch(e){ return `<p class="vide">Indisponible.</p>`; }
}
async function majExpeditions(el){
  if(!el) return; const fac=etat.faction;
  el.innerHTML=`<p class="vide">Chargement…</p>`;
  const { exp, enroles, moiEnrole } = await _chargerExpedition(fac);
  let h=`<h3>Expéditions — ${_gouvFacNom(fac)}</h3>`;
  if(!exp){ h+=`<p class="vide">Aucune expédition en cours. Le Stratège peut en lancer une (Bureau → Stratège).</p>`+_htmlObjectifsExplication(); el.innerHTML=h; return; }
  const info=await _chargerExpedition(fac);
  h+=_htmlExpeditionInfo(exp, enroles);
  h+=await _htmlProtoDef(exp);
  if(info.enResolution){
    h+=`<div class="gouv-annonce" style="border-color:#ff5257;background:rgba(255,82,87,.08)">⚔️ <b>Ralliement ouvert — l'assaut se résout automatiquement.</b><br><span class="itip-gris">Le combat est résolu peu après l'heure annoncée. Tous les enrôlés y prennent part, où qu'ils soient.</span></div>`;   // v1.89 : K56
    if(info.moiEnrole && !info.moiParticipe) h+=`<div style="margin-top:8px"><button class="mini" id="exp-participer">Participer à l'assaut (−15% énergie)</button></div>`;
    else if(info.moiParticipe) h+=`<p class="itip-gris" style="margin-top:6px">✓ Tu participes à cet assaut.</p>`;
  } else {
    /* v1.89 — K56 : l'énergie se paie à l'enrôlement ; plus besoin d'être chez soi le jour venu. */
    /* v2.62 (K210, K214) : le palier 65 allège l'enrôlement ; hors de sa cité, −10 % (−5 % au palier 95). */
    /* v3.41 (K338) : se désinscrire ne rend plus l'énergie (v331) ; le jeu n'en parle plus (choix de l'autrice). */
    const allege = repPalier(REP_PALIER_ENROLEMENT);
    h+=`<p class="itip-gris" style="margin-top:6px">S'enrôler coûte <b>${allege?12:15} % d'énergie</b> (${allege?9:12} % avec le Fragment de l'Élan${allege?" ; 3 de moins grâce à ta réputation":""}), payés <b>tout de suite</b>. Le jour venu, tu combats <b>où que tu sois</b> ; mais hors de la zone de ta cité, à <b>−${repPalier(REP_PALIER_MALUS)?5:10} %</b> de ta force.</p>`;
    h+=`<div style="margin-top:8px"><button class="mini${moiEnrole?" danger":""}" id="exp-enrole">${moiEnrole?"Me désinscrire":`M'enrôler (−${allege?12:15} % d'énergie)`}</button></div>`;
  }
  h+=_htmlObjectifsExplication();
  el.innerHTML=h;
  const be=el.querySelector("#exp-enrole"); if(be) be.addEventListener("click", ()=>_expEnroler(!moiEnrole));
  const bp=el.querySelector("#exp-participer"); if(bp) bp.remove();
}
/* v3.45 (v333, K344 A) — mort, en pause ou en prison, aucun geste du gouvernement (charges, expéditions, défense,
   renseignement, élection) : le serveur refuse, voici ses mots. Restent libres : lire, la Concertation, la
   messagerie entre Régents, démissionner, retirer sa candidature, se désinscrire. */
const GOUV_REFUS = {
  non_connecte: "Session expirée — recharge la page.",
  mort:   "Tu es au Couloir de la mort : il faut d'abord revenir.",
  pause:  "Tu es en pause : sors de pause pour agir au gouvernement.",
  prison: "Tu es en prison — impossible jusqu'à ta libération."
};
function _gouvRefus(res){ return (res && res.err && GOUV_REFUS[res.err]) || null; }
async function _expEnroler(v){
  const { data:res, error } = await sb.rpc("enroler",{ p_enrole:v });
  if(!error && res && !res.ok && res.err==="energie"){ journal(`Il te faut ${res.requis} % d'énergie pour t'enrôler (tu en as ${Math.floor(res.energie)} %).`,"alerte"); return; }
  if(error||!res||!res.ok){ journal(_gouvRefus(res) || "Action impossible.","alerte"); return; }
  // v1.89 — K56 : l'énergie part (ou revient) tout de suite ; le serveur donne le nouveau niveau.
  if(typeof res.energie==="number"){ etat.energie = res.energie; if(typeof afficher==="function") afficher(); }
  journal(v ? (res.deja ? "Tu es déjà enrôlé." : `Tu es enrôlé pour l'expédition (−${res.cout} % d'énergie).`)
            : "Tu t'es désinscrit.", "gain");   // v3.41 (K338) : le serveur (v331) ne rend plus l'énergie
  if(typeof majCentre==="function") majCentre();
}
async function _rendreBureauStratege(el, fac){
  if(!el) return;
  el.innerHTML=`<p class="vide">Chargement…</p>`;
  const roles=await _chargerMesRolesGouv(); const estStrat=roles.includes("chef_guerre");
  const { exp, enroles } = await _chargerExpedition(fac);
  const defHtml=await _htmlDefenseConsult(fac);
  let h=`<h3>Bureau du Stratège</h3>`;
  h+=`<h4 class="gsec">Défense de la faction</h4>${defHtml}`;
  h+=`<h4 class="gsec">Expédition</h4>`;
  if(exp){
    h+=_htmlExpeditionInfo(exp, enroles);
    h+=await _htmlProtoDef(exp);
    const info=await _chargerExpedition(fac);
    if(info.enResolution) h+=`<div style="margin-top:8px"><span class="itip-gris">${info.nbParticipants} participant(s) — la résolution est <b>automatique</b> à l'heure prévue.</span></div>`;
    if(estStrat) h+=`<div style="margin-top:8px"><button class="mini danger" id="exp-suppr">Annuler l'expédition</button></div>`;
  } else if(estStrat){
    const _sel=(v,ref)=>(String(v)===String(ref)?" selected":"");
    const cibles=`<option value="protocole"${_sel("protocole",_expForm.cible)}>Le Protocole</option>`+(typeof FACTIONS!=="undefined"?FACTIONS:[]).filter(f=>f.id!==fac).map(f=>`<option value="${f.id}"${_sel(f.id,_expForm.cible)}>${f.nom}</option>`).join("");
    const objs=OBJECTIFS.map(o=>`<option value="${o.id}"${_sel(o.id,_expForm.obj)}>${o.nom}</option>`).join("");
    h+=`<div class="reg-compose"><label class="itip-gris">Cible<select id="exp-cible" class="gouv-textarea" style="padding:8px">${cibles}</select></label><label class="itip-gris" id="exp-obj-lbl">Objectif<select id="exp-obj" class="gouv-textarea" style="padding:8px">${objs}</select></label><label class="itip-gris">Échéance<select id="exp-jours" class="gouv-textarea" style="padding:8px">${[1,2,3,4,5].map(j=>`<option value="${j}"${_sel(j,_expForm.jours)}>Dans ${j} jour${j>1?"s":""}</option>`).join("")}</select></label><span class="itip-gris" id="exp-quand" style="font-size:12px"></span><textarea id="exp-desc" class="gouv-textarea" rows="2" placeholder="Courte description…">${(_expForm.desc||"").replace(/</g,"&lt;")}</textarea><button class="mini" id="exp-creer">Créer l'expédition</button></div>`;
  } else h+=`<p class="vide">Aucune expédition en cours.</p>`;
  h+=_htmlObjectifsExplication();
  if(estStrat){
    /* ⚠ v1.07 — UN SEUL CERCLE DONNE DES MERCENAIRES : les Langues-violacées.
       Avant, les cinq en donnaient (jusqu'à 15 mercenaires). Et ce n'est plus
       la réputation du Stratège qui compte, mais la MEILLEURE du gouvernement
       — Régent, Architecte, Stratège ou Ombre (RPC cercle_actif, v1.05).
       ⚠ Barème DUPLIQUÉ de mercenaires_engager() (seuils 50/70/90 → 1/2/3,
       prix 1500 × (n+1)) : changer l'un, c'est changer l'autre.
       ⚠ v3.18 (K290) — et de nova_mercenaires() (v316) : SOLDE de MERC_SOLDE ₡ par mercenaire tous les
       MERC_JOURS jours, prise dans la caisse ; non payés ou plus assez de réputation au gouvernement
       → ils partent (vérifié chaque heure). */
    const CERCLE_MERC = "langues";
    const cMerc = (typeof CERCLES!=="undefined" ? CERCLES : []).find(c=>c.id===CERCLE_MERC) || { nom:"Les Langues-violacées", ic:"👅" };
    const cMercChez = cMerc.nom.replace(/^(Les|Le|La) /, m => m.toLowerCase());   // v3.54 : « chez les Langues-violacées »
    h+=`<div id="bureau-guet"></div>`;   // v1.12 : le guet, rempli juste après (RPC)
    h+=`<h4 class="gsec">Mercenaires</h4>`;
    h+=`<p class="itip-gris" style="font-size:12px"><b>${cMerc.nom}</b> louent des bras. Dès <b>50</b> de réputation chez elles pour <b>un membre du gouvernement</b> (n'importe lequel), le Stratège peut en engager, payés par la <b>caisse</b>. Ils renforcent l'attaque ET la défense de la faction (+5 puissance chacun). Ils touchent une <b>solde de ${MERC_SOLDE} ₡ chacun tous les ${MERC_JOURS} jours</b>, prise dans la caisse : ceux qu'elle ne peut pas payer partent, comme ceux que la réputation du gouvernement ne retient plus. <b>Combien</b> : 1 à 50 de réputation, 2 à 70, 3 à 90 — c'est la meilleure réputation chez ${cMercChez} parmi le Régent, l'Architecte, le Stratège et l'Ombre qui compte ; elle se gagne par les choix de quêtes (et les défis de quête gagnés à l'Agilité). Rompable à tout moment, sans remboursement.</p>`;
    let mercs={}, mercPaye={}; try{ const { data } = await sb.from("mercenaires").select("*").eq("faction",fac); (data||[]).forEach(mm=>{ mercs[mm.cercle]=mm.nombre; mercPaye[mm.cercle]=mm.paye_jusqua||null; }); }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#9"); }
    let rp=0; try{ const { data } = await sb.rpc("cercle_actif",{ p_faction:fac, p_cercle:CERCLE_MERC }); rp=data|0; }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#9b"); }
    if(rp>=50){
      const mx=rp>=90?3:rp>=70?2:1, cur=mercs[CERCLE_MERC]||0, prix=1500*(cur+1);
      /* v3.54 : sans émoji ; « 1/1 engagé(s) » ne disait pas d'où vient le plafond → « 1 engagé sur 1 possible · réputation 50 (2 à 70) ». */
      const prochain = mx < 3 ? ` (${mx + 1} à ${mx === 1 ? 70 : 90})` : "";
      h+=`<div class="gouv-role"><span><b>${cMerc.nom}</b> <span class="itip-gris">${cur} engagé${cur>1?"s":""} sur ${mx} possible${mx>1?"s":""} · réputation ${rp}${prochain}</span></span><span class="comm-btns">${cur<mx?`<button class="mini" data-merc="${CERCLE_MERC}">Engager (${prix} ₡)</button>`:""}${cur>0?`<button class="mini danger" data-mercr="${CERCLE_MERC}">Rompre</button>`:""}</span></div>`;
      // v3.18 (K290) : la prochaine solde
      if(cur>0){ const pj=mercPaye[CERCLE_MERC];
        h+=`<p class="itip-gris" style="font-size:12px;margin:2px 0 8px">Prochaine solde : ${pj ? `le <b>${new Date(pj).toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}</b>` : "fixée dans l'heure (dans 7 jours)"}, <b>${cur*MERC_SOLDE} ₡</b> pour ${cur} mercenaire${cur>1?"s":""}.</p>`; }
    } else {
      h+=`<p class="vide">Personne au gouvernement n'a 50 de réputation chez ${cMercChez}. Ça se gagne par les choix de quêtes.</p>`;
    }
  }
  try{
    const { data:hist } = await sb.from("expeditions").select("cible,objectif,date_prevue,rapport")
      .eq("faction",fac).not("rapport","is",null).order("date_prevue",{ascending:false}).limit(1);
    if(hist && hist[0] && hist[0].rapport) h+=`<h4 class="gsec">Dernier compte rendu</h4>`+_expRapportHtml(hist[0]);
  }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#10"); }
  el.innerHTML=h;
  /* ⚠ v1.12 — ICI, ET PAS DANS `majBureau` : `#bureau-guet` appartient au corps
     du Stratège, qui n'est dessiné qu'à cette ligne. Appelé plus tôt, le
     conteneur n'existait pas encore et l'encart ne s'affichait jamais. */
  { const zg = el.querySelector("#bureau-guet"); if(zg) _rendreGuet(zg, fac); }
  const br=el.querySelector("#exp-resoudre"); if(br) br.addEventListener("click", _expResoudre);
  const bs=el.querySelector("#exp-suppr"); if(bs) bs.addEventListener("click", _expSupprimer);
  el.querySelectorAll("[data-merc]").forEach(b=>b.addEventListener("click",()=>_mercEngager(b.dataset.merc)));
  el.querySelectorAll("[data-mercr]").forEach(b=>b.addEventListener("click",()=>_mercRompre(b.dataset.mercr)));
  const bc=el.querySelector("#exp-creer"); if(bc) bc.addEventListener("click", ()=>_expCreer(el));
  const _memo=()=>{ const g=id=>el.querySelector(id);
    if(g("#exp-cible")) _expForm.cible=g("#exp-cible").value;
    if(g("#exp-obj"))   _expForm.obj=g("#exp-obj").value;
    if(g("#exp-jours")) _expForm.jours=g("#exp-jours").value;
    if(g("#exp-desc"))  _expForm.desc=g("#exp-desc").value; };
  ["#exp-cible","#exp-obj","#exp-jours"].forEach(id=>{ const n=el.querySelector(id); if(n) n.addEventListener("change",_memo); });
  const nd=el.querySelector("#exp-desc"); if(nd) nd.addEventListener("input",_memo);
  const sj=el.querySelector("#exp-jours"), zq=el.querySelector("#exp-quand");
  if(sj && zq){ const majQ=()=>{ const d=new Date(Date.now()+(parseInt(sj.value,10)||1)*86400000);
      zq.textContent="Résolution le "+d.toLocaleString("fr-FR")+" — enrôlement ouvert jusque-là."; };
    sj.addEventListener("change", majQ); majQ(); }
  const sc=el.querySelector("#exp-cible");
  if(sc){ const maj=()=>{ const l=el.querySelector("#exp-obj-lbl"); if(l) l.style.display=(sc.value==="protocole")?"none":""; };
          sc.addEventListener("change", maj); maj(); }
}
/* v3.18 (K290) — la solde des mercenaires (DUPLIQUÉE de nova_mercenaires, v316 : changer l'un, c'est changer l'autre). */
const MERC_SOLDE = 1500, MERC_JOURS = 7;
async function _mercEngager(cercle){
  const { data:res, error } = await sb.rpc("mercenaires_engager",{ p_cercle:cercle });
  if(error || !res || !res.ok){ const e=res&&res.err;
    if(e==="max") journal("Maximum de mercenaires atteint pour ce Cercle.","alerte");
    else if(e==="caisse") journal(`Caisse insuffisante (${res.prix} ₡).`,"alerte");
    else if(e==="rep") journal("Personne au gouvernement n'a 50 de réputation chez les Langues-violacées.","alerte");
    else if(e==="pas_stratege") journal("Réservé au Stratège.","alerte");
    else if(e==="pas_langues") journal("Seules les Langues-violacées louent des mercenaires.","alerte");   // v1.07
    else journal(_gouvRefus(res) || "Engagement impossible.","alerte"); return; }
  journal(`Mercenaires engagés (−${res.prix} ₡ de la caisse).`,"gain"); if(typeof majCentre==="function") majCentre();
}
async function _mercRompre(cercle){
  if(!await confirmerJoli("Rompre le contrat", "Rompre le contrat avec ces mercenaires (sans remboursement) ?", "Rompre", true)) return;
  const { data:res, error } = await sb.rpc("mercenaires_rompre",{ p_cercle:cercle });
  if(error || !res || !res.ok){ journal(_gouvRefus(res) || "Impossible.","alerte"); return; }
  journal("Contrat rompu.","alerte"); if(typeof majCentre==="function") majCentre();
}
async function _expCreer(el){
  const cible=el.querySelector("#exp-cible").value;
  const obj=(cible==="protocole")?"assaut":el.querySelector("#exp-obj").value;
  const desc=(el.querySelector("#exp-desc").value||"").trim();
  const jours=parseInt(el.querySelector("#exp-jours").value,10)||1;
  const date=new Date(Date.now()+jours*86400000).toISOString();
  const { data:res, error } = await sb.rpc("creer_expedition",{ p_cible:cible, p_objectif:obj, p_description:desc, p_date:date });
  if(error||!res||!res.ok){ const e=res&&res.err;
    if(e==="existe") journal("Une expédition est déjà en cours.","alerte");
    else if(e==="cible_prise") journal("Une autre faction prépare déjà une expédition contre cette cible. Attends qu'elle soit terminée.","alerte");   // v1.86 (v202)
    /* v1.86 (v202) — une seule expédition à la fois CONTRE une même faction : l'index
       unique partiel `expeditions_cible_active` refuse la seconde (code 23505). */
    else if(error && (error.code==="23505" || /expeditions_cible_active/.test(error.message||""))) journal("Une autre faction prépare déjà une expédition contre cette cible. Attends qu'elle soit terminée.","alerte");
    else if(e==="pas_stratege") journal("Réservé au Stratège.","alerte");
    else if(e==="cible") journal("Cible inconnue : le Protocole ou une autre faction.","alerte");                 // v3.45 (v333)
    else if(e==="echeance") journal("L'échéance d'une expédition va de 1 à 5 jours.","alerte");                // v3.45 (v333)
    else journal(_gouvRefus(res) || "Création impossible.","alerte"); return; }
  _expForm={ cible:"", obj:"", jours:"1", desc:"" };
  _pastLues.t = 0; journal("Expédition créée.","gain"); if(typeof majCentre==="function") majCentre();
}
/* v3.34 (v330, K330) — la rubrique « Dernières batailles » (faction_batailles). Vu de SA faction. Jamais la force
   des assaillants d'une attaque subie (le serveur ne la donne pas : c'est le travail de l'Ombre). */
const _BATAILLE_OBJ = { pillage:"pillage", sabotage:"sabotage", raid:"raid éclair", assaut:"assaut" };
function _batailleLigneHtml(b){
  const quand = b.quand ? new Date(b.quand).toLocaleString("fr-FR", { day:"2-digit", month:"2-digit", hour:"2-digit", minute:"2-digit" }) : "—";
  const vert = t => `<b style="color:var(--vert,#4caf50)">${t}</b>`, orange = t => `<b style="color:var(--orange,#ff8a3d)">${t}</b>`;
  const obj = _BATAILLE_OBJ[b.objectif] || "expédition";
  const n = v => (+v || 0).toLocaleString("fr-FR");
  const suites = [];
  if(+b.objets_touches) suites.push(`${b.objets_touches} objet(s) de défense touché(s)`);
  if(+b.objets_detruits) suites.push(`${b.objets_detruits} détruit(s)`);
  if(+b.absents_touches) suites.push(`terrain abîmé chez ${b.absents_touches} absent(s)`);
  if(+b.pieces) suites.push(`${b.pieces} pièce(s) récupérée(s) par les Assembleurs`);
  let titre, verdict, detail = [];
  if(b.type === "menee"){
    const contre = echapper(facNom(b.adversaire));   // v3.51 : « contre le Rhizome », « contre les Nomades »
    titre = `Notre ${b.adversaire === "protocole" ? "assaut" : obj} contre <b>${contre}</b>`;
    if(b.annulee) return `<li class="itip-gris">${quand} · ${titre} : annulée, aucun participant.</li>`;
    verdict = b.gagne ? vert("succès") : orange("échec");
    detail.push(`${b.nb_att} participant(s)${b.forteresse ? ", quai barricadé" : ""}`);   // v3.42 : plus les forces (choix de l'autrice)
    if(+b.butin) detail.push(`butin ${n(b.butin)} ₡ (dont ${n(b.part_coffre)} ₡ pour la caisse)`);
    if(+b.credits_par) detail.push(`${n(b.credits_par)} ₡ par participant`);
    if(b.fragment) detail.push(`Fragment récupéré : ${echapper(b.fragment)}`);
    if(b.gagne) detail = detail.concat(suites);
  } else if(b.type === "subie"){
    titre = `<b>${echapper(facNom(b.adversaire, "Le"))}</b> ${facPluriel(b.adversaire) ? "ont" : "a"} mené un ${obj} contre nous`;   // v3.51 : « Les Nomades ont mené »
    if(b.annulee) return `<li class="itip-gris">${quand} · ${titre} : annulé, personne n'est venu.</li>`;
    verdict = b.gagne ? vert("défense tenue") : orange("la défense a cédé");
    detail.push(`${+b.nb_def || 0} défenseur(s) présent(s)`);
    if(+b.caisse_pillee) detail.push(`caisse pillée : −${n(b.caisse_pillee)} ₡`);
    detail = detail.concat(suites);
  } else {
    titre = `Attaque du Protocole${b.puissance ? ` (${echapper(b.puissance)})` : ""}`;
    verdict = b.gagne ? vert("repoussée") : orange("la défense a cédé");
    detail.push(`${+b.nb_def || 0} défenseur(s) présent(s)`);
    if(b.fragment_perdu) detail.push(`Fragment repris : ${echapper(b.fragment_perdu)}`);
    detail = detail.concat(suites);
  }
  return `<li class="itip-gris">${quand} · ${titre} : ${verdict}${detail.length ? ` <span class="itip-gris">(${detail.join(" · ")})</span>` : ""}</li>`;
}
function _bataillesHtml(data){
  let h = `<h4 class="gsec">Dernières batailles</h4>`;
  if(!data || !data.ok) return h + `<p class="vide">Indisponible pour l'instant — réessaie dans un instant.</p>`;
  const l = Array.isArray(data.batailles) ? data.batailles : [];
  if(!l.length) return h + `<p class="vide">Aucune bataille terminée pour l'instant.</p>`;
  return h + `<ul class="gouv-batailles" style="margin:0;padding-left:18px;font-size:12px">${l.map(_batailleLigneHtml).join("")}</ul>`
           + `<p class="itip-gris" style="font-size:12px;margin-top:4px">Expéditions menées, attaques subies et attaques du Protocole. Une attaque qui se prépare contre la faction n'y figure pas : seule l'Ombre peut la découvrir.</p>`;
}
function _expRapportHtml(row){
  const r=row.rapport||{}; const barricade = r.forteresse ? " · quai barricadé" : "";   // v1.46 : jour de forteresse (v171)
  const noms={pillage:"Pillage",sabotage:"Sabotage",raid:"Raid éclair",assaut:"Assaut",protocole:"Assaut"};   // v1.44b : « Assaut contre le Protocole » (le « contre » est ajouté plus bas)
  const on=noms[r.objectif]||"Expédition";
  const quand=row.date_prevue?new Date(row.date_prevue).toLocaleString("fr-FR"):"—";
  /* v0.92 — CONTRE QUI. Le compte rendu donnait l'objectif, l'heure, le score et
     le butin, mais pas l'adversaire : deux raids de la même semaine étaient
     indiscernables. `cible` est déjà chargée par la requête de l'historique, il
     n'y avait rien à demander au serveur.
     ⚠ On passe par `_gouvFacNom()` (table FACTIONS) et JAMAIS par l'identifiant
     brut : `cultivateurs` s'affiche « Le Rhizome ». */
  const contre = (r.objectif==="protocole") ? "le Protocole"
               : (row.cible ? _gouvFacNom(row.cible) : null);
  const vs = contre ? ` contre <b>${contre}</b>` : "";
  if(r.raison==="aucun_participant") return `<p class="vide">${on}${vs} du ${quand} : <b>annulée</b>, aucun participant.</p>`;
  const verdict=r.succes?`<b style="color:var(--vert,#4caf50)">SUCCÈS</b>`:`<b style="color:var(--orange,#ff8a3d)">ÉCHEC</b>`;
  // v3.42 : les forces (« 64 vs 136 ») ne s'affichent plus (choix de l'autrice, 27/11) ; reste le nombre de participants.
  let d=`<p class="itip-gris" style="font-size:12px">${on}${vs} · ${quand} · ${verdict} <span class="itip-gris">(${r.nb_att} participant(s))${barricade}</span></p>`;
  if(r.objectif==="protocole"){
    if(r.succes){ d+=`<p class="itip-gris" style="font-size:12px">Butin : <b>${r.credits_par} ₡</b> par participant.${r.fragment_nom?` 🧩 Fragment récupéré : <b>${r.fragment_nom}</b> !`:""}</p>`; }
  } else if(r.succes){
    if(r.butin){
      const nbp = Math.max(1, r.nb_att||1);
      d+=`<p class="itip-gris" style="font-size:12px">Butin : <b>${r.butin} ₡</b> — ${r.part_coffre} au coffre, ${r.part_joueurs} partagés entre les <b>${r.nb_att} participant(s)</b>`
        + `${(r.nb_enroles!=null && r.nb_enroles>r.nb_att)?` (sur ${r.nb_enroles} enrôlés : les blessés graves et les prisonniers ne touchent rien)`:""} : <b>${Math.floor(r.part_joueurs/nbp)} ₡ chacun</b>.</p>`;
    }
    if(r.objets_touches||r.objets_detruits) d+=`<p class="itip-gris" style="font-size:12px">Défense adverse : ${r.objets_touches} objet(s) endommagé(s)${r.objets_detruits?`, <b>${r.objets_detruits} détruit(s)</b>`:""}.</p>`;
  }
  return d;
}
async function _expResoudre(){
  const { data:res, error } = await sb.rpc("resoudre_expedition");
  if(error || !res || !res.ok){ const e=res&&res.err;
    if(e==="auto_seulement") journal("La résolution est automatique à l'heure prévue.","alerte");
    else if(e==="pas_encore") journal("La date de l'expédition n'est pas encore passée.","alerte");
    else if(e==="protocole_a_venir") journal("Les attaques contre le Protocole arrivent bientôt.","alerte");
    else if(e==="objectif_a_venir") journal("Cet objectif n'est pas encore résolvable.","alerte");
    else journal("Résolution impossible.","alerte"); return; }
  const noms={pillage:"Pillage",sabotage:"Sabotage",raid:"Raid éclair",assaut:"Assaut"};
  const on=noms[res.objectif]||"Assaut";
  if(res.raison==="aucun_participant"){ journal("Personne n'a participé : l'expédition échoue.","alerte"); }
  else if(res.objectif==="protocole"){
    if(res.succes){ journal(`Assaut contre le Protocole RÉUSSI ! — ${res.credits_par} ₡ par participant. Cristaux distribués à la synchro.`,"gain"); if(res.fragment) journal(`Fragment récupéré sur le Protocole : ${res.fragment_nom} !`,"gain"); }
    else journal(`Assaut contre le Protocole ÉCHOUÉ. Le Protocole a résisté.`,"alerte");
  }
  else if(res.succes){
    if(res.objectif==="sabotage") journal(`${on} RÉUSSI ! — ${res.objets_touches} objet(s) endommagé(s)${res.objets_detruits?`, ${res.objets_detruits} détruit(s)`:""}.`,"gain");
    else journal(`${on} RÉUSSI ! — ${res.butin} ₡ (${res.part_coffre} coffre, ${res.part_joueurs} partagés)${res.objets_touches?` · ${res.objets_touches} objet(s) sabotés`:""}.`,"gain");
    // v1.18 : le terrain des absents adverses.
    if(res.absents_touches) journal(`${res.absents_touches} absent(s) de la faction adverse ont vu leur terrain abîmé (−${res.perte_integrite} % d'intégrité).`,"gain");
  }
  else{ journal(`${on} ÉCHOUÉ. La défense a tenu.`,"alerte"); }   // v3.42 : sans les forces
  if(typeof rechargerCredits==="function") await rechargerCredits();
  if(typeof syncEffetsCombat==="function") await syncEffetsCombat();
  if(typeof syncPrison==="function") await syncPrison();
  if(typeof afficher==="function") afficher();
  if(typeof majCentre==="function") majCentre();
}
/* v2.47 — un duel ne s'écrit plus trois fois. On lit les comptes rendus AVANT d'appliquer l'XP :
   · « Duel contre X : victoire. +N XP. » (serveur) dit déjà l'XP → pas de ligne « Expérience de campagne »
     pour ces N XP-là (`_xpDejaDit`) ;
   · le duel que le joueur vient d'accepter (`_duelLocal`, arene.js) : son compte rendu serveur est retiré,
     et son XP rendue à arene.js, qui écrit une seule phrase. */
let _xpDejaDit = 0;
var _duelLocal = (typeof _duelLocal !== "undefined") ? _duelLocal : null;
/* v3.36 (K332, A) — le serveur écrit « ⚔️ Duel contre … » : le pictogramme de tête faisait rater ces deux recherches
   (celui qui acceptait un duel lisait deux lignes). On l'ignore. (B, pour plus tard : le serveur n'écrit plus de
   pictogramme — FEUILLE_DE_ROUTE.) */
function _sansPicto(t){ return String(t || "").replace(/^[^\p{L}\p{N}{]+/u, ""); }
function _xpDuDuel(texte){ const m = /^Duel contre .*?\+(\d+) XP/.exec(_sansPicto(texte)); return m ? +m[1] : 0; }
/* Le duel que le joueur vient d'accepter (`_duelLocal`, arene.js) : son compte rendu serveur est retiré, son XP rendue à
   arene.js, qui écrit une seule phrase. v3.36 : aussi sur le chemin de la veille (`_evenementsAppliquer`), qui peut lire le
   compte rendu avant syncEffetsCombat ; `max` et non `+=` : la veille a pu déjà rendre l'XP par les effets. */
function _taireDuelLocal(evs){
  if(!Array.isArray(evs) || !_duelLocal || !_duelLocal.adv) return evs;
  const debut = `Duel contre ${_duelLocal.adv} :`;
  return evs.filter(ev => { const t = _sansPicto(ev && ev.texte);
    if(t.startsWith(debut)){ _duelLocal.xp = Math.max(_duelLocal.xp || 0, _xpDuDuel(t)); return false; } return true; });
}
async function syncEffetsCombat(){
  if(typeof SERVEUR_DISPO==="undefined" || !SERVEUR_DISPO) return;
  let data = null, evs = null;
  try{ ({ data } = await sb.rpc("consommer_effets")); }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#12"); }
  // Comptes rendus déposés par le serveur (expéditions résolues hors ligne, duels).
  const releve = _evReleveNum();   // v3.50 (K370 A)
  try{ ({ data:evs } = await _rpcEvenements()); }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#13"); }
  if(Array.isArray(evs)){
    _xpDejaDit = evs.reduce((s, ev) => s + _xpDuDuel(ev && ev.texte), 0);
    /* v3.60 — PLUS DE `_taireDuelLocal` ICI. Depuis la v3.50 (K370), une nouvelle n'est effacée au serveur qu'une fois
       notée comme reçue (etat.evVus, par _evFiltrer). Le compte rendu du duel qu'on vient d'accepter était retiré ICI,
       AVANT _evFiltrer : jamais noté comme reçu, le serveur le renvoyait à la relève suivante (la veille, une minute
       plus tard), quand `_duelLocal` était déjà effacé — et il s'écrivait : « Duel contre X : victoire. +6 XP. » en plus
       de « Victoire contre X. +6 XP. » (l'autrice, 06/12). _evenementsAppliquer, juste en dessous, fait les deux dans
       le bon ordre : noter comme reçu, PUIS taire le duel (et rendre son XP à arene.js). */
  }
  try{ await _effetsAppliquer(data); }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#12"); }
  finally{ _xpDejaDit = 0; }
  try{ await _evenementsAppliquer(evs, releve); }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#13"); }
}
/* v2.09 — ce que syncEffetsCombat faisait des effets et du journal serveur, inchangé, sorti en deux
   fonctions pour que la veille (veille.js) l'applique de la même façon. */
async function _effetsAppliquer(data){
  _journalServeur++; try{ return await _effetsAppliquerFond(data); } finally { _journalServeur--; }   // v2.21c (K138) : ce sont des nouvelles du serveur
}
async function _effetsAppliquerFond(data){
    if(data && data.xp){
      /* ⚠⚠ v0.94 — NE PLUS APPELER gagnerXp() ICI. `consommer_effets()` crédite
         désormais `profils.xp` dans la MÊME transaction que la suppression de
         la ligne : l'XP est déjà en base quand cette réponse arrive. La
         rajouter la compterait deux fois. On adopte le total annoncé.
         Repli `gagnerXp` : serveur pas encore à jour (xp_total absent). */
      if(typeof data.xp_total === "number" && typeof adopterXpTotal==="function") adopterXpTotal(data.xp_total);
      else if(typeof gagnerXp==="function") gagnerXp(data.xp);
      /* v1.05 — dans l'onglet COMBAT du journal, et plus dans Système : cette
         ligne arrivait seule, loin du compte rendu de l'expédition (déposé par
         le serveur en catégorie « combat »). Un testeur ne voyait donc que
         « +5 XP », sans savoir qui avait été attaqué ni qui avait gagné. */
      /* v2.47 — tue si un compte rendu de duel dit déjà exactement cette XP (voir syncEffetsCombat). */
      const dejaDit = _xpDejaDit > 0 && _xpDejaDit === data.xp;
      if(_duelLocal && !dejaDit && !_duelLocal.xp) _duelLocal.xp = data.xp;   // le duel que le joueur vient d'accepter : son XP va dans SA ligne
      /* v3.34 (v330, K329) — plus de ligne « Expérience de campagne » : chaque compte rendu dit désormais l'XP gagnée
         (expédition, défense, Protocole, duel). Une testeuse lisait « +46 XP » sans savoir d'où il venait (ses trois
         duels, déjà annoncés : la veille, qui relit le serveur chaque minute, ne taisait pas le doublon). */
      // L'XP est en base ; ce qui doit être écrit ici, ce sont les POINTS
      // crédités par la montée de niveau, qui vivent dans donnees.
      if(typeof sauverMaintenant==="function") await sauverMaintenant();
    }
    if(data && data.energie){
      // data.energie est NÉGATIF (coût). L'appliquer en local ne servait à rien :
      // le serveur détient l'énergie et écrasait au premier appel suivant.
      if(data.energie < 0) await agirServeur({ cout: -data.energie, motif:"campagne" });
      /* ⚠ v0.89 — plus de ligne « Effort de campagne » : le compte rendu de
         bataille (table `evenements`, écrit par resoudre_expedition_auto)
         annonce DÉJÀ la perte d'énergie. Le joueur la lisait deux ou trois
         fois de suite. Le débit, lui, a bien lieu ci-dessus. */
      if(typeof sauvegarder==="function") sauvegarder();
    }
    /* v2.92 (v294, K266, anti-triche) — les séquelles sont appliquées PAR LE SERVEUR (`consommer_effets`) : il
       renvoie `sante_appliquee` / `moral_appliquee`, les jauges et `mort` (`sante` et `moral` valent 0, pour que
       les anciens onglets ne les réappliquent pas). Avant : agir() avec les valeurs annoncées ici. */
    const dS = data ? (data.sante_appliquee|0) : 0, dM = data ? (data.moral_appliquee|0) : 0;
    if(data && data.jauges){ if(!etat.jauges) etat.jauges = { ...nouvelEtat().jauges };   // v0.95 : les défauts ont UNE source (etat.js)
      ["o2","sante","moral"].forEach(g => { if(typeof data.jauges[g] === "number") etat.jauges[g] = data.jauges[g]; }); }
    if(dS || dM){
      if(typeof sauvegarder==="function") sauvegarder();
      if(typeof afficher==="function") afficher();
      const parts=[]; if(dS) parts.push(`${dS>0?"+":""}${dS} santé`); if(dM) parts.push(`${dM>0?"+":""}${dM} moral`);
      journal("Séquelles de bataille : "+parts.join(", ")+".", (dS<0||dM<0)?"alerte":"gain");
    }
    if(data && data.mort && typeof ouvrirCouloirMort === "function") ouvrirCouloirMort();
    /* v2.89 (v291, anti-triche) — les cristaux du butin sont mis au sac PAR LE SERVEUR (`consommer_effets`) :
       il renvoie `cristaux_recus` / `cristaux_perdus` et l'état du sac (`cristaux` vaut désormais 0, pour que
       les anciens onglets ne les ajoutent pas une seconde fois). Avant : agir() avec le nombre annoncé ici. */
    if(data && data.etat && typeof _appliquerEtatStocks==="function") _appliquerEtatStocks(data.etat);
    if(data && (data.cristaux_recus|0) > 0){ journal(`Butin du Protocole : +${data.cristaux_recus} Cristal de Nyx !`,"gain"); if(typeof afficher==="function") afficher(); }
    if(data && (data.cristaux_perdus|0) > 0) journal(`${data.cristaux_perdus} Cristal de Nyx perdu (sac plein).`,"alerte");
}
/* v3.50 (v339, K370 A) — LES NOUVELLES AVEC ACCUSÉ DE RÉCEPTION.
   Avant : `consommer_evenements` EFFAÇAIT en lisant. Si la page ne les enregistrait pas — réponse perdue en route
   (tablette en veille, réseau), ou onglet périmé dont la sauvegarde est refusée (conflit) mais qui relevait encore les
   nouvelles chaque minute —, elles étaient perdues : le rapport d'expédition de Vortex (29/11), lu par la veille et
   jamais retrouvé dans son journal.
   Désormais (p_suivi), le serveur n'efface que les nouvelles que la dernière sauvegarde ACCEPTÉE déclare reçues :
   `etat.evVus`, la liste de leurs numéros (`num`), sauvegardée avec le journal. La page :
     · n'écrit au journal que les nouvelles dont le numéro n'est pas dans etat.evVus (une nouvelle revient à chaque
       relève tant que la sauvegarde ne l'a pas : on ne l'écrit qu'une fois) ;
     · ne traite que la relève la plus récente : une réponse lancée AVANT une autre déjà traitée arrive en retard, et
       tout ce qu'elle porte a été vu dans la plus récente (ou effacé, donc déjà au journal) — on l'écarte ;
     · oublie un numéro dès qu'une relève ne le renvoie plus : le serveur l'a effacé.
   ⚠ Un ancien onglet (?v=452) efface encore tout en lisant : recharger les vieux onglets.
   ⚠ Serveur pas encore en v339 (fonction à un argument inconnue) : appels d'avant pour la session ; sans `num`, les
     nouvelles passent comme avant. */
const EV_VUS_MAX = 500;
let _evReleve = 0;               // numéro de chaque relève lancée (veille, syncEffetsCombat)
let _evTraitee = 0;              // la relève la plus récente déjà traitée
let _evSuiviHS = false;
function _evReleveNum(){ return ++_evReleve; }
function _evSuiviActif(){ return !_evSuiviHS; }
function _fnManque(err){
  const t = String((err && (err.message || err.hint)) || "");
  return !!err && (err.code === "PGRST202" || /could not find the function|function .* does not exist/i.test(t));
}
async function _rpcEvenements(){
  if(!_evSuiviHS){
    const r = await sb.rpc("consommer_evenements", { p_suivi:true });
    if(!(r && r.error && _fnManque(r.error))) return r;
    _evSuiviHS = true;
  }
  return sb.rpc("consommer_evenements");
}
/* Garde les numéros vus (`liste`) qui reviennent encore dans la réponse ; renvoie { neufs, liste, change }. Commun aux
   nouvelles (etat.evVus) et aux dons de PA (aptitudes.donsVus, aptitudes.js). */
function _accuseTrier(elems, liste, num){
  const avant = Array.isArray(liste) ? liste.filter(x => Number.isSafeInteger(x) && x > 0) : [];
  const vus = new Set(avant), recus = new Set(), neufs = [];
  for(const el of elems){
    const id = el ? Number(num(el)) : NaN;
    if(!Number.isSafeInteger(id) || id <= 0){ neufs.push(el); continue; }   // serveur d'avant v339 : pas de numéro
    recus.add(id);
    if(vus.has(id)) continue;                                                 // déjà reçu
    vus.add(id); neufs.push(el);
  }
  const garde = [...vus].filter(id => recus.has(id)).sort((x, y) => x - y).slice(-EV_VUS_MAX);
  const change = garde.length !== avant.length || garde.some((x, i) => x !== avant[i]);
  return { neufs, liste:garde, change };
}
function _evFiltrer(evs, releve){
  if(!Array.isArray(evs) || !etat) return evs;
  if(releve){ if(releve < _evTraitee) return []; _evTraitee = releve; }   // réponse en retard : déjà vue dans une plus récente
  const r = _accuseTrier(evs, etat.evVus, ev => ev.num);
  etat.evVus = r.liste;
  if(r.change && !r.neufs.length && typeof sauvegarder === "function") sauvegarder();   // s'il y a du neuf, la sauvegarde suit le journal
  return r.neufs;
}
async function _evenementsAppliquer(evs, releve){
  evs = _evFiltrer(evs, releve);   // v3.50 (K370 A) : seulement ce qui n'est pas déjà au journal
  evs = _taireDuelLocal(evs);   // v3.36 (K332) : idem pour la veille
  _journalServeur++; try{ return await _evenementsAppliquerFond(evs); } finally { _journalServeur--; }   // v2.21c (K138)
}
/* v3.35 (K331) — les comptes rendus de bataille ont leur couleur (violet clair) dans le journal : expéditions
   (participants, membres restés en arrière, faction visée), attaques du Protocole, duels de l'Arène. Le serveur
   les dépose tous en catégorie `combat`, comme les pertes personnelles (« Pendant ton absence… », terrain abîmé),
   qui restent en rouge : on les reconnaît donc à leur forme, sur le texte BRUT (marqueurs {fac:…} / {obj:…}). */
const _BATAILLE_MOTIFS = [
  /^\{obj:[^}]+\} contre \{fac:[^}]+\} : /,                              // participants d'une expédition
  /^Notre \{obj:[^}]+\} contre \{fac:[^}]+\} a /,                         // membres restés en arrière
  /^\{fac:[^}]+\} a (?:mené|tenté) un \{obj:[^}]+\} contre notre faction/, // faction visée
  /^Expédition contre .+ annulée/,
  /^Le Stratège a annulé l'expédition/,
  /^Assaut (?:victorieux contre|repoussé par) le Protocole/,
  /^Notre assaut contre le Protocole/,
  /^LE PROTOCOLE A FRAPPÉ/,
  /^Attaque du Protocole REPOUSSÉE/,
  /^Duel contre /,
  / te défie à l'arène/,
  / a décliné ton défi à l'arène/
];
function _estBataille(t){
  const s = _sansPicto(t);   // le serveur fait précéder les duels d'un pictogramme
  return _BATAILLE_MOTIFS.some(r => r.test(s));
}
/* v3.50 (K368 A) — les batailles de la FACTION (expéditions menées ou subies, contre une faction ou le Protocole, attaques
   du Protocole contre la cité) vont dans l'onglet « Faction » du journal ; les duels de l'Arène restent dans « Combats ».
   Avant : le serveur les dépose en `combat`, et une testeuse cherchait son compte rendu d'expédition dans « Faction ». */
const _DUEL_MOTIFS = [/^Duel contre /, / te défie à l'arène/, / a décliné ton défi à l'arène/];
function _estBatailleFaction(t){
  const s = _sansPicto(t);
  return _estBataille(s) && !_DUEL_MOTIFS.some(r => r.test(s));
}
/* v3.37 (K333 A, K334 A) — le ton de chaque nouvelle du serveur. Avant : `combat`/`alerte` en rouge, `economie` en
   bleu, TOUT le reste en jaune brillant (gain, quete, poste, social, voyage, couple, agri, faction). Désormais :
   jaune brillant (`annonce`) = un événement apparaît ; vert (`message`) = quelqu'un s'adresse à toi ; rouge = une
   perte ; bleu (`gain`) = le reste. Relevé des 117 textes du serveur (27/11). Textes BRUTS, pictogramme de tête ignoré. */
const _ANNONCE_MOTIFS = [
  /^Des débris ont été vus tomber sur /,
  /^(?:\[?TEST\] )?Une mission a surgi/,   // « [TEST] » : le crochet tombe avec le pictogramme (_sansPicto)
  /^Un pli sans signature/
];
const _MESSAGE_MOTIFS = [
  /^Message de /,
  / a écrit sur ton mur/,
  / t'a envoyé .+ à La Poste/,
  / t'a laissé un cadeau à La Poste/,
  / t'invite dans son groupe/,
  / t'a fait passer un mot/,
  / te demande en mariage/,
  /^Une lettre de .+ est arrivée/
];
const _PERTE_MOTIFS = [
  /^Ta pique du Fléau s'est effritée/, /^Ton éclat de lentille s'est terni/, /^La pupille du Fléau s'est éteinte/,
  /^Ton (?:régulateur|module) d'AREPO s'est usé/, /^Un module de ton vaisseau s'est usé/,
  /^Ta Mousse-amie a fané/,
  /mercenaire\(s\) (?:non payé\(s\) )?ont quitté la faction/
];
function _tonServeur(texte, cat){
  const s = _sansPicto(texte);
  if(_estBataille(s)) return "bataille";
  if(_ANNONCE_MOTIFS.some(r => r.test(s))) return "annonce";
  if(/ te salue après votre duel/.test(s)) return "message";   // v3.84 (K385) : quelqu'un s'adresse à toi → vert, même en « combat »
  if(cat === "combat" || cat === "alerte" || cat === "couple") return "alerte";   // couple : le sort des enfants au divorce, au veuvage
  if(_PERTE_MOTIFS.some(r => r.test(s))) return "alerte";
  if(_MESSAGE_MOTIFS.some(r => r.test(s))) return "message";
  return "gain";
}
async function _evenementsAppliquerFond(evs){
    /* v3.80 — « X a écrit sur ton mur » : le mur se recharge tout de suite (s'il est affiché ; sinon à l'ouverture de l'onglet).
       Avant, il fallait recharger la page (retour d'un joueur, 13/12). Lu sur le texte BRUT, avant rendreLibelles. */
    const _murNeuf = Array.isArray(evs) && evs.some(e => e && / a écrit sur ton mur/.test(String(e.texte || "")));
    if(_murNeuf && typeof majMur === "function") setTimeout(majMur, 0);
    if(Array.isArray(evs) && evs.length){
      /* v0.63 — tout arrivait en rouge « alerte », y compris « colis reçu » ou
         « ta vente est partie ». Le ton suit la catégorie déposée par le serveur. */
      evs.forEach(ev=>{ if(!ev || !ev.texte) return;
        const cat = ev.cat || "combat";
        const brut = ev.texte;   // v3.50 : le texte avant rendreLibelles (les motifs lisent les marqueurs {fac:…} / {obj:…})
        const ton = _tonServeur(ev.texte, cat);   // v3.35 (K331), v3.37 (K333, K334) : AVANT rendreLibelles, qui remplace les marqueurs
        // v0.92 : le serveur dépose `{fac:id}`, les libellés vivent dans FACTIONS.
        if(typeof rendreLibelles==="function") ev.texte = rendreLibelles(ev.texte);
        // v0.69 : la Poste a son propre onglet ; « economie » s'appelle « eco » côté client.
        let onglet = { alerte:"combat", economie:"eco" }[cat] || cat;
        /* v1.36f — le serveur ne connaît que quelques catégories (combat,
           alerte, gain, economie, poste…) : un message `alerte` finissait
           TOUJOURS dans « Combats » (retour de l'autrice : la capture d'un
           voleur par un chasseur de primes). Le tri automatique du journal
           reprend la main pour les vols/traques et le couple, et pour toute
           catégorie que le journal ne connaît pas (ex. `gain`). */
        if(typeof _categoriser==="function"){
          const auto = _categoriser(ev.texte);
          const connu = (typeof JOURNAL_CATS!=="undefined") && JOURNAL_CATS.some(c=>c.id===onglet);
          /* v1.36u — les catégories GÉNÉRIQUES du serveur (`alerte`, `gain`,
             `info`) ne disent pas de quoi parle le message : le tri automatique
             décide dès qu'il reconnaît le sujet (ex. une plante fanée → Agri.,
             retour de l'autrice). Une catégorie précise (`combat`, `poste`…)
             est gardée, sauf pour les vols/traques et le couple. */
          const generique = ["alerte","gain","info"].includes(cat);
          /* v2.68 — un message de mission (cat `quete`) reste dans « Quêtes » : « sondes », « hacker »
             l'envoyaient dans Vols/hacks (retour de l'autrice). */
          if(cat !== "quete" && (auto==="vol" || auto==="couple" || !connu || (generique && auto!=="systeme"))) onglet = auto;
        }
        if(ton === "bataille" && _estBatailleFaction(brut)) onglet = "faction";   // v3.50 (K368 A)
        // v0.91 : le serveur n'écrit que des identifiants, on les rend lisibles ici.
        // v0.94b : `quand` = l'heure réelle du fait (`evenements.cree_le`),
        // et non celle de cette lecture. Repli sur maintenant si le serveur
        // n'est pas encore à jour.
        /* (v3.51 → v3.55 : un récit d'expédition s'ajoutait ici ; retiré en v3.56 à la demande de l'autrice — « faire simple ».) */
        const q = ev.quand ? new Date(ev.quand).getTime() : null;
        journal((typeof joliserItems==="function") ? joliserItems(ev.texte) : ev.texte, ton, onglet,
                (q && isFinite(q)) ? q : null); });
      /* ⚠ v3.50 (K370 A) — le serveur ne les efface plus qu'une fois cette sauvegarde acceptée (etat.evVus, posé par
         _evFiltrer avant le journal) : la sauvegarde immédiate reste utile, elle fait partir la liste plus tôt.
         ⚠ v0.94 — `consommer_evenements` EFFACE côté serveur : ces lignes
         n'existent plus que dans `donnees`. Un `sauvegarder()` différé de 2,5 s
         suffisait à les perdre si l'onglet se fermait — c'est ce qui a fait
         disparaître les comptes rendus de duel d'un testeur, alors que
         l'historique de l'arène, lui, est une table serveur et a survécu. */
      if(typeof sauverMaintenant==="function") await sauverMaintenant();
      else if(typeof sauvegarder==="function") sauvegarder();
      // v1.61 — un message de mission (cat `quete`) : on relit les missions.
      if(evs.some(ev=>ev && ev.cat==="quete") && typeof missionsCharger==="function"){
        await missionsCharger();
        if(typeof missionsRedessiner==="function") missionsRedessiner();
      }
    }
}
async function _expSupprimer(){
  if(!await confirmerJoli("Annuler l'expédition", "Annuler l'expédition en cours ?", "Annuler l'expédition", true)) return;
  const { data:res, error } = await sb.rpc("supprimer_expedition");
  if(error||!res||!res.ok){ journal(_gouvRefus(res) || "Impossible.","alerte"); return; }
  _pastLues.t = 0; journal("Expédition annulée.","alerte"); if(typeof majCentre==="function") majCentre();
}

async function _rendreBureauRegent(el, fac){
  el.innerHTML = `<p class="vide">Chargement…</p>`;
  let annonce=""; try{ const { data } = await sb.from("annonce_faction").select("texte").eq("faction",fac).maybeSingle(); if(data) annonce=data.texte||""; }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#14"); }
  let msgs=[]; try{ await sb.rpc("regent_purge"); const { data } = await sb.from("regent_messages").select("*").order("cree_le",{ascending:false}).limit(50); msgs=data||[]; }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#15"); }
  const facOpts=(typeof FACTIONS!=="undefined"?FACTIONS:[]).filter(f=>f.id!==fac).map(f=>`<option value="${f.id}">🔒 Privé — régence ${facNom(f.id, "de")}</option>`).join("");
  const facLib=id=>((typeof FACTIONS!=="undefined"?FACTIONS:[]).find(x=>x.id===id)||{}).nom||id;
  let h=`<h3>Bureau du Régent</h3><div id="reg-plaintes"></div>`;   // v1.23 : plaintes (traque.js)
  h+=`<div id="reg-drones"></div>`;   // v1.66 : drones de surveillance (C15, C21), entre les plaintes et les annonces
  h+=`<div id="reg-nouveaux"></div>`;   // v1.49 : nouveaux arrivants (regent_nouveaux, v175), rempli juste après
  h+=`<h4 class="gsec">Annonce officielle (vue par tes membres)</h4>`;
  h+=`<div class="mur-outils" id="reg-ann-outils"></div><textarea id="reg-annonce" class="gouv-textarea" rows="3" maxlength="2000" placeholder="Message à ta faction…">${((_regForm.annonce!=null?_regForm.annonce:(annonce||""))).replace(/</g,"&lt;")}</textarea><div><button class="mini" id="reg-ann-pub">Publier l'annonce</button></div>`;
  h+=`<div id="reg-epingles"></div>`;   // v1.50 : transmissions épinglées (rempli juste après)
  h+=`<h4 class="gsec">Messagerie entre Régents</h4>`;
  h+=`<div class="reg-compose"><select id="reg-dest" class="gouv-textarea" style="padding:8px"><option value="">📣 Comm à TOUS les Régents (les 5 factions la voient)</option>${facOpts}</select><p class="itip-gris" style="margin:2px 0 6px;font-size:12px">Choisir une faction = message <b>privé</b> : seule sa régence le lit, et il reste dans ton historique. Ton nom est joint dans les deux cas.</p><textarea id="reg-msg" class="gouv-textarea" rows="2" placeholder="Ton message aux Régents…">${(_regForm.msg||"").replace(/</g,"&lt;")}</textarea><button class="mini" id="reg-envoyer">Envoyer</button></div>`;
  if(!msgs.length) h+=`<p class="vide">Aucun message pour l'instant.</p>`;
  /* v0.62 — un message privé ne se distinguait pas d'une comm à tous les
     Régents, et l'expéditeur ne voyait pas ses propres envois. On affiche
     l'émetteur nommé, le sens (reçu / envoyé) et un bandeau « PRIVÉ ». */
  else h+=msgs.map(m=>{
    const prive=!!m.a_faction, envoye=(m.de_faction===fac);
    const corps=(typeof _formatMur==="function")?_formatMur(m.texte):(m.texte||"").replace(/</g,"&lt;");
    const qui=m.auteur_nom ? `${echapper(m.auteur_nom)} <span class="itip-gris">(${facLib(m.de_faction)})</span>` : facLib(m.de_faction);
    const etiq=prive
      ? `<span class="reg-prive">🔒 PRIVÉ ${envoye?("→ "+facLib(m.a_faction)):"— pour ta régence seule"}</span>`
      : `<span class="reg-tous">📣 à tous les Régents</span>`;
    return `<div class="poste-ligne${envoye?" reg-envoye":""}"><span class="poste-txt"><b>${qui}</b> ${etiq} <span class="itip-gris">· ${(typeof _dateHeure==="function")?_dateHeure(m.cree_le):""}${envoye?" · envoyé par ta régence":""}</span><br>${corps}</span></div>`;
  }).join("");
  el.innerHTML=h;
  if(typeof rendrePlaintesRegent==="function") rendrePlaintesRegent(el.querySelector("#reg-plaintes"));   // v1.23, sans await
  _rendreNouveaux(el.querySelector("#reg-nouveaux"));                                                         // v1.49, sans await
  _rendreDronesRegent(el.querySelector("#reg-drones"));                                                       // v1.66, sans await
  _rendreEpingles(el.querySelector("#reg-epingles"));                                                         // v1.50, sans await
  if(typeof _remplirBarreMur==="function"){ _remplirBarreMur("#reg-ann-outils"); if(typeof _brancherOutilsMur==="function") _brancherOutilsMur("#reg-annonce","#reg-ann-outils"); }
  _brouillon(el, "#reg-annonce", "annonce", _regForm, "input");
  _brouillon(el, "#reg-dest", "dest", _regForm, "change");
  _brouillon(el, "#reg-msg", "msg", _regForm, "input");
  el.querySelector("#reg-ann-pub").addEventListener("click", async()=>{
    _regForm.annonce=null;
    if(refusPrison("publier une annonce")) return;
    const t=(el.querySelector("#reg-annonce").value||"").trim();
    const { data:res, error } = await sb.rpc("publier_annonce",{ p_texte:t });
    if(error || !res || !res.ok){ journal(res && res.err==="trop_long" ? "2 000 caractères au plus." : (_gouvRefus(res) || "Publication impossible."),"alerte"); return; }
    journal("Annonce publiée pour ta faction.","gain");
  });
  el.querySelector("#reg-envoyer").addEventListener("click", async()=>{
    const dest=el.querySelector("#reg-dest").value; const t=(el.querySelector("#reg-msg").value||"").trim(); if(!t) return;
    _regForm.msg="";
    const { data:res, error } = await sb.rpc("regent_envoyer",{ p_a_faction:dest, p_texte:t });
    if(error || !res || !res.ok){ journal("Envoi impossible.","alerte"); return; }
    journal(dest ? `Message privé envoyé à la régence ${facNom(dest, "de")}.` : "Comm envoyée à tous les Régents.","gain");
    if(typeof majCentre==="function") majCentre();
  });
}
/* Légende détaillée des objets de défense (v0.59). Les valeurs viennent de
   resoudre_expedition_auto (bouclier ×2,5, présence ≥ 3, riposte 5 %/pt, prison
   6 h) et de espionnage.js (_espF1/_espF2) : à tenir à jour si ces règles changent. */
function _legendeDefense(ouvert){
  return `<details class="leg-def"${ouvert?" open":""}><summary>ℹ️ Comprendre la défense : 🛡️ ⚔️ 👁️ ✦</summary><dl>
    <dt>🛡️ Défense</dt><dd>C'est le <b>bouclier</b> de la faction : la somme des points de défense des objets mis en défense dans la réserve. Chaque point <b>ajoute 2,5 à la force que les assaillants doivent battre</b> — il ne sert qu'en défense, jamais quand c'est ta faction qui attaque. Il compte à plein avec <b>au moins 3 défenseurs présents</b> en ville, à moitié moins en dessous, et <b>pas du tout si personne n'est là</b> : un bouclier ne tient pas tout seul. +1 point si ta faction détient le Fragment de Rempart. <b>Être là pour défendre rapporte de la réputation de faction</b> : +1 toutes les 5 défenses, qu'elle tienne ou non.</dd>
    <dt>⚔️ Riposte</dt><dd>Quand un <b>Assaut</b> ennemi échoue, chaque point donne <b>5 %</b> de chance (50 % au plus) d'envoyer chaque assaillant <b>6 h en prison</b>. +1 avec le fragment de la Riposte.</dd>
    <dt>👁️ Détection</dt><dd>Complique les mini-jeux de l'<b>Ombre</b> adverse qui espionne ou cible ta faction : 0 à 2 facile, 3 à 5 moyen, 6 et plus difficile. Le contre-espionnage ajoute +3. Elle cache aussi vos objets de défense au <b>Protocole</b> : un tous les 3 points, le plus solide d'abord.</dd>
    <dt>✦ Signature</dt><dd>Objet propre à ta faction : les autres factions ne peuvent pas le fabriquer.</dd>
    <dt>Cases</dt><dd><b>4 cases</b> de défense, un objet par type. Seuls les objets <b>placés</b> comptent ; ceux du coffre attendent. À la fabrication, l'objet va en défense s'il reste une case, sinon au coffre.</dd>
    <dt>Usure</dt><dd>Chaque objet expire au bout de sa durée. Un <b>Sabotage</b> ou un <b>Assaut</b> ennemi réussi ronge cette durée, jusqu'à détruire l'objet.</dd>
  </dl></details>`;
}
/* v1.10 — ENCART « CERCLES DE LA FACTION », dans chaque bureau.
   Les cinq avantages ne se voyaient que dans leurs effets : personne au
   gouvernement ne savait ce que sa faction avait gagné. La porte d'entrée est
   `cercle_actif(faction, cercle)` : le meilleur score AU GOUVERNEMENT, 0 s'il
   est sous 50. Les paliers 50/70/90 ne jouent que pour les mercenaires.
   ⚠ Les textes ci-dessous DÉCRIVENT des règles serveur (BACKEND_PLAN §23 à §26).
   Changer une règle, c'est changer la phrase. */
const CERCLE_EFFETS = {
  langues:     "Le Stratège peut engager des mercenaires (1 à 50, 2 à 70, 3 à 90), payés par la caisse, puis une solde de 1 500 ₡ chacun tous les 7 jours. +5 en attaque et en défense chacun.",
  assembleurs: "Quand notre défense est abîmée, le coffre récupère 1 pièce, parfois 2, dans les débris.",
  veilleurs:   "Si l'Ombre rate son hack du Protocole, elle a un second essai le même jour.",
  eclats:      "La caisse touche 25 % de plus sur chaque taxe du marché — sans que le vendeur paie davantage.",
  racines:     "Tous nos membres regagnent +1 % d'énergie toutes les 2 h, tant qu'ils restent dans notre cercle."
};
/* v1.12 — LE GUET DU STRATÈGE. Les patrouilles ne frappent pas pareil à toute
   heure : six segments de 4 h, tirés chaque jour. Le Stratège paie 300 ₡ à la
   caisse pour relever le programme du jour ET du lendemain.
   ⚠ Visible du GOUVERNEMENT SEUL : c'est au Régent de le transmettre (comm de
   faction). Un simple membre ne voit rien, même en fouillant la page.
   ⚠ Le paiement vaut pour la journée entière : payer le matin révèle beaucoup
   plus que payer le soir. C'est l'arbitrage du Stratège. */
const GUET_SEG = ["00h-04h","04h-08h","08h-12h","12h-16h","16h-20h","20h-24h"];
const GUET_MOT = { calme:"calme", ordinaire:"ordinaire", dense:"DENSE" };
async function _rendreGuet(zone, fac){
  if(!zone) return;
  let d = null;
  let err = null;
  try{ const r = await sb.rpc("guet_lire"); d = r.data; err = r.error; }
  catch(e){ err = e; if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#guet"); }
  /* Si la RPC n'existe pas encore (SQL v112 pas passé), on le DIT au staff
     plutôt que de laisser un trou silencieux dans la page. */
  if(err && !d){ zone.innerHTML = `<p class="itip-gris" style="font-size:12px">Le guet est indisponible pour le moment.</p>`; return; }
  if(!d || !d.ok || !d.gouvernement){ zone.innerHTML = ""; return; }
  let h = `<h4 class="gsec">Guet — horaires de patrouille</h4>`;
  if(!d.paye){
    h += `<p class="itip-gris" style="font-size:12px">Les patrouilles ne sortent pas autant à toute heure. Poste un guetteur et tu sauras <b>quand elles seront denses</b> aujourd'hui et demain. Un relevé par jour, payé par la caisse.</p>
      <div class="actions"><button class="mini" id="guet-payer">Poster un guetteur (${d.prix||300} ₡)</button></div>`;
  } else {
    const auj = (typeof jourDeJeu==="function") ? jourDeJeu() : null;
    const par = {};
    (d.horaires||[]).forEach(o=>{ (par[o.jour] = par[o.jour] || [])[o.segment] = o.intensite; });
    h += Object.keys(par).sort().map(j=>{
      const cases = GUET_SEG.map((lbl,i)=>{
        const it = par[j][i] || "ordinaire";
        const c = it==="dense" ? "var(--coral,#ff6b6b)" : (it==="calme" ? "#6fd08a" : "var(--sourdine)");
        return `<div style="flex:1 1 90px; min-width:0"><div class="itip-gris" style="font-size:11px">${lbl}</div><b style="color:${c}">${GUET_MOT[it]||it}</b></div>`;
      }).join("");
      return `<p style="margin:8px 0 2px"><b>${j===auj?"Aujourd'hui":"Demain"}</b> <span class="itip-gris">${j}</span></p>
        <div style="display:flex; flex-wrap:wrap; gap:6px 10px">${cases}</div>`;
    }).join("");
    h += `<p class="itip-gris" style="font-size:12px; margin-top:8px">Le gouvernement est seul à le savoir. Au <b>Régent</b> de prévenir la faction s'il le juge utile.</p>`;
  }
  zone.innerHTML = h;
  const b = zone.querySelector("#guet-payer");
  if(b) b.addEventListener("click", async ()=>{
    b.disabled = true;
    let r = null; try{ r = (await sb.rpc("guet_payer")).data; }catch(e){}
    if(!r || !r.ok){
      const e = r && r.err;
      journal(e==="caisse" ? `La caisse n'a pas les ${r.prix} ₡.` :
              e==="deja_paye" ? "Un guetteur est déjà posté aujourd'hui." :
              e==="pas_stratege" ? "Réservé au Stratège." : (_gouvRefus(r) || "Impossible pour l'instant."), "alerte");
      b.disabled = false; return;
    }
    journal(`Guetteur posté : −${r.prix} ₡ de la caisse. Les horaires sont relevés.`, "gain", "faction");
    _rendreGuet(zone, fac);
  });
}

async function _rendreCerclesFaction(zone, fac){
  if(!zone || !fac) return;
  const liste = (typeof CERCLES!=="undefined") ? CERCLES : [];
  let scores = [];
  try{
    scores = await Promise.all(liste.map(async c=>{
      try{ const { data } = await sb.rpc("cercle_actif",{ p_faction:fac, p_cercle:c.id }); return data|0; }
      catch(e){ return 0; }
    }));
  }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#cercles"); return; }
  const actifs = liste.map((c,i)=>({ c, n:scores[i] })).filter(x=>x.n>=50);
  let h = `<details class="leg-def"><summary>◈ Cercles de la faction (${actifs.length}/5)</summary>`;
  if(!actifs.length){
    h += `<p class="itip-gris">Aucun. Un avantage s'ouvre dès qu'un membre du gouvernement — <b>n'importe lequel des quatre</b> — atteint <b>50</b> de réputation dans un Cercle. Ça se gagne par les choix de quêtes.</p>`;
  } else {
    h += `<dl>` + actifs.map(x=>`<dt>${x.c.ic} ${x.c.nom} <span class="itip-gris">${x.n}</span></dt><dd>${CERCLE_EFFETS[x.c.id]||""}</dd>`).join("") + `</dl>`;
    if(actifs.length < 5) h += `<p class="itip-gris">Les autres s'ouvriront si quelqu'un du gouvernement y atteint 50.</p>`;
  }
  zone.innerHTML = h + `</details>`;
}
async function majBureau(el){
  if(!el) return;
  const fac = etat.faction;
  el.innerHTML = `<p class="vide">Chargement…</p>`;
  const roles = await _chargerMesRolesGouv();
  const estRegent = roles.includes("regent");
  let bureaux = estRegent ? ["regent","architecte","chef_guerre","espion"] : roles.filter(r=>["architecte","chef_guerre","espion"].includes(r));
  if(!bureaux.length){ el.innerHTML = `<p class="vide">Tu n'as pas de bureau (aucun rôle au gouvernement).</p>`; return; }
  /* Onglet commun aux quatre charges : la Concertation appartient au
     GOUVERNEMENT, pas à un rôle. Ajouté en fin de menu pour ne pas déplacer
     les repères des joueurs habitués. */
  bureaux = bureaux.concat(["concertation","chronique"]);   // v1.62 : la Chronique (G18, H19), après la Concertation
  if(!_bureauVue || !bureaux.includes(_bureauVue)) _bureauVue = bureaux[0];
  let h="";
  if(bureaux.length>1) h += `<div class="bur-menu">`+bureaux.map(b=>`<button class="bur-lien${_bureauVue===b?" actif":""}" data-bur="${b}">${_bureauNom(b)}</button>`).join("")+`</div>`;
  if(_bureauVue !== "concertation" && _bureauVue !== "chronique"){
    h += _legendeDefense(false);        // v0.59 : même légende dans chaque bureau
    h += `<div id="bureau-caisse" class="gouv-caisse" style="margin:0 0 8px"></div>`;   // v1.16
    h += `<div id="bureau-cercles"></div>`;   // v1.10 : rempli juste après (RPC)
  }
  h += `<div id="bureau-corps"></div>`;
  el.innerHTML = h;
  el.querySelectorAll("[data-bur]").forEach(b=>b.addEventListener("click",()=>{ _bureauVue=b.dataset.bur; majBureau(el); }));
  /* v1.16 — LE COFFRE DANS CHAQUE BUREAU (demande de l'autrice). Tous les
     postes dépensent la caisse — guetteurs, mercenaires, composants de défense,
     dons — et devaient revenir à l'écran Gouvernement pour connaître le solde.
     ⚠ `solde = null` veut dire « pas le droit de savoir » (policy `caisse_voir`),
     pas « zéro » : hors de sa faction, on n'affiche rien plutôt qu'un faux 0. */
  (async ()=>{
    const zk = el.querySelector("#bureau-caisse"); if(!zk) return;
    let solde = null;
    try{ const { data } = await sb.from("caisses").select("solde").eq("faction", fac).maybeSingle();
      if(data && typeof data.solde === "number") solde = data.solde;
    }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#caisse"); }
    zk.innerHTML = (solde === null) ? "" : `<span>Coffre de la faction</span><b class="or">${solde} ₡</b>`;
  })();
  const zc = el.querySelector("#bureau-cercles");
  if(zc) _rendreCerclesFaction(zc, fac);   // v1.10 : sans await, l'encart arrive quand il arrive
  const corps = el.querySelector("#bureau-corps");
  if(_bureauVue==="concertation") await _rendreConcertation(corps, fac);
  else if(_bureauVue==="chronique") await _rendreChronique(corps, fac);
  else if(_bureauVue==="architecte") await _rendreAtelier(corps, fac);
  else if(_bureauVue==="regent") await _rendreBureauRegent(corps, fac);
  else if(_bureauVue==="chef_guerre") await _rendreBureauStratege(corps, fac);
  else if(_bureauVue==="espion"){ if(typeof majBureauOmbre==="function") await majBureauOmbre(corps, fac); else corps.innerHTML=`<h3>Bureau de l'Ombre</h3><p class="itip-gris">à venir</p>`; }
}
function _joursRest(p){ return Math.max(0, Math.ceil((new Date(p)-Date.now())/86400000)); }
function _defTipEl(){ let t=document.querySelector("#def-tip"); if(!t){ t=document.createElement("div"); t.id="def-tip"; t.hidden=true; document.body.appendChild(t); } return t; }
function _defTip(e,o,d){ const t=_defTipEl(); t.innerHTML = d?`<b>${d.nom}</b><br>🛡️ ${d.def} · ⚔️ ${d.riposte} · 👁️ ${d.detection}<br>Expire dans ${_joursRest(o.peremption)} j`:o.item_id; t.hidden=false; _defTipPos(e); }
function _defTipTexte(e,txt){ const t=_defTipEl(); t.textContent=txt; t.hidden=false; _defTipPos(e); }
function _defTipPos(e){ const t=document.querySelector("#def-tip"); if(!t||t.hidden) return; t.style.left=(e.clientX+14)+"px"; t.style.top=(e.clientY+14)+"px"; }
function _defTipCacher(){ const t=document.querySelector("#def-tip"); if(t) t.hidden=true; }
function _actionDefense(o,d,enDefense){
  const m=_gouvModal();
  m.innerHTML=`<div class="membrane modale-boite"><h2>${d?d.nom:o.item_id}</h2>
    <p class="itip-gris">🛡️ ${d?d.def:0} · ⚔️ ${d?d.riposte:0} · 👁️ ${d?d.detection:0} · expire dans ${_joursRest(o.peremption)} j</p>
    <div class="actions">${enDefense?`<button class="mini" data-act="retirer">Retirer (→ coffre)</button>`:`<button class="mini" data-act="placer">Placer en défense</button>`}<button class="mini danger" data-act="detruire">Détruire</button><button class="mini" data-fermer="1">Fermer</button></div></div>`;
  m.hidden=false;
  m.querySelector("[data-fermer]").addEventListener("click",()=>{ m.hidden=true; });
  m.querySelectorAll("[data-act]").forEach(b=>b.addEventListener("click",async()=>{
    const act=b.dataset.act;
    if(act==="detruire" && !await confirmerJoli("Détruire l'objet", "Détruire définitivement cet objet ?", "Détruire", true)) return;
    const rpc = act==="retirer"?"retirer_defense":act==="placer"?"placer_defense":"detruire_reserve";
    const { data:res, error } = await sb.rpc(rpc,{ p_id:o.id });
    if(error || !res || !res.ok){ const e=res&&res.err;
      if(e==="defense_pleine") journal("Défense pleine (4 max).","alerte");
      else if(e==="doublon") journal("Tu as déjà ce type d'objet en défense.","alerte");
      else if(e==="coffre_plein") journal("Coffre plein — libère de la place.","alerte");
      else if(e==="perime") journal("Cet objet est périmé : il ne protège plus rien.","alerte");               // v3.45 (v333)
      else journal(_gouvRefus(res) || "Action impossible.","alerte"); return; }
    m.hidden=true; journal("Défense mise à jour.","gain"); if(typeof majCentre==="function") majCentre();
  }));
}
async function _rendreAtelier(el, fac){
  let objs=[];
  try{ const { data } = await sb.from("reserve").select("*").eq("faction",fac).order("cree_le",{ascending:false}); objs=data||[]; }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#16"); }
  let defAll={}, defObj=[], defRec={};
  try{ const { data } = await sb.from("defense_objets").select("*"); (data||[]).forEach(d=>{ defAll[d.id]=d; }); defObj=(data||[]).filter(d=>!d.faction || d.faction===fac); }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#17"); }
  try{ const { data } = await sb.from("defense_recettes").select("*"); (data||[]).forEach(r=>{ (defRec[r.objet_id]=defRec[r.objet_id]||[]).push(r); }); }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#18"); }
  const nomItem=id=>(defAll[id]&&defAll[id].nom)||((typeof item==="function"&&item(id))?item(id).nom:id);
  const ic=id=>(typeof iconeItem==="function")?iconeItem(id):"▪";

  const enDef=objs.filter(o=>o.en_defense);
  const coffre=objs.filter(o=>!o.en_defense);
  const compos={}, coffreDef=[];
  coffre.forEach(o=>{ if(o.peremption) coffreDef.push(o); else compos[o.item_id]=(compos[o.item_id]||0)+1; });

  let h=`<h3>Atelier de l'Architecte</h3>`;
  h+=`<h4 class="gsec">Défense (${enDef.length}/4)</h4><div class="def-slots">`;
  for(let i=0;i<4;i++){ const o=enDef[i];
    if(o) h+=`<div class="def-slot rempli" data-defslot="${o.id}"><img src="images/items/${o.item_id}.png" class="def-img" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'"><span class="def-emoji" style="display:none">🛡️</span><span class="def-j">${_joursRest(o.peremption)}j</span></div>`;
    else h+=`<div class="def-slot vide">·</div>`;
  }
  h+=`</div>`;
  h+=`<h4 class="gsec">Coffre de la faction (${coffre.length}/50)</h4><div class="coffre-cases">`;
  Object.keys(compos).forEach(id=>{ h+=`<div class="coffre-case" data-tip="${(nomItem(id)+' ×'+compos[id]).replace(/"/g,'&quot;')}">${ic(id)}<span class="cc-n">${compos[id]}</span></div>`; });
  coffreDef.forEach(o=>{ h+=`<div class="coffre-case defobj" data-coffredef="${o.id}"><img src="images/items/${o.item_id}.png" class="def-img" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'"><span class="def-emoji" style="display:none">🛡️</span><span class="cc-j">${_joursRest(o.peremption)}j</span></div>`; });
  if(!coffre.length) h+=`<p class="vide">Coffre vide.</p>`;
  h+=`</div>`;
  h+=`<h4 class="gsec">Fabriquer</h4><p class="itip-gris" style="margin:0 0 6px">🛡️ Défense · ⚔️ Riposte · 👁️ Détection · ✦ Signature — le détail est dans « Comprendre la défense », en haut du bureau. L'objet va en défense s'il reste une case, sinon au coffre.</p>`;
  h+=defObj.map(d=>{ const rec=defRec[d.id]||[]; const ok=rec.every(r=>(compos[r.composant_id]||0)>=r.quantite);
    const recTxt=rec.map(r=>`${nomItem(r.composant_id)} <b class="${(compos[r.composant_id]||0)>=r.quantite?'or':''}">${compos[r.composant_id]||0}/${r.quantite}</b>`).join(" · ");
    return `<div class="gouv-role" style="align-items:flex-start"><span><b>${d.nom}</b>${d.faction?' <span class="itip-gris">✦</span>':''} <span class="itip-gris">🛡️${d.def} ⚔️${d.riposte} 👁️${d.detection} · ${d.peremption_jours} j</span><br><span class="itip-gris" style="font-size:12px">${recTxt}</span></span><button class="mini" data-fab="${d.id}"${ok?"":" disabled"}>Fabriquer</button></div>`;
  }).join("");

  el.innerHTML=h;
  el.querySelectorAll("[data-fab]").forEach(b=>b.addEventListener("click",()=>_fabriquerDefense(b.dataset.fab)));
  el.querySelectorAll("[data-defslot]").forEach(s=>{ const o=enDef.find(x=>String(x.id)===s.dataset.defslot); if(!o) return;
    s.addEventListener("mouseenter",e=>_defTip(e,o,defAll[o.item_id])); s.addEventListener("mousemove",_defTipPos); s.addEventListener("mouseleave",_defTipCacher);
    s.addEventListener("click",()=>{ _defTipCacher(); _actionDefense(o,defAll[o.item_id],true); }); });
  el.querySelectorAll("[data-coffredef]").forEach(s=>{ const o=coffreDef.find(x=>String(x.id)===s.dataset.coffredef); if(!o) return;
    s.addEventListener("mouseenter",e=>_defTip(e,o,defAll[o.item_id])); s.addEventListener("mousemove",_defTipPos); s.addEventListener("mouseleave",_defTipCacher);
    s.addEventListener("click",()=>{ _defTipCacher(); _actionDefense(o,defAll[o.item_id],false); }); });
  el.querySelectorAll(".coffre-case[data-tip]").forEach(s=>{ s.addEventListener("mouseenter",e=>_defTipTexte(e,s.dataset.tip)); s.addEventListener("mousemove",_defTipPos); s.addEventListener("mouseleave",_defTipCacher); });
}
async function _fabriquerDefense(id){
  const { data:res, error } = await sb.rpc("fabriquer_defense",{ p_objet:id });
  if(error || !res || !res.ok){
    const e=res&&res.err;
    if(e==="composants") journal("Composants insuffisants dans la réserve.","alerte");
    else if(e==="pas_architecte") journal("Réservé à l'Architecte.","alerte");
    else if(e==="pas_ta_faction") journal("Cet objet n'est pas disponible pour ta faction.","alerte");
    else journal(_gouvRefus(res) || "Fabrication impossible.","alerte");
    return;
  }
  journal("Objet de défense fabriqué et rangé dans la réserve.","gain");
  if(typeof majCentre==="function") majCentre();
}
/* Transmission de la charge de Régent. Deux confirmations plutôt qu'une :
   le pouvoir change de mains définitivement, sans élection, et l'ancien Régent
   ne peut pas revenir en arrière tout seul. */
function _regentTransmettre(){
  _rolesLus.t = 0;   // v4.00
  const m=_gouvModal();
  m.innerHTML=`<div class="membrane modale-boite"><h2>Transmettre la charge</h2>
    <p class="itip-gris" style="margin:0 0 8px">Entre le pseudo d'un membre de ta faction. <b>Tu cesseras d'être Régent immédiatement</b> et tu ne pourras pas revenir en arrière sans son accord.</p>
    <input type="text" id="tr-pseudo" placeholder="Pseudo" maxlength="24">
    <button class="valider" id="tr-valider">Transmettre</button></div>`;
  m.hidden=false;
  const inp=m.querySelector("#tr-pseudo"); if(inp) inp.focus();
  const go=async()=>{
    const nom=(inp.value||"").trim(); if(!nom) return;
    const id=(typeof _idDe==="function")?await _idDe(nom):null;
    if(!id){ journal("Pseudo introuvable.","alerte"); return; }
    const ok = (typeof confirmerJoli==="function")
      ? await confirmerJoli("Transmettre la charge",
          `${nom} deviendra Régent à ta place, tout de suite. Tu perds tes pouvoirs — nomination, Transmission, caisse — et seul le prochain scrutin, ou sa décision, pourra te les rendre.`,
          "Transmettre", true)
      : confirm(`Transmettre la charge de Régent à ${nom} ?`);
    if(!ok) return;
    const { data:res, error } = await sb.rpc("regent_transmettre",{ p_profil:id });
    if(error || !res || !res.ok){ const e=res&&res.err;
      if(e==="pas_meme_faction")  journal("Ce joueur n'est pas de ta faction.","alerte");
      else if(e==="pas_regent")   journal("Tu n'es pas Régent.","alerte");
      else if(e==="soi_meme")     journal("Tu es déjà Régent.","alerte");
      else if(e==="mort")         journal(`${res.nom} est mort — impossible de lui confier la charge.`,"alerte");
      else if(e==="en_pause")     journal(`${res.nom} est en pause — impossible de lui confier la charge.`,"alerte");
      else if(e==="introuvable")  journal("Pseudo introuvable.","alerte");
      else journal(_gouvRefus(res) || "Transmission impossible.","alerte");
      return; }
    m.hidden=true;
    journal(`Tu as transmis la charge de Régent à ${res.nom}.`,"alerte");
    if(typeof majCentre==="function") majCentre();
  };
  m.querySelector("#tr-valider").addEventListener("click", go);
  if(inp) inp.addEventListener("keydown", e=>{ if(e.key==="Enter") go(); });
  m.addEventListener("click", e=>{ if(e.target===m) m.hidden=true; });
}

function _regentNommer(role){
  _rolesLus.t = 0;   // v4.00
  const m=_gouvModal();
  const roleNom=(GOUV_ROLES.find(r=>r.id===role)||{}).nom||role;
  m.innerHTML=`<div class="membrane modale-boite"><h2>Nommer un ${roleNom}</h2>
    <p class="itip-gris" style="margin:0 0 8px">Entre le pseudo d'un membre de ta faction.</p>
    <input type="text" id="nom-pseudo" placeholder="Pseudo" maxlength="24">
    <button class="valider" id="nom-valider">Nommer</button></div>`;
  m.hidden=false;
  const inp=m.querySelector("#nom-pseudo"); if(inp) inp.focus();
  const go=async()=>{
    const nom=(inp.value||"").trim(); if(!nom) return;
    const id=(typeof _idDe==="function")?await _idDe(nom):null;
    if(!id){ journal("Pseudo introuvable.","alerte"); return; }
    const { data:res, error } = await sb.rpc("regent_nommer",{ p_role:role, p_profil:id });
    if(error || !res || !res.ok){ const e=res&&res.err;
      if(e==="pas_meme_faction") journal("Ce joueur n'est pas de ta faction.","alerte");
      else if(e==="pas_regent") journal("Tu n'es pas Régent.","alerte");
      else journal(_gouvRefus(res) || "Nomination impossible.","alerte"); return; }
    m.hidden=true; journal(`${nom} nommé ${roleNom}.`,"gain"); if(typeof majCentre==="function") majCentre();
  };
  m.querySelector("#nom-valider").addEventListener("click", go);
  if(inp) inp.addEventListener("keydown",e=>{ if(e.key==="Enter") go(); });
}
async function _regentDemettre(role){
  _rolesLus.t = 0;   // v4.00
  if(!await confirmerJoli("Démettre", "Démettre ce rôle ?", "Démettre", true)) return;
  const { data:res, error } = await sb.rpc("regent_nommer",{ p_role:role, p_profil:null });
  if(error || !res || !res.ok){ journal(_gouvRefus(res) || "Impossible.","alerte"); return; }
  journal("Rôle démis.","alerte"); if(typeof majCentre==="function") majCentre();
}
async function _demissionner(role){
  _rolesLus.t = 0;   // v4.00
  if(!await confirmerJoli("Démissionner", "Démissionner de ce rôle ?", "Démissionner", true)) return;
  const { data:res, error } = await sb.rpc("demissionner",{ p_role:role });
  if(error || !res || !res.ok){ journal(res && res.err==="regent" ? "Le Régent ne démissionne pas : il transmet sa charge à un membre de sa faction." : "Impossible.","alerte"); return; }
  journal("Tu as démissionné de ton rôle.","alerte"); if(typeof majCentre==="function") majCentre();
}

async function faireDon(){
  const inp = document.querySelector("#gouv-don-montant"); if(!inp) return;
  const m = parseInt(inp.value,10)||0;
  if(m < 1){ journal("Montant invalide.","alerte"); return; }
  if(typeof pousserCredits==="function") await pousserCredits();
  const { data:res, error } = await sb.rpc("caisse_don", { p_montant:m });
  if(error || !res || !res.ok){
    if(res && res.err==="plafond") journal(`Plafond de dons atteint. Reste aujourd'hui : ${res.reste} ₡.`,"alerte");
    else if(res && res.err==="fonds") journal("Crédits insuffisants.","alerte");
    else if(typeof ecoRefusTexte==="function" && ecoRefusTexte(res)) journal(ecoRefusTexte(res),"alerte");   // v3.31 (v327, K321) : pause, mort
    else journal("Don impossible.","alerte");
    return;
  }
  if(typeof rechargerCredits==="function") await rechargerCredits();
  if(res.rep){ etat.reputation=Math.min(100,(etat.reputation||0)+res.rep); }
  journal(`Don de ${res.don} ₡ à la caisse${res.rep?` (+${res.rep} réputation)`:""} — reste ${res.reste_jour} ₡ aujourd'hui.`,"gain");
  apresAction();
  if(typeof majCentre==="function") majCentre();
}

/* ---------- Élection du Régent (5.2.b : candidatures & programmes) ---------- */
/* v3.45 (v333) — le mois et le jour de l'élection à l'heure de Paris, comme le serveur (avant : l'heure de l'appareil). */
function _paris(){ const p={}; try{ new Intl.DateTimeFormat("fr-FR",{ timeZone:"Europe/Paris", year:"numeric", month:"2-digit", day:"2-digit" })
  .formatToParts(new Date()).forEach(x=>{ p[x.type]=x.value; }); }catch(e){ const d=new Date(); p.year=String(d.getFullYear()); p.month=String(d.getMonth()+1).padStart(2,"0"); p.day=String(d.getDate()); }
  return p; }
function _cycleActuel(){ const p=_paris(); return p.year+"-"+p.month; }
function _phaseElection(){ const j=parseInt(_paris().day,10); if(j<3) return "depot"; if(j<5) return "vote"; return "resultat"; }
async function _chargerPhase(){ try{ const { data } = await sb.rpc("phase_election"); if(data) return data; }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#19"); } return _phaseElection(); }
async function _chargerCandidatures(fac){
  try{
    const { data } = await sb.from("candidatures").select("*").eq("faction",fac).eq("cycle",_cycleActuel());
    const rows=data||[]; const ids=[...new Set(rows.map(r=>r.profil_id))];
    const noms = await nomsDe(ids);   /* v4.00 */
    return rows.map(r=>({ ...r, nom:noms[r.profil_id]||"(?)" }));
  }catch(e){ console.warn("[gouv] candidatures:", e.message); return []; }
}
async function _chargerVotes(fac){
  try{
    const { data } = await sb.from("votes").select("candidat_id,votant_id").eq("faction",fac).eq("cycle",_cycleActuel());
    const rows=data||[]; const decompte={}; let monVote=null;
    const s=await sessionActuelle(); const moiId=s?s.user.id:null;
    rows.forEach(v=>{ decompte[v.candidat_id]=(decompte[v.candidat_id]||0)+1; if(v.votant_id===moiId) monVote=v.candidat_id; });
    return { decompte, monVote, total:rows.length };
  }catch(e){ return { decompte:{}, monVote:null, total:0 }; }
}
async function majElections(el){
  if(!el) return;
  const fac = etat.faction;
  el.innerHTML = `<h3>Élections — ${_gouvFacNom(fac)}</h3><p class="vide">Chargement…</p>`;
  const phase = await _chargerPhase();
  let resultat = null;
  if(phase==="resultat"){ try{ const { data } = await sb.rpc("depouiller"); if(data && data.ok) resultat=data; }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#20"); } }
  const cands = await _chargerCandidatures(fac);
  const s = await sessionActuelle(); const moiId = s?s.user.id:null;
  const moiCand = cands.find(c=>c.profil_id===moiId);
  const vinfos = (phase==="vote"||phase==="resultat") ? await _chargerVotes(fac) : {decompte:{},monVote:null,total:0};

  let h = `<h3>Élections — ${_gouvFacNom(fac)}</h3>`;
  h += `<p class="itip-gris">Cycle mensuel (heure de Paris) : <b>candidatures du 1 au 3</b>, <b>votes du 3 au 5</b>, <b>résultat le 5</b>. Égalité : <b>second tour de 24 h</b> entre les ex-æquo, puis le hasard. Sans candidat, <b>pas de Régent</b> jusqu'à l'élection suivante. Voter rapporte <b>+2 réputation</b>.</p>`;
  const t2 = !!(resultat && resultat.second_tour);   // v3.45 (K347)
  const phaseTxt = phase==="depot" ? "<b>Dépôt des candidatures</b> ouvert."
    : phase==="vote" ? "<b>Votes en cours</b> — candidatures closes (tu peux te retirer)."
    : t2 ? "<b>Second tour</b> : égalité entre les candidats ci-dessous."
    : "<b>Résultat de l'élection</b>.";
  h += `<p>${phaseTxt}</p>`;

  if(phase==="resultat" && t2){
    /* v3.45 (K347) — second tour : seuls ceux qui n'ont pas encore voté votent, et seulement pour un ex-æquo. */
    const ex = new Set(resultat.candidats || []);
    let fin = ""; try{ fin = new Date(resultat.fin).toLocaleString("fr-FR",{ timeZone:"Europe/Paris", day:"2-digit", month:"2-digit", hour:"2-digit", minute:"2-digit" }); }catch(e){}
    h += `<p class="itip-gris">Jusqu'au <b>${fin}</b> (heure de Paris). Si l'égalité tient encore, le hasard tranchera.</p>`;
    h += cands.filter(c=>ex.has(c.profil_id)).map(c=>{
      const jaiVoteLui = vinfos.monVote===c.profil_id;
      const btn = vinfos.monVote ? (jaiVoteLui?`<span class="itip-gris">✓ ton vote</span>`:"") : `<button class="mini" data-voter="${c.profil_id}" data-nom="${echapper(c.nom||"")}">Voter</button>`;
      return `<div class="gouv-role"><button class="comm-nom" data-profil="${c.nom}">${c.nom}${c.profil_id===moiId?" (toi)":""} <span class="itip-gris">· ${vinfos.decompte[c.profil_id]||0} voix</span></button><span class="comm-btns">${btn}<button class="mini" data-prog="${c.profil_id}">Voir le programme</button></span></div>`;
    }).join("");
    h += `<p class="itip-gris" style="margin-top:6px">${vinfos.monVote ? "Tu as déjà voté ce mois-ci : ta voix compte déjà." : "Tu n'as pas encore voté : une voix, définitive (+2 réputation)."}</p>`;
  } else if(phase==="resultat"){
    if(resultat && resultat.gagnant){
      let nomG="?"; try{ const { data:pub } = await sb.from("profils_publics").select("nom").eq("id",resultat.gagnant).maybeSingle(); if(pub) nomG=pub.nom; }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#21"); }
      h += `<div class="gouv-caisse"><span>Régent élu</span><b class="or">${nomG}${resultat.egalite?" (départage au hasard)":""}</b></div>`;
    } else {
      h += `<p class="vide">Aucun candidat, ou aucune voix valable : pas de Régent jusqu'à la prochaine élection.</p>`;
    }
    if(cands.length) h += cands.map(c=>`<div class="gouv-role"><button class="comm-nom" data-profil="${c.nom}">${c.nom}</button><span class="itip-gris">${vinfos.decompte[c.profil_id]||0} voix</span></div>`).join("");
  } else {
    if(!cands.length) h += `<p class="vide">Aucun candidat pour l'instant.${phase==="depot"?" Présente-toi !":""}</p>`;
    else h += cands.map(c=>{
      const nb=vinfos.decompte[c.profil_id]||0;
      const voix = phase==="vote" ? ` <span class="itip-gris">· ${nb} voix</span>` : "";
      const aVote=!!vinfos.monVote, jaiVoteLui=vinfos.monVote===c.profil_id;
      let btnVote=""; if(phase==="vote"){ btnVote = aVote ? (jaiVoteLui?`<span class="itip-gris">✓ ton vote</span>`:"") : `<button class="mini" data-voter="${c.profil_id}" data-nom="${echapper(c.nom||"")}">Voter</button>`; }
      return `<div class="gouv-role"><button class="comm-nom" data-profil="${c.nom}">${c.nom}${c.profil_id===moiId?" (toi)":""}${voix}</button><span class="comm-btns">${btnVote}<button class="mini" data-prog="${c.profil_id}">Voir le programme</button>${(typeof estAdmin==="function"&&estAdmin())?`<button class="mini danger" data-admcand="${c.profil_id}" title="Supprimer (modération)">✕</button>`:""}</span></div>`;
    }).join("");
    if(phase==="vote" && vinfos.monVote) h += `<p class="itip-gris" style="margin-top:6px">Tu as voté. Ton choix est définitif.</p>`;
    else if(phase==="vote") h += `<p class="itip-gris" style="margin-top:6px">Une voix par personne, pour un candidat de ta faction. <b>Non modifiable</b> (+2 réputation).</p>`;
    let act="";
    if(phase==="depot"){ act = moiCand ? `<button class="mini" id="cand-modif">Modifier mon programme</button> <button class="mini danger" id="cand-retirer">Retirer ma candidature</button>` : `<button class="mini" id="cand-presenter">Me présenter</button>`; }
    else if(phase==="vote" && moiCand){ act = `<button class="mini danger" id="cand-retirer">Retirer ma candidature</button>`; }
    if(act) h += `<div style="margin-top:10px">${act}</div>`;
  }

  el.innerHTML = h;
  el.querySelectorAll("[data-profil]").forEach(x=>x.addEventListener("click",()=>{ if(typeof ouvrirPageProfil==="function") ouvrirPageProfil(x.dataset.profil); }));
  el.querySelectorAll("[data-prog]").forEach(x=>x.addEventListener("click",()=>{ const c=cands.find(k=>k.profil_id===x.dataset.prog); if(c) _voirProgramme(c.nom, c.programme); }));
  el.querySelectorAll("[data-voter]").forEach(x=>x.addEventListener("click",()=>_voter(x.dataset.voter, x.dataset.nom)));
  el.querySelectorAll("[data-admcand]").forEach(x=>x.addEventListener("click",async()=>{ if(!await confirmerJoli("Supprimer la candidature", "Supprimer cette candidature ?", "Supprimer", true))return; try{ await sb.rpc("admin_suppr_candidature",{p_profil:x.dataset.admcand,p_faction:fac,p_cycle:_cycleActuel()}); journal("Candidature supprimée (modération).","alerte"); }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#22"); } if(typeof majCentre==="function") majCentre(); }));
  const bp=el.querySelector("#cand-presenter"); if(bp) bp.addEventListener("click",()=>_ouvrirCandidature(""));
  const bm=el.querySelector("#cand-modif"); if(bm) bm.addEventListener("click",()=>_ouvrirCandidature(moiCand?moiCand.programme:""));
  const br=el.querySelector("#cand-retirer"); if(br) br.addEventListener("click", _retirerCandidature);
}

function _gouvModal(){ let m=document.querySelector("#gouv-modal"); if(!m){ m=document.createElement("div"); m.id="gouv-modal"; m.className="modale"; m.hidden=true; document.body.appendChild(m); m.addEventListener("click",e=>{ if(e.target===m) m.hidden=true; }); } return m; }
function _ouvrirCandidature(programme){
  const m=_gouvModal();
  m.innerHTML=`<div class="membrane modale-boite"><h2>Ton programme</h2>
    <p class="itip-gris" style="margin:0 0 8px">Texte libre. Tu peux insérer une image avec <b>[img]lien[/img]</b>. Visible par les membres de ta faction.</p>
    <textarea id="cand-prog" class="gouv-textarea" rows="8" maxlength="2000">${((_candForm.prog!=null?_candForm.prog:(programme||""))).replace(/</g,"&lt;")}</textarea>
    <button class="valider" id="cand-envoyer">Valider ma candidature</button></div>`;
  m.hidden=false;
  _brouillon(m, "#cand-prog", "prog", _candForm, "input");
  m.querySelector("#cand-envoyer").addEventListener("click", _soumettreCandidature);
}
async function _soumettreCandidature(){
  const t=(document.querySelector("#cand-prog").value||"").trim(); _candForm.prog=null;
  const { data:res, error } = await sb.rpc("candidater", { p_programme:t });
  if(error || !res || !res.ok){ if(res && res.err==="depot_ferme") journal("Le dépôt des candidatures est fermé (après le 3).","alerte");
    else if(res && res.err==="deja_candidat"){ const f=(typeof FACTIONS!=="undefined")?FACTIONS.find(x=>x.id===res.faction):null;
      journal(f ? `Tu es déjà candidat ce cycle-ci, chez ${facNom(f.id)}. Retire cette candidature d'abord.` : "Tu es déjà candidat ce cycle-ci ailleurs.","alerte"); }
    else if(res && res.err==="hors_silene") journal("On ne gouverne pas de loin : redescends sur Silène pour te présenter.","alerte");
    else journal(_gouvRefus(res) || "Candidature impossible.","alerte"); return; }
  const m=document.querySelector("#gouv-modal"); if(m) m.hidden=true;
  journal("Candidature enregistrée. Bonne chance !","gain");
  if(typeof majCentre==="function") majCentre();
}
async function _retirerCandidature(){
  if(!await confirmerJoli("Retirer ta candidature", "Retirer ta candidature ?", "Retirer", true)) return;
  const { data:res, error } = await sb.rpc("retirer_candidature");
  if(error || !res || !res.ok){ journal("Retrait impossible.","alerte"); return; }
  journal("Candidature retirée.","alerte");
  if(typeof majCentre==="function") majCentre();
}
/* Boîte de confirmation maison, aux couleurs du jeu. La `confirm()` native
   est imposée par le navigateur : police système, pas de mise en forme, et
   sur mobile elle affiche le nom de domaine — pour un geste aussi engageant
   qu'un vote définitif, ça détonne. Renvoie une promesse booléenne, donc
   réutilisable ailleurs (candidature, démission…). */
/* v1.36l — toutes les confirmations du jeu passent par ici (retour de
   l'autrice : les fenêtres du navigateur « ne sont pas jolies »). Les \n du
   texte deviennent des retours à la ligne. `seul` = un seul bouton (message
   d'information, cf. alerterJoli). La console de développement garde les
   fenêtres natives. */
function alerterJoli(titre, texte, libelleOk){ return confirmerJoli(titre, texte, libelleOk || "OK", false, true); }
/* v3.22 — `rouge` (facultatif) : une ligne d'avertissement, en rouge, sous le texte (le sens imposé du
   déménagement au mariage, K293 : « en rouge, pour que les gens ne le ratent pas »). */
function confirmerJoli(titre, texte, libelleOk, danger, seul, rouge){
  return new Promise(resolve => {
    if(!document.querySelector("#cj-style")){
      const st=document.createElement("style"); st.id="cj-style";
      st.textContent = `
        /* v3.71 : 10500 (était 9500) — passe DEVANT la console dev/admin (#dev-modale, 9999) : la question « joueur en ligne,
           prendre la main ? » restait cachée derrière tant que la console était ouverte (11/12). */
        #cj-fond{ position:fixed; inset:0; background:rgba(4,8,18,.72); z-index:10500;
          display:flex; align-items:center; justify-content:center; padding:18px;
          animation:cj-f .16s ease-out; }
        .cj-boite{ background:var(--surface,#101a30); border:1px solid var(--edge,#24344d);
          border-radius:14px 5px 14px 5px; box-shadow:0 18px 50px rgba(0,0,0,.6);
          max-width:400px; width:100%; padding:18px 20px 16px; animation:cj-b .18s ease-out; }
        .cj-boite h4{ margin:0 0 8px; font-size:14px; letter-spacing:.05em; text-transform:uppercase;
          color:var(--orange-hi,#ffb060); }
        .cj-boite p{ margin:0 0 16px; font-size:14px; line-height:1.5; color:var(--texte,#dfe8f2); white-space:pre-line; }
        .cj-rouge{ color:#ff5257 !important; font-weight:600; }
        .cj-actions{ display:flex; gap:9px; justify-content:flex-end; flex-wrap:wrap; }
        .cj-actions button{ padding:8px 15px; border-radius:9px 3px 9px 3px; cursor:pointer;
          font-family:inherit; font-size:13px; background:transparent;
          border:1px solid var(--line,#24344d); color:var(--sourdine,#8b95a8); }
        .cj-actions .cj-ok{ border-color:var(--orange,#ff8a3d); color:var(--orange-hi,#ffb060); }
        .cj-actions .cj-ok.danger{ border-color:#ff5257; color:#ff7a7e; }
        .cj-actions button:hover{ color:#fff; }
        @keyframes cj-f{ from{opacity:0} to{opacity:1} }
        @keyframes cj-b{ from{opacity:0; transform:translateY(10px)} to{opacity:1; transform:none} }
        @media (prefers-reduced-motion: reduce){ #cj-fond,.cj-boite{ animation:none; } }
      `;
      document.head.appendChild(st);
    }
    const fond=document.createElement("div"); fond.id="cj-fond";
    fond.innerHTML = `<div class="cj-boite" role="dialog" aria-modal="true">
        <h4>${echapper(titre)}</h4>
        <p>${echapper(texte)}</p>${rouge ? `<p class="cj-rouge">${echapper(rouge)}</p>` : ""}
        <div class="cj-actions">
          ${seul ? "" : `<button class="cj-non">Annuler</button>`}
          <button class="cj-ok${danger?" danger":""}">${echapper(libelleOk||"Confirmer")}</button>
        </div></div>`;
    document.body.appendChild(fond);

    const fin = v => { document.removeEventListener("keydown", clavier); fond.remove(); resolve(v); };
    const clavier = e => { if(e.key==="Escape") fin(false); if(e.key==="Enter") fin(true); };
    document.addEventListener("keydown", clavier);
    fond.querySelector(".cj-ok").addEventListener("click", ()=>fin(true));
    const non = fond.querySelector(".cj-non"); if(non) non.addEventListener("click", ()=>fin(false));
    fond.addEventListener("click", e=>{ if(e.target===fond) fin(false); });   // clic hors cadre = annuler
    fond.querySelector(".cj-ok").focus();
  });
}

async function _voter(candidatId, nom){
  /* v1.46b — retour testeur (Xunbel) : un joueur croyait avoir voté, mais rien
     n'était arrivé au serveur. Un clic À CÔTÉ de la confirmation l'annule sans
     un mot (facile au doigt), et un refus ne laissait qu'une ligne de journal.
     Désormais : l'annulation est dite, et le résultat (enregistré ou refusé)
     s'affiche dans une fenêtre qu'on ne peut pas manquer. */
  if(!await confirmerJoli(
      "Confirmer ton vote",
      nom ? `Tu votes pour ${nom}. Un seul vote par cycle, et il est définitif.`
          : "Un seul vote par cycle, et il est définitif.",
      "Voter")){
    journal("Vote annulé : tu n'as pas encore voté.","alerte");
    return;
  }
  const { data:res, error } = await sb.rpc("voter", { p_candidat:candidatId });
  if(error || !res || !res.ok){
    const e=res&&res.err;
    /* ⚠ v0.93 — le vote est unique PAR CYCLE, toutes factions confondues. Si le
       joueur a voté ailleurs avant de nous rejoindre, « tu as déjà voté » seul
       serait incompréhensible : on nomme la faction où sa voix est restée. */
    let msg;
    if(e==="deja_vote"){
      const f = (res && res.faction && typeof FACTIONS!=="undefined") ? FACTIONS.find(x=>x.id===res.faction) : null;
      msg = f ? `Tu as déjà voté ce cycle-ci, chez ${facNom(f.id)}. Ta voix y reste.` : "Tu as déjà voté ce cycle-ci.";
    }
    else if(e==="hors_vote") msg = "Les votes ne sont pas ouverts : on vote les 3 et 4 du mois (heure de Paris), et pendant un second tour.";
    else if(e==="candidat")  msg = "Ce candidat n'est pas (ou plus) candidat dans ta faction ce mois-ci.";
    else if(e==="faction")   msg = "Il faut appartenir à une faction pour voter.";
    else if(e==="pas_ex_aequo") msg = "Au second tour, on ne vote que pour l'un des ex-æquo.";               // v3.45 (K347)
    else if(_gouvRefus(res)) msg = _gouvRefus(res);
    else msg = error ? "Le serveur n'a pas répondu : ton vote n'est PAS enregistré. Réessaie." : "Vote impossible : il n'est PAS enregistré.";
    journal(msg,"alerte");
    await confirmerJoli("Vote refusé", msg, "Compris", false, true);
    return;
  }
  if(res.rep){ etat.reputation=Math.min(100,(etat.reputation||0)+res.rep); }
  const ok = `Ton vote${nom?` pour ${nom}`:""} est enregistré : +${res.rep||0} de réputation de faction.`;
  journal(ok,"gain");
  if(typeof majCentre==="function") majCentre();
  await confirmerJoli("Vote enregistré", `${ok}\nIl est définitif.`, "Compris", false, true);
}
function _voirProgramme(nom, programme){
  const m=_gouvModal();
  const html=(typeof renduDescription==="function" && programme && programme.trim()) ? renduDescription(programme) : `<p class="vide">Programme vide.</p>`;
  m.innerHTML=`<div class="membrane modale-boite"><h2>Programme de ${nom}</h2><div style="white-space:pre-wrap;line-height:1.55;max-height:60vh;overflow:auto">${html}</div><button class="valider" data-fermer="1" style="margin-top:12px">Fermer</button></div>`;
  m.hidden=false;
  m.querySelector("[data-fermer]").addEventListener("click",()=>{ m.hidden=true; });
}

/* v1.49 — retour testeurs : le Régent voit les membres de SA faction arrivés
   sur Maar depuis moins de 5 jours, pour aller les accueillir (regent_nouveaux, v175). */
async function _rendreNouveaux(z){
  if(!z) return;
  let d = null; try{ ({ data:d } = await sb.rpc("regent_nouveaux")); }catch(e){ return; }
  if(!d || !d.ok){ z.innerHTML = ""; return; }
  const L = d.liste || [];
  const depuis = iso => { const j = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
                          return j <= 0 ? "aujourd'hui" : j === 1 ? "hier" : `il y a ${j} jours`; };
  z.innerHTML = `<h4 class="gsec">Nouveaux arrivants (moins de 5 jours)</h4>`
    + (L.length ? `<div class="reg-nouveaux">${L.map(p => `<div class="reg-nouveau"><button class="comm-nom" data-profil="${echapper(p.nom)}">${echapper(p.nom)}</button>
         <span class="itip-gris">niveau ${p.niveau || 1} · arrivé·e ${depuis(p.arrive_le)}</span></div>`).join("")}</div>
         <p class="itip-gris">Un mot d'accueil, une Transmission, un coup de main : c'est le moment.</p>`
      : `<p class="vide">Aucun nouvel arrivant ces 5 derniers jours.</p>`);
  /* v3.73 — le nom était un lien <a href="#"> SANS classe : le navigateur le peignait en bleu vif souligné (« ce bleu ne va pas
     du tout avec le site », 11/12). Désormais un bouton « comm-nom », comme tous les autres noms de joueurs du jeu. */
  z.querySelectorAll("[data-profil]").forEach(a => a.addEventListener("click", ev => {
    ev.preventDefault(); if(typeof voirProfilJoueur === "function") voirProfilJoueur(a.dataset.profil); }));
}

/* v1.50 — TRANSMISSIONS ÉPINGLÉES (retour testeurs) : 2 par faction, durables,
   sous la transmission du moment, pour guider les nouveaux ; visibles des seuls
   membres (choix A). Le Régent les épingle ici et les retire (v176). */
const EPINGLE_REFUS = { pas_regent:"Seul le Régent peut épingler.", prison:"Impossible depuis la prison.",
  mort:"Tu es au Couloir de la mort : il faut d'abord revenir.", pause:"Tu es en pause : sors de pause pour agir au gouvernement.",   // v3.45 (K344)
  non_connecte:"Session expirée — recharge la page.",
  vide:"Le texte est vide.", trop_long:"2 000 caractères au plus.", plein:"Déjà 2 transmissions épinglées : retires-en une d'abord.",
  introuvable:"Cette transmission n'est plus épinglée." };
async function _rendreEpingles(z){
  if(!z) return;
  let d = null; try{ ({ data:d } = await sb.rpc("annonces_epinglees")); }catch(e){ return; }
  if(!d || !d.ok || !d.regent){ z.innerHTML = ""; return; }
  const L = d.liste || [];
  z.innerHTML = `<h4 class="gsec">Transmissions épinglées (${L.length}/2)</h4>
    <p class="itip-gris">Affichées sous ta transmission, pour toute ta faction. Elles restent jusqu'à ce que tu les retires : idéal pour guider les nouveaux.</p>`
    + L.map(a => `<div class="ann-carte ann-epinglee"><div class="ann-txt">${(typeof _formatMur==="function") ? _formatMur(a.texte) : echapper(a.texte)}</div>
        <div class="actions"><button class="mini" data-desepingler="${a.id}">Retirer</button></div></div>`).join("")
    + (L.length < 2 ? `<textarea id="reg-epingle-txt" class="gouv-textarea" rows="3" maxlength="2000" placeholder="Un conseil durable pour ta faction…"></textarea>
        <div class="actions"><button class="mini" id="reg-epingle-btn">📌 Épingler</button></div>` : "");
  const refaire = async (rpc, args) => {
    let r = null; try{ ({ data:r } = await sb.rpc(rpc, args)); }catch(e){}
    if(!r || !r.ok){ journal(EPINGLE_REFUS[r && r.err] || "Action impossible.", "alerte"); return; }
    _rendreEpingles(z);
  };
  z.querySelectorAll("[data-desepingler]").forEach(b => b.addEventListener("click", async () => {
    if(typeof confirmerJoli === "function" && !await confirmerJoli("Retirer cette transmission ?", "Elle disparaîtra pour toute la faction.", "Retirer")) return;
    refaire("annonce_desepingler", { p_id:Number(b.dataset.desepingler) });
  }));
  const be = z.querySelector("#reg-epingle-btn");
  if(be) be.addEventListener("click", () => {
    if(typeof refusPrison === "function" && refusPrison("épingler une transmission")) return;
    refaire("annonce_epingler", { p_texte:(z.querySelector("#reg-epingle-txt").value || "").trim() });
  });
}

/* v1.51 — les Régents de toutes les factions (noms publics), gardés 60 s. */
let _regentsCache = null, _regentsTs = 0;
async function _chargerRegents(){
  if(_regentsCache && Date.now() - _regentsTs < 60000) return _regentsCache;
  try{ const { data } = await sb.rpc("regents_factions"); if(data && data.ok){ _regentsCache = data.liste || []; _regentsTs = Date.now(); } }
  catch(e){ if(typeof _catchLog==="function") _catchLog(e, "gouvernement.js#regents"); }
  return _regentsCache || [];
}
