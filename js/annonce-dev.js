/* ===========================================================
   v3.99 (v358, K409) — L'ANNONCE DE LA DÉVELOPPEUSE
   Demande de l'autrice (27/12) : prévenir des mises à jour, parce que tout le monde ne lit pas les petites annonces. Un texte
   écrit dans la console DEV (onglet « Annonce », dev-console.js) s'ouvre UNE fois, dans une fenêtre, chez chaque joueur.
   - Le SERVEUR décide : annonce_dev_lire (la dernière, si elle n'est ni retirée ni lue, et si le joueur était inscrit à l'envoi).
     Lue à la connexion, puis par la veille (chaque minute) : aucun appel de plus.
   - « J'ai lu » → annonce_dev_vue. Réponse perdue : rappelé à la veille suivante, sans rouvrir la fenêtre.
   - Une nouvelle annonce remplace celle qui est ouverte ou qui attend ; une annonce retirée se referme.
   - Attend son tour : une autre fenêtre, un combat contre le Fléau, un mini-jeu ou une saisie en cours passent avant.
   - Jamais en mode contrôle (le serveur refuse aussi).
   Couleurs voulues HORS de la palette du site (bleu nuit → turquoise, titre blanc bleuté) : on doit la reconnaître au premier coup d'œil.
   ⚠ À ne pas confondre avec « annonce » (la faction, comm.js) ni avec les petites annonces.
   =========================================================== */
let _anDev = null;                    // l'annonce ouverte, ou qui attend son tour
let _anDevMinuterie = null, _anDevAttente = 3000;
const _anDevLues = new Set();         // « J'ai lu » cliqué pendant cette session
let _anDevGeste = 0;                  // dernier geste du joueur (touche ou clic)
["keydown", "pointerdown"].forEach(ev => document.addEventListener(ev, () => { _anDevGeste = Date.now(); }, true));

/* À la connexion. Sans la v358 au serveur : silence (la veille ne renverra rien non plus). */
async function annonceDevVerifier(){
  if(typeof NOVA_CONTROLE !== "undefined" && NOVA_CONTROLE) return;
  if(typeof sb === "undefined" || !sb || !etat || !etat.inscrit) return;
  try{
    const { data, error } = await sb.rpc("annonce_dev_lire");
    if(!error && data) annonceDevRecevoir(data);
  }catch(e){ if(typeof _catchLog === "function") _catchLog(e, "annonce-dev.js#lire"); }
}
/* a = { id, titre, texte, le }, ou null : rien à montrer. */
function annonceDevRecevoir(a){
  if(typeof NOVA_CONTROLE !== "undefined" && NOVA_CONTROLE) return;
  const ouverte = document.querySelector("#annonce-dev:not([data-apercu])");
  if(!a || !a.id){                    // retirée, ou lue dans un autre onglet
    clearTimeout(_anDevMinuterie); _anDevMinuterie = null; _anDev = null;
    if(ouverte) ouverte.remove();
    return;
  }
  if(_anDevLues.has(a.id)){ _annonceDevNoter(a.id); return; }
  if(_anDev && _anDev.id === a.id) return;
  _anDev = a;
  if(ouverte) annonceDevMontrer(a); else _annonceDevQuandLibre();
}
function _annonceDevLibre(){
  if(typeof _cadeauLibre === "function" && !_cadeauLibre()) return false;                       // une fenêtre, l'apparence à choisir, l'onglet caché
  if(typeof fleauCombatEnCours === "function" && fleauCombatEnCours()) return false;
  if(typeof _histJeuEnCours !== "undefined" && _histJeuEnCours) return false;
  if(typeof _queteTouche !== "undefined" && Date.now() - _queteTouche < 60000) return false;     // un mini-jeu de quête ou de mission (le labyrinthe : 25 s sans clic)
  return Date.now() - _anDevGeste >= 3000;                                                      // il écrit, ou il clique
}
function _annonceDevQuandLibre(){
  clearTimeout(_anDevMinuterie); _anDevMinuterie = null;
  if(!_anDev) return;
  if(_annonceDevLibre()) annonceDevMontrer(_anDev);
  else _anDevMinuterie = setTimeout(_annonceDevQuandLibre, _anDevAttente);
}
async function _annonceDevNoter(id){
  try{ const { error } = await sb.rpc("annonce_dev_vue", { p_id:id }); if(error) throw new Error(error.message); }
  catch(e){ if(typeof _catchLog === "function") _catchLog(e, "annonce-dev.js#vue"); }           // la veille la rapportera : on renotera
}

/* La fenêtre. apercu : depuis la console, par-dessus elle ; rien n'est noté. */
function annonceDevMontrer(a, apercu){
  _annonceDevStyle();
  const vieille = document.querySelector("#annonce-dev"); if(vieille) vieille.remove();
  const m = document.createElement("div");
  m.id = "annonce-dev"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-labelledby", "an-titre");
  if(apercu) m.dataset.apercu = "1";
  m.innerHTML = `<div class="an-carte"><div class="an-lueur"></div>
    <div class="an-tete"><div class="an-qui"><span>Un mot de la développeuse</span><span class="an-date"></span></div>
      <div class="an-titre" id="an-titre"></div></div>
    <div class="an-texte"></div>
    <div class="an-pied"><button class="an-bouton" type="button">J'ai lu</button></div></div>`;
  const d = new Date(a.le || Date.now());
  m.querySelector(".an-date").textContent = d.toLocaleDateString("fr-FR", { day:"numeric", month:"long" });
  m.querySelector(".an-titre").textContent = a.titre;
  const t = m.querySelector(".an-texte"); t.innerHTML = _formatMur(a.texte);                    // même mise en forme que le mur : HTML échappé, puis gras, italique, souligné
  m.querySelector(".an-bouton").addEventListener("click", () => {
    m.remove();
    if(apercu) return;
    _anDevLues.add(a.id);
    if(_anDev && _anDev.id === a.id) _anDev = null;
    _annonceDevNoter(a.id);
  });
  document.body.appendChild(m);
  if(t.scrollHeight > t.clientHeight + 2){ m.firstElementChild.classList.add("long"); t.tabIndex = 0; }   // texte long : un filet au-dessus du bouton
  m.tabIndex = -1; try{ m.focus({ preventScroll:true }); }catch(e){}
}

let _anDevStyleMonte = false;
function _annonceDevStyle(){
  if(_anDevStyleMonte) return; _anDevStyleMonte = true;
  const st = document.createElement("style");
  st.textContent = `
  #annonce-dev{ --nuit:44,78,255; --turq:64,224,220; position:fixed; inset:0; z-index:390; display:grid; place-items:center; padding:20px 16px;
    background:rgba(4,11,20,.8); overscroll-behavior:contain; animation:an-vient .25s ease-out; }
  #annonce-dev[data-apercu]{ z-index:10001; }   /* devant la console (9999) */
  #annonce-dev:focus{ outline:none; }
  @keyframes an-vient{ from{ opacity:0; } }
  .an-carte{ position:relative; isolation:isolate; width:min(540px,100%); max-height:min(680px,calc(100vh - 40px)); max-height:min(680px,calc(100dvh - 40px));
    display:flex; flex-direction:column; overflow:hidden; border:1.5px solid transparent; border-radius:var(--r);
    background:linear-gradient(#060e20,#060e20) padding-box,
      linear-gradient(115deg,rgb(var(--nuit)),rgba(var(--nuit),.5) 40%,rgba(var(--turq),.5) 62%,rgb(var(--turq))) border-box;
    box-shadow:0 0 54px -4px rgba(var(--nuit),.5), 0 0 110px -10px rgba(var(--turq),.32), 0 24px 70px rgba(0,0,0,.6); }
  /* la lumière intérieure : bleue à gauche, turquoise à droite */
  .an-carte::before, .an-lueur{ content:""; position:absolute; inset:0; z-index:-1; border-radius:inherit; pointer-events:none; }
  .an-carte::before{ box-shadow:inset 0 0 18px rgba(var(--nuit),.8), inset 0 0 70px rgba(var(--nuit),.42);
    -webkit-mask:linear-gradient(115deg,#000 25%,transparent 65%); mask:linear-gradient(115deg,#000 25%,transparent 65%); }
  .an-lueur{ box-shadow:inset 0 0 16px rgba(var(--turq),.6), inset 0 0 52px rgba(var(--turq),.34);
    -webkit-mask:linear-gradient(115deg,transparent 35%,#000 75%); mask:linear-gradient(115deg,transparent 35%,#000 75%); }
  .an-tete{ padding:24px 28px 0; }
  .an-qui{ display:flex; justify-content:space-between; gap:12px; font-size:13.5px; color:#93a3c8; }
  .an-titre{ margin-top:8px; font-family:"Exo 2",sans-serif; font-size:25px; font-weight:700; line-height:1.2; color:#e2f6ff;
    text-shadow:0 0 22px rgba(var(--nuit),.75); overflow-wrap:anywhere; }
  .an-texte{ padding:14px 28px 4px; overflow:auto; font-size:16px; line-height:1.6; color:#c9d5e2; overflow-wrap:anywhere;
    scrollbar-width:thin; scrollbar-color:#24406b transparent; }
  .an-texte b{ color:#fff; }
  .an-pied{ padding:16px 28px 24px; } .long .an-pied{ border-top:1px solid rgba(var(--turq),.25); }
  .an-bouton{ width:100%; padding:12px; cursor:pointer; color:#fff; font-family:"Exo 2",sans-serif; font-weight:700; font-size:16px;
    border:1.5px solid transparent; border-radius:var(--r-s);
    background:linear-gradient(#0a1429,#0a1429) padding-box, linear-gradient(100deg,rgb(var(--nuit)),rgba(var(--nuit),.6) 45%,rgb(var(--turq))) border-box;
    box-shadow:inset 0 0 20px rgba(var(--nuit),.6), inset -46px 0 44px -34px rgba(var(--turq),.6); }
  .an-bouton:hover{ filter:brightness(1.25); }
  .an-bouton:focus-visible, .an-texte:focus-visible{ outline:2px solid #fff; outline-offset:2px; }
  @media (max-width:600px){ .an-tete{ padding:20px 20px 0; } .an-texte{ padding:12px 20px 4px; } .an-pied{ padding:14px 20px 20px; } .an-titre{ font-size:22px; } }
  @media (max-height:480px){ .an-tete{ padding-top:14px; } .an-pied{ padding-top:10px; padding-bottom:12px; } .an-bouton{ padding:8px; } }
  @media (prefers-reduced-motion:reduce){ #annonce-dev{ animation:none; } }`;
  document.head.appendChild(st);
}
