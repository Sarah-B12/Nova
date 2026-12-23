// Scénario v3.93 (o_banc.js .. v393s) : équiper l'exemplaire CHOISI (fenêtre d'une main : une ligne par exemplaire ;
// case du sac → menu → Équiper), le serveur reçoit p_acquis.
(async function(){
  await new Promise(x => setTimeout(x, 1500));
  const R = {}, J = 86400000, now = Date.now(), K = "fab_couteau_de_survie";
  const a30 = now - 0.1*J, a12 = now - 18.5*J, aEq = now - 19*J;
  etat.niveau = 15; etat.equipement.arme = K; etat.equipement.arme2 = "fab_pistolet_cinetique";
  etat.sac[K] = 2;
  etat.lots = [{ item:K, lieu:"equipe", qte:1, acquis:aEq }, { item:K, lieu:"sac", qte:1, acquis:a12 }, { item:K, lieu:"sac", qte:1, acquis:a30 }];
  etat._lotsSynchro = true;
  const appels = []; const rpc0 = sb.rpc;
  sb.rpc = (nom, a) => { if(nom === "ranger"){ appels.push(a); return Promise.resolve({ data:{ ok:true, deplace:1 }, error:null }); } return rpc0(nom, a); };
  ouvrirPicker("arme");
  const m = document.querySelector("#equip-picker");
  R.lignes = [...m.querySelectorAll(".picker-ligne")].map(l => [l.dataset.eq || "équipé", l.dataset.acquis ? Math.round((now - Number(l.dataset.acquis))/J*10)/10 : null, (l.querySelector(".picker-usure") || {}).textContent || ""]);
  m.querySelectorAll(".picker-ligne[data-eq]")[1].click();   // le plus ancien des deux (12 j)
  await new Promise(x => setTimeout(x, 100));
  R.choix = appels.map(a => [a.p_vers, a.p_depuis, a.p_acquis ? Math.round((now - new Date(a.p_acquis).getTime())/J*10)/10 : null]);
  // depuis le sac : case → menu → Équiper
  etat.equipement.arme = K; etat.sac[K] = 2;
  etat.lots = [{ item:K, lieu:"equipe", qte:1, acquis:aEq }, { item:K, lieu:"sac", qte:1, acquis:a12 }, { item:K, lieu:"sac", qte:1, acquis:a30 }];
  appels.length = 0;
  majSac();
  const cases = [...document.querySelectorAll("#sac .tuile[data-id='" + K + "']")];
  R.cases = cases.length;
  cases[1].click();   // la case du plus neuf (ordre : plus ancien → plus neuf)
  await new Promise(x => setTimeout(x, 50));
  const b = document.querySelector("#menu-objet [data-act='equiper']");
  R.menu_bouton = !!b; if(b) b.click();
  await new Promise(x => setTimeout(x, 150));
  R.sac_choix = appels.map(a => [a.p_vers, a.p_depuis, a.p_acquis ? Math.round((now - new Date(a.p_acquis).getTime())/J*10)/10 : null]);
  // sans lots (avant la synchro) : une seule ligne, pas de date
  etat.lots = []; etat._lotsSynchro = false; etat.equipement.arme = null; appels.length = 0;
  ouvrirPicker("arme");
  R.sans_lots = [...m.querySelectorAll(".picker-ligne[data-eq]")].map(l => [l.dataset.eq, l.dataset.acquis || null]);
  m.querySelector(".picker-ligne[data-eq]").click(); await new Promise(x => setTimeout(x, 100));
  R.sans_lots_appel = appels.map(a => "p_acquis" in a);
  m.hidden = true; sb.rpc = rpc0;
  return R;
})()
