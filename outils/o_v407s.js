// Scénario v4.07 (o_banc.js .. v407s) : gain dit par le serveur, refus « air » et « plein », arrivée en cité, confirmation de démolir (K418, K419).
(async function(){
  await new Promise(x => setTimeout(x, 300)); const R = {}, msgs = []; journal = m => { msgs.push(m); }; const rep = {}; const appels = [];
  sb.rpc = async (n, a) => { appels.push(n); return { data: rep[n] === undefined ? null : rep[n], error:null }; }; apresAction = () => {}; sauverSurServeur = () => {};
  const S = n => ({ sac:{ fab_recharge_d_oxygene:n }, coffre:{}, soute:{}, equipe:{}, lots:[] });
  const use = async (o2, r) => { etat.jauges = { o2, sante:80, moral:80 }; etat.sac.fab_recharge_d_oxygene = 2; rep.soin_consommer = r; msgs.length = 0; await utiliser("fab_recharge_d_oxygene"); return [msgs.join(" | "), etat.jauges.o2, etat.sac.fab_recharge_d_oxygene]; };
  R.retard = await use(18, { ok:true, soin:{ o2:25 }, gain:{ o2:25 }, jauges:{ o2:90, sante:80, moral:80 }, etat:S(1) });
  R.ancien = await use(18, { ok:true, soin:{ o2:25 }, jauges:{ o2:43, sante:80, moral:80 }, etat:S(1) });
  R.air = await use(18, { ok:false, err:"air", jauges:{ o2:100, sante:80, moral:80 } });
  R.plein = await use(100, { ok:false, err:"plein", jauges:{ o2:100, sante:80, moral:80 } });
  etat.secteur = "silene"; etat.pos = { x:600, y:600 }; etat.enPause = false; enPrison = () => false; etat.energie = 90; etat.jauges = { o2:40, sante:80, moral:80 }; queteArrivee = debrisApresDeplacement = () => {};
  rep.deplacer = { ok:true, x:900, y:600, d_ouverte:300, cout_e:4, cout_o:4, air:true, jauges:{ o2:100, sante:80, moral:80 } }; msgs.length = 0; await voyager(900, 600); R.arrivee = [msgs.join(" | "), etat.jauges.o2];
  rep.deplacer = { ok:true, x:700, y:600, d_ouverte:200, cout_e:3, cout_o:3, air:false, jauges:{ o2:97, sante:80, moral:80 } }; msgs.length = 0; await voyager(700, 600); R.dehors = msgs.join(" | ");
  refusPrison = () => false; _refusTerrain = () => false; let q = null, oui = false; confirmerJoli = async (...a) => { q = a; return oui; };
  const dem = async p => { etat.terrain.parcelles[2] = p; appels.length = 0; await demolir(2); return [q[0], q[1], q[5], appels.join()]; };
  R.dome = await dem({ type:"biodome", cases:[{ plante:"sylve" }, { plante:"sylve" }, null, null] }); R.enclos = await dem({ type:"enclos", cases:[{ animal:"toisard" }, null] }); R.mine = await dem({ type:"mine", stock:320 }); R.vide = await dem({ type:"biodome", cases:[null, null] });
  return R;
})()
