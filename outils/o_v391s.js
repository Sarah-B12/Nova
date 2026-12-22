// Scénario v3.91 (o_banc.js .. v391s) : fabriquer plusieurs fois (− / + et « Fabriquer ×n », plafond = les matières,
// série une par une, « Arrêter »), texte de la Veine de cristal, prix de la réattribution lu au serveur.
(async function(){
  await new Promise(x => setTimeout(x, 1500));
  const R = {};
  const P = etat.terrain.parcelles, sauve = P.slice();
  P[0] = { type:"atelier", integrite:100 };
  etat.formation = { cle:"fabricant", points:35, fait:{} };
  const ingL = parseIngredients("4 Cendrite")[0];
  etat.sac[ingL.id] = 9;
  structSel = 0; structCaseSel = null;
  const m = document.querySelector("#modale-struct"); m.classList.add("ouverte");
  majStruct();
  const ligne = () => document.querySelector("#struct-corps .recette-ligne");
  const etatLigne = () => { const l = ligne(); const n = l.querySelector(".fab-n"); const btns = [...l.querySelectorAll(".fab-qte > button")];
    return { n:n ? n.textContent : null, bouton:btns.map(b => b.textContent).join("|"), moins:l.querySelector(".fab-moins") ? l.querySelector(".fab-moins").disabled : null,
             plus:l.querySelector(".fab-plus") ? l.querySelector(".fab-plus").disabled : null, encours:(l.querySelector(".fab-encours") || {}).textContent || null, gris:btns.length ? btns[btns.length-1].disabled : null }; };
  R.depart = etatLigne();
  ligne().querySelector(".fab-plus").click(); ligne().querySelector(".fab-plus").click();
  R.apres_plus2 = etatLigne();
  ligne().querySelector(".fab-plus").click();
  R.plafond = etatLigne();
  // série : le serveur (bouchon) fabrique et retire 4 Cendrite à chaque fois
  const appels = []; let tenir = null, lib;
  const tr0 = terrainRpc, j0 = journal; const lignes = [];
  journal = (t, c, x) => { lignes.push(t); return j0(t, c, x); };
  terrainRpc = async (nom, args) => { appels.push([nom, args]); if(tenir) await tenir;
    etat.sac[ingL.id] -= 4; etat.sac[idLingot] = (etat.sac[idLingot] || 0) + 1; return { ok:true, points:1, xp:0, serie:appels.length === 2 }; };
  const idLingot = PROD_PAR_NOM[normNom("Lingot de Cendrite")].id;
  tenir = new Promise(x => lib = x);
  ligne().querySelector(".fab-qte > button").click();
  await new Promise(x => setTimeout(x, 30));
  R.pendant = etatLigne();
  R.pendant_grises = [...document.querySelectorAll("#struct-corps .fab-qte button")].every(x => x.disabled);
  tenir = null; lib();
  await new Promise(x => setTimeout(x, 200));
  R.appels = appels.length; R.reste = etat.sac[ingL.id];
  R.fin = etatLigne();
  R.journal = lignes.filter(t => /Fabriqué/.test(t));
  // sac plein : rien n'est fabriqué
  etat.sac[ingL.id] = 9; majStruct(); appels.length = 0; lignes.length = 0;
  const cap0 = capaciteSac;
  capaciteSac = () => placesUtilisees();          // sac plein : 2 lingots = −8 +2 → ça passe
  R.plein_ok = _fabPlaceOk(parseIngredients("4 Cendrite"), 2, "Lingot de Cendrite");
  const ingM = parseIngredients("1 Lingot de Cendrite, 2 Voltane"); etat.sac[idLingot] = 2; etat.sac[ingM[1].id] = 4;
  capaciteSac = () => placesUtilisees() + 5;      // 5 places : 1 lot de munitions (−3 +10) ne rentre pas
  R.plein_ko = _fabPlaceOk(ingM, 1, "Munitions cinétiques ×10");
  capaciteSac = () => placesUtilisees() + 7;      // 7 places : il rentre
  R.plein_ok2 = _fabPlaceOk(ingM, 1, "Munitions cinétiques ×10");
  capaciteSac = cap0;
  const po = _fabPlaceOk; _fabPlaceOk = () => false;
  ligne().querySelector(".fab-plus").click();
  ligne().querySelector(".fab-qte > button").click();
  await new Promise(x => setTimeout(x, 100));
  _fabPlaceOk = po;
  R.plein_appels = appels.length; R.plein_msg = lignes.join(" | ");
  R.munitions = [_fabQteSortie("Munitions cinétiques ×10"), _fabQteSortie("Couteau de survie")];
  // 3 Cendrite : pas de − / +, bouton grisé
  etat.sac[ingL.id] = 3; majStruct(); R.manque = etatLigne();
  etat.sac[ingL.id] = 5; majStruct(); R.un_seul = etatLigne();
  terrainRpc = tr0; journal = j0; m.classList.remove("ouverte"); sauve.forEach((x, i) => P[i] = x);
  // Veine de cristal
  R.veine = APT_FACTIONS.toundra.noeuds.find(n => n.id === "to4").effet;
  // réattribution : prix lu au serveur
  const rpc0 = sb.rpc; etat.respecOffert = true;
  sb.rpc = (nom, a) => nom === "aptitudes_reattribution_cout" ? Promise.resolve({ data:{ ok:true, cout:0 }, error:null }) : rpc0(nom, a);
  await _aptRafraichirCout(true);
  R.respec_offert = etat.respecOffert; R.respec_gratuit = respecGratuit();
  sb.rpc = rpc0;
  return R;
})()
