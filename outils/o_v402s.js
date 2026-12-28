// Scénario v4.02 (o_banc.js .. v402s) : descente avec de quoi rentrer au Perchoir ; secours quand on ne peut plus le rejoindre (K414).
(async function(){
  await new Promise(x => setTimeout(x, 300));
  const R = {}, appels = [], msgs = [];
  journal = m => { msgs.push(m); };
  const B = espaceLieu("base"), P = espaceLieu("planete_chaude"), G = espaceLieu("asteroides");
  let rep = { ok:false, err:"pas_de_secours" };
  sb.rpc = async (n, a) => { if(/^secours_orbite$|^espace_voler$|^carte_changer$/.test(n)) appels.push(n);
    return { data: n === "secours_orbite" ? rep : { ok:false, err:"essai" }, error:null }; };
  rpcAvecSolde = async (n, a) => sb.rpc(n, a);
  window.sauverMaintenant = async () => {}; majApresDeplacement = () => {}; aptBoutiquePartout = () => false;
  const pose = (secteur, l, litres, credits) => { etat.secteur = secteur; etat.surface = null; etat.posEspace = { x:l.x, y:l.y }; etat.vaisseau = "fab_navette_legere"; etat.vaisseauPv = {};
    etat.sac = {}; etat.soute = {}; etat.carburant = litres; etat.credits = credits; etat.energie = 100; appels.length = 0; msgs.length = 0; };
  const p0 = _payerSaut; let paye = 0; _payerSaut = async () => { paye++; return false; };
  pose("ecart", P, 1, 3000);
  // 1. la descente : 8 + 8 + le retour au Perchoir
  const cs = coutSautPlanete(), ret = _coutRetourBase({ x:P.x, y:P.y }).litres, juste = 2 * cs.litres + ret; R.besoin = [cs.litres, ret, juste];
  pose("ecart", P, juste - 1, 3000); await descendreBraise(); R.refus = { paye, texte: msgs[0] };
  pose("ecart", P, juste, 3000); await descendreBraise(); R.accord = { paye };
  // 2. trop loin, avec des crédits : remorqué au Perchoir
  const LOIN = { ok:true, cas:"loin", frais:200, du:200, solde:2800, palier:false, secteur:"ecart", posEspace:{ x:B.x, y:B.y } };
  pose("ecart", P, ret - 1, 3000); R.tropLoin = [vaisseauTropLoin(), vaisseauSansRetour()]; rep = LOIN;
  R.secours = { ok: await secoursOrbite(), texte: msgs[0], auPerchoir: surLieuEspace(B), secteur: etat.secteur, appels: appels.slice() };
  // 3. le vol refusé appelle le secours
  pose("ecart", P, ret - 1, 3000); await volVers(B); R.volRefuse = { appels: appels.slice(), auPerchoir: surLieuEspace(B) };
  // 4. il peut rejoindre le Perchoir : rien, même pour une cible trop lointaine
  rep = { ok:false, err:"pas_de_secours" };
  pose("ecart", P, ret, 3000); R.peutRentrer = vaisseauTropLoin(); await volVers(G); R.volLoin = { appels: appels.slice(), texte: msgs[0] };
  // 5. pas de quoi payer le remorquage ET le plein : chez soi (« sec ») ; au Perchoir même, rien
  pose("ecart", P, 1, 340); R.pauvre = [vaisseauSansRetour()]; pose("ecart", B, 1, 340); R.auComptoir = [vaisseauSansRetour(), vaisseauTropLoin()];
  // 6. la Boutique mobile vend sur place (Navette) ; pas le raffiné (Cargo)
  aptBoutiquePartout = () => true; pose("ecart", P, 1, 3000); R.mobile = [vaisseauTropLoin()]; etat.vaisseau = "fab_vaisseau_cargo"; R.mobile.push(vaisseauTropLoin()); aptBoutiquePartout = () => false;
  // 7. Cérès, le Nid ouvert
  etat.nidOuvert = true; const N = espaceLieu("e2_base") || baseEspace("ceres"), Go = espaceLieu("e2_gorge");
  pose("ceres", Go, 1, 3000); R.ceres = [vaisseauTropLoin()]; rep = { ...LOIN, secteur:"ceres", posEspace:{ x:N.x, y:N.y } };
  await secoursOrbite(); R.ceresTexte = msgs[0]; R.ceresAuNid = etat.posEspace.x === N.x;
  _payerSaut = p0;
  return R;
})()
