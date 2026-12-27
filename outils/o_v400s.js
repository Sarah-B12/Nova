// Scénario v4.00 (o_banc.js .. v400s) : moins d'appels — le lot (réponses, erreurs isolées, doublons, serveur sans la v359, réseau),
// les noms gardés, le mur, le marché, Le Centre, la présence. On compte les appels BRUTS (window.__appels).
(async function(){
  await new Promise(x => setTimeout(x, 1500));
  const R = {}, dodo = ms => new Promise(x => setTimeout(x, ms)); etat.avatar = { genre:"f" };
  const vus = () => { const l = window.__appels.slice(); window.__appels.length = 0; return l; }, nb = (l, n) => l.filter(x => x === n).length;
  const brut = _rpcSeul; let mode = "ok"; const partis = [];
  const REP = { union_lire:{ ok:true, u:1 }, registre_lire:{ ok:true, palier:"signale" }, credits_ami:42, amis_de:[{ nom:"Zoé" }], sac_lire:null };
  _rpcSeul = async (n, a) => { partis.push(n === "lot" ? "lot:" + a.p_appels.map(x => x.f).join("+") : n); await dodo(5);
    if(n !== "lot") return n in REP ? { data:REP[n], error:null } : { data:null, error:null };
    if(mode === "absent") return { data:null, error:{ code:"PGRST202", message:"Could not find the function" } };
    if(mode === "reseau") return { data:null, error:{ message:"TypeError: Failed to fetch", code:"" } };
    if(mode === "sql") return { data:null, error:{ code:"57014", message:"timeout" } };
    return { data:{ ok:true, r:a.p_appels.map(x => x.f === "missions_lire" ? { e:{ code:"42P01", message:"cassé" } } : { d: x.f in REP ? REP[x.f] : null }) }, error:null }; };
  _lotHS = false;
  const lire = async l => { partis.length = 0; const r = await Promise.all(l.map(([n, a]) => sb.rpc(n, a))); return r; };
  // 1. cinq lectures = un appel ; chacune sa réponse ; l'erreur ne touche que la sienne
  let r = await lire([["union_lire"], ["credits_ami", { cible:"x" }], ["missions_lire"], ["amis_de", { cible:"x" }], ["sac_lire"]]);
  R.un_appel = partis.join(); R.reponses = JSON.stringify(r.map(x => x.error ? "E" + x.error.code : x.data));
  // 2. la même lecture deux fois : une seule, mais deux objets ; deux arguments différents : deux
  r = await lire([["union_lire"], ["union_lire"], ["credits_ami", { cible:"a" }], ["credits_ami", { cible:"b" }]]); R.doublon = partis.join(); R.copie = r[0].data !== r[1].data && r[1].data.u === 1;
  r = await lire([["consommer_effets"], ["consommer_effets"]]); R.consomme = partis.join();
  // 3. seule : en direct ; une action ne passe jamais par le lot
  await lire([["union_lire"]]); R.seule = partis.join();
  window.__appels.length = 0; partis.length = 0; await Promise.all([sb.rpc("agir", {}), sb.rpc("sauver_profil", {}), sb.rpc("union_lire")]); R.action = vus().filter(x => /agir|sauver/.test(x)).length === 2 && partis.join() === "union_lire";
  // 4. panne : réseau (rendue à chacun, rien refait), erreur SQL (refaits un par un, une fois), v359 absente (un par un pour la session)
  mode = "reseau"; r = await lire([["union_lire"], ["registre_lire"]]); R.reseau = partis.length === 1 && r.every(x => x.error) && !_lotHS;
  mode = "sql"; r = await lire([["union_lire"], ["registre_lire"]]); R.sql = partis.length === 3 && r[1].data.palier === "signale" && !_lotHS;
  mode = "absent"; r = await lire([["union_lire"], ["registre_lire"]]); const p1 = partis.length; await lire([["union_lire"], ["registre_lire"]]); R.absent = p1 === 3 && partis.length === 2 && r[0].data.u === 1 && _lotHS;
  _rpcSeul = brut;
  // 5. les noms : demandés une fois, l'inconnu n'est pas redemandé
  const from0 = sb.from, dem = []; let table = [];
  sb.from = t => { if(t !== "profils_publics") return from0(t); return { select:() => ({ in:async (_, ids) => { dem.push(ids.join()); return { data:table.filter(p => ids.includes(p.id)), error:null }; } }) }; };
  table = [{ id:"1", nom:"Asulf", faction:"ignis" }, { id:"2", nom:"Vortex", faction:null }];
  const n1 = await nomsDe(["1", "2", "2", "9", null]), n2 = await nomsDe(new Set(["2", "1", "9"])); R.noms = JSON.stringify([n1, n2]); R.noms_demandes = dem.join("|");
  sb.from = from0;
  // 6. dix actions, l'onglet Profil ouvert : le mur n'est pas relu
  document.querySelector('.onglet[data-onglet="profil"]').click(); await dodo(100); vus(); for(let i = 0; i < 10; i++){ afficher(); await dodo(10); } await dodo(80); R.mur = nb(vus(), "from:mur");
  // 7. le marché : ouvert = lu ; redessins et catégories = rien ; après un achat = relu une fois ; après 60 s = relu
  const ville0 = window.villeActuelle; window.villeActuelle = () => etat.faction; const mf0 = window.marcheFaction; window.marcheFaction = () => etat.faction;
  changerHub("marche"); await dodo(200); R.marche_ouvert = nb(vus(), "rpc:marche_offres");
  for(let i = 0; i < 5; i++){ afficher(); await dodo(20); } const c = document.querySelector("#marche-vue [data-cat]"); if(c) c.click(); await dodo(100); R.marche_redessin = vus().filter(x => /marche_offres|gouvernement|surveillance/.test(x)).length;
  await renderMarche(); R.marche_achat = nb(vus(), "rpc:marche_offres"); _marcheLu.t = 0; afficher(); await dodo(200); R.marche_minute = nb(vus(), "rpc:marche_offres") >= 1;
  // 8. Le Centre : un redessin ne relit rien ; ses formations se redessinent toujours ; une action du lieu relit
  centreVue = "gouvernement"; changerHub("centre"); await dodo(250); vus(); for(let i = 0; i < 5; i++){ afficher(); await dodo(20); } await dodo(80); R.centre = vus().filter(x => /caisses|regents|fragments|expeditions|gouvernement/.test(x)).length;
  majCentre(); await dodo(200); R.centre_action = nb(vus(), "from:caisses");
  centreVue = "formations"; changerHub("centre"); const el = document.querySelector("#centre-corps"); el.innerHTML = "x"; afficher(); R.formations = el.textContent !== "x";
  window.villeActuelle = ville0; window.marcheFaction = mf0;
  // 9. la présence : la veille la porte
  const h = Object.getOwnPropertyDescriptor(document, "hidden"); Object.defineProperty(document, "hidden", { configurable:true, get:() => false });
  _presenceVeille = Date.now(); _presenceDer = 0; vus(); await battementPresence(); const a = nb(vus(), "from:profils"); _presenceVeille = 0; await battementPresence(); await dodo(30); R.presence = [a, nb(vus(), "from:profils")].join();
  // 10. les paramètres : sans réponse du serveur, pas de boucle
  _facEtat = null; _appEtat = null; _facEnCoursLe = 0; _appEnCoursLe = 0; vus(); majParametres(); await dodo(600); R.param = vus().filter(x => /faction_etat|apparence_etat/.test(x)).length;
  return R;
})()
