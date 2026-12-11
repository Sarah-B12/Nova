// Scénario v3.75 (o_banc.js .. marchestable) : les lignes du marché gardent leur place pendant la visite.
// Attendu : a = ordre alphabétique ; b = mêmes places (silite toujours 3e, voltane épuisée grisée à sa place, le nouveau en bas) ; c = alphabétique à neuf.
(async function(){
  await new Promise(x => setTimeout(x, 1500));
  const t0 = new Date().toISOString();
  let offres = [
    { id:1, item_id:"silite", prix:5, quantite:1, vendeur_id:"v1", vendeurNom:"A", faction:"ignis", cree_le:t0 },
    { id:2, item_id:"silite", prix:30, quantite:3, vendeur_id:"v2", vendeurNom:"B", faction:"ignis", cree_le:t0 },
    { id:3, item_id:"givrite", prix:12, quantite:2, vendeur_id:"v1", vendeurNom:"A", faction:"ignis", cree_le:t0 },
    { id:4, item_id:"cendrite", prix:20, quantite:2, vendeur_id:"v2", vendeurNom:"B", faction:"ignis", cree_le:t0 },
    { id:5, item_id:"voltane", prix:8, quantite:1, vendeur_id:"v2", vendeurNom:"B", faction:"ignis", cree_le:t0 },
  ];
  marcheFaction = () => "ignis"; _chargerOffres = async () => offres.slice().sort((x,y)=>x.prix-y.prix); _syncCredits = async () => {};
  _htmlSurveillanceMarche = async () => ""; sessionActuelle = async () => ({ user:{ id:"moi" } }); _chargerComposantsDefense = async () => {};
  _offreMorte = () => false;
  marcheTab = categorieMarche("silite");
  let z = document.querySelector("#marche-vue"); if(!z){ z=document.createElement("div"); z.id="marche-vue"; document.body.appendChild(z); }
  const lignes = () => [...z.querySelectorAll(".marche-ligne")].map(l => l.dataset.item + (l.classList.contains("marche-epuise") ? "(épuisé)" : "") + ":" + ((l.querySelector("[data-acheter]")||{}).dataset||{}).acheter);
  await renderMarche({ ouvrir:true }); const a = lignes(); const mins = Object.keys(PRIX_ITEM).filter(k=>categorieMarche(k)===marcheTab && !["silite","givrite","cendrite","voltane"].includes(k)); const nouv = mins[0];
  // on achète la silite à 5 ₡ (lot 1 épuisé) : la silite passe à 30 ₡ ; la voltane disparaît (achetée par un autre) ; un nouveau dépôt arrive
  offres = offres.filter(o => o.id !== 1 && o.id !== 5).concat([{ id:6, item_id:nouv, prix:3, quantite:1, vendeur_id:"v3", vendeurNom:"C", faction:"ignis", cree_le:t0 }]);
  await renderMarche(); const b = lignes();
  await renderMarche({ ouvrir:true }); const c = lignes();
  return { cat: marcheTab, a, b, c, err: null };
})()
