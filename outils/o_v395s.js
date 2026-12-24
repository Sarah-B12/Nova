// Scénario v3.95 (o_banc.js .. v395s) : à sec sur La Braise, « Décoller » demande le secours.
(async function(){
  await new Promise(x => setTimeout(x, 1500));
  const R = {};
  etat.secteur = "braise"; etat.vaisseau = "fab_navette_legere"; etat.carburant = 2;
  delete etat.sac.fab_biocarburant;
  const c = surfaceCfg(); const a = c && c.atterrissage ? c.atterrissage : (c && c.vaisseau) || { x:0, y:0 };
  etat.surface = { x:a.x, y:a.y, abord:true };
  R.sansRetour = vaisseauSansRetour(); R.litres = _litresRetour();
  let appels = 0, paye = 0;
  const s0 = secoursOrbite, p0 = _payerSaut;
  secoursOrbite = async () => { appels++; return true; };
  _payerSaut = async () => { paye++; return false; };
  await decollerBraise();
  R.secours_a_sec = appels; R.paye_a_sec = paye;
  appels = 0; paye = 0; etat.carburant = 30;
  R.sansRetour_plein = vaisseauSansRetour();
  await decollerBraise();
  R.secours_plein = appels; R.paye_plein = paye;
  secoursOrbite = s0; _payerSaut = p0;
  return R;
})()
