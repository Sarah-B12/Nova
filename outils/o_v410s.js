// Scénario v4.10 (K422) — la Combinaison pressurisée et l'oxygène. Lancé par o_v410.js (node outils/o_banc.js . v410s).
(async () => {
  const w = window, out = {}, dit = []; const jo = w.journal; w.journal = (m, ...a) => { dit.push(String(m)); return jo && jo(m, ...a); };
  const appels = []; let rep = {};
  const rpc0 = sb.rpc.bind(sb); sb.rpc = async (n, a) => { appels.push([n, a]); if(n in rep){ const r = rep[n]; return { data: typeof r === "function" ? r(a) : r, error:null }; } return rpc0(n, a); };
  etat.competences = { force:10, agilite:10, intelligence:10 }; etat.aptitudes = { pris:[] }; etat.boisson = null; etat.equipement = {}; etat.jauges = { o2:40, sante:100, moral:100 };
  const LIEUX = { braise:[[2078,391],[547,420],[422,1359],[1297,1094]], suaire:[[1280,760],[1560,1090],[1800,520],[2150,320],[470,1330]], ancolie:[[1780,600],[359,230],[1953,391]] };
  const prix = () => { const r = {}; for(const s in LIEUX){ etat.secteur = s; const v = SURFACES[s].vaisseau; r[s] = LIEUX[s].map(([x, y]) => coutBraise(x, y, { x:v.x, y:v.y }).coutO); } return r; };
  out.nu = prix();
  etat.equipement = { torse:"fab_combinaison_pressurisee" }; out.combi = prix();
  etat.aptitudes = { pris:["om1","om2","sv1"], pa:0, v:254 }; out.combi_apt = prix(); etat.aptitudes = { pris:[] };
  out.objet = [slotEquip("fab_combinaison_pressurisee"), effetTexte("fab_combinaison_pressurisee"), equipDegatsMult(), niveauRequis("fab_combinaison_pressurisee"), categorieMarche("fab_combinaison_pressurisee"), EQUIP_SLOTS.find(s => s.id === "torse").nom, dureeVie("fab_combinaison_pressurisee")];
  etat.equipement = {};
  out.recettes = [recetteMaison(4).fab_combinaison_pressurisee, recetteMaison(5).fab_combinaison_pressurisee, /1 Combinaison pressurisée/.test(JSON.stringify(FORMATIONS.constructeur || FORMATIONS)), PRIX_ITEM.fab_vaisseau_cargo.moy];
  // L'avertissement
  etat.secteur = "braise"; etat.surface = { x:1656, y:875, abord:true };
  let demande = null; w.confirmerJoli = async (t, m) => { demande = [t, m]; return false; };
  rep = { deplacer_sol:{ ok:false, err:"non_retour", reste:16, retour:24, abri:false, cout_e:21, cout_o:24 } };
  await voyagerBraise(422, 1359); out.averti = demande;
  // Monter à bord : l'O₂ remonte à 40 et c'est dit
  dit.length = 0; etat.surface = { x:1656, y:875, abord:false }; etat.jauges.o2 = 12; rep = { agir:{ ok:true, jauges:{ o2:40, sante:100, moral:100 }, energie:50, etat:null } };
  await monterABord(); out.bord = dit.filter(x => /sas/.test(x));
  dit.length = 0; etat.surface = { x:1656, y:875, abord:false }; etat.jauges.o2 = 80; rep.agir.jauges = { o2:80, sante:100, moral:100 }; await monterABord(); out.bord80 = dit.filter(x => /sas/.test(x));
  // Retour devant la station
  dit.length = 0; etat.secteur = "ancolie"; etat.surface = { x:1780, y:600, abord:false }; etat.jauges.o2 = 30; rep.deplacer_sol = { ok:true, x:1063, y:905, d:779, cout_e:12, cout_o:23, station:true, jauges:{ o2:40, sante:100, moral:100 } };
  await voyagerBraise(1063, 905); out.station = dit.filter(x => /station/.test(x) && !/Déplacement/.test(x));
  majCarteBraise(); out.ligne = (document.querySelector("#braise-info") || {}).textContent;
  out.phrases = [SURFACES.braise.descente, SURFACES.suaire.descente, SURFACES.ancolie.arrivee, PHRASE_AIR_BORD];
  return out;
})()
