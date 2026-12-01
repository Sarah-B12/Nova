/* =====================================================================================================
   v3.52 — « EN CE MOMENT » SUR SA FICHE (demandes de l'autrice, 01/12) : ce qui joue pour toi en ce moment et qu'on
   oubliait faute de le voir quelque part.
     · les FRAGMENTS DU PROTOCOLE que tient ta faction : l'image du fragment, son nom, son effet ;
     · les OBJETS DU PODIUM DU FLÉAU (pique, éclat de lentille, pupille) : ce qu'ils font et combien de jours il leur
       reste (8 jours après le 1er du mois). Avant, on ne les voyait que sur place, au Fléau, à Cérès.
   Sous les médailles, seulement si quelque chose est actif. Relu à la connexion, à chaque retour sur la fiche, et
   toutes les 15 minutes (un fragment pris ou perdu dans une bataille, un objet qui s'effrite).
   Images : images/items/<id du fragment>.png (les mêmes que l'onglet Gouvernement) ; pour le Fléau,
   images/items/fleau_pique.png, fleau_lentille.png, fleau_pupille.png — sans image, une icône les remplace.
   ===================================================================================================== */
const ATOUTS_FLEAU = [
  { id:"pique",    nom:"Une pique du Fléau",      effet:"Plantée devant chez toi : aucun voleur ne réussit contre toi.", ic:"🗡️" },
  { id:"lentille", nom:"Un éclat de sa lentille", effet:"Les patrouilles et les sondes te repèrent moins souvent.",      ic:"🔍" },
  { id:"pupille",  nom:"La pupille du Fléau",     effet:"Santé et moral remontent à 100 chaque nuit.",                  ic:"👁️" }
];
let _atoutsFrags = null;   // [{ id, nom, effet }] de ta faction (null : pas encore lu)

function _atoutCarte(img, ic, nom, effet, reste){
  return `<div class="atout">`
    + `<div class="atout-img"><img src="${img}" alt="" loading="lazy" onerror="this.outerHTML='<span class=\\'atout-ic\\'>${ic}</span>'"></div>`
    + `<div class="atout-txt"><b>${echapper(nom)}</b><span>${echapper(effet)}</span>${reste ? `<span class="atout-reste">${reste}</span>` : ""}</div>`
    + `</div>`;
}
function atoutsHtml(){
  const cartes = [];
  for(const f of (_atoutsFrags || []))
    cartes.push(_atoutCarte(`images/items/${encodeURIComponent(f.id)}.png`, "🧩", f.nom, f.effet, "Tenu par ta faction"));
  const objets = (typeof _fleauObjets !== "undefined" && _fleauObjets) ? _fleauObjets : {};
  for(const o of ATOUTS_FLEAU){
    const fin = objets[o.id] ? new Date(objets[o.id]).getTime() : 0;
    if(!(fin > Date.now())) continue;
    const j = Math.max(1, Math.ceil((fin - Date.now()) / 86400000));
    const date = new Date(fin).toLocaleDateString("fr-FR", { day:"numeric", month:"long" });
    cartes.push(_atoutCarte(`images/items/fleau_${o.id}.png`, o.ic, o.nom, o.effet, `Encore ${j} jour${j > 1 ? "s" : ""} (jusqu'au ${date})`));
  }
  return cartes.length ? `<h4 class="gsec atouts-titre">En ce moment</h4><div class="atouts">${cartes.join("")}</div>` : "";
}
function atoutsAfficher(){
  const z = document.querySelector("#fiche-atouts"); if(!z) return;
  const h = atoutsHtml(); z.innerHTML = h; z.hidden = !h;
}
async function majAtouts(){
  if(typeof sb === "undefined" || !sb || typeof etat === "undefined" || !etat) return;
  const t = [];
  if(etat.faction) t.push((async () => {
    try{
      const { data, error } = await sb.from("fragments").select("id,nom,effet,detenteur").eq("detenteur", etat.faction);
      if(!error) _atoutsFrags = (data || []).map(f => ({ id:f.id, nom:f.nom, effet:f.effet }));
    }catch(e){ if(typeof _catchLog === "function") _catchLog(e, "atouts.js#fragments"); }
  })());
  if(typeof fleauObjetsCharger === "function") t.push(fleauObjetsCharger());
  await Promise.all(t);
  atoutsAfficher();
}
setInterval(() => { if(typeof etat !== "undefined" && etat && etat.faction) majAtouts(); }, 15 * 60 * 1000);
/* Retour sur la fiche (clic sur l'onglet Profil) : relu, au plus une fois par minute. */
let _atoutsLu = 0;
if(typeof document !== "undefined") document.addEventListener("click", e => {
  const b = e.target && e.target.closest && e.target.closest('[data-onglet="profil"],[data-panneau-cible="profil"],[data-vue="profil"]');
  if(b && Date.now() - _atoutsLu > 60000){ _atoutsLu = Date.now(); majAtouts(); }
});
(function _atoutsStyle(){
  if(typeof document === "undefined" || document.querySelector("#atouts-style")) return;
  const st = document.createElement("style"); st.id = "atouts-style";
  st.textContent = `
    .fiche-atouts{ margin:10px 0 4px; }
    .fiche-atouts[hidden]{ display:none; }
    .atouts{ display:grid; grid-template-columns:repeat(auto-fill, minmax(260px, 1fr)); gap:10px; }
    .atout{ display:flex; gap:12px; align-items:center; border:1px solid var(--orange,#ff8a3d); border-radius:12px; padding:8px 12px 8px 8px; background:rgba(255,138,61,.07); }
    .atout-img{ width:72px; height:72px; flex:none; display:grid; place-items:center; border-radius:10px; background:rgba(15,24,48,.45); }
    .atout-img img{ width:100%; height:100%; object-fit:contain; padding:4px; box-sizing:border-box; }
    .atout-ic{ font-size:36px; line-height:1; }
    .atout-txt{ display:flex; flex-direction:column; gap:3px; font-size:13px; line-height:1.4; }
    .atout-txt b{ color:var(--orange-hi,#ffb060); }
    .atout-reste{ color:var(--sourdine); font-size:12px; }
  `;
  document.head.appendChild(st);
})();
