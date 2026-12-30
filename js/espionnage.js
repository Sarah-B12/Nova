/* ===========================================================
   ESPIONNAGE — Bureau de l'Ombre (hack de faction) + mini-jeu F1.
   Espionner une faction (2×/j/faction) : cible une info (caisse, cible d'expédition,
   nb d'enrôlés, annonce). Difficulté ↑ selon la Détection de la cible.
   Échec → risque de prison (atténué par l'Agilité). Rapports stockés 3 j.
   v4.06 (K417) : poser une cible dans le dos d'une rivale (mêmes essais), fouiller son propre réseau (« L'intrus »).
   =========================================================== */
(function(){ if(document.querySelector("#esp-style")) return;
  const st=document.createElement("style"); st.id="esp-style";
  st.textContent=`
    #esp-f1 .modale-boite{ text-align:center; }
    /* v4.05 (K416) — le relevé du cycle : le violet est celui du Protocole. */
    .releve{ border:1px solid #6b4fa8; border-radius:10px; background:#140f26; padding:12px 14px; font-family:"Space Mono",monospace; font-size:13px; }
    .releve-tete{ display:flex; justify-content:space-between; flex-wrap:wrap; gap:4px 12px; color:#b79cf0; font-size:11px; letter-spacing:.06em; border-bottom:1px solid #6b4fa855; padding-bottom:7px; margin-bottom:6px; }
    .releve-ligne{ display:flex; align-items:baseline; gap:8px; padding:4px 0; }
    .releve-ligne span{ color:#b9b4cc; } .releve-ligne i{ flex:1; border-bottom:1px dotted #6b4fa877; min-width:12px; }
    .releve-ligne b{ color:#f3eefe; text-align:right; } .releve-ligne em{ color:#5b478c; font-style:normal; letter-spacing:-1px; }
    .releve-barricade{ margin:8px 0 0; color:#ff7d86; font-size:13px; }
    .releve-carnet{ margin-top:12px; font-size:13px; } .releve-carnet p{ margin:4px 0 0; overflow-wrap:anywhere; } .releve-carnet textarea{ margin-top:6px; width:100%; box-sizing:border-box; }
    /* v4.06 (K417) — « L'intrus », le mini-jeu de la fouille. */
    .int-tete{ display:flex; justify-content:space-between; align-items:center; font-size:13px; color:var(--sourdine); margin:6px 0; }
    .int-pts{ display:flex; gap:5px; } .int-pts i{ width:10px; height:10px; border-radius:50%; border:1px solid var(--orange,#ff8a3d); } .int-pts i.ok{ background:var(--orange,#ff8a3d); }
    .int-temps{ height:5px; border-radius:3px; background:#1b2c42; overflow:hidden; margin-bottom:12px; } .int-temps i{ display:block; height:100%; background:var(--orange,#ff8a3d); transform-origin:left; }
    .int-grille{ display:grid; gap:4px; margin:0 auto; touch-action:manipulation; }
    .int-case{ aspect-ratio:1; display:grid; place-items:center; border:1px solid var(--line); border-radius:7px; background:#0f1830; color:var(--bleu,#7fb4ff); padding:0; margin:0; cursor:pointer; min-width:0; }
    .int-case .gly{ width:56%; height:78%; color:inherit; } .int-case:focus-visible{ outline:2px solid var(--orange,#ff8a3d); }
    .int-case.ok{ background:#24421d; border-color:var(--vert,#8bd450); color:#d6f5bb; } .int-case.ko{ background:#4d1f22; border-color:#ff5257; color:#ffb0b4; }
    .int-msg{ min-height:26px; margin-top:10px; text-align:center; }
    .f1-grille{ display:grid; gap:6px; margin:12px auto; max-width:320px; }
    .f1-case{ aspect-ratio:1; border:1px solid var(--line); border-radius:8px; background:#0f1830; cursor:pointer; transition:background .08s; }
    .f1-case.on{ background:var(--orange,#ff8a3d); box-shadow:0 0 10px var(--orange,#ff8a3d); }
    .f1-case.ok{ background:var(--vert,#8bd450); }
    .f1-case.ko{ background:#ff5257; }
    .f1-msg{ min-height:22px; margin-top:4px; }
    .p1-nodes{ display:flex; gap:8px; justify-content:center; margin:12px 0; flex-wrap:wrap; }
    .p1-node{ width:38px; height:38px; border-radius:50%; border:1px solid var(--line); background:#0f1830; cursor:pointer; }
    .p1-node.on{ background:var(--orange,#ff8a3d); box-shadow:0 0 10px var(--orange,#ff8a3d); }
    .p2-piste{ position:relative; height:46px; background:#0f1830; border:1px solid var(--line); border-radius:8px; margin:12px 0; overflow:hidden; }
    .p2-zone{ position:absolute; top:0; bottom:0; left:68%; width:20%; background:rgba(255,82,87,.18); border-left:2px solid #ff5257; border-right:2px solid #ff5257; }
    .p2-bloc{ position:absolute; top:9px; width:22px; height:28px; margin-left:-11px; background:var(--orange,#ff8a3d); border:none; border-radius:5px; cursor:pointer; box-shadow:0 0 6px rgba(255,138,61,.6); }
    .p3-palette{ display:flex; gap:6px; justify-content:center; margin:10px 0; flex-wrap:wrap; }
    .p3-sym{ width:40px; height:40px; border:1px solid var(--line); border-radius:8px; background:#0f1830; font-size:20px; cursor:pointer; }
    .p3-sym.sel{ border-color:var(--orange,#ff8a3d); }
    .p3-slots{ display:flex; gap:6px; justify-content:center; margin:8px 0; }
    .p3-slot{ width:40px; height:40px; border:1px dashed var(--line); border-radius:8px; display:grid; place-items:center; font-size:20px; background:rgba(15,24,48,.5); }
    .p3-essais{ margin:8px 0; }
    .p3-essai{ display:flex; gap:6px; justify-content:center; align-items:center; margin:4px 0; }
    .p3-mini{ width:30px; height:30px; border-radius:6px; display:grid; place-items:center; font-size:15px; background:#0f1830; border:1px solid var(--line); }
    .p3-ind{ font-size:12px; color:var(--sourdine); margin-left:6px; }
    .f2-bar{ position:relative; height:28px; background:#0f1830; border:1px solid var(--line); border-radius:8px; margin:8px auto; cursor:pointer; overflow:hidden; max-width:340px; }
    .f2-zone{ position:absolute; top:0; bottom:0; background:rgba(139,212,80,.22); border-left:2px solid var(--vert,#8bd450); border-right:2px solid var(--vert,#8bd450); }
    .f2-curseur{ position:absolute; top:3px; bottom:3px; width:6px; margin-left:-3px; background:var(--orange,#ff8a3d); border-radius:3px; box-shadow:0 0 8px var(--orange,#ff8a3d); }
    .f2-bar.ok{ border-color:var(--vert,#8bd450); }
    .f2-bar.ko{ border-color:#ff5257; }
  `;
  document.head.appendChild(st);
})();

function _espInfoNom(i){ return {caisse:"Caisse","expedition_cible":"Cible d'expédition",enroles:"Nb d'enrôlés",annonce:"Transmission du Régent",cible:"Cible"}[i]||i; }
/* La Transmission peut faire plusieurs paragraphes : elle noierait le journal
   et allongerait la ligne de rapport. On la replie et on la garde hors du
   journal — le rapport d'espionnage est son seul lieu de lecture. */
function _espEstLong(info){ return info === "annonce"; }

/* Style du repli, injecté une fois. */
(function(){
  if(typeof document==="undefined" || document.querySelector("#esp-style")) return;
  const st=document.createElement("style"); st.id="esp-style";
  st.textContent = `
    /* La ligne longue passe en colonne : le repli occupe toute la largeur au
       lieu d'être coincé dans un item de flex horizontal. */
    .esp-long{ flex-direction:column; align-items:stretch; }
    .esp-long .poste-txt{ display:block; width:100%; }
    .esp-det{ margin-top:6px; border:1px solid var(--line); border-radius:8px; background:#0f1830; }
    .esp-det summary{ cursor:pointer; padding:6px 10px; font-size:12px; color:var(--orange-hi,#ffb060); }
    .esp-det[open] summary{ border-bottom:1px solid var(--line); }
    .esp-txt{ padding:9px 11px; font-size:13px; line-height:1.55; white-space:pre-wrap; word-break:break-word; }
  `;
  document.head.appendChild(st);
})();

async function majBureauOmbre(el, fac){
  if(!el) return;
  el.innerHTML=`<p class="vide">Chargement…</p>`;
  const roles=(typeof _chargerMesRolesGouv==="function")?await _chargerMesRolesGouv():[];
  const estOmbre=roles.includes("espion");
  let rapports=[];
  try{ await sb.rpc("espionnage_purge"); const { data } = await sb.from("espionnage").select("*").order("cree_le",{ascending:false}).limit(30); rapports=data||[]; }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "espionnage.js#1"); }
  /* v4.05 (v362, K416) — le relevé du cycle (une seule demande ; avant : le ménage puis la liste des renseignements). */
  let releve=null; try{ const { data, error } = await sb.rpc("releve_lire"); if(error) throw new Error(error.message); releve=data; }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "espionnage.js#2"); }
  /* v4.06 (v363, K417) — les cibles : demandées et montrées à l'Ombre SEULE (le serveur refuse les autres). */
  let cib=null; if(estOmbre) try{ const { data, error } = await sb.rpc("cibles_lire"); if(error) throw new Error(error.message); cib=data; }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "espionnage.js#cibles"); }
  let h=`<h3>Bureau de l'Ombre</h3>`;
  h+=releveHtml(releve, estOmbre);
  if(estOmbre) h+=ciblesHtml(cib, fac);
  if(estOmbre){
    const cibles=(typeof FACTIONS!=="undefined"?FACTIONS:[]).filter(f=>f.id!==fac).map(f=>`<option value="${f.id}">${f.nom}</option>`).join("");
    h+=`<h4 class="gsec">Pirater une faction</h4>`;
    h+=`<div class="reg-compose"><select id="esp-cible" class="gouv-textarea" style="padding:8px">${cibles}</select><select id="esp-info" class="gouv-textarea" style="padding:8px"><option value="caisse">Caisse</option><option value="expedition_cible">Cible d'expédition</option><option value="enroles">Nb d'enrôlés</option><option value="annonce">Transmission du Régent</option><option value="cible">Poser une cible (pour lundi)</option></select><button class="mini" id="esp-sonder">Sonder la cible</button><div id="esp-statut" class="itip-gris"></div><button class="mini" id="esp-hack" disabled>Lancer le hack</button></div>`;
    h+=`<p class="itip-gris" style="font-size:12px">2 tentatives/jour par faction. La difficulté monte avec la <b>Détection (👁️)</b> de la cible. Un échec peut t'envoyer en <b>prison</b> (risque réduit par ton <b>Agilité</b>). Une seule <b>cible</b> posée par semaine, jamais deux fois de suite sur la même faction.</p>`;
  } else h+=`<p class="itip-gris">L'espionnage est réservé à l'Ombre. Tu peux consulter les rapports ci-dessous.</p>`;
  h+=`<h4 class="gsec">Rapports d'espionnage (3 jours)</h4>`;
  if(!rapports.length) h+=`<p class="vide">Aucun rapport pour l'instant.</p>`;
  else h+=rapports.map(r=>{ const cn=(typeof _expCibleNom==="function")?_expCibleNom(r.cible):r.cible; const dt=(typeof _dateHeure==="function")?_dateHeure(r.cree_le):"";
    const tete = `<span class="itip-gris">${dt}</span> · <b>${cn}</b> · ${r.reussi?'<span class="or">réussi</span>':'<span style="color:#ff5257">échec</span>'} · ${_espInfoNom(r.info)}`;
    // Résultat long (Transmission) : replié dans un <details> plutôt qu'étalé.
    if(r.reussi && r.resultat && _espEstLong(r.info)){
      const rendu = (typeof _formatMur==="function") ? _formatMur(r.resultat) : (r.resultat||"").replace(/</g,"&lt;");
      /* ⚠ Le </div> manquait : le HTML devenait déséquilibré et les rapports
         suivants s'imbriquaient dans celui-ci au lieu de se suivre — d'où des
         blocs côte à côte dans une colonne étroite. Et un <div> ne peut pas
         vivre dans un <span> : la ligne longue utilise donc des <div>. */
      return `<div class="poste-ligne esp-long">
        <div class="poste-txt">${tete}
          <details class="esp-det"><summary>Lire la transmission interceptée</summary>
          <div class="esp-txt">${rendu}</div></details>
        </div></div>`;
    }
    return `<div class="poste-ligne"><span class="poste-txt">${tete}${r.reussi&&r.resultat?` · <b>${(r.resultat||"").replace(/</g,"&lt;")}</b>`:""}</span></div>`; }).join("");
  el.innerHTML=h;
  _releveCarnetBrancher(el);

  if(estOmbre){
    const bf=el.querySelector("#esp-fouiller"); if(bf) bf.addEventListener("click", async()=>{ bf.disabled=true; await fouillerReseau(); if(typeof majCentre==="function") majCentre(); });
    let _det=0, _restant=0, _contre=false;
    el.querySelector("#esp-sonder").addEventListener("click", async()=>{
      const cible=el.querySelector("#esp-cible").value;
      const { data:res, error } = await sb.rpc("espionnage_cible",{ p_cible:cible });
      const st=el.querySelector("#esp-statut"); const hb=el.querySelector("#esp-hack");
      if(error || !res || !res.ok){ st.textContent="Sondage impossible."; hb.disabled=true; return; }
      _det=res.detection; _restant=res.restant; _contre=!!res.contre;
      st.innerHTML=`Détection de la cible : <b>${_det}</b> 👁️ · tentatives restantes aujourd'hui : <b>${_restant}</b>${_contre?' · <b style="color:#ff5257">Contre-espionnage actif — hack plus difficile !</b>':''}`;
      hb.disabled = _restant<=0;
    });
    el.querySelector("#esp-hack").addEventListener("click", async()=>{
      const cible=el.querySelector("#esp-cible").value, info=el.querySelector("#esp-info").value;
      if(_restant<=0){ journal("Plus de tentatives aujourd'hui contre cette faction.","alerte"); return; }
      if(info==="cible"){ const non=_cibleRefus(cib && cib.silence ? "silence" : cib && cib.posees && cib.posees[cib.prochain] ? "deja_posee" : cib && cib.posees && cib.posees[cib.cycle]===cible ? "meme_cible" : null); if(non){ journal(non,"alerte"); return; } }   // v4.06
      /* v2.96 (v298, K270) — la partie s'ouvre au SERVEUR avant le mini-jeu : `espionner` ne compte « réussi » que
         pour une partie ouverte depuis 3 s à 10 min, sur cette cible ; et c'est lui qui tire la prison d'un raté. */
      let eng = null; try{ ({ data:eng } = await sb.rpc("jeu_engager",{ p_jeu:"espion", p_detail: cible + ":" + info })); }
      catch(e){ if(typeof _catchLog==="function") _catchLog(e, "espionnage.js#engager"); }
      if(!eng || !eng.ok){ journal(eng && eng.err==="pas_ombre" ? "Seule l'Ombre de ta faction peut espionner." : ((typeof _gouvRefus==="function" && _gouvRefus(eng)) || "Espionnage impossible pour l'instant."),"alerte"); return; }
      if(typeof noterEngagement==="function") noterEngagement("espion");   // v3.81 : 3 s au moins
      const jeu=Math.random()<0.5?_espF1:_espF2;
      const reussi=await jeu(_det + (_contre?3:0));
      if(reussi && typeof patienterMin==="function") await patienterMin("espion", 3400);
      const { data:res, error } = await sb.rpc("espionner",{ p_cible:cible, p_info:info, p_reussi:reussi });
      if(error || !res || !res.ok){ if(res&&res.err==="limite") journal("Limite atteinte.","alerte"); else journal(_cibleRefus(res&&res.err) || (typeof _gouvRefus==="function" && _gouvRefus(res)) || "Espionnage impossible.","alerte"); return; }
      if(res.reussi){ if(typeof gagnerXp==="function") gagnerXp(5);
        /* ⚠ Le texte intercepté ne va PAS au journal quand il est long : une
           Transmission de plusieurs paragraphes y serait illisible et
           chasserait tout le reste. On renvoie vers le rapport. */
        if(info==="cible") journal(`Cible posée dans le dos ${facNom(cible, "de")}. Lundi, le Protocole la regardera de plus près.`,"gain");
        else if(_espEstLong(info)) journal(`Espionnage réussi — Transmission ${facNom(cible, "de")} interceptée. À lire dans les rapports.`,"gain");
        else journal(`Espionnage réussi — ${_espInfoNom(info)} ${facNom(cible, "de")} : ${res.resultat}`,"gain"); }
      else{ journal(info==="cible" ? "Raté : la cible n'est pas posée." : "Espionnage raté.","alerte"); _prisonEspion(cible, res.prison); }
      if(typeof majCentre==="function") majCentre();
    });
  }
}
/* ===========================================================
   LES CIBLES — v4.06 (v363, K417)
   Une Ombre pose une cible dans le dos d'une rivale : au lundi suivant, le Protocole la note plus haut (+25, deux cibles comptées au plus).
   La rivale peut fouiller son propre réseau, une fois par jour : elle apprend d'abord qu'une cible est posée, puis, un autre jour, par qui.
   ⚠ La cible trouvée RESTE (choix de l'autrice, 29/12) : l'Ombre prévient l'Architecte, la faction se prépare.
   ⚠ Bloc montré à l'Ombre seule ; ses gestes, réussis ou ratés, vont à la Chronique du gouvernement (écrits par le serveur).
   =========================================================== */
function _cibleRefus(err){ return { silence:"Le Protocole est silencieux : une cible ne servirait à rien.", deja_posee:"Ta faction a déjà posé sa cible pour lundi.",
  meme_cible:"Ta faction a déjà ciblé celle-ci cette semaine. Choisis-en une autre." }[err] || null; }
function ciblesHtml(d, fac){
  let h = `<h4 class="gsec">Cibles</h4>`;
  if(!d || !d.ok) return h + `<p class="vide">Les cibles sont illisibles pour le moment.</p>`;
  if(d.silence) return h + `<p class="vide">Le Protocole est silencieux : personne ne pose de cible.</p>`;
  const nom = i => echapper(typeof facNom === "function" ? facNom(i, "Le") : i), inconnu = `<em aria-label="inconnu">▓▓▓▓</em>`;
  const ligne = (t, v) => `<div class="releve-ligne"><span>${t}</span><i></i>${v}</div>`;
  const carte = (lundi, titre) => {
    const n = (d.sur_nous || []).filter(x => x.lundi === lundi), posee = (d.posees || {})[lundi];
    if(lundi === d.cycle && !n.length && !posee) return "";   // le cycle en cours ne se montre que s'il y a quelque chose à en dire
    return `<div class="releve" style="margin-bottom:8px"><div class="releve-tete"><span>${titre}</span><span>réseau ${echapper(typeof facNom === "function" ? facNom(fac, "de") : fac)}</span></div>`
      + ligne("Posée par nous", `<b>${posee ? nom(posee) : "aucune"}</b>`)
      + ligne("Posée sur nous", n.length ? `<b>oui, ${n.length > 1 ? ["","","deux","trois","quatre"][n.length] || n.length : "une"}</b>` : d.vu_le ? `<b>aucune (vu ${_releveJour(d.vu_le)})</b>` : inconnu)
      + n.map(x => ligne("Par qui", x.auteur ? `<b>${nom(x.auteur)}</b>` : inconnu)).join("") + `</div>`;
  };
  return h + carte(d.prochain, "POUR LE CYCLE DE LUNDI") + carte(d.cycle, "CYCLE EN COURS")
    + `<p class="itip-gris" style="font-size:12px;margin:6px 0 8px">Une faction ciblée attire davantage le Protocole pendant tout le cycle. La fouille dit d'abord si une cible est posée sur nous, puis, un autre jour, par qui. Elle ne l'enlève pas. Ce que tu fais ici est noté dans la <b>Chronique</b> du gouvernement.</p>`
    + `<button class="mini" id="esp-fouiller"${d.restant > 0 ? "" : " disabled"}>${d.restant > 0 ? "Fouiller notre réseau (1 essai aujourd'hui)" : "Fouille déjà faite aujourd'hui"}</button>`;
}
async function fouillerReseau(){
  if(typeof enPrison==="function" && enPrison()){ journal("Impossible : tu es en prison.","alerte"); return; }
  await _espConsigne("Fouiller notre réseau",
    "Si une autre Ombre a posé une cible chez nous, elle y a laissé un signe de trop. Cinq grilles, de plus en plus serrées : plusieurs signes s'y mêlent et reviennent, sauf un. Touche-le avant la fin du temps. <b>Une seule erreur, ou une partie quittée, et la fouille est perdue jusqu'à demain.</b>");
  /* L'essai est compté dès l'ouverture, côté serveur : recharger la page ne rend pas la partie. */
  let o = null; try{ const r = await sb.rpc("fouille_ouvrir"); if(r.error) throw new Error(r.error.message); o = r.data; }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "espionnage.js#fouille-ouvrir"); }
  if(!o || !o.ok){ const err = o && o.err; journal(err==="limite" ? "Notre réseau a déjà été fouillé aujourd'hui. Reviens demain." : err==="pas_ombre" ? "Seule l'Ombre de ta faction peut fouiller." : err==="silence" ? _cibleRefus(err)
    : ((typeof _gouvRefus==="function" && _gouvRefus(o)) || "Fouille impossible pour l'instant."),"alerte"); return; }
  if(typeof noterEngagement==="function") noterEngagement("fouille");
  const reussi = await _espIntrus();
  if(reussi && typeof patienterMin==="function") await patienterMin("fouille", 5400);
  let d = null; try{ const r = await sb.rpc("fouille_finir", { p_reussi:reussi }); if(r.error) throw new Error(r.error.message); d = r.data; }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "espionnage.js#fouille-finir"); }
  if(!d || !d.ok){ journal("La fouille n'a pas abouti.","alerte"); return; }
  if(d.reussi && typeof gagnerXp==="function") gagnerXp(5);
  if(d.resultat==="presence") journal(d.nb > 1 ? `Fouille réussie — ${d.nb} cibles sont posées sur nous.` : "Fouille réussie — une cible est posée sur nous. Reste à savoir par qui.","gain");
  else if(d.resultat==="auteur") journal(`Fouille réussie — la cible ${d.pour_lundi ? "posée pour lundi" : "de cette semaine"} vient ${facNom(d.auteur, "de")}.`,"gain");
  else if(d.resultat==="tout_su") journal("Fouille réussie — rien de nouveau dans notre réseau.","gain");
  else if(d.resultat==="rien") journal("Fouille réussie — aucune cible sur nous aujourd'hui.","gain");
  else journal("Fouille ratée. Reviens demain.","alerte");
}
/* ---------- Mini-jeu « L'intrus » ----------
   Aucune grille n'est uniforme (l'intrus sautait aux yeux, essai du 29/12) : 3 à 7 signes cousins se mêlent, chacun au moins trois fois, et
   chaque détail de l'intrus (forme, point, barre…) existe aussi ailleurs dans la grille. ⚠ Les signes viennent de GLYPHES_ANCIEN, sans leur son. */
const INT_GRILLES = [ {n:4,k:3,s:7}, {n:5,k:4,s:8}, {n:5,k:6,s:10}, {n:6,k:5,s:11}, {n:6,k:7,s:12} ];
const _intVus = INT_GRILLES.map(() => []);
function _intTirer(g){
  const hz = t => t[Math.floor(Math.random()*t.length)], pareil = (a,b) => a[0]===b[0] && a[1]===b[1];
  const mele = t => { t=t.slice(); for(let i=t.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [t[i],t[j]]=[t[j],t[i]]; } return t; };
  const formes = Object.values(GLYPHES_ANCIEN).filter((x,i,t) => t.findIndex(y => pareil(x,y))===i), { n, k } = INT_GRILLES[g], total = n*n;
  for(;;){
    const faux = hz(formes); if(_intVus[g].some(v => pareil(v.faux, faux))) continue;   // ni le même intrus, ni la même place que les dernières parties
    const freres = formes.filter(x => x[0]===faux[0] && !pareil(x,faux)), cousins = formes.filter(x => x[0]!==faux[0] && x[1]===faux[1]); if(!freres.length || !cousins.length) continue;
    const un = hz(freres), deux = hz(cousins), bases = [faux[0], deux[0]]; if(k>4) bases.push(hz(formes.map(x => x[0]).filter(b => !bases.includes(b))));
    const reste = mele(formes.filter(x => bases.includes(x[0]) && ![faux,un,deux].some(y => pareil(x,y)))); if(reste.length < k-2) continue;
    const presents = [un, deux, ...reste.slice(0,k-2)], ou = hz([...Array(total).keys()].filter(i => !_intVus[g].some(v => v.ou===i)));
    _intVus[g].push({ ou, faux }); if(_intVus[g].length > 6) _intVus[g].shift();
    const cases = mele([...Array(total-1).keys()].map(i => presents[i%k])); cases.splice(ou, 0, faux); return { n, ou, cases };
  }
}
function _espIntrus(){
  return new Promise(resolve => {
    const m = document.createElement("div"); m.className = "modale"; m.id = "esp-intrus"; m.hidden = false; m.innerHTML = `<div class="membrane modale-boite"></div>`;
    document.body.appendChild(m); const boite = m.firstChild; let g = 0;
    const sortir = ok => { m.remove(); resolve(ok); };
    const grille = () => {
      const T = _intTirer(g), sec = INT_GRILLES[g].s;
      boite.innerHTML = `<h2>L'intrus</h2><div class="int-tete"><span>Grille ${g+1} sur ${INT_GRILLES.length}</span><span class="int-pts">${INT_GRILLES.map((_,i) => `<i class="${i<g?"ok":""}"></i>`).join("")}</span></div>
        <div class="int-temps"><i></i></div><div class="int-grille" style="grid-template-columns:repeat(${T.n},1fr);max-width:${Math.min(400,T.n*66)}px"></div><div class="int-msg itip-gris">Un seul signe n'a pas de semblable.</div>`;
      const z = boite.querySelector(".int-grille"), barre = boite.querySelector(".int-temps i"), msg = boite.querySelector(".int-msg"), t0 = Date.now(); let clos = false;
      const cases = T.cases.map((c,i) => { const b = document.createElement("button"); b.className = "int-case"; b.setAttribute("aria-label", "signe " + (i+1)); b.innerHTML = glypheFormeSVG(c); z.appendChild(b); b.onclick = () => fin(i===T.ou, i, "Ce n'était pas lui."); return b; });
      const minuteur = setInterval(() => { const r = 1 - (Date.now()-t0)/(sec*1000); if(r <= 0) return fin(false, null, "Trop tard."); barre.style.transform = `scaleX(${r})`; }, 60);
      function fin(ok, i, txt){
        if(clos) return; clos = true; clearInterval(minuteur); cases.forEach(b => b.onclick = null); cases[T.ou].classList.add("ok"); if(!ok && i != null) cases[i].classList.add("ko");
        if(!ok){ msg.className = "int-msg"; msg.innerHTML = `<b style="color:#ff5257">${txt}</b>`; setTimeout(() => sortir(false), 2200); return; }
        g++; setTimeout(() => g >= INT_GRILLES.length ? sortir(true) : grille(), 450);
      }
    };
    grille();
  });
}
async function hackerProtocoleDepuisCarte(){
  if(typeof surAnneauProtocole==="function" && !surAnneauProtocole()){ journal("Approche-toi du mur du Protocole pour le hacker.","alerte"); return; }
  if(typeof enPrison==="function" && enPrison()){ journal("Impossible : tu es en prison.","alerte"); return; }
  let d; try{ const r=await sb.rpc("hack_protocole_dispo"); d=r.data; }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "espionnage.js#3"); }
  if(!d || !d.ombre){ journal("Seule l'Ombre de ta faction peut hacker le Protocole.","alerte"); return; }
  /* v1.09 — la limite n'est plus toujours 1 : les Veilleurs (50+ chez un membre
     du gouvernement) en donnent une seconde. Le serveur renvoie `limite`. */
  if(d.silence){ journal("Le Protocole ne transmet rien en ce moment : il n'y a rien à intercepter.","alerte"); return; }   // v4.05 (K416)
  if(d.complet){ journal("Le relevé de ce cycle est déjà complet. Il se videra lundi.","alerte"); return; }
  if(d.restant<=0){ journal(d.deja ? "Ta faction a déjà sa ligne du jour. Reviens demain." : "Tentative ratée aujourd'hui. Reviens demain.","alerte"); return; }
  if(d.veilleurs && d.restant>1) journal("Les Veilleurs t'offrent un second essai aujourd'hui, si le premier rate.","gain","vol");
  /* v2.96 (v298, K270) — la partie s'ouvre au serveur avant le mini-jeu (3 s à 10 min). */
  let eng = null; try{ ({ data:eng } = await sb.rpc("jeu_engager",{ p_jeu:"hack", p_detail:"" })); }
  catch(e){ if(typeof _catchLog==="function") _catchLog(e, "espionnage.js#engager-hack"); }
  if(!eng || !eng.ok){ journal(eng && eng.err==="anneau" ? "Approche-toi du mur du Protocole pour le hacker." : ((typeof _gouvRefus==="function" && _gouvRefus(eng)) || "Hack impossible pour l'instant."),"alerte"); return; }   // v3.45 (v333)
  if(typeof noterEngagement==="function") noterEngagement("hack");   // v3.81 : 3 s au moins
  const reussi=await _lancerHackProto();
  if(reussi && typeof patienterMin==="function") await patienterMin("hack", 3400);
  const { data:res, error } = await sb.rpc("hacker_protocole",{ p_reussi:reussi });
  if(error || !res || !res.ok){ if(res&&res.err==="limite") journal("Ta faction a déjà eu sa tentative aujourd'hui.","alerte");
    else if(res&&(res.err==="silence"||res.err==="complet")) journal("Plus rien à intercepter pour ce cycle.","alerte");
    else if(res&&res.err==="anneau") journal("Tu t'es éloigné du mur du Protocole : le hack n'a pas abouti.","alerte");   // v3.45 (v333)
    else journal((typeof _gouvRefus==="function" && _gouvRefus(res)) || "Hack impossible.","alerte"); return; }
  if(res.reussi && typeof gagnerXp==="function") gagnerXp(8);
  if(res.reussi){
    journal(`Une ligne du relevé est lisible — ${_releveNom(res.ligne)} : ${_releveValeur(res.ligne, res.valeur)}. Elle est notée au Bureau de l'Ombre.`,"gain");
  }
  else{   // v3.48 (v337, K360) : la patrouille (70 %) est tirée par le serveur (hacker_protocole → `patrouille`)
    journal(res.patrouille ? "Hack du Protocole raté ! Une patrouille t'a repéré…" : "Hack du Protocole raté ! Une patrouille rôde, mais elle ne t'a pas vu.","alerte");
    if(res.patrouille && typeof ouvrirPatrouille==="function") ouvrirPatrouille();
  }
}
/* ===========================================================
   LE RELEVÉ DU CYCLE — v4.05 (v362, K416)
   Chaque lundi, le Protocole fait son plan et n'en change plus de la semaine (nova_protocole_planifier). La faction en découvre UNE
   ligne par jour, quand son Ombre pirate l'anneau. Le serveur ne rend que les lignes découvertes : rien d'autre n'arrive ici.
   Le carnet : ce qu'une autre Ombre a raconté ; écrit par l'Ombre, lu par toute la faction, vidé avec le cycle.
   =========================================================== */
const RELEVE_LIGNES = [
  ["anneau","Unités à l'anneau"], ["attaques","Unités en attaque"], ["patrouilles","Unités en patrouille"], ["correction","Renforcé depuis lundi"],
  ["critere","Critère suivi"], ["premiere","Cible prioritaire"], ["epargnee","Faction épargnée"], ["chez_nous","Attaques chez nous"],
  ["vues","Défenses vues chez nous"]   // v4.08 (v365, K420) : ce que le Protocole a lu de nos objets de défense
];
const RELEVE_CRITERES = { caisse:"caisses pleines", defense:"défenses faibles", absents:"joueurs hors de Silène", fragments:"fragments" };
const RELEVE_CORRECTIONS = { anneau:"son anneau", attaques:"ses attaques", patrouilles:"ses patrouilles", aucune:"rien" };
function _releveNom(l){ const x = RELEVE_LIGNES.find(z => z[0] === l); return x ? x[1] : String(l || ""); }
function _releveJour(j){ return new Date(j + "T12:00:00").toLocaleDateString("fr-FR", { weekday:"long" }); }
function _releveValeur(l, v){
  if(l === "critere") return RELEVE_CRITERES[v] || String(v || "—");
  if(l === "correction") return RELEVE_CORRECTIONS[v] || String(v || "—");
  if(l === "premiere" || l === "epargnee") return (!v || v === "aucune") ? "aucune" : (typeof facNom === "function" ? facNom(v, "Le") : String(v));
  if(l === "chez_nous") return Array.isArray(v) && v.length ? v.map(a => `${_releveJour(a.jour)}, ${a.force}`).join(" · ") : "aucune";
  if(l === "vues"){ if(typeof v === "string"){ try{ v = JSON.parse(v); }catch(_){ return v; } } return v && v.total ? `${v.vus} sur ${v.total}` : "rien à voir"; }
  return String(v == null ? "—" : v);
}
function releveHtml(d, estOmbre){
  let h = `<h4 class="gsec">Relevé du cycle</h4>`;
  if(!d || !d.ok) return h + `<p class="vide">Le relevé est illisible pour le moment.</p>`;
  if(d.silence) return h + `<p class="vide">Le Protocole ne transmet rien en ce moment.</p>`;
  const connues = d.lignes || {}, n = Object.keys(connues).length;
  h += `<div class="releve"><div class="releve-tete"><span>PROTOCOLE — CYCLE EN COURS</span><span>jusqu'à lundi · ${n} ligne${n > 1 ? "s" : ""} sur ${d.total || 8}</span></div>`
    + RELEVE_LIGNES.map(([id, nom]) => `<div class="releve-ligne"><span>${nom}</span><i></i>${Object.prototype.hasOwnProperty.call(connues, id)
        ? `<b>${echapper(_releveValeur(id, connues[id]))}</b>` : `<em aria-label="inconnu">▓▓▓▓</em>`}</div>`).join("") + `</div>`;
  if(d.barricade) h += `<p class="releve-barricade">L'anneau est barricadé jusqu'à ${_releveJour(d.barricade)} compris : aucune expédition n'a de chance.</p>`;
  h += `<p class="itip-gris" style="font-size:12px;margin:6px 0 0">${estOmbre
      ? "Pirate le Protocole <b>au pied de son anneau</b> (sur la carte) : chaque réussite dévoile une ligne, une seule par jour. Un échec peut attirer une patrouille."
      : "Ton Ombre en dévoile une ligne par jour, au pied de l'anneau."} Lundi, il refait ses calculs et la fiche se vide.</p>`;
  h += `<div class="releve-carnet"><b>Carnet de l'Ombre</b>`;
  if(estOmbre) h += `<textarea id="releve-carnet" class="gouv-textarea" maxlength="600" rows="3" placeholder="Ce qu'une autre Ombre t'a raconté…">${echapper(d.carnet || "")}</textarea>
    <div class="actions"><button class="mini" id="releve-noter">Enregistrer</button><span class="itip-gris" id="releve-note-etat" style="font-size:12px"></span></div>`;
  else h += d.carnet ? `<p>${echapper(d.carnet).replace(/\n/g, "<br>")}</p>` : `<p class="itip-gris">Rien de noté.</p>`;
  return h + `</div>`;
}
function _releveCarnetBrancher(el){
  const b = el.querySelector("#releve-noter"), t = el.querySelector("#releve-carnet"), z = el.querySelector("#releve-note-etat"); if(!b || !t) return;
  t.addEventListener("input", () => { if(z) z.textContent = "Pas encore enregistré."; });
  b.addEventListener("click", async () => {
    b.disabled = true;
    let d = null; try{ const r = await sb.rpc("releve_noter", { p_texte: t.value }); if(r.error) throw new Error(r.error.message); d = r.data; }
    catch(e){ if(typeof _catchLog === "function") _catchLog(e, "espionnage.js#carnet"); }
    b.disabled = false;
    if(d && d.ok){ if(z) z.textContent = "Enregistré."; return; }
    if(z) z.textContent = "";
    journal(d && d.err === "pas_ombre" ? "Seule l'Ombre écrit dans ce carnet." : ((typeof _gouvRefus === "function" && _gouvRefus(d)) || "Le carnet n'a pas été enregistré — réessaie."), "alerte");
  });
}
function _lancerHackProto(){ const j=[_hackP1,_hackP2,_hackP3]; return j[Math.floor(Math.random()*j.length)](); }
function _hackP1(){
  return new Promise(resolve=>{
    const n=9, scrambles=8, temps=25000;
    const toggle=(s,i)=>{ [i-1,i,i+1].forEach(j=>{ if(j>=0&&j<n) s[j]=!s[j]; }); };
    let state; do{ state=Array(n).fill(true); for(let k=0;k<scrambles;k++) toggle(state,Math.floor(Math.random()*n)); }while(state.every(x=>x));
    const m=document.createElement("div"); m.className="modale"; m.id="hp-p1"; m.hidden=false;
    m.innerHTML=`<div class="membrane modale-boite"><h2>Cascade de nœuds</h2><p class="itip-gris">Allume TOUS les nœuds. Cliquer un nœud inverse lui et ses deux voisins.</p><div class="p1-nodes"></div><div class="f1-msg" id="p1-msg"></div></div>`;
    document.body.appendChild(m);
    const cont=m.querySelector(".p1-nodes"); const msg=m.querySelector("#p1-msg"); const btns=[];
    let fini=false; const t0=Date.now();
    const render=()=>state.forEach((on,i)=>btns[i].classList.toggle("on",on));
    for(let i=0;i<n;i++){ const b=document.createElement("button"); b.className="p1-node"; cont.appendChild(b); btns.push(b);
      b.onclick=()=>{ if(fini) return; toggle(state,i); render(); if(state.every(x=>x)) fin(true); }; }
    render();
    const timer=setInterval(()=>{ if(fini){clearInterval(timer);return;} const r=temps-(Date.now()-t0); if(r<=0){clearInterval(timer); fin(false); return;} msg.textContent=Math.ceil(r/1000)+" s"; },250);
    function fin(ok){ fini=true; btns.forEach(b=>b.onclick=null); msg.innerHTML= ok?'<b class="or">Nœuds synchronisés !</b>':'<b style="color:#ff5257">Trace détectée.</b>'; setTimeout(()=>{ m.remove(); resolve(ok); },900); }
  });
}
function _hackP2(){
  return new Promise(resolve=>{
    const total=6, maxMiss=1, zoneA=68, zoneB=88, vit=0.9, gapMs=850;
    let intercept=0, miss=0, spawned=0, fini=false;
    const m=document.createElement("div"); m.className="modale"; m.id="hp-p2"; m.hidden=false;
    m.innerHTML=`<div class="membrane modale-boite"><h2>Interception de flux</h2><p class="itip-gris">Clique chaque programme quand il entre dans la <b style="color:#ff5257">zone rouge</b>. Ne laisse pas passer (1 échappé toléré).</p><div class="p2-piste"><div class="p2-zone"></div></div><div class="f1-msg" id="p2-msg">Interceptés : 0/${total}</div></div>`;
    document.body.appendChild(m);
    const piste=m.querySelector(".p2-piste"); const msg=m.querySelector("#p2-msg"); const blocs=[];
    const spawner=setInterval(()=>{ if(fini) return; if(spawned>=total){ clearInterval(spawner); return; } spawned++;
      const el=document.createElement("button"); el.className="p2-bloc"; el.style.left="0%"; piste.appendChild(el);
      const b={el,x:0,alive:true};
      el.onclick=()=>{ if(!b.alive||fini) return; if(b.x>=zoneA && b.x<=zoneB){ b.alive=false; el.remove(); intercept++; msg.textContent=`Interceptés : ${intercept}/${total}`; } };
      blocs.push(b);
    }, gapMs);
    const _pi={};   // v2.00 : pasImage
    function boucle(now){ if(fini) return;
      const k=pasImage(now,_pi);
      blocs.forEach(b=>{ if(!b.alive) return; b.x+=vit*k; b.el.style.left=b.x+"%"; if(b.x>100){ b.alive=false; b.el.remove(); miss++; if(miss>maxMiss){ fin(false); return; } } });
      if(!fini && spawned>=total && blocs.every(b=>!b.alive)){ fin(intercept>=total-maxMiss); return; }
      if(!fini) requestAnimationFrame(boucle);
    }
    requestAnimationFrame(boucle);
    function fin(ok){ if(fini) return; fini=true; clearInterval(spawner); msg.innerHTML= ok?'<b class="or">Flux intercepté !</b>':'<b style="color:#ff5257">Programme passé — alerte déclenchée.</b>'; setTimeout(()=>{ m.remove(); resolve(ok); }, 900); }
  });
}
function _hackP3(){
  return new Promise(resolve=>{
    const SYM=["◆","▲","●","■","★","✦"];
    const LON=4, MAXE=6;
    const code=[]; for(let i=0;i<LON;i++) code.push(Math.floor(Math.random()*SYM.length));
    let saisie=[]; let essais=0; let fini=false;
    const m=document.createElement("div"); m.className="modale"; m.id="hp-p3"; m.hidden=false;
    m.innerHTML=`<div class="membrane modale-boite"><h2>Reconstruction de signal</h2><p class="itip-gris">Retrouve le code de ${LON} symboles en ${MAXE} essais. Après chaque essai : ● bien placé, ○ présent mais mal placé.</p><div class="p3-slots" id="p3-slots"></div><div class="p3-palette" id="p3-pal"></div><button class="mini" id="p3-valider" disabled>Valider l'essai</button><div class="p3-essais" id="p3-essais"></div><div class="f1-msg" id="p3-msg">Encore ${MAXE} essais</div></div>`;
    document.body.appendChild(m);
    const slotsEl=m.querySelector("#p3-slots"), palEl=m.querySelector("#p3-pal"), essaisEl=m.querySelector("#p3-essais"), msg=m.querySelector("#p3-msg"), btn=m.querySelector("#p3-valider");
    function majSlots(){ slotsEl.innerHTML=""; for(let i=0;i<LON;i++){ const d=document.createElement("div"); d.className="p3-slot"; d.textContent = saisie[i]!=null?SYM[saisie[i]]:""; d.onclick=()=>{ if(fini) return; saisie.splice(i,1); majSlots(); btn.disabled=saisie.length!==LON; }; slotsEl.appendChild(d); } }
    SYM.forEach((s,idx)=>{ const b=document.createElement("button"); b.className="p3-sym"; b.textContent=s; b.onclick=()=>{ if(fini||saisie.length>=LON) return; saisie.push(idx); majSlots(); btn.disabled=saisie.length!==LON; }; palEl.appendChild(b); });
    majSlots();
    btn.addEventListener("click",()=>{
      if(fini||saisie.length!==LON) return;
      essais++;
      let bien=0, ailleurs=0; const cCode=[...code], cEss=[...saisie];
      for(let i=0;i<LON;i++){ if(cEss[i]===cCode[i]){ bien++; cCode[i]=cEss[i]=-1; } }
      for(let i=0;i<LON;i++){ if(cEss[i]===-1) continue; const j=cCode.indexOf(cEss[i]); if(j>=0){ ailleurs++; cCode[j]=-1; } }
      const row=document.createElement("div"); row.className="p3-essai";
      row.innerHTML=saisie.map(s=>`<div class="p3-mini">${SYM[s]}</div>`).join("")+`<span class="p3-ind">${"●".repeat(bien)}${"○".repeat(ailleurs)||(bien?"":"—")}</span>`;
      essaisEl.appendChild(row);
      if(bien===LON){ fin(true); return; }
      if(essais>=MAXE){ fin(false); return; }
      saisie=[]; majSlots(); btn.disabled=true; msg.textContent=(MAXE-essais<=1)?"Dernier essai !":`Encore ${MAXE-essais} essais`;   // v1.86
    });
    function fin(ok){ fini=true; btn.disabled=true; msg.innerHTML= ok?'<b class="or">Signal reconstruit !</b>':`<b style="color:#ff5257">Signal perdu.</b> Code : ${code.map(i=>SYM[i]).join(" ")}`; setTimeout(()=>{ m.remove(); resolve(ok); }, ok?900:1600); }
  });
}

/* v2.51 (K180, option A) — l'Agilité compte JUSQU'À 200. Avant : risque 60 % − 3 points par point
   d'Agilité, au moins 10 % (atteint à 17) ; durée 100 % − 3 % par point, au moins 40 % (atteint à 20) :
   au-delà de 20, l'Agilité ne servait plus à rien ici. Le début ne change pas ; ensuite le risque
   continue de baisser jusqu'à 2 % à 200, la durée jusqu'à 20 % (droites, sans palier).
   Client seul : le serveur (emprisonner) accepte toute durée d'au moins 1 s (BACKEND_PLAN, tableau des garde-fous). */
function espionRisquePrison(agi){
  agi = Math.max(0, +agi || 0);
  if(agi <= 17) return Math.max(0.10, 0.6 - agi*0.03);
  return Math.max(0.02, 0.10 - (agi - 17) * (0.08 / 183));
}
function espionDureePrison(agi){
  agi = Math.max(0, +agi || 0);
  if(agi <= 20) return Math.max(0.40, 1 - agi*0.03);
  return Math.max(0.20, 0.40 - (agi - 20) * (0.20 / 180));
}
/* ⚠ v2.96 (v298, K270) — le risque d'être pris et la durée sont tirés PAR LE SERVEUR (`espionner`, avec ces deux
   formules recopiées : espionRisquePrison / espionDureePrison restent la RÉFÉRENCE, et l'affichage du risque) ; il
   emprisonne lui-même et renvoie `prison` {faction, secondes}. Avant : tiré ici, et le jeu s'emprisonnait (ou pas). */
function _prisonEspion(cible, prison){
  if(prison && prison.secondes > 0){
    const ms=prison.secondes*1000;
    etat.prisonJusqua=Date.now()+ms; etat.prisonFaction=prison.faction||cible; if(typeof sauvegarder==="function") sauvegarder();
    const cn=(typeof _expCibleNom==="function")?_expCibleNom(cible):cible;
    journal("Repéré ! Tu es jeté dans la prison "+facNom(cible, "de")+".","alerte");   // v3.51 : « du Rhizome »
    if(typeof afficher==="function") afficher();
  } else {
    journal("Repéré, mais tu files avant qu'on t'attrape.","alerte");
  }
}

/* ---------- Mini-jeu F1 : Traversée de pare-feu (mémoire de chemin) ---------- */
/* ⚠ Les deux mini-jeux d'espionnage démarraient AUSSITÔT, sans expliquer la
   règle — contrairement au vol et au hack du Protocole, qui passent par
   _miniDemarrer (voler.js) et son écran de consigne. Un joueur découvrait le
   jeu en le perdant. `_espConsigne` ajoute la même étape ici : on lit, on
   clique, et alors seulement le chrono part. */
function _espConsigne(titre, texte){
  return new Promise(go=>{
    const m=document.createElement("div"); m.className="modale"; m.id="esp-consigne"; m.hidden=false;
    m.innerHTML=`<div class="membrane modale-boite"><h2>${titre}</h2>
      <p class="itip-gris" style="margin:0 0 6px">${texte}</p>
      <p class="itip-gris" style="margin:0 0 12px">Le compte à rebours démarre quand tu cliques.</p>
      <button class="valider" id="esp-c-go">Jouer</button></div>`;
    document.body.appendChild(m);
    m.querySelector("#esp-c-go").addEventListener("click", ()=>{ m.remove(); go(); });
  });
}

async function _espF1(det){
  await _espConsigne("Traversée de pare-feu",
    "Un chemin va s'illuminer case par case. Mémorise-le, puis reproduis-le dans le même ordre. Plus la cible est vigilante, plus le chemin est long et bref.");
  return new Promise(resolve=>{
    const n = det<=2?4 : det<=5?5 : 6;
    const len = det<=2?4 : det<=5?6 : 8;
    const flash = det<=2?650 : det<=5?500 : 380;
    const libres=[...Array(n*n).keys()]; const path=[];
    for(let i=0;i<len;i++){ const idx=Math.floor(Math.random()*libres.length); path.push(libres.splice(idx,1)[0]); }
    const m=document.createElement("div"); m.className="modale"; m.id="esp-f1"; m.hidden=false;
    m.innerHTML=`<div class="membrane modale-boite"><h2>Traversée de pare-feu</h2><p class="itip-gris">Mémorise le chemin qui s'illumine, puis reproduis-le dans l'ordre.</p><div class="f1-grille" style="grid-template-columns:repeat(${n},1fr)"></div><div class="f1-msg">Observe…</div></div>`;
    document.body.appendChild(m);
    const grille=m.querySelector(".f1-grille"); const msg=m.querySelector(".f1-msg"); const btns=[];
    for(let i=0;i<n*n;i++){ const b=document.createElement("button"); b.className="f1-case"; b.disabled=true; grille.appendChild(b); btns.push(b); }
    let k=0;
    const flashNext=()=>{
      if(k>0) btns[path[k-1]].classList.remove("on");
      if(k>=path.length){ setTimeout(saisie, 250); return; }
      btns[path[k]].classList.add("on"); k++; setTimeout(flashNext, flash);
    };
    setTimeout(flashNext, 500);
    function saisie(){
      msg.textContent="À toi : reproduis le chemin.";
      let pos=0;
      btns.forEach((b,i)=>{ b.disabled=false; b.onclick=()=>{
        if(i===path[pos]){ b.classList.add("ok"); pos++; if(pos>=path.length) fin(true); }
        else { b.classList.add("ko"); fin(false); }
      }; });
    }
    function fin(ok){
      btns.forEach(b=>{ b.disabled=true; b.onclick=null; });
      msg.innerHTML = ok ? '<b class="or">Intrusion réussie !</b>' : '<b style="color:#ff5257">Pare-feu déclenché.</b>';
      setTimeout(()=>{ m.remove(); resolve(ok); }, 900);
    }
  });
}

/* ---------- Mini-jeu F2 : Synchronisation de fréquence (timing) ---------- */
async function _espF2(det){
  await _espConsigne("Synchronisation de fréquence",
    "Des curseurs balaient leur barre. Arrête chacun dans la zone claire en cliquant au bon moment. Plus la cible est vigilante, plus les zones sont étroites et les curseurs rapides.");
  return new Promise(resolve=>{
    const nb = det<=2?2 : det<=5?3 : 4;
    const zoneW = det<=2?22 : det<=5?16 : 12;
    const vit = det<=2?0.55 : det<=5?0.85 : 1.15;
    const temps = det<=2?9000 : det<=5?8000 : 7000;
    const bars=[]; let barsHtml="";
    for(let i=0;i<nb;i++){
      const zoneStart=10+Math.random()*(80-zoneW), pos=Math.random()*100, dir=Math.random()<0.5?1:-1;
      bars.push({ pos, dir, zoneStart, locked:false, failed:false });
      barsHtml+=`<div class="f2-bar" data-bar="${i}"><div class="f2-zone" style="left:${zoneStart}%;width:${zoneW}%"></div><div class="f2-curseur" style="left:${pos}%"></div></div>`;
    }
    const m=document.createElement("div"); m.className="modale"; m.id="esp-f2"; m.hidden=false;
    m.innerHTML=`<div class="membrane modale-boite"><h2>Synchronisation de fréquence</h2><p class="itip-gris">Clique chaque barre quand le curseur est dans la zone verte. Toutes avant la fin du temps.</p>${barsHtml}<div class="f1-msg" id="f2-msg"></div></div>`;
    document.body.appendChild(m);
    const els=[...m.querySelectorAll(".f2-bar")]; const curseurs=els.map(e=>e.querySelector(".f2-curseur"));
    let fini=false; const t0=Date.now(); const msg=m.querySelector("#f2-msg");
    els.forEach((e,i)=>e.addEventListener("click",()=>{
      if(fini||bars[i].locked||bars[i].failed) return;
      const b=bars[i];
      if(b.pos>=b.zoneStart && b.pos<=b.zoneStart+zoneW){ b.locked=true; e.classList.add("ok"); if(bars.every(x=>x.locked)) fin(true); }
      else { b.failed=true; e.classList.add("ko"); fin(false); }
    }));
    const _pi={};   // v2.00 : pasImage
    function boucle(now){
      if(fini) return;
      const k=pasImage(now,_pi);
      const reste=temps-(Date.now()-t0);
      if(reste<=0){ fin(false); return; }
      msg.textContent=(reste/1000).toFixed(1)+" s";
      bars.forEach((b,i)=>{ if(b.locked) return; b.pos+=b.dir*vit*k; if(b.pos<=0){b.pos=0;b.dir=1;} if(b.pos>=100){b.pos=100;b.dir=-1;} curseurs[i].style.left=b.pos+"%"; });
      requestAnimationFrame(boucle);
    }
    requestAnimationFrame(boucle);
    function fin(ok){ fini=true; msg.innerHTML= ok?'<b class="or">Fréquences synchronisées !</b>':'<b style="color:#ff5257">Signal perdu.</b>'; setTimeout(()=>{ m.remove(); resolve(ok); }, 900); }
  });
}
