/* ===========================================================
   PROFIL-PAGE — Page profil plein écran (visite d'un joueur).
   Overlay #page-profil ouvert en JS (SPA) : portrait, infos, dernière
   activité, description RP, crédits (entre amis), mur (public/amis),
   visiteurs 24 h, liste d'amis. Clic sur un pseudo => ouvre ce profil.
   =========================================================== */
// Style global (injecté par JS pour éviter tout cache CSS) : pseudos cliquables + croix de suppression.
(function(){ if(document.querySelector("#pp-style-global")) return;
  const st=document.createElement("style"); st.id="pp-style-global";
  st.textContent = `
    .comm-nom{ background:none!important; border:none!important; color:var(--bleu,#5aa8e6); cursor:pointer; font:inherit; text-decoration:underline; padding:0; font-weight:700; }
    .comm-nom:hover{ filter:brightness(1.2); }
    .msg-txt{ line-height:1.55; overflow-wrap:anywhere; } .comm-dot.pause{ background:#ffc061; } .pp-pause{ color:#ffc061; }   /* v4.12 (K424) */
    .pp-ami{ white-space:nowrap; }   /* v3.74 : un nom et son « · » ne se séparent pas */
    .mur-x{ background:none!important; border:none!important; color:#ff5257; cursor:pointer; font-size:15px; float:right; padding:0 4px; line-height:1.2; }
    .mur-ecrire{ margin-top:16px; }
    /* v3.90 (K393) — aperçu du mur : le texte passe sous le nom, et le champ écrit à la taille du mur (15 px), pour que
       les retours à la ligne tapés tombent là où ils tomberont sur le mur. */
    .mur-msg .mur-txt{ display:block; margin-top:3px; }
    .mur-msg{ line-height:1.5; }
    .mur-ecrire textarea{ font-size:15px; line-height:1.5; }
    .mur-apercu{ border:1px dashed var(--line); border-radius:8px; padding:4px 12px 2px; background:rgba(255,255,255,.02); min-height:72px; }
    .mur-apercu-titre{ font-family:"Space Mono",monospace; font-size:11px; color:var(--sourdine); text-transform:uppercase; letter-spacing:.08em; padding-top:4px; }
    .mur-apercu .mur-msg{ border-bottom:none; }
    .pp-mur .mur-apercu .mur-msg{ border:none; padding:8px 0; margin:0; }
    .mur-apercu .comm-nom{ cursor:default; }
    .mur-bas-btns{ display:flex; gap:6px; }
    .mur-outils{ display:flex; align-items:center; gap:5px; flex-wrap:wrap; margin-bottom:8px; }
    .emo-panneau{ display:flex; flex-wrap:wrap; gap:3px; width:100%; margin-top:5px;
                  background:#0f1830; border:1px solid var(--line); border-radius:8px; padding:6px; }
    .emo-panneau .mur-emo{ font-size:19px; line-height:1; padding:5px; background:none; border:0; cursor:pointer; border-radius:6px; }
    .emo-panneau .mur-emo:hover{ background:#1b2848; }
    .pp-jauges{ margin:8px 0 4px; display:flex; flex-direction:column; gap:4px; max-width:260px; }
    .pp-jauge{ display:flex; align-items:center; gap:7px; font-size:12px; color:var(--sourdine); }
    .pp-jauge > span:first-child{ min-width:44px; }
    .pp-jauge b{ min-width:34px; text-align:right; color:var(--texte); }
    .pp-jbar{ flex:1; height:7px; background:#0f1830; border-radius:4px; overflow:hidden; }
    .pp-jbar i{ display:block; height:100%; border-radius:4px; }
    .j-o2{ background:#4aa3ff; } .j-sante{ background:#48c98a; } .j-moral{ background:#e8a33d; }
    .pp-mort{ color:#ff5257; font-size:13px; margin:8px 0 4px; }
    .mur-b{ background:rgba(16,40,37,.7)!important; color:var(--texte,#dfe8f2)!important; border:1px solid var(--edge,#3a5a52)!important; border-radius:8px 3px 8px 3px; padding:4px 11px!important; cursor:pointer; font-size:14px; min-width:30px; }
    .mur-b:hover{ border-color:var(--orange,#ff8a3d)!important; }
  `;
  document.head.appendChild(st);
})();
// Brouillon du mur en cours d'écriture (survit aux redessins de la page profil).
let _murBrouillon = { id:null, txt:"" };
let _ppNom = null;
function _ppEl(){ let m=document.querySelector("#page-profil"); if(!m){ m=document.createElement("div"); m.id="page-profil"; m.hidden=true; document.body.appendChild(m); } return m; }
function fermerPageProfil(){ const m=document.querySelector("#page-profil"); if(m) m.hidden=true; _ppNom=null; }
let _ppStyleMonte=false;
function _ppStyle(){
  if(_ppStyleMonte) return; _ppStyleMonte=true;
  const st=document.createElement("style");
  st.textContent=`
    #page-profil{ position:fixed; inset:0; z-index:300; background:var(--fond,#0a1428); overflow:auto; padding:20px; }
    #page-profil[hidden]{ display:none; }
    .pp-wrap{ max-width:1000px; margin:0 auto; }
    .pp-tete{ display:flex; align-items:center; gap:14px; margin-bottom:16px; }
    .pp-tete h2{ margin:0; }
    /* v2.00 — un joueur en prison : des barreaux sur son portrait, comme sur sa propre fiche
       (.portrait.enprison, css/fiche.css), au-dessus des calques, sous la bête. */
    .pp-portrait.enprison{ position:relative; }
    .pp-portrait.enprison::after{ content:""; position:absolute; inset:0; background:repeating-linear-gradient(90deg, rgba(8,12,20,.9) 0 5px, transparent 5px 24px); pointer-events:none; z-index:6; }
    /* v3.11 (autrice, 15/11) : plus de chaînes en haut à droite du portrait — les barreaux suffisent. */
    .pp-prison{ color:#ff8f92; }
    .pp-haut{ display:flex; gap:20px; align-items:flex-start; flex-wrap:wrap; }
    .pp-haut .pp-portrait{ width:200px; aspect-ratio:3/4; flex:0 0 auto; }
    .pp-portraits{ display:flex; gap:10px; align-items:flex-end; flex:0 1 auto; max-width:100%; }
    .pp-portraits .pp-portrait{ flex:0 1 200px; min-width:0; }
    /* v1.36p — la bête passe À DROITE des informations (retour de l'autrice :
       elle décalait le texte). Sur écran étroit, elle descend sous les infos,
       centrée, au lieu de disparaître. */
    /* v1.88g — la bête s'assoit au pied du portrait (en bas à droite, en
       surimpression) ; son nom est une ligne des infos. */
    /* ⚠ v1.88h — LARGEUR EXPLICITE. Avec seulement « flex:0 1 200px; min-width:0 », le
       cadre prenait la largeur de son contenu ; or le portrait (100 % du cadre) et la bête
       (en position absolue) n'en ont pas : tout tombait à 0 px, avatar et bête invisibles
       (retour de l'autrice). 200 px, réduits seulement si l'écran est plus étroit. */
    .pp-cadre{ position:relative; flex:0 0 auto; width:200px; max-width:100%; }
    .pp-cadre .pp-portrait{ width:100%; -webkit-mask-image:none; mask-image:none; }   /* v1.91 : plus de fondu en bas (retour de l'autrice) */
    /* v1.91 — K58 : le cadre déborde un peu du portrait, au-dessus des calques, sous la bête. */
    .av-cadre{ position:absolute; left:-5%; top:-3.5%; width:110%; height:107%; object-fit:fill; pointer-events:none; z-index:2; }
    .pp-compagnon{ position:absolute; right:-10%; bottom:-4%; width:42%; aspect-ratio:1; object-fit:contain;
      pointer-events:none; z-index:3; filter:drop-shadow(0 4px 8px rgba(0,0,0,.55)) drop-shadow(0 0 10px rgba(232,240,200,.18)); }
    .pp-conjoint a{ color:var(--orange-hi,#ffb060); cursor:pointer; text-decoration:underline; }

    .pp-info{ flex:1; min-width:220px; }
    .pp-info p{ margin:4px 0; }
    .pp-nom{ font-size:22px; font-weight:700; color:var(--orange-hi,#ffb060); }
    .pp-ami{ color:#8bd450; font-size:14px; margin-left:6px; }
    .pp-actions{ display:flex; gap:8px; flex-wrap:wrap; margin-top:12px; }
    .pp-desc{ white-space:pre-wrap; line-height:1.55; border:1px solid var(--line); border-radius:10px; padding:12px; background:rgba(15,24,48,.4); }
    .pp-bas{ display:grid; grid-template-columns:1fr 300px; gap:20px; margin-top:10px; align-items:start; }
    .pp-cote .pp-bloc{ border:1px solid var(--line); border-radius:10px; padding:12px; margin-bottom:14px; }
    .pp-cote h3{ margin:0 0 8px; font-size:15px; }
    .pp-mur .mur-msg{ border:1px solid var(--line); border-radius:8px; padding:8px 10px; margin:5px 0; }
    .pp-mur .mur-x{ background:none; border:none; color:#ff5257; cursor:pointer; float:right; font-size:15px; }
    .pp-mur .mur-date{ font-size:11px; margin-right:6px; }
    @media(max-width:760px){ .pp-bas{ grid-template-columns:1fr; } }
  `;
  document.head.appendChild(st);
}
const MUR_EMOS = ["🙂","😀","😂","😍","😘","🥰","😎","😢","😠","😅","😏","❤️","🔥","🎉"];

/* Palette dépliable. v4.12 (K424) — `format` : ajoute B / I / U devant, pour les champs dont le texte passe par _formatMur() à l'affichage
   (messages privés, comm.js). ⚠ Sans lui pour un champ rendu brut (le mot de la demande en mariage, couple.js) : les balises [b] s'y
   afficheraient littéralement. */
const EMOJIS_PALETTE = [
  "🙂","😀","😂","🤣","😅","😉","😍","😘","😎","🤔",
  "😐","😴","😢","😭","😡","😱","🤗","🙏","👍","👎",
  "👋","💪","🎉","🔥","❤️","💔","⭐","✅","❌","⚠️",
  "💰","⚙️","🌿","🍖","🔧","🚀"
];
const _BOUTONS_FORMAT = ["b", "i", "u"].map(t => `<button type="button" class="mur-b" data-wrap="${t}" title="${{ b:"Gras", i:"Italique", u:"Souligné" }[t]}"><${t}>${t.toUpperCase()}</${t}></button>`).join("");
function _paletteEmoji(outilsSel, champSel, format){
  const z=document.querySelector(outilsSel); if(!z) return;
  z.innerHTML = (format ? _BOUTONS_FORMAT : "") + `<button type="button" class="mur-b emo-toggle" title="Emoji">😊</button>`
    + `<div class="emo-panneau" hidden>${EMOJIS_PALETTE.map(e=>`<button type="button" class="mur-emo" data-emo="${e}">${e}</button>`).join("")}</div>`;
  const champ=document.querySelector(champSel); if(!champ) return;
  const bt=z.querySelector(".emo-toggle"), pan=z.querySelector(".emo-panneau");
  z.querySelectorAll("[data-wrap]").forEach(b=>b.addEventListener("click",()=>{ const t=b.dataset.wrap; _wrapSelection(champ,`[${t}]`,`[/${t}]`); champ.dispatchEvent(new Event("input")); }));
  bt.addEventListener("click", ()=>{ pan.hidden = !pan.hidden; if(!pan.hidden) champ.focus(); });
  pan.querySelectorAll("[data-emo]").forEach(b=>b.addEventListener("click",()=>{
    _insertAtCursor(champ, b.dataset.emo);
    champ.dispatchEvent(new Event("input"));   // prévient le brouillon et les compteurs
  }));
}
function _remplirBarreMur(sel){
  const z=document.querySelector(sel); if(!z) return;
  z.innerHTML = `<button type="button" class="mur-b" data-wrap="b"><b>B</b></button>`
    + `<button type="button" class="mur-b" data-wrap="i"><i>I</i></button>`
    + `<button type="button" class="mur-b" data-wrap="u"><u>U</u></button>`
    + `<span class="mur-emos">${MUR_EMOS.map(e=>`<button type="button" class="mur-emo" data-emo="${e}">${e}</button>`).join("")}</span>`;
}
function _wrapSelection(ta, pre, post){
  const s=ta.selectionStart, e=ta.selectionEnd, v=ta.value, sel=v.slice(s,e);
  ta.value = v.slice(0,s)+pre+sel+post+v.slice(e);
  ta.focus(); ta.selectionStart=ta.selectionEnd = sel ? (e+pre.length+post.length) : (s+pre.length);
}
function _insertAtCursor(ta, txt){
  const s=ta.selectionStart, e=ta.selectionEnd, v=ta.value;
  ta.value = v.slice(0,s)+txt+v.slice(e); ta.focus(); ta.selectionStart=ta.selectionEnd=s+txt.length;
}
function _brancherOutilsMur(champSel, outilsSel){
  const champ=document.querySelector(champSel), outils=document.querySelector(outilsSel);
  if(!champ || !outils) return;
  const notif=()=>champ.dispatchEvent(new Event("input"));
  outils.querySelectorAll("[data-wrap]").forEach(b=>b.addEventListener("click",()=>{ const t=b.dataset.wrap; _wrapSelection(champ,`[${t}]`,`[/${t}]`); notif(); }));
  outils.querySelectorAll("[data-emo]").forEach(b=>b.addEventListener("click",()=>{ _insertAtCursor(champ, b.dataset.emo); notif(); }));
}
// Rendu d'un message de mur : échappe le HTML, puis convertit [b][i][u] et les retours ligne.
function _formatMur(t){
  let s=(t||"").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  s=s.replace(/\[b\]([\s\S]*?)\[\/b\]/gi,"<b>$1</b>")
     .replace(/\[i\]([\s\S]*?)\[\/i\]/gi,"<i>$1</i>")
     .replace(/\[u\]([\s\S]*?)\[\/u\]/gi,"<u>$1</u>");
  return s.replace(/\n/g,"<br>");
}
/* v3.90 (K393) — bouton « Aperçu » d'un mur (idée d'une joueuse : « mes textes longs s'affichent tout moches »). Le champ
   est remplacé par le message tel qu'il paraîtra sur le mur (même rendu, même taille de texte) ; « Modifier » revient au
   champ. Publier marche depuis les deux, et revient au champ. Rien n'est envoyé au serveur. */
function _brancherApercuMur(champSel, titre, message){   // v4.12 : `message` = un message privé (le texte seul, comme dans sa fenêtre)
  const champ=document.querySelector(champSel); if(!champ) return;
  const bloc=champ.closest(".mur-ecrire"); const bas=bloc && bloc.querySelector(".mur-bas"); if(!bas || bas.querySelector(".mur-apercu-b")) return;
  const pub=bas.querySelector("button");
  const grp=document.createElement("span"); grp.className="mur-bas-btns";
  const b=document.createElement("button"); b.className="mini mur-apercu-b"; b.type="button"; b.textContent="Aperçu";
  if(pub){ pub.replaceWith(grp); grp.append(b, pub); } else { bas.appendChild(b); }
  const ap=document.createElement("div"); ap.className="mur-apercu"; ap.hidden=true; champ.after(ap);
  const outils=bloc.querySelector(".mur-outils");
  const edition=()=>{ ap.hidden=true; champ.hidden=false; if(outils) outils.hidden=false; b.textContent="Aperçu"; };
  b.addEventListener("click", ()=>{
    if(!ap.hidden){ edition(); champ.focus(); return; }
    const t=(champ.value||"").trim();
    const nom=(typeof etat!=="undefined" && etat.nom) ? etat.nom : "Toi";
    ap.innerHTML=`<div class="mur-apercu-titre">${titre || "Aperçu — comme sur le mur"}</div>`+(t && message ? `<p class="msg-txt">${_formatMur(t)}</p>` : t
      ? `<div class="mur-msg"><span class="mur-date itip-gris">maintenant</span> <span class="comm-nom">${echapper(nom)}</span> <span class="mur-txt">${_formatMur(t)}</span></div>`
      : `<p class="vide">Rien à montrer : écris d'abord ton message.</p>`);
    ap.hidden=false; champ.hidden=true; if(outils) outils.hidden=true; b.textContent="Modifier";
  });
  if(pub) pub.addEventListener("click", ()=>setTimeout(edition, 0));
}
function _brancherCompteurMur(champSel, compteSel, max){
  const champ=document.querySelector(champSel), cpt=document.querySelector(compteSel);
  if(!champ || !cpt) return;
  const maj=()=>{ const n=(champ.value||"").length; cpt.textContent=n; if(cpt.parentElement) cpt.parentElement.classList.toggle("trop", n>max); };
  champ.addEventListener("input", maj); maj();
}
/* Jauges d'un profil : visibles pour soi-même et pour ses AMIS uniquement.
   Le serveur (RPC profil_jauges) vérifie le lien dans les deux sens ; le
   client n'a aucun moyen de forcer l'affichage. Elles ne sont volontairement
   PAS dans `profils_publics`, qui est lisible par tout le monde : un moral à 0
   divise les compétences par ~3, donc trahit la valeur au combat. */
async function _ppChargerJauges(id){
  const z=document.querySelector("#pp-jauges"); if(!z || !id) return;
  let d=null;
  try{ const r=await sb.rpc("profil_jauges",{ p_profil:id }); d=r.data; }
  catch(e){ if(typeof _catchLog==="function") _catchLog(e, "profil-page.js#jauges"); return; }
  if(!d || !d.ok) return;                       // non_ami : on n'affiche rien du tout
  if(d.mort){ z.innerHTML = `<p class="pp-mort">Personnage mort — en attente de résurrection.</p>`; return; }
  const barre=(lib,v,cls)=>`<div class="pp-jauge"><span>${lib}</span>
      <span class="pp-jbar"><i class="${cls}" style="width:${Math.max(0,Math.min(100,v))}%"></i></span>
      <b>${Math.round(v)}%</b></div>`;
  z.innerHTML = `<div class="pp-jauges">
      ${/* v0.59 : l'O₂ a sa jauge permanente dans l'en-tête — inutile de la répéter ici. */""}
      ${barre("Santé", d.sante, "j-sante")}
      ${barre("Moral", d.moral, "j-moral")}
    </div>`;
}

async function ouvrirPageProfil(nom){
  if(!nom) return;
  _ppStyle(); if(typeof _avStyle==="function") _avStyle();
  const m=_ppEl(); m.hidden=false; _ppNom=nom;
  m.innerHTML = `<div class="pp-wrap"><div class="pp-tete"><button class="mini" id="pp-retour">← Retour</button><h2>Profil</h2></div><p class="vide">Chargement…</p></div>`;
  m.querySelector("#pp-retour").addEventListener("click", fermerPageProfil);

  const moi = nom===etat.nom;
  let p;
  if(moi){ p={ id:_monId, nom:etat.nom, faction:etat.faction, formation:(typeof _nomFormation==="function"?_nomFormation():null), niveau:etat.niveau, avatar:etat.avatar, description_rp:etat.description, derniere_activite:new Date().toISOString(), mur_public:(etat.murOuvertA==="tous"), reputation:(etat.reputation||0), cercles:(etat.cercles||{}) }; }
  else { p = (typeof _chargerProfilComplet==="function") ? await _chargerProfilComplet(nom) : null; }
  if(_ppNom!==nom) return;                                  // l'utilisateur a ouvert un autre profil entre-temps
  const back=()=>{ const r=m.querySelector("#pp-retour"); if(r) r.addEventListener("click", fermerPageProfil); };
  if(!p){ m.querySelector(".pp-wrap").innerHTML = `<div class="pp-tete"><button class="mini" id="pp-retour">← Retour</button><h2>Profil</h2></div><p class="vide">Profil indisponible.</p>`; back(); return; }

  const s = (typeof sessionActuelle==="function") ? await sessionActuelle() : null;
  if(s) _monId=s.user.id;
  if(moi && !p.id && _monId) p.id=_monId;   // v1.36p : à la 1re ouverture, l'id n'était pas encore connu (bête et conjoint absents)

  let credits = moi ? etat.credits : null;
  /* v4.00 (K411) : ces trois lectures partent ensemble (un seul appel) au lieu de s'attendre l'une l'autre. */
  const _lire = (f,a) => p.id ? sb.rpc(f,a).then(r=>r, e=>({ data:null, error:e })) : null;
  const _qCred = moi ? null : _lire("credits_ami",{cible:p.id}), _qConj = _lire("profil_conjoint",{p_profil:p.id}), _qPris = moi ? null : _lire("profil_en_prison",{p_profil:p.id});
  const _qBete = (!moi && p.id && typeof beteDe==="function") ? beteDe(p.id) : null;   // v4.11 : la bête part avec elles
  if(!moi && p.id){ try{ const {data}=await _qCred; credits=data; }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "profil-page.js#1"); } }
  const estAmi = !moi && credits!=null;
  const estBloque = etat.bloques.includes(nom);
  const enLigne = (typeof _presenceEnLigne==="function") ? _presenceEnLigne(p.derniere_activite) : false;
  // v1.00 — la bête (Q15). Pour soi : le reflet chargé à la connexion…
  // v1.36p : …et, s'il manque (chargement pas encore fait, téléphone), la table.
  let bete = moi ? (etat.bete || null) : (_qBete ? await _qBete : null);
  if(!bete && moi && p.id && typeof beteDe==="function") bete = await beteDe(p.id);
  // v1.36p — le conjoint, avec un lien vers sa page (v156, profil_conjoint).
  let conjoint = null;
  if(p.id){ try{ const { data } = await _qConj; conjoint = data || null; }catch(e){} }
  // v2.00 — en prison ? (pour soi : le reflet local ; pour un autre : profil_en_prison, v226)
  let enPr = false;
  if(moi) enPr = (typeof enPrison==="function") && enPrison();
  else if(p.id){ try{ const { data } = await _qPris; enPr = data === true; }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "profil-page.js#prison"); } }
  if(_ppNom!==nom) return;
  const L = (typeof _avCouches==="function") ? _avCouches(p.avatar) : [];
  const portrait = L.length ? L.map(c=>_avImg(c,"av-couche")).join("") : `<div class="av-x-grand">?</div>`;
  const desc = (p.description_rp && p.description_rp.trim()) ? ((typeof renduDescription==="function")?renduDescription(p.description_rp):p.description_rp.replace(/</g,"&lt;")) : `<p class="vide">Aucune description.</p>`;
  const credLigne = moi ? `<p>Crédits : <b>${etat.credits} ₡</b></p>` : (estAmi ? `<p>Crédits : <b>${credits} ₡</b></p>` : `<p class="itip-gris">Crédits visibles entre amis.</p>`);
  const actions = moi ? "" : (estBloque ? `<button class="mini" data-debloq="${nom}">Débloquer</button>` : `${estAmi?`<button class="mini danger" data-retire="${nom}">Retirer des amis</button>`:`<button class="mini" data-demande="${nom}">Ajouter en ami</button>`}<button class="mini" data-message="${nom}">Message</button><button class="mini danger" data-bloq="${nom}">Bloquer</button>`);
  const peutEcrire = moi || p.mur_public || estAmi;

  m.innerHTML = `<div class="pp-wrap">
    <div class="pp-tete"><button class="mini" id="pp-retour">← Retour</button><h2>Profil</h2></div>
    <div class="pp-haut">
      <div class="pp-portraits"><div class="pp-cadre"><div class="pp-portrait av-portrait${enPr?" enprison":""}">${portrait}</div>${(typeof cadreAvatarHtml==="function") ? cadreAvatarHtml(p.avatar) : ""}${(bete && typeof beteVignetteHtml==="function") ? beteVignetteHtml(bete) : ""}</div></div>
      <div class="pp-info">
        <div class="pp-nom">${echapper(p.nom)}${moi?" (toi)":(estAmi?` <span class="pp-ami">Ami(e) ✓</span>`:"")}</div>
        <p class="itip-gris">${p.en_pause && !moi ? `<span class="comm-dot pause"></span> <b class="pp-pause">En pause</b>` : `<span class="comm-dot ${enLigne?"on":"off"}"></span> ${enLigne?"En ligne":"Hors ligne"}`} · dernière activité le ${_dateHeure(p.derniere_activite)}</p>
        ${enPr?`<p class="pp-prison"><b>En prison.</b></p>`:""}
        <p>Faction : <b>${_facNomComm(p.faction)}</b></p>
        <p>Formation : <b>${p.formation||"—"}</b></p>
        <p>Niveau : <b>${p.niveau}</b></p>
        ${(bete && typeof beteLigneHtml==="function") ? beteLigneHtml(bete) : ""}
        ${(conjoint && conjoint.nom) ? `<p class="pp-conjoint">Marié·e à <a data-pp-conjoint="${echapper(conjoint.nom)}">${echapper(conjoint.nom)}</a></p>` : ""}
        ${credLigne}
        <div id="pp-jauges"></div>
        <div class="pp-actions">${actions}<button class="mini" data-terrain="${p.id}">Voir son terrain</button>${(typeof estAdmin==="function" && estAdmin()) ? `<button class="mini" data-jrnstaff="${p.id}">Journal du joueur</button><button class="mini" data-mvtstaff="${p.id}">Mouvements</button>` : ""}</div>
      </div>
    </div>
    <div class="rep-badges grand" style="justify-content:center">${(typeof _badgesReput==="function")?_badgesReput(p.reputation||0, p.cercles||{}, p.faction):""}</div>
    <div class="medailles" id="pp-medailles" hidden></div>
    <div id="pp-terrain" hidden></div>
    <div id="pp-journal-staff" hidden></div>
    <div id="pp-mouvements-staff" hidden><h3>Mouvements (objets et crédits, 7 jours)</h3><div class="pp-mvt"></div></div>
    <h2 style="margin-top:20px">Description RP</h2>
    <div class="pp-desc">${desc}</div>
    <div class="pp-bas">
      <div class="pp-mur">
        <h2>Mur</h2>
        <div id="pp-mur-liste"><p class="vide">Chargement…</p></div>
        ${peutEcrire ? `<div class="mur-ecrire"><div class="mur-outils" id="pp-mur-outils"></div><textarea id="pp-mur-champ" rows="3" placeholder="Écrire sur le mur de ${p.nom}…"></textarea><div class="mur-bas"><span class="mur-compteur"><span id="pp-mur-compte">0</span>/500</span><button class="mini" id="pp-mur-publier">Publier</button></div></div>` : `<p class="itip-gris">Le mur de ${p.nom} est réservé à ses amis.</p>`}
      </div>
      <div class="pp-cote">
        <div class="pp-bloc"><h3>Amis</h3><div id="pp-amis"><p class="vide">…</p></div></div>
      </div>
    </div>
  </div>`;

  m.querySelector("#pp-retour").addEventListener("click", fermerPageProfil);
  /* v2.48 (K171) — ses médailles du mois, sous ses blasons (lues après coup : la page s'affiche sans attendre). */
  if(p.id && typeof medaillesDe === "function") medaillesDe(p.id).then(L => {
    const zm = document.querySelector("#pp-medailles"); if(!zm || _ppNom !== nom) return;
    zm.innerHTML = medaillesHtml(L); zm.hidden = !L.length; });
  m.querySelectorAll("[data-pp-conjoint]").forEach(a=>a.addEventListener("click", ()=>ouvrirPageProfil(a.dataset.ppConjoint)));   // v1.36p
  const act=(sel,fn)=>{ const b=m.querySelector(sel); if(b) b.addEventListener("click",()=>fn(b.dataset.demande||b.dataset.bloq||b.dataset.debloq||b.dataset.retire)); };
  act("[data-demande]", async v=>{ await envoyerDemande(v); ouvrirPageProfil(nom); });
  act("[data-retire]",  async v=>{ await retirerAmi(v); ouvrirPageProfil(nom); });
  act("[data-debloq]",  v=>{ debloquerJoueur(v); ouvrirPageProfil(nom); });
  act("[data-bloq]",    v=>{ bloquerJoueur(v); fermerPageProfil(); });
  // Modération : consultation du journal, réservée au staff (le bouton n'existe
  // que pour eux, et la RPC revérifie de toute façon).
  const bjs = m.querySelector("[data-jrnstaff]");
  if(bjs) bjs.addEventListener("click", ()=>_ppJournalStaff(bjs.dataset.jrnstaff));
  const bmv = m.querySelector("[data-mvtstaff]");   // v0.96
  if(bmv) bmv.addEventListener("click", ()=>{
    const zm = m.querySelector("#pp-mouvements-staff"); if(!zm) return;
    _mvtStyle(); zm.hidden = false; afficherMouvementsStaff(zm.querySelector(".pp-mvt"), bmv.dataset.mvtstaff);
  });
  const bte = m.querySelector("[data-terrain]");
  if(bte) bte.addEventListener("click", ()=>{
    const z = document.querySelector("#pp-terrain");
    // Bascule : un second clic referme, pour ne pas encombrer la page.
    if(z && !z.hidden){ z.hidden = true; bte.textContent = "Voir son terrain"; return; }
    bte.textContent = "Masquer le terrain";
    _ppTerrain(bte.dataset.terrain);
  });
  const bmsg=m.querySelector("[data-message]"); if(bmsg) bmsg.addEventListener("click",()=>{ fermerPageProfil(); _msgPrefill={dest:nom,obj:""}; msgVue="ecrire"; const c=document.querySelector('[data-onglet="comm"]'); if(c) c.click(); if(typeof changerComm==="function") changerComm("messages"); });
  const ch0=m.querySelector("#pp-mur-champ");
  if(ch0){ // brouillon par profil visité : on ne mélange pas les murs
    if(_murBrouillon.id===p.id && _murBrouillon.txt) ch0.value=_murBrouillon.txt;
    ch0.addEventListener("input", ()=>{ _murBrouillon={ id:p.id, txt:ch0.value }; });
  }
  const pub=m.querySelector("#pp-mur-publier"); if(pub) pub.addEventListener("click",()=>_ppPublierMur(p.id));
  const champ=m.querySelector("#pp-mur-champ"); if(champ) champ.addEventListener("keydown",e=>{ if(e.key==="Enter" && (e.ctrlKey||e.metaKey)) _ppPublierMur(p.id); });
  _brancherCompteurMur("#pp-mur-champ","#pp-mur-compte",500);
  _remplirBarreMur("#pp-mur-outils"); _brancherOutilsMur("#pp-mur-champ","#pp-mur-outils");
  _brancherApercuMur("#pp-mur-champ");   // v3.90 (K393)
  _ppChargerJauges(p.id);   // asynchrone : le serveur décide si le lien d'amitié autorise l'affichage

  _ppChargerMur(p.id);
  _ppChargerAmis(p.id);
}
let _murMenage = 0;
async function _ppChargerMur(profilId, sel){
  sel=sel||"#pp-mur-liste"; const z=document.querySelector(sel); if(!z) return;
  try{
    const lim = new Date(Date.now()-48*3600*1000).toISOString();          // les messages du mur expirent à 48 h
    const s=await sessionActuelle(); const moiId=s?s.user.id:null;
    /* v4.00 (K411) : le ménage de mon mur, une fois toutes les 6 h par page (il partait à chaque affichage ; la lecture filtre déjà les 48 h). */
    if(moiId===profilId && Date.now()-_murMenage > 6*3600000){ _murMenage=Date.now(); try{ await sb.from("mur").delete().eq("profil_id",profilId).lt("cree_le",lim); }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "profil-page.js#2"); } }   // purge réelle sur mon propre mur
    const W = await lirePage("mur_lire", { p_profil:profilId });   // v4.11 (v368, K423) : voyage avec les autres lectures de la page, pseudos compris
    const { data:msgs } = W ? { data:W.messages } : await sb.from("mur").select("*").eq("profil_id",profilId).gte("cree_le",lim).order("cree_le",{ascending:false}).limit(50);
    const rows=msgs||[]; const ids=[...new Set(rows.map(r=>r.auteur_id))];
    const noms = await nomsDe(ids);   /* v4.00 */
    if(!rows.length){ z.innerHTML=`<p class="vide">Aucun message sur ce mur.</p>`; return; }
    const blocs = rows.map(r=>{
      const auteur=noms[r.auteur_id]||"(inconnu)";
      const monMur = moiId && (profilId===moiId);
      const peutSuppr = monMur || (typeof estAdmin==="function" && estAdmin());
      return `<div class="mur-msg">${peutSuppr?`<button class="mur-x" data-murx="${r.id}" data-mien="${monMur?1:0}">×</button>`:""}<span class="mur-date itip-gris">${_dateHeure(r.cree_le)}</span> <button class="comm-nom" data-profil="${echapper(auteur||"")}">${echapper(auteur||"?")}</button> <span class="mur-txt">${_formatMur(r.texte)}</span></div>`;
    });
    /* v1.53 — mur repliable (demande de l'autrice) : les 5 plus récents restent
       visibles, les plus anciens se déplient d'un clic ou d'un toucher. */
    const VISIBLES = 5;
    z.innerHTML = blocs.slice(0, VISIBLES).join("")
      + (blocs.length > VISIBLES ? `<details class="mur-plus"><summary>Voir les ${blocs.length - VISIBLES} message${blocs.length - VISIBLES > 1 ? "s" : ""} plus ancien${blocs.length - VISIBLES > 1 ? "s" : ""}</summary>${blocs.slice(VISIBLES).join("")}</details>` : "");
    z.querySelectorAll("[data-profil]").forEach(b=>b.addEventListener("click",()=>ouvrirPageProfil(b.dataset.profil)));
    z.querySelectorAll("[data-murx]").forEach(b=>b.addEventListener("click",async()=>{ try{ if(b.dataset.mien==="1"){ await sb.from("mur").delete().eq("id",b.dataset.murx); } else { await sb.rpc("admin_suppr_mur",{p_id:Number(b.dataset.murx)}); } }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "profil-page.js#3"); } _ppChargerMur(profilId, sel); }));
  }catch(e){ console.warn("[profil] mur:",e.message); z.innerHTML=`<p class="vide">Mur indisponible.</p>`; }
}
async function _ppPublierMur(profilId){
  const champ=document.querySelector("#pp-mur-champ"); if(!champ) return;
  _murBrouillon={ id:null, txt:"" };
  const txt=(champ.value||"").trim(); if(!txt) return;
  if(txt.length>500){ journal("Message trop long (500 caractères maximum).","alerte"); return; }
  const s=await sessionActuelle(); if(!s){ journal("Connecte-toi.","alerte"); return; }
  const { error } = await sb.from("mur").insert({ profil_id:profilId, auteur_id:s.user.id, texte:txt });
  if(error){ console.warn("[profil] publier mur:",error.message); journal("Impossible d'écrire sur ce mur.","alerte"); return; }
  champ.value=""; _ppChargerMur(profilId);
}
async function _ppChargerAmis(profilId){
  const z=document.querySelector("#pp-amis"); if(!z) return;
  try{
    const { data:la } = await sb.rpc("amis_de",{cible:profilId});
    /* v3.74 — par ORDRE ALPHABÉTIQUE (« la liste d'amis est un peu en bordel », 11/12), comme la liste d'amis de la
       messagerie (comm.js, parNom) : sans tenir compte des majuscules ni des accents. Chaque nom garde son « · » sur sa ligne
       (avant, un « · » pouvait commencer une ligne) ; les noms sont échappés. */
    const noms=(la||[]).map(x=>String(x.nom||"")).filter(Boolean)
      .sort((a,b)=>a.localeCompare(b, "fr", { sensitivity:"base", numeric:true }));
    if(!noms.length){ z.innerHTML=`<p class="vide">Aucun ami.</p>`; return; }
    z.innerHTML = noms.map((n,i)=>`<span class="pp-ami"><button class="comm-nom" data-profil="${echapper(n)}">${echapper(n)}</button>${i<noms.length-1?" ·":""}</span>`).join(" ");
    z.querySelectorAll("[data-profil]").forEach(b=>b.addEventListener("click",()=>ouvrirPageProfil(b.dataset.profil)));
  }catch(e){ z.innerHTML=`<p class="vide">—</p>`; }
}


/* ===========================================================
   MODÉRATION — journal d'un joueur, visible par le staff.
   Le journal vit dans donnees.journal ; la RLS interdit (à raison) de lire le
   profil d'un autre, d'où la RPC admin_journal_joueur. Chaque consultation est
   journalisée dans admin_log : un outil de surveillance doit lui-même laisser
   une trace.
   =========================================================== */
function _ppStyleJournalStaff(){
  if(document.querySelector("#pp-jrnstaff-style")) return;
  const st=document.createElement("style"); st.id="pp-jrnstaff-style";
  st.textContent = `
    #pp-journal-staff{ margin-top:16px; border:1px solid var(--edge,#24344d);
      border-radius:10px; background:rgba(255,255,255,.03); padding:12px; }
    #pp-journal-staff[hidden]{ display:none !important; }
    #pp-journal-staff h3{ margin:0 0 8px; font-size:14px; color:var(--orange-hi,#ffb06a); }
    #pp-journal-staff .jl{ font-family:"Space Mono",monospace; font-size:11px;
      line-height:1.6; max-height:320px; overflow:auto; }
    #pp-journal-staff .jl div{ padding:2px 0; border-bottom:1px solid rgba(255,255,255,.05); }
    #pp-journal-staff .jd{ color:var(--texte-2,#9fb3c8); margin-right:6px; }
  `;
  document.head.appendChild(st);
}

async function _ppJournalStaff(profilId){
  const z = document.querySelector("#pp-journal-staff"); if(!z) return;
  _ppStyleJournalStaff();
  z.hidden = false;
  z.innerHTML = `<h3>Journal du joueur</h3><p class="itip-gris">Chargement…</p>`;
  try{
    /* ⚠ v1.16 — 200 NE SUFFISAIT PAS : le journal d'un joueur en garde **300**
   (vérifié le 26/09 sur un compte réel), donc le staff n'en voyait que les
   deux tiers et croyait à une troncature. On demande tout, plus une marge. */
    const { data, error } = await sb.rpc("admin_journal_joueur", { p_profil: profilId, p_limite: 400 });
    if(error || !data || !data.ok){
      // On affiche la VRAIE cause : « consultation impossible » sans motif
      // oblige à deviner, et c'est exactement ce qu'on veut éviter.
      const motif = (data && data.err) || (error && error.message) || "réponse inattendue";
      console.error("[admin_journal_joueur]", motif, error || data);
      z.innerHTML = `<h3>Journal du joueur</h3><p class="itip-gris">Consultation impossible — ${String(motif).replace(/</g,"&lt;")}</p>`;
      return;
    }
    // Format réel d'une entrée : { d: horodatage, t: texte, cat: catégorie, type: gain|alerte|… }
    const cls = { alerte:"#ff8a3d", gain:"#8bd450", poste:"#6cc8ff", bataille:"#b48cff", message:"#8bd450", annonce:"#ffb060" };   // v3.35 (K331), v3.37 (K333, K334)
    const lignes = (data.journal||[])
      .slice()
      .sort((a,b)=>(b&&b.d||0)-(a&&a.d||0))          // plus récentes d'abord
      .map(e=>{
        if(typeof e === "string") return `<div>${e.replace(/</g,"&lt;")}</div>`;
        const q = e && e.d ? new Date(e.d).toLocaleString("fr-FR") : "—";
        let txt = (e && (e.t || e.txt || e.texte)) || JSON.stringify(e);
        if(typeof rendreLibelles==="function") txt = rendreLibelles(txt);   // v0.92 : marqueurs {fac:id}
        const c = cls[e && e.type] || "";
        const cat = (e && e.cat) ? ` <span class="jd">[${e.cat}]</span>` : "";
        return `<div><span class="jd">${q}</span>${cat} <span${c?` style="color:${c}"`:""}>${String(txt).replace(/</g,"&lt;")}</span></div>`;
      }).join("");
    z.innerHTML = `<h3>Journal de ${echapper(data.nom)} <span class="itip-gris">(${(data.journal||[]).length} entrées, plus récentes d'abord)</span></h3>
      <div class="jl">${lignes || '<p class="itip-gris">Journal vide.</p>'}</div>`;
    if(data.total > (data.journal||[]).length){
      z.insertAdjacentHTML("beforeend",
        `<p class="itip-gris" style="margin:6px 0 0">${data.total} entrées au total, ${(data.journal||[]).length} affichées.</p>`);
    }
  }catch(e){
    if(typeof _catchLog==="function") _catchLog(e, "profil-page.js#journalStaff");
    z.innerHTML = `<h3>Journal du joueur</h3><p class="itip-gris">Erreur de chargement.</p>`;
  }
}


/* ===========================================================
   v0.96 — MOUVEMENTS D'UN JOUEUR (staff) : objets ET crédits, 7 jours.
   Source : table `mouvement_log`, remplie par des triggers sur `inventaire`
   et `profils.credits` — donc TOUS les chemins, sans exception.
   ⚠ UNE SEULE fonction de rendu pour les DEUX consoles (page profil et
   console dev). Le journal, lui, est rendu deux fois (profil-page.js et
   dev-console.js) : ne pas reproduire cette duplication ici.
   Colonnes : quand · quoi · ± · où · par quelle RPC (· motif) · date du lot.
   =========================================================== */
function _mvtStyle(){
  if(document.querySelector("#mvt-staff-style")) return;
  const st=document.createElement("style"); st.id="mvt-staff-style";
  st.textContent = `
    #pp-mouvements-staff{ margin-top:16px; border:1px solid var(--edge,#24344d);
      border-radius:10px; background:rgba(255,255,255,.03); padding:12px; }
    #pp-mouvements-staff[hidden]{ display:none !important; }
    #pp-mouvements-staff h3{ margin:0 0 8px; font-size:14px; color:var(--orange-hi,#ffb06a); }
    .mvt-tete{ display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:6px; font-size:12px; }
    .mvt-zone{ max-height:320px; overflow:auto; }
    .mvt-t{ width:100%; border-collapse:collapse; font-family:"Space Mono",monospace; font-size:11px; }
    .mvt-t td{ padding:2px 5px; border-bottom:1px solid rgba(255,255,255,.05); white-space:nowrap; }
    .mvt-t td.mvt-src{ white-space:normal; }
    .mvt-dim{ color:var(--texte-2,#9fb3c8); }
    .mvt-plus{ color:#8bd450; text-align:right; } .mvt-moins{ color:#ff8a3d; text-align:right; }`;
  document.head.appendChild(st);
}
function _mvtNom(id){
  if(id === "credits") return "₡ Crédits";
  const it = (typeof item === "function") ? item(id) : null;
  return (it && it.nom) || id;
}
function _mvtDate(ms, avecHeure){
  if(!ms) return "—";
  const d = new Date(ms);
  return avecHeure
    ? d.toLocaleString("fr-FR", { day:"2-digit", month:"2-digit", hour:"2-digit", minute:"2-digit", second:"2-digit" })
    : d.toLocaleString("fr-FR", { day:"2-digit", month:"2-digit", hour:"2-digit", minute:"2-digit" });
}
async function afficherMouvementsStaff(z, profilId){
  if(!z) return;
  _mvtStyle();
  z.innerHTML = `<p class="mvt-dim">Chargement…</p>`;
  let data = null, error = null;
  try{ ({ data, error } = await sb.rpc("admin_mouvements", { p_profil: profilId, p_limite: 500 })); }
  catch(e){ error = e; if(typeof _catchLog==="function") _catchLog(e, "profil-page.js#mouvements"); }
  if(error || !data || !data.ok){
    const motif = (data && data.err) || (error && error.message) || "réponse inattendue";
    console.error("[admin_mouvements]", motif, error || data);
    z.innerHTML = `<p class="mvt-dim">Consultation impossible — ${echapper(String(motif))}</p>`;
    return;
  }
  const tous = data.mouvements || [];
  const ids = [...new Set(tous.map(m => m.item))].sort((a,b) => _mvtNom(a).localeCompare(_mvtNom(b)));
  const options = `<option value="">Tout (${tous.length})</option>`
    + ids.map(id => `<option value="${echapper(id)}">${echapper(_mvtNom(id))} (${tous.filter(m=>m.item===id).length})</option>`).join("");
  z.innerHTML = `<div class="mvt-tete"><select class="mvt-filtre">${options}</select>
      <span class="mvt-dim">${data.total} mouvement(s) sur ${data.jours||7} j${data.total > tous.length ? `, ${tous.length} affichés` : ""}</span></div>
    <div class="mvt-zone"></div>`;
  const zone = z.querySelector(".mvt-zone"), sel = z.querySelector(".mvt-filtre");
  const rendre = () => {
    const f = sel.value, vis = f ? tous.filter(m => m.item === f) : tous;
    if(!vis.length){ zone.innerHTML = `<p class="mvt-dim">Aucun mouvement.</p>`; return; }
    zone.innerHTML = `<table class="mvt-t">${vis.map(m => {
      const plus = m.delta > 0;
      const lot = m.lot ? `<span class="mvt-dim" title="Lot acquis le ${echapper(new Date(m.lot).toLocaleString("fr-FR"))}"> · lot ${_mvtDate(m.lot, false)}</span>` : "";
      return `<tr><td class="mvt-dim">${_mvtDate(m.d, true)}</td>`
        + `<td>${echapper(_mvtNom(m.item))}</td>`
        + `<td class="${plus ? "mvt-plus" : "mvt-moins"}">${plus ? "+" : ""}${m.delta}</td>`
        + `<td class="mvt-dim">${echapper(m.lieu || "")}</td>`
        + `<td class="mvt-src">${echapper(m.source || "?")}${m.motif ? ` · <i>${echapper(m.motif)}</i>` : ""}${lot}</td></tr>`;
    }).join("")}</table>`;
  };
  sel.addEventListener("change", rendre);
  rendre();
}


/* ===========================================================
   TERRAIN D'UN AUTRE JOUEUR — vitrine en lecture seule.
   Le terrain vit dans donnees.terrain, illisible pour un autre joueur (RLS) :
   la RPC profil_terrain n'expose que la DISPOSITION (type de structure, cases
   occupées, drones) et la faction, pour le fond. Aucun stock, aucun crédit.
   =========================================================== */
function _ppStyleTerrain(){
  if(document.querySelector("#pp-terrain-style")) return;
  const st=document.createElement("style"); st.id="pp-terrain-style";
  st.textContent = `
    #pp-terrain{ margin-top:16px; }
    #pp-terrain[hidden]{ display:none !important; }
    #pp-terrain h3{ margin:0 0 8px; font-size:14px; color:var(--orange-hi,#ffb06a); }
    /* ⚠ Aucun background ici : le fond vient de .terrain-grille (terrain.css),
       dont les chemins sont relatifs au dossier css/. Déclaré ici, « ../images »
       se résoudrait depuis la PAGE et ne trouverait rien. */
    #pp-terrain .ppt-grille{ position:relative; aspect-ratio:3/2; border-radius:var(--r-s,10px);
      display:grid; grid-template-columns:repeat(6,1fr); grid-template-rows:repeat(4,1fr);
      gap:0.5%; padding:3.4% 5%; }
    #pp-terrain .ppt-case{ position:relative; border:1px dashed rgba(150,180,220,.22);
      border-radius:8px; display:grid; place-items:center; }
    #pp-terrain .ppt-case.plein{ border:1px solid transparent; }
    /* v1.16 : mêmes proportions que son propre terrain (−10 px sur la case). */
    #pp-terrain .ppt-case img{ width:82%; height:82%; object-fit:contain; display:block; margin:auto; }   /* v1.76 : comme son propre terrain */
    /* v1.86 — retour de l'autrice : hors logement, les structures débordaient de
       leur case (une image dans une case de grille sans hauteur définie prend sa
       taille naturelle). Même garde-fou que le logement, à 82 %. */
    #pp-terrain .ppt-case{ min-width:0; min-height:0; overflow:hidden; }
    #pp-terrain .ppt-case:not(.ppt-logement) img{ max-width:82%; max-height:82%; position:absolute; inset:0; }
    #pp-terrain .ppt-case.ppt-logement{ min-width:0; min-height:0; overflow:hidden; }   /* v1.77b : 100 %, jamais plus */
    #pp-terrain .ppt-case.ppt-logement img{ width:100%; height:100%; max-width:100%; max-height:100%; }
    #pp-terrain .ppt-glyphe{ font-size:18px; }
  `;
  document.head.appendChild(st);
}

async function _ppTerrain(profilId){
  const z = document.querySelector("#pp-terrain"); if(!z) return;
  _ppStyleTerrain();
  z.hidden = false;
  z.innerHTML = `<h3>Terrain</h3><p class="itip-gris">Chargement…</p>`;
  try{
    const { data, error } = await sb.rpc("profil_terrain", { p_profil: profilId });
    if(error || !data || !data.ok){
      const motif = (data && data.err) || (error && error.message) || "réponse inattendue";
      z.innerHTML = `<h3>Terrain</h3><p class="itip-gris">Consultation impossible — ${String(motif).replace(/</g,"&lt;")}</p>`;
      return;
    }
    const IMGT = (typeof IMG !== "undefined") ? IMG : {};
    const NOMS = (typeof STRUCTURES !== "undefined") ? STRUCTURES : {};
    const parc = data.parcelles || [];
    const cases = [];
    for(let i=0;i<24;i++){
      const p = parc[i];
      if(!p || !p.type){ cases.push(`<div class="ppt-case"></div>`); continue; }
      const nom = (NOMS[p.type] && NOMS[p.type].nom) || (p.type === "mousse" ? "Mousse-amie" : p.type);
      let dedans = "";
      if(p.type === "maison"){
        // imgMaison() lit NOTRE faction (etat.faction) : ici, on reconstruit le chemin
        // avec celle du joueur consulté (v1.73 : cheminMaison(data.faction, …)).
        const std = ["cabane","petite_maison","maison","villa","palace"];
        const nom5 = ["tente1","tente2","tente3","tente4","tente5"];
        const pal = data.palier || 0;
        /* v1.16 — LE CHANTIER MANQUAIT ICI. L'écran Logement et la case du
           terrain affichent `images/maisons/chantier.png` tant que la Cabane
           n'est pas debout ; la vitrine d'un autre joueur, elle, montrait un
           simple 🏠 — donc on ne voyait pas qu'il construisait.
           ⚠ `chantier` est renvoyé par `profil_terrain` depuis la v1.16
           (v116_profil_terrain_chantier.sql) : sans ce SQL, on retombe sur
           le glyphe 🏠, sans rien casser. */
        const enChantier = !!data.chantier;
        dedans = (pal >= 1 && pal <= 5)
          ? `<img src="${cheminMaison(data.faction, pal)}" alt="Logement" data-repli="images/maisons/${(data.faction==="nomades"?nom5:std)[pal-1]}.png" onerror="_maisonRepli(this, i => i.replaceWith(document.createTextNode('🏠')))">`   // v1.73
          : (enChantier
              ? `<img src="${(typeof cheminChantier==="function") ? cheminChantier(data.faction) : "images/maisons/chantier.png"}" alt="Chantier" data-repli="images/maisons/chantier.png" onerror="_maisonRepli(this, i => i.replaceWith(document.createTextNode('🏗')))">`   // v1.93i : chantier de sa faction
              : `<span class="ppt-glyphe">🏠</span>`);
      } else if(p.type === "mousse"){   // v1.86 : la Mousse-amie (elle n'a pas d'entrée dans IMG)
        dedans = `<img src="${(typeof MOUSSE_IMG!=="undefined") ? MOUSSE_IMG : "images/items/mousse_amie.png"}" alt="Mousse-amie" onerror="this.replaceWith(document.createTextNode('🌿'))">`;
      } else if(IMGT[p.type]){
        dedans = `<img src="${IMGT[p.type]}" alt="${nom}">`;
      } else {
        dedans = `<span class="ppt-glyphe">⬢</span>`;
      }
      // Pas de badge de remplissage : la vitrine montre ce qui est BÂTI, le
      // détail du contenu ne regarde que le propriétaire. L'infobulle du
      // survol donne déjà le nom de la structure.
      cases.push(`<div class="ppt-case plein${p.type === "maison" ? " ppt-logement" : ""}" title="${nom}">${dedans}</div>`);   // v1.76
    }
    const batis = parc.filter(x=>x && x.type).length;
    // v1.36 — le couple : « Vit avec », jamais « chez » (décision 31).
    const couple = (data.couple && data.couple.nom) ? `<p class="itip-gris" style="margin:0 0 6px">Vit avec <b>${echapper(data.couple.nom)}</b></p>` : "";
    z.innerHTML = `<h3>Terrain de ${echapper(data.nom)} <span class="itip-gris">(${batis}/24 parcelles bâties)</span></h3>${couple}
      <div class="ppt-grille" data-faction="${data.faction||""}">${cases.join("")}</div>`;
    // Le fond de faction est géré par terrain.css, via l'attribut data-faction.
    const g = z.querySelector(".ppt-grille");
    if(g && data.faction) g.classList.add("terrain-grille");
  }catch(e){
    if(typeof _catchLog==="function") _catchLog(e, "profil-page.js#terrain");
    z.innerHTML = `<h3>Terrain</h3><p class="itip-gris">Erreur de chargement.</p>`;
  }
}
