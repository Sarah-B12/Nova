/* ===========================================================
   v3.96 (v355, K406) — LE CADEAU DE NOËL
   Demande de l'autrice (25/12) : un petit cadeau à tous, dans une fenêtre éphémère de Noël, une seule fois par personnage.
   Une caisse d'AREPO sous la neige ; « Ouvrir mon cadeau » → un régulateur d'AREPO dans le sac.
   - Le SERVEUR décide de tout : cadeau_etat (y en a-t-il un ?), cadeau_ouvrir (le donne et le note). Le nom du cadeau,
     l'objet et la date de fin (31/12/2026 à minuit) vivent dans _cadeau_du_moment (v355), pas ici.
   - Appelé une fois à chaque connexion (syncApresConnexion). Rien à ouvrir : rien n'est chargé, ni styles ni images.
   - Sac plein : le cadeau reste fermé ; un petit bouton « Ton cadeau de Noël » attend en bas à droite.
   - Jamais en mode contrôle (le staff n'ouvre pas le cadeau d'un autre ; le serveur refuse aussi).
   - Attend son tour : apparence à choisir, bienvenue, pause, mort, rencontre… la fenêtre ne passe pas par-dessus.
   ⚠ Un autre cadeau plus tard : une migration (_cadeau_du_moment, un AUTRE nom) et, ici, les textes et les images.
   =========================================================== */
const CADEAU_IMG = n => `images/cadeau/${n}.webp`;
let _cadeauAttente = 3000;          // on repasse toutes les 3 s tant qu'une autre fenêtre est ouverte
let _cadeauImgMax = 5000;           // au plus 5 s pour charger les images : la fenêtre s'ouvre quand même
let _cadeauTournee = null;
function _cadeauPuisTournee(){ const t = _cadeauTournee; _cadeauTournee = null; if(t) tourneeProposer(t); }
let _cadeauInfo = null, _cadeauVue = "ferme", _cadeauEnCours = false, _cadeauMinuterie = null, _cadeauNeige = 0;

/* À la connexion. Sans la v355 au serveur, ou sans cadeau : silence. */
async function cadeauVerifier(){
  if(typeof NOVA_CONTROLE !== "undefined" && NOVA_CONTROLE) return;
  if(typeof sb === "undefined" || !sb || !etat || !etat.inscrit) return;
  if(document.querySelector("#cadeau-noel, #tournee") || _cadeauMinuterie) return;
  try{
    const { data, error } = await sb.rpc("cadeau_etat");
    if(error || !data || !data.ok) return;
    _cadeauTournee = (data.tournee && typeof tourneeProposer === "function") ? data.tournee : null;   // v4.09 (K421) : la tournée du Nouvel An, après le cadeau s'il en reste un
    if(!data.dispo) return _cadeauPuisTournee();
    _cadeauInfo = data;
    _cadeauStyle();
    await _cadeauImages();
    _cadeauQuandLibre();
  }catch(e){ if(typeof _catchLog === "function") _catchLog(e, "cadeau.js#etat"); }
}

/* Une autre fenêtre occupe-t-elle l'écran ? (un élément « fixed » au centre, ou l'apparence encore à choisir) */
function _cadeauLibre(){
  if(!etat || !etat.inscrit || !etat.avatar) return false;
  if(document.hidden || typeof document.elementFromPoint !== "function") return !document.hidden;
  for(let e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); e && e !== document.body; e = e.parentElement)
    if(getComputedStyle(e).position === "fixed") return false;
  return true;
}
function _cadeauQuandLibre(){
  clearTimeout(_cadeauMinuterie); _cadeauMinuterie = null;
  if(!_cadeauInfo) return;
  if(_cadeauLibre()) cadeauMontrer();
  else _cadeauMinuterie = setTimeout(_cadeauQuandLibre, _cadeauAttente);
}

function _cadeauImages(){
  const une = n => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = CADEAU_IMG(n); });
  return Promise.race([Promise.all(["congere", "sol", "fond", "corps", "couvercle", "regulateur"].map(une)),
                       new Promise(r => setTimeout(r, _cadeauImgMax))]);
}

let _cadeauStyleMonte = false;
function _cadeauStyle(){
  if(_cadeauStyleMonte) return; _cadeauStyleMonte = true;
  const st = document.createElement("style");
  st.textContent = `
  #cadeau-noel{ position:fixed; inset:0; z-index:400; display:grid; place-items:center; padding:86px 16px 60px; overflow:hidden auto;
    overscroll-behavior:contain; background:linear-gradient(rgba(4,11,20,.84), rgba(4,11,20,.7)); }
  #cadeau-noel:focus{ outline:none; }
  #cadeau-noel canvas{ position:fixed; inset:0; width:100%; height:100%; pointer-events:none; }
  .cn-sol{ position:fixed; left:50%; bottom:0; transform:translateX(-50%); width:max(100%,900px); aspect-ratio:2400/460; max-height:34vh;
    pointer-events:none; background:url("${CADEAU_IMG("sol")}") center top/100% auto no-repeat; }
  .cn-carte{ position:relative; width:min(440px,100%); text-align:center; border:1px solid var(--edge); border-radius:var(--r);
    background:radial-gradient(130% 80% at 12% 0,rgba(255,138,61,.10),transparent 55%),
               radial-gradient(130% 90% at 100% 100%,rgba(90,168,230,.10),transparent 55%), var(--surface);
    box-shadow:0 20px 60px rgba(0,0,0,.6); padding:38px 26px 24px; }
  .cn-congere{ position:absolute; z-index:3; left:-9px; bottom:calc(100% - 32px); width:calc(100% + 18px); pointer-events:none; }
  .cn-titre{ font-size:25px; font-weight:700; line-height:1.2; color:var(--orange-hi); overflow-wrap:anywhere; }
  .cn-carte p{ margin:6px auto 0; max-width:350px; color:#c3cfdc; font-size:15px; } .cn-carte p b{ color:#fff; }
  .cn-scene{ position:relative; width:290px; max-width:100%; height:246px; margin:12px auto 10px; }
  .cn-c{ position:absolute; left:50%; bottom:0; width:262px; margin-left:-134px; }
  .cn-couvercle{ transform-origin:70% 60%; transition:transform .7s cubic-bezier(.3,.8,.4,1), opacity .45s .2s; }
  .cn-objet{ position:absolute; left:50%; bottom:97px; width:150px; margin-left:-74px; opacity:0; transform:translateY(74px) scale(.8);
    transition:transform .9s cubic-bezier(.2,1.1,.4,1) .3s, opacity .2s .25s; }
  .cn-lueur{ position:absolute; left:50%; bottom:40px; width:330px; height:260px; margin-left:-165px; opacity:0; transition:opacity .7s .15s;
    background:radial-gradient(closest-side,rgba(255,192,110,.42),rgba(255,138,61,.12) 60%,transparent); }
  .ouvert .cn-couvercle{ transform:translate(70px,-74px) rotate(24deg); opacity:0; }
  .ouvert .cn-objet{ opacity:1; transform:none; } .ouvert .cn-lueur{ opacity:1; }
  .ferme .cn-couvercle{ animation:cn-frisson 4s infinite; }
  @keyframes cn-frisson{ 0%,86%,100%{ transform:none; } 89%{ transform:translateY(-3px) rotate(-1.2deg); }
    92%{ transform:rotate(1deg); } 95%{ transform:translateY(-2px) rotate(-.6deg); } }
  .cn-bouton{ width:100%; margin-top:18px; padding:12px; border:none; border-radius:var(--r-s); cursor:pointer; color:#06110f;
    font-family:"Exo 2",sans-serif; font-weight:700; font-size:16px; letter-spacing:.04em; background:linear-gradient(135deg,var(--orange),var(--bleu)); }
  .cn-bouton:disabled{ opacity:.6; cursor:wait; }
  .cn-bouton:focus-visible, #cadeau-rappel:focus-visible{ outline:2px solid #fff; outline-offset:2px; }
  #cadeau-rappel{ position:fixed; right:16px; bottom:16px; z-index:45; display:flex; align-items:center; gap:8px; padding:6px 14px 6px 8px;
    font-family:"Exo 2",sans-serif; font-weight:600; font-size:14px; color:var(--orange-hi); background:var(--surface-2); cursor:pointer;
    border:1px solid var(--orange); border-radius:var(--r-s); box-shadow:0 6px 20px rgba(0,0,0,.5); }
  #cadeau-rappel img{ width:32px; }
  @media (max-width:600px){ .cn-carte{ padding:38px 18px 20px; } .cn-titre{ font-size:22px; } }
  @media (max-height:620px){ #cadeau-noel{ padding:58px 16px 14px; } .cn-carte{ padding-top:28px; padding-bottom:16px; }
    .cn-scene{ zoom:.6; margin:4px auto; } .cn-bouton{ margin-top:10px; } }`;
  document.head.appendChild(st);
}

function _cadeauTextes(vue){
  const nom = (etat && etat.nom) || "";
  if(vue === "ouvert") return { titre:"Un régulateur d'AREPO !", bouton:"Merci !",
    texte:"Il est <b>dans ton sac</b>. Installe-le depuis l'onglet Vaisseau : <b>−20 % de carburant pendant 15 jours</b>. "
        + (etat && etat.vaisseau ? "Il se garde 30 jours dans le sac." : "Pas encore de vaisseau ? Garde-le, tu as 30 jours.") };
  if(vue === "plein") return { titre:"Ton sac est plein", bouton:"D'accord",
    texte:"Fais une place dans ton sac, puis reviens ouvrir ton cadeau : <b>il t'attend en bas à droite de l'écran</b>." };
  if(vue === "echec") return { titre:"La caisse résiste…", bouton:"Réessayer",
    texte:"Le cadeau n'a pas pu s'ouvrir. Il est toujours à toi : réessaie dans un instant." };
  if(vue === "fini") return { titre:"La neige a tout recouvert", bouton:"Fermer", texte:"Ce cadeau n'est plus disponible." };
  return { titre:`Joyeux Noël${nom ? ", " + nom : ""} !`, bouton:"Ouvrir mon cadeau", texte:"Une caisse t'attendait sous la neige." };
}
function _cadeauPoser(vue){
  const m = document.querySelector("#cadeau-noel"); if(!m) return;
  _cadeauVue = vue;
  const t = _cadeauTextes(vue), k = m.querySelector(".cn-carte");
  k.classList.toggle("ouvert", vue === "ouvert"); k.classList.toggle("ferme", vue === "ferme");
  m.querySelector(".cn-titre").textContent = t.titre;      // le pseudo : jamais en HTML
  m.querySelector(".cn-texte").innerHTML = t.texte;
  const b = m.querySelector(".cn-bouton"); b.textContent = t.bouton; b.disabled = false;
}

function cadeauMontrer(){
  if(document.querySelector("#cadeau-noel")) return;
  const r = document.querySelector("#cadeau-rappel"); if(r) r.remove();
  _cadeauStyle();
  const img = (n, cl, alt) => `<img class="${cl}" src="${CADEAU_IMG(n)}" alt="${alt || ""}">`;
  const m = document.createElement("div");
  m.id = "cadeau-noel"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-labelledby", "cn-titre");
  m.innerHTML = `<div class="cn-sol"></div><canvas></canvas>
    <div class="cn-carte">${img("congere", "cn-congere")}
      <div class="cn-titre" id="cn-titre"></div>
      <div class="cn-scene"><div class="cn-lueur"></div>${img("fond", "cn-c")}${img("regulateur", "cn-objet", "Régulateur d'AREPO")}
        ${img("corps", "cn-c", "Une caisse d'AREPO avec un ruban, sous la neige")}${img("couvercle", "cn-c cn-couvercle")}</div>
      <p class="cn-texte" aria-live="polite"></p>
      <button class="cn-bouton" type="button"></button></div>`;
  document.body.appendChild(m);
  _cadeauPoser("ferme");
  const b = m.querySelector(".cn-bouton");
  b.addEventListener("click", () => {
    if(_cadeauVue === "ferme" || _cadeauVue === "echec") return cadeauOuvrir();
    cadeauFermer();
  });
  m.tabIndex = -1; try{ m.focus({ preventScroll:true }); }catch(e){}      // clavier : Tab mène au bouton
  _cadeauNeiger(m.querySelector("canvas"));
}
function cadeauFermer(){
  cancelAnimationFrame(_cadeauNeige); _cadeauNeige = 0;
  const m = document.querySelector("#cadeau-noel"); if(m) m.remove();
  if(_cadeauVue === "plein") _cadeauRappel(); else _cadeauInfo = null;
  _cadeauPuisTournee();
}
/* Sac plein : le bouton qui attend. */
function _cadeauRappel(){
  if(document.querySelector("#cadeau-rappel")) return;
  const r = document.createElement("button");
  r.id = "cadeau-rappel"; r.type = "button";
  r.innerHTML = `<img src="${CADEAU_IMG("mini")}" alt="">Ton cadeau de Noël`;
  r.addEventListener("click", cadeauMontrer);
  document.body.appendChild(r);
}

/* Ouvrir : le serveur donne et note. « deja » (réponse perdue, autre onglet) = il est bien dans le sac. */
async function cadeauOuvrir(){
  if(_cadeauEnCours) return;
  _cadeauEnCours = true;
  const b = document.querySelector("#cadeau-noel .cn-bouton"); if(b) b.disabled = true;
  try{
    const { data, error } = await sb.rpc("cadeau_ouvrir");
    if(error) throw new Error(error.message);
    if(data && data.etat && typeof _appliquerEtatStocks === "function"){
      _appliquerEtatStocks(data.etat); if(typeof afficher === "function") afficher();
    }
    if(data && (data.ok || data.err === "deja")){
      if(data.ok) journal("Cadeau de Noël : 1 × Régulateur d'AREPO, dans ton sac.", "gain", "systeme");
      _cadeauPoser("ouvert");
    }
    else if(data && data.err === "sac_plein") _cadeauPoser("plein");
    else if(data && data.err === "fini") _cadeauPoser("fini");
    else _cadeauPoser("echec");
  }catch(e){
    if(typeof _catchLog === "function") _catchLog(e, "cadeau.js#ouvrir");
    _cadeauPoser("echec");
  }finally{ _cadeauEnCours = false; }
}

/* La neige : des éclats irréguliers, peu nombreux. Une seule image fixe si le joueur a réduit les animations. */
function _cadeauNeiger(c){
  const g = c && c.getContext ? c.getContext("2d") : null; if(!g) return;
  let F = [];
  const semer = () => {
    c.width = innerWidth; c.height = innerHeight;
    F = Array.from({ length:Math.min(85, Math.round(innerWidth / 14)) }, () => ({ x:Math.random() * c.width, y:Math.random() * c.height,
      r:.9 + Math.random() * 1.9, a:Math.random() * 6, o:.35 + Math.random() * .6, d:Math.random() * 6,
      q:[0, 1.4, 2.8, 4.4].map(t => [t, .6 + Math.random() * .7]) }));
  };
  const calme = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let avant = 0;
  const pas = t => {
    if(!c.isConnected) return;
    const k = avant ? Math.min(3, (t - avant) / 16.7) : 1; avant = t;      // même vitesse sur un écran à 60 ou à 144 images/s
    if(c.width !== innerWidth || c.height !== innerHeight) semer();
    g.clearRect(0, 0, c.width, c.height); g.fillStyle = "#ecedec";
    for(const f of F){
      f.y += (.25 + f.r * .35) * k; f.x += Math.sin(t / 1400 + f.d) * .35 * k; f.a += .006 * k;
      if(f.y > c.height){ f.y = -4; f.x = Math.random() * c.width; }
      g.globalAlpha = f.o; g.beginPath();
      for(const [u, m] of f.q) g.lineTo(f.x + Math.cos(u + f.a) * f.r * m * 1.2, f.y + Math.sin(u + f.a) * f.r * m);
      g.fill();
    }
    if(!calme) _cadeauNeige = requestAnimationFrame(pas);
  };
  semer(); _cadeauNeige = requestAnimationFrame(pas);
}
