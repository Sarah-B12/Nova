// Scénario v3.92 (o_banc.js .. v392s) : niveaux requis relevés, objets portés gardés 30 jours (niveaux_acquis_lire),
// « Mes ventes » ne remonte plus après un retrait (volets ouverts gardés).
(async function(){
  await new Promise(x => setTimeout(x, 1500));
  const R = {};
  R.niv = ["fab_pistolet_cinetique","fab_casque_leger","fab_lame_a_plasma","fab_ordinateur_de_hacking","fab_pistolet_a_plasma","fab_casque_lourd","fab_fusil_a_ions","fab_lame_a_singularite","fab_implant_de_force","fab_canon_a_singularite"].map(niveauRequis);
  etat.niveau = 14;
  const rpc0 = sb.rpc;
  const fin = new Date(Date.now() + 30 * 86400000).toISOString();
  sb.rpc = (nom, a) => nom === "niveaux_acquis_lire" ? Promise.resolve({ data:[{ item:"fab_lame_a_plasma", jusqu_au:fin }], error:null }) : rpc0(nom, a);
  await chargerNiveauxAcquis();
  sb.rpc = rpc0;
  R.lame = niveauSuffisant("fab_lame_a_plasma"); R.ordi = niveauSuffisant("fab_ordinateur_de_hacking"); R.casque = niveauSuffisant("fab_casque_leger");
  const d = document.createElement("div"); d.innerHTML = mentionNiveauHtml("fab_lame_a_plasma") + "|" + mentionNiveauHtml("fab_ordinateur_de_hacking");
  R.mentions = [...d.querySelectorAll(".mention-niveau")].map(x => [x.textContent, x.classList.contains("manque")]);
  NIVEAUX_ACQUIS = { fab_lame_a_plasma: Date.now() - 1000 };
  R.expire = niveauSuffisant("fab_lame_a_plasma");
  R.xp = [xpAtelier("Lame à plasma"), xpAtelier("Pistolet à plasma"), xpAtelier("Fusil à ions") > 0];
  // Mes ventes : volets ouverts gardés au redessin
  _marcheMonId = "moi"; _offresCache = [];
  const f0 = FACTIONS[0].id, f1 = FACTIONS[1].id, f2 = FACTIONS[2].id;
  const sel = sb.from; 
  const off = [{ id:1, item_id:"sylve", quantite:2, prix:10, faction:f1, vendeur_id:"moi" }, { id:2, item_id:"sylve", quantite:1, prix:11, faction:f2, vendeur_id:"moi" }];
  sb.from = () => ({ select(){ return this; }, eq(){ return this; }, limit(){ return Promise.resolve({ data:off, error:null }); } });
  const mf0 = marcheFaction; marcheFaction = () => f0;
  const sd0 = SERVEUR_DISPO;
  await ouvrirMesVentes();
  const m = document.querySelector("#marche-mesventes");
  m.querySelector(`details.mv-bloc[data-fid="${f2}"]`).open = true;
  await ouvrirMesVentes();
  R.volets = [...m.querySelectorAll("details.mv-bloc")].map(x => [x.dataset.fid === f2, x.open]);
  m.hidden = true; await ouvrirMesVentes();
  R.volets_reouvert = [...m.querySelectorAll("details.mv-bloc")].some(x => x.open);
  m.hidden = true; sb.from = sel; marcheFaction = mf0;
  return R;
})()
