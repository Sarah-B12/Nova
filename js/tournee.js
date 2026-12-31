/* ===========================================================
   v4.09 (v366, K421) — LA TOURNÉE DU NOUVEL AN
   Demande de l'autrice (31/12) : le barman offre un verre à chacun, une fois, au choix parmi cinq ; que des effets favorables, pour tous
   jusqu'au 3 janvier inclus (une DATE, pas une durée : les expéditions ouvrent bientôt, personne ne doit garder un bonus après).
   - Même mécanique que le cadeau de Noël (js/cadeau.js : cadeauVerifier) : le SERVEUR dit s'il y a un verre (cadeau_etat → `tournee`),
     le sert et le note (tournee_trinquer). Les verres, leurs effets et la date vivent dans _tournee (v366), pas ici.
   - Les images sont celles du bar : images/boissons/<id>.png.
   =========================================================== */
let _tourneeInfo = null, _tourneeChoix = null, _tourneeEnCours = false, _tourneeFeux = 0, _tourneeMinuterie = null;
const TOURNEE_VILLES = { nomades:"Les Nomades", cultivateurs:"Le Rhizome", ignis:"Ignis", rouage:"Le Rouage", toundra:"La Toundra" };

let _tourneeStyleMonte = false;
function _tourneeStyle(){
  if(_tourneeStyleMonte) return; _tourneeStyleMonte = true;
  const st = document.createElement("style");
  st.textContent = `
  #tournee{ position:fixed; inset:0; z-index:400; display:grid; justify-items:center; align-items:end; padding:250px 12px 7vh; overflow:hidden auto; overscroll-behavior:contain;
    background:radial-gradient(90% 60% at 50% 0, rgba(58,40,110,.5), transparent 70%), linear-gradient(rgba(3,7,18,.95), rgba(5,12,26,.9)); }
  #tournee:focus{ outline:none; }
  #tournee canvas{ position:fixed; inset:0; z-index:2; width:100%; height:100%; pointer-events:none; }      /* devant la fenêtre : sinon on ne le voit pas */
  .to-carte{ position:relative; width:min(780px,100%); border:1px solid var(--edge); border-radius:var(--r); box-shadow:0 20px 60px rgba(0,0,0,.65);
    background:radial-gradient(120% 70% at 50% 0, rgba(255,138,61,.12), transparent 60%), var(--surface); }
  .to-corps{ padding:22px; text-align:center; }
  .to-titre{ font-size:25px; font-weight:700; line-height:1.2; color:var(--orange-hi); overflow-wrap:anywhere; }
  .to-texte{ margin:6px auto 16px; max-width:590px; color:#c3cfdc; font-size:15px; } .to-texte b{ color:#fff; }
  .to-verres{ display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:8px; }
  .to-verre{ display:flex; flex-direction:column; align-items:center; gap:2px; min-width:0; padding:8px 6px 10px; cursor:pointer; color:var(--texte); font-family:"Exo 2",sans-serif;
    border:1px solid var(--line); border-radius:var(--r-s); background:rgba(15,24,48,.72); transition:border-color .2s, background .2s, transform .2s; }
  .to-verre img{ width:100%; max-width:104px; aspect-ratio:1; object-fit:contain; }
  .to-verre b{ font-size:14.5px; line-height:1.2; } .to-verre small{ font-size:11.5px; color:var(--sourdine); }
  .to-verre span.to-eff{ margin-top:5px; font-size:12.5px; line-height:1.35; color:#a9dc7b; }
  .to-verre:hover{ border-color:var(--orange); } .to-verre:focus-visible, .to-bouton:focus-visible{ outline:2px solid #fff; outline-offset:2px; }
  .to-verre[aria-checked="true"]{ border-color:var(--orange); background:rgba(255,138,61,.16); transform:translateY(-3px); }
  .to-bouton{ width:min(360px,100%); margin-top:16px; padding:12px; border:none; border-radius:var(--r-s); cursor:pointer; color:#06110f; font-family:"Exo 2",sans-serif; font-weight:700; font-size:16px;
    letter-spacing:.04em; background:linear-gradient(135deg,var(--orange),var(--bleu)); }
  .to-bouton:disabled{ opacity:.45; cursor:default; }
  .to-servi img{ width:170px; height:170px; object-fit:contain; filter:drop-shadow(0 0 26px rgba(255,176,96,.45)); animation:to-lever .8s cubic-bezier(.2,1.2,.4,1); }
  @keyframes to-lever{ from{ transform:translateY(40px) scale(.8); opacity:0; } }
  @media (max-width:640px){ #tournee{ padding:160px 10px 12px; } .to-corps{ padding:16px 14px; } .to-titre{ font-size:22px; } .to-texte{ margin-bottom:12px; }
    .to-verres{ grid-template-columns:1fr; gap:6px; } .to-verre{ display:grid; grid-template-columns:58px 1fr; column-gap:10px; text-align:left; align-items:center; padding:5px 10px 5px 6px; }
    .to-verre img{ width:58px; grid-row:1 / span 2; } .to-verre .to-nom{ align-self:end; } .to-nom small{ margin-left:7px; } .to-verre span.to-eff{ margin:0; align-self:start; } .to-verre[aria-checked="true"]{ transform:none; } }
  @media (min-width:641px){ .to-nom{ display:flex; flex-direction:column; min-height:52px; } }
  @media (prefers-reduced-motion: reduce){ .to-servi img{ animation:none; } }`;
  document.head.appendChild(st);
}
function _tourneeEffets(mods){ return Object.keys(mods || {}).map(k => barEffetTexte(k, mods[k])).filter(Boolean); }

/* Attendre que l'écran soit libre (même règle que le cadeau et les annonces), puis ouvrir. */
function tourneeProposer(info){
  if(!info || !Array.isArray(info.verres) || !info.verres.length) return;
  _tourneeInfo = info; clearTimeout(_tourneeMinuterie); _tourneeMinuterie = null;
  if(typeof _cadeauLibre !== "function" || _cadeauLibre()){ _tourneeInfo = null; tourneeMontrer(info); }
  else _tourneeMinuterie = setTimeout(() => tourneeProposer(_tourneeInfo), 3000);
}
function _tourneeVeille(){ const d = new Date(); return d.getMonth() === 11 && d.getDate() === 31; }      // le 31 : « Bon réveillon »
function tourneeMontrer(info){
  if(document.querySelector("#tournee")) return;
  _tourneeStyle(); _tourneeChoix = null;
  const m = document.createElement("div");
  m.id = "tournee"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-labelledby", "to-titre");
  m.innerHTML = `<canvas></canvas><div class="to-carte"><div class="to-corps">
      <div class="to-titre" id="to-titre"></div><p class="to-texte" aria-live="polite"></p>
      <div class="to-verres" role="radiogroup" aria-label="Les cinq verres">${(info.verres || []).map(v => `<button type="button" class="to-verre" role="radio" aria-checked="false" data-v="${echapper(v.id)}">
        <img src="images/boissons/${echapper(v.id)}.png" alt=""><span class="to-nom"><b>${echapper(v.nom)}</b><small>${echapper(TOURNEE_VILLES[v.faction] || "")}</small></span>
        <span class="to-eff">${_tourneeEffets(v.mods).join("<br>")}</span></button>`).join("")}</div>
      <button class="to-bouton" type="button" disabled>Choisis ton verre</button></div></div>`;
  document.body.appendChild(m);
  m.querySelector(".to-titre").textContent = `${_tourneeVeille() ? "Bon réveillon" : "Bonne année"}${etat && etat.nom ? ", " + etat.nom : ""} !`;      // le pseudo : jamais en HTML
  m.querySelector(".to-texte").innerHTML = "Pour la nouvelle année, le barman offre sa tournée : cinq verres, venus des cinq cités. <b>Un seul par personne</b>, et ses effets durent <b>jusqu'au 3 janvier inclus</b>."
    + (etat && etat.boisson && typeof boissonResteMs === "function" && boissonResteMs() > 0 ? `<br>Il remplacera ton verre en cours (${echapper(etat.boisson.nom)}).` : "");
  const b = m.querySelector(".to-bouton");
  m.querySelectorAll(".to-verre").forEach(x => x.addEventListener("click", () => {
    if(_tourneeEnCours) return;
    _tourneeChoix = info.verres.find(v => v.id === x.dataset.v);
    m.querySelectorAll(".to-verre").forEach(y => y.setAttribute("aria-checked", String(y === x)));
    b.disabled = false; b.textContent = `Trinquer : ${_tourneeChoix.nom}`;
  }));
  b.addEventListener("click", () => tourneeTrinquer());
  m.tabIndex = -1; try{ m.focus({ preventScroll:true }); }catch(e){}
  _tourneeFeu(m.querySelector("canvas"));
}
/* vue : servi (d = la réponse), deja, fini, echec */
function _tourneeDire(titre, texte, bouton, geste, image){
  const m = document.querySelector("#tournee"); if(!m) return;
  m.querySelector(".to-titre").textContent = titre; m.querySelector(".to-texte").innerHTML = texte;
  const z = m.querySelector(".to-verres");
  if(image){ z.className = "to-servi"; z.removeAttribute("role"); z.innerHTML = `<img src="images/boissons/${echapper(image)}.png" alt="">`; }
  const b = m.querySelector(".to-bouton"), n = b.cloneNode(false); n.textContent = bouton; n.disabled = false; b.replaceWith(n); n.addEventListener("click", geste);
}
function tourneeFermer(){ cancelAnimationFrame(_tourneeFeux); _tourneeFeux = 0; const m = document.querySelector("#tournee"); if(m) m.remove(); }
async function tourneeTrinquer(){
  if(_tourneeEnCours || !_tourneeChoix) return;
  _tourneeEnCours = true; const v = _tourneeChoix, b = document.querySelector("#tournee .to-bouton"); if(b) b.disabled = true;
  try{
    const { data, error } = await sb.rpc("tournee_trinquer", { p_boisson:v.id });
    if(error) throw new Error(error.message);
    if(data && data.ok){
      if(data.jauges){ etat.jauges = etat.jauges || {}; ["o2","sante","moral"].forEach(g => { if(typeof data.jauges[g] === "number") etat.jauges[g] = data.jauges[g]; }); }
      if(typeof boissonCharger === "function") await boissonCharger();
      journal(`La tournée du Nouvel An : ${v.nom}. ${_tourneeEffets(v.mods).join(", ")}, jusqu'au 3 janvier inclus.`, "gain", "systeme");
      if(typeof afficher === "function") afficher();
      _tourneeDire("Santé !", `<b>${echapper(v.nom)}</b> : ${_tourneeEffets(v.mods).join(", ")}.<br>Ses effets durent <b>jusqu'au 3 janvier inclus</b>. Tu les retrouves sur ta fiche.`, "Bonne année !", tourneeFermer, v.id);
    }
    else if(data && data.err === "deja") _tourneeDire("Tu as déjà trinqué !", "Un seul verre par personne : le tien est déjà servi.", "Fermer", tourneeFermer, data.boisson || v.id);
    else if(data && data.err === "fini") _tourneeDire("Le bar a fermé", "La tournée du Nouvel An est terminée.", "Fermer", tourneeFermer, v.id);
    else throw new Error((data && data.err) || "vide");
  }catch(e){
    if(typeof _catchLog === "function") _catchLog(e, "tournee.js#trinquer");
    const t = document.querySelector("#tournee .to-texte"), n = document.querySelector("#tournee .to-bouton");
    if(t) t.textContent = "Le barman n'a pas entendu. Ton verre est toujours là : réessaie dans un instant."; if(n){ n.disabled = false; n.textContent = "Réessayer"; }
  }finally{ _tourneeEnCours = false; }
}

/* Le feu d'artifice, DEVANT la fenêtre mais surtout dans le ciel au-dessus d'elle : des fusées qui montent, de larges éclats qui retombent.
   Une seule image fixe si le joueur a réduit les animations. */
function _tourneeFeu(c){
  const g = c && c.getContext ? c.getContext("2d") : null; if(!g) return;
  const COUL = ["255,184,108","120,190,255","255,128,190","170,232,120","205,170,255","255,232,150"], calme = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hz = t => t[Math.floor(Math.random() * t.length)];
  let E = [], F = [], suivante = 0, avant = 0;
  const taille = () => { c.width = innerWidth; c.height = innerHeight; };
  /* le ciel libre : du haut de l'écran au haut de la fenêtre (au moins 150 px) */
  const ciel = () => { const k = document.querySelector("#tournee .to-carte"); return Math.max(150, Math.min(c.height * .6, k ? k.getBoundingClientRect().top : c.height * .4)); };
  /* une sphère d'étincelles vue de face : vite au départ, freinées par l'air, puis elles retombent ; la traînée vient de l'effacement lent du ciel */
  const eclater = (x, y) => { const k = hz(COUL), k2 = Math.random() < .45 ? hz(COUL) : k, n = 90, v = Math.min(9.5, ciel() / 24) * (.8 + Math.random() * .4);
    for(let i = 0; i < n; i++){ const a = Math.random() * 6.283, z = Math.random() * 2 - 1, w = v * Math.sqrt(1 - z * z) * (.92 + Math.random() * .16); E.push({ x, y, vx:Math.cos(a) * w, vy:Math.sin(a) * w, t:.8 + Math.random() * .35, k:i % 3 ? k : k2, r:1.1 + Math.random() * 1.1 }); }
    E.push({ x, y, vx:0, vy:0, t:1, k, r:0, lueur:ciel() * .6 }); };
  const lancer = () => { const y = ciel() * (.25 + Math.random() * .35); F.push({ x:c.width * (.1 + Math.random() * .8), y:ciel() + 30, but:y, k:"255,226,180", v:(ciel() + 30 - y) / 38 }); };
  const trait = (x, y, x2, y2, k, o, r) => { g.lineCap = "round"; g.strokeStyle = `rgba(${k},${o * .22})`; g.lineWidth = r * 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    g.strokeStyle = `rgba(${k},${o})`; g.lineWidth = r; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); };
  const dessiner = d => {
    g.globalCompositeOperation = "destination-out"; g.fillStyle = `rgba(0,0,0,${Math.min(.5, .085 * d)})`; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = "lighter";
    for(const f of F) trait(f.x, f.y, f.x, f.y + f.v * d, f.k, .8, 1.6);
    for(const e of E){ if(e.lueur){ if(e.t < .97 || e.vue) continue; e.vue = true; const q = g.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.lueur); q.addColorStop(0, `rgba(${e.k},.2)`); q.addColorStop(1, `rgba(${e.k},0)`); g.fillStyle = q; g.fillRect(e.x - e.lueur, e.y - e.lueur, e.lueur * 2, e.lueur * 2); }
      else trait(e.x, e.y, e.x - e.vx * d, e.y - e.vy * d, e.k, Math.max(0, Math.min(1, e.t * 1.6)) * (e.t < .35 ? .5 + Math.random() * .5 : 1), e.r); }
    g.globalCompositeOperation = "source-over"; };
  const avancer = d => {
    for(const f of F){ f.y -= f.v * d; if(f.y <= f.but){ f.fini = true; eclater(f.x, f.y); } } F = F.filter(f => !f.fini);
    const frein = Math.pow(.945, d);
    for(const e of E){ if(!e.lueur){ e.vx *= frein; e.vy = e.vy * frein + .045 * d; } e.x += e.vx * d; e.y += e.vy * d; e.t -= .0115 * d; } E = E.filter(e => e.t > 0); };
  const pas = t => {
    if(!c.isConnected) return;
    const d = avant ? Math.min(3, (t - avant) / 16.7) : 1; avant = t;
    if(c.width !== innerWidth || c.height !== innerHeight) taille();
    if(t > suivante && E.length < 420){ lancer(); if(Math.random() < .35) lancer(); suivante = t + 420 + Math.random() * 520; }
    avancer(d); dessiner(d); _tourneeFeux = requestAnimationFrame(pas);
  };
  taille();
  if(calme){ [.2, .5, .8].forEach((x, i) => eclater(c.width * x, ciel() * (.4 + .12 * (i % 2)))); for(let i = 0; i < 34; i++){ avancer(1); dessiner(1); } return; }
  lancer(); _tourneeFeux = requestAnimationFrame(pas);
}
