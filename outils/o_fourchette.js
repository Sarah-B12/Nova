// Scénario v3.86 (o_banc.js .. fourchette) : la fourchette du bouton « Récolter » suit Verger (cu2) et Surrégime (ro4).
(async function(){
  await new Promise(x => setTimeout(x, 1200));
  const vrai = aptPris, R = {};
  for(const [k, l] of Object.entries({ rien:[], verger:["cu2"], surregime:["ro4"], les_deux:["cu2","ro4"] })){
    aptPris = id => l.includes(id); R[k] = recolteFourchette().join("-");
  }
  // Le vrai bouton, dans la fenêtre du bio-dôme (parcelle 4), avec une plante mûre, et le Verger.
  etat.terrain.parcelles[4].cases[0] = { plante: PLANTES[0].id, croissance: PLANT_MAX, arrose: 0 };
  aptPris = id => id === "cu2";
  ouvrirStruct(4); structCaseSel = 0; majStruct();
  R.bouton = [...document.querySelectorAll("#modale-struct button")].map(b => b.textContent).find(t => /Récolter/.test(t)) || null;
  fermerStruct();
  aptPris = vrai; return R;
})()
