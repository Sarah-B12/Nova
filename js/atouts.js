/* =====================================================================================================
   v3.52 — « EN CE MOMENT » SUR SA FICHE (demandes de l'autrice, 01/12) : ce qui joue pour toi en ce moment et qu'on
   oubliait faute de le voir quelque part.
     · les FRAGMENTS DU PROTOCOLE que tient ta faction : l'image du fragment, son nom, son effet ;
     · les OBJETS DU PODIUM DU FLÉAU (pique, éclat de lentille, pupille) : ce qu'ils font et combien de jours il leur
       reste (8 jours après le 1er du mois). Avant, on ne les voyait que sur place, au Fléau, à Cérès.
   v3.53 (autrice : « trop gros ») — une PETITE LIGNE DISCRÈTE par atout, comme la boisson, juste sous elle (sous Santé
   et Moral) : pastille verte, nom, et en gris « faction » ou « 8 j » ; l'effet et la date dans la bulle (survol, ou
   toucher). Plus d'images ni de cartes. Seulement si quelque chose est actif. Relu à la connexion, à chaque retour sur
   la fiche, et toutes les 15 minutes (un fragment pris ou perdu dans une bataille, un objet qui s'effrite).
   ===================================================================================================== */
const ATOUTS_FLEAU = [
  { id:"pique",    nom:"Pique du Fléau",          effet:"Plantée devant chez toi : aucun voleur ne réussit contre toi." },
  { id:"lentille", nom:"Éclat de lentille du Fléau", effet:"Les patrouilles et les sondes te repèrent moins souvent." },
  { id:"pupille",  nom:"Pupille du Fléau",        effet:"Santé et moral remontent à 100 chaque nuit." }
];
let _atoutsFrags = null;   // [{ id, nom, effet }] de ta faction (null : pas encore lu)

/* Une ligne : les mêmes classes que la boisson (bar.js : .bo-ligne, .bo-pastille, .bo-bulle). */
function _atoutLigne(nom, court, effet, detail){
  return `<span class="bo-ligne atout-ligne" tabindex="0" role="button" aria-label="${echapper(nom)}">`
    + `<span class="bo-pastille bon"></span><b>${echapper(nom)}</b> <span class="itip-gris">· ${court}</span>`
    + `<span class="bo-bulle"><b>${echapper(nom)}</b><br>${echapper(effet)}<br><span class="itip-gris">${detail}</span></span></span>`;
}
function atoutsHtml(){
  const lignes = [];
  for(const f of (_atoutsFrags || []))
    lignes.push(_atoutLigne(f.nom, "faction", f.effet, "Fragment du Protocole tenu par ta faction."));
  const objets = (typeof _fleauObjets !== "undefined" && _fleauObjets) ? _fleauObjets : {};
  for(const o of ATOUTS_FLEAU){
    const fin = objets[o.id] ? new Date(objets[o.id]).getTime() : 0;
    if(!(fin > Date.now())) continue;
    const j = Math.max(1, Math.ceil((fin - Date.now()) / 86400000));
    const date = new Date(fin).toLocaleDateString("fr-FR", { day:"numeric", month:"long" });
    lignes.push(_atoutLigne(o.nom, `${j} j`, o.effet, `Podium du Fléau : encore ${j} jour${j > 1 ? "s" : ""} (jusqu'au ${date}).`));
  }
  return lignes.join("");
}
function atoutsAfficher(){
  const z = document.querySelector("#fiche-atouts"); if(!z) return;
  if(typeof _barStyle === "function") _barStyle();   // les styles de la ligne de boisson
  const ouverte = z.querySelector(".atout-ligne.ouvert") ? z.querySelector(".atout-ligne.ouvert").getAttribute("aria-label") : null;
  const h = atoutsHtml(); z.innerHTML = h; z.hidden = !h;
  z.querySelectorAll(".atout-ligne").forEach(l => {
    if(ouverte && l.getAttribute("aria-label") === ouverte) l.classList.add("ouvert");
    l.addEventListener("click", e => { e.stopPropagation(); l.classList.toggle("ouvert"); });
  });
  if(!atoutsAfficher._fermeur && typeof document.addEventListener === "function"){
    atoutsAfficher._fermeur = true;
    document.addEventListener("click", () => document.querySelectorAll(".atout-ligne.ouvert").forEach(x => x.classList.remove("ouvert")));
  }
}
async function majAtouts(){
  if(typeof sb === "undefined" || !sb || typeof etat === "undefined" || !etat) return;
  const t = [];
  if(etat.faction) t.push((async () => {
    try{
      const F = await lirePage("fragments_lire", { p_faction:etat.faction });   // v4.11 (v368, K423) : voyage avec les objets du Fléau
      const { data, error } = F ? { data:F.fragments, error:null } : await sb.from("fragments").select("id,nom,effet,detenteur").eq("detenteur", etat.faction);
      if(!error) _atoutsFrags = (data || []).map(f => ({ id:f.id, nom:f.nom, effet:f.effet }));
    }catch(e){ if(typeof _catchLog === "function") _catchLog(e, "atouts.js#fragments"); }
  })());
  if(typeof fleauObjetsCharger === "function") t.push(fleauObjetsCharger());
  await Promise.all(t);
  atoutsAfficher();
}
setInterval(() => { if(typeof etat !== "undefined" && etat && etat.faction) majAtouts(); }, 15 * 60 * 1000);
/* Retour sur la fiche (clic sur l'onglet Profil) : relu, au plus une fois toutes les 10 min (v4.00 ; avant : une minute). */
let _atoutsLu = 0;
if(typeof document !== "undefined") document.addEventListener("click", e => {
  const b = e.target && e.target.closest && e.target.closest('[data-onglet="profil"],[data-panneau-cible="profil"],[data-vue="profil"]');
  if(b && Date.now() - _atoutsLu > 600000){ _atoutsLu = Date.now(); majAtouts(); }
});
(function _atoutsStyle(){
  if(typeof document === "undefined" || document.querySelector("#atouts-style")) return;
  const st = document.createElement("style"); st.id = "atouts-style";
  st.textContent = `
    .fiche-atouts{ display:flex; flex-direction:column; align-items:flex-start; gap:4px; margin:4px 0 2px; }
    .fiche-atouts[hidden]{ display:none; }
  `;
  document.head.appendChild(st);
})();
