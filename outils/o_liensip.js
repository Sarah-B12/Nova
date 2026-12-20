// Scénario v3.89 (o_banc.js .. liensip) : le marché lit ses lots par `marche_offres` (repli sur la table) ; la Poste
// perturbée annonce le vrai délai (48 h ou la fin) ; la console : alertes typées (Poste, Marché, Arène) et « Délier ».
(async function(){
  await new Promise(x => setTimeout(x, 1500));
  const R = {}, appels = [];
  const rpc0 = sb.rpc;
  // --- Marché ---
  sb.rpc = (nom, args) => { appels.push([nom, args]);
    if(nom === "marche_offres") return Promise.resolve({ data:[{ id:7, item_id:"silite", prix:9, quantite:2, vendeur_id:"zed", faction:"ignis" }], error:null });
    return rpc0(nom, args); };
  const o1 = await _chargerOffres("ignis");
  R.marche = { appel: appels.find(a => a[0] === "marche_offres") || null, n: o1.length, id: o1[0] && o1[0].id };
  sb.rpc = (nom, args) => nom === "marche_offres" ? Promise.resolve({ data:null, error:{ message:"function marche_offres does not exist" } }) : rpc0(nom, args);
  const o2 = await _chargerOffres("ignis");
  R.repli = Array.isArray(o2);
  // --- Poste ---
  const fin5 = new Date(Date.now() + 5 * 3600000 + 30000).toISOString();
  _postePert = { active:true, fin:fin5, retard_h:48, taxe_mult:2 };
  R.delai_fin = _posteDelaiEnvoi();
  _postePert = { active:true, fin:new Date(Date.now() + 3 * 86400000).toISOString(), retard_h:48, taxe_mult:2 };
  R.delai_48 = _posteDelaiEnvoi();
  const d = document.createElement("div"); d.innerHTML = _posteBanniere();
  R.bandeau = d.textContent.replace(/\s+/g, " ").trim();
  // --- Console : alertes ---
  const zA = document.createElement("div"); zA.id = "dev-alertes-zone"; document.body.appendChild(zA);
  _devAlertesConstruire();
  const AL = [
    { type:"poste", quand:new Date().toISOString(), de:"Dee", a:"Sully", ip:"1.2.3.4", meme_ip:true, lien_premier:null, detail:{ envoi:"credits", montant:50 }, delie:false },
    { type:"marche", quand:new Date().toISOString(), de:"Sully", a:"Dee", ip:"1.2.3.4", meme_ip:false, lien_premier:"2026-12-01T10:00:00Z", detail:{ item:"silite", quantite:1, montant:9, cite:"ignis" }, delie:true },
    { type:"arene", quand:new Date().toISOString(), de:"Sully", a:"Dee", ip:null, meme_ip:false, lien_premier:"2026-12-01T10:00:00Z", detail:{ defi:42 }, delie:false, vainqueur:"Dee" } ];
  sb.rpc = (nom, args) => { appels.push([nom, args]);
    if(nom === "admin_alertes") return Promise.resolve({ data:{ ok:true, alertes:AL }, error:null });
    if(nom === "admin_liens_ip") return Promise.resolve({ data:{ ok:true, liens:[
      { id:"s1", nom:"Sully", premier:"2026-12-01T10:00:00Z", dernier:"2026-12-19T10:00:00Z", delie:false },
      { id:"c1", nom:"Cissi", premier:"2026-12-02T10:00:00Z", dernier:"2026-12-02T10:00:00Z", delie:true, delie_le:"2026-12-20T01:00:00Z", delie_par:"Kyraa" } ] }, error:null });
    if(nom === "admin_delier_ip") return Promise.resolve({ data:{ ok:true, delie:args.p_delier }, error:null });
    return rpc0(nom, args); };
  await _devAlertesCharger();
  const lignes = () => [...zA.querySelectorAll("tbody tr")].map(tr => [...tr.children].map(td => td.textContent.replace(/\s+/g, " ").trim()));
  R.alertes = lignes().map(l => l.slice(1, 5));
  R.entetes = [...zA.querySelectorAll("thead th")].map(t => t.textContent);
  zA.querySelector("#dev-alertes-type").value = "arene"; await _devAlertesCharger();
  R.filtre_arene = lignes().map(l => l[1]);
  // --- Console : fiche, liés par l'adresse IP ---
  const zL = document.createElement("div"); document.body.appendChild(zL);
  await _devLiensIp(zL, { id:"d1", nom:"Dee" });
  R.liens = [...zL.querySelectorAll("tr")].map(tr => [...tr.children].map(td => td.textContent.replace(/\s+/g, " ").trim()));
  window.confirm = () => true;
  zL.querySelector('[data-lien-ip="s1"]').click(); await new Promise(x => setTimeout(x, 50));
  R.delier = appels.filter(a => a[0] === "admin_delier_ip").map(a => a[1]);
  sb.rpc = rpc0;
  return R;
})()
