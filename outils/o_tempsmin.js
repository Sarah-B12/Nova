// Scénario v3.81 (o_banc.js .. tempsmin) : une victoire trop rapide attend le temps minimum du serveur avant d'être annoncée.
// Sonde : victoire instantanée → sonde_victoire appelée ≥ 2,4 s après sonde_engager. (v3.80 : aussitôt → « pas_de_duel ».)
(async function(){
  await new Promise(x => setTimeout(x, 1500));
  const t = {};
  window.SERVEUR_DISPO = true; etat.inscrit = true;
  sessionActuelle = async () => ({ user:{ id:"moi" } }); sauverMaintenant = async () => {};
  sb.rpc = async (nom) => {
    t[nom] = Date.now();
    if(nom === "sonde_engager") return { data:{ ok:true, energie:80 }, error:null };
    if(nom === "sonde_victoire"){ const ok = (Date.now() - t.sonde_engager) >= 2000; return { data: ok ? { ok:true, gain:150, rang:1, credits:1150 } : { ok:false, err:"pas_de_duel" }, error:null }; }
    if(nom === "crediter") return { data: 1150, error:null };
    return { data:null, error:null };
  };
  _creditsServeur = 1000; etat.credits = 1000;
  lancerTirSonde = (win) => { win(); };   // premier tir au but, instantané
  await sondeCombat();
  await new Promise(x => setTimeout(x, 3200));
  const j = (etat.journal || []).slice(0, 3).map(e => e.t);
  return { ecart_ms: t.sonde_victoire && t.sonde_engager ? t.sonde_victoire - t.sonde_engager : null, journal: j };
})()
