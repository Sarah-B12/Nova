// Scénario v4.03 (o_banc.js .. v403s) : bouton « Appeler les secours » (K415), secteur relu du serveur, objet périmé dans « Mes ventes ».
(async function(){
  await new Promise(x => setTimeout(x, 300));
  const R = {}, msgs = [], q = s => document.querySelector(s); let appels = 0, rep = null, dit = "";
  journal = m => { msgs.push(m); };
  const B = espaceLieu("base"), P = espaceLieu("planete_chaude");
  rpcAvecSolde = async n => { if(n === "secours_orbite") appels++; return { data:rep, error:null }; };
  confirmerJoli = async (t, x) => { dit = x; return true; };
  window.sauverMaintenant = async () => {}; aptBoutiquePartout = () => false;
  const pose = (o) => { etat.espace1 = true; etat.inscrit = true; etat.enPause = false; etat.secteur = o.s || "ecart"; const l = o.l || P; etat.posEspace = { x:l.x, y:l.y }; etat.surface = (o.s && o.s !== "silene") ? { x:900, y:700, abord:true } : null;
    etat.vaisseau = o.v === undefined ? "fab_navette_legere" : o.v; etat.vaisseauPv = o.pv === undefined ? {} : { fab_navette_legere:o.pv }; etat.sac = o.sac || {}; etat.soute = {}; etat.carburant = o.c; etat.credits = o.cr === undefined ? 3960 : o.cr; etat.reputation = 0;
    msgs.length = 0; majBoutonOrbite(); majOrbite(); };
  const vu = o => { pose(o); return [secoursPanne(), !q("#ouvrir-secours").hidden, !!q("#orbite-secours")].join(); };
  R.trop_loin = vu({ c:3 }); R.peut_voler = vu({ c:5 }); R.bidon = vu({ c:0, sac:{ fab_biocarburant:1 } }); R.au_perchoir = vu({ c:0, l:B }); R.pauvre = vu({ c:0, l:B, cr:20 });
  R.cloue = vu({ c:30, pv:0 }); R.sans = vu({ c:0, v:null }); R.braise_sec = vu({ c:4, s:"braise" }); R.braise_ok = vu({ c:9, s:"braise" }); R.silene = vu({ c:0, s:"silene" });
  pose({ c:3 }); etat.enPause = true; majSecours(); R.pause = !q("#ouvrir-secours").hidden;
  // l'appel
  pose({ c:3 }); rep = { ok:true, cas:"loin", frais:200, du:200, solde:3760, secteur:"ecart", posEspace:{ x:B.x, y:B.y } }; q("#ouvrir-secours").click(); await new Promise(x => setTimeout(x, 100));
  R.appel = { appels, dit, texte:msgs[0], perchoir:surLieuEspace(B), bouton:!q("#ouvrir-secours").hidden };
  pose({ c:4, s:"braise", cr:1000 }); rep = { ok:false, err:"pas_de_secours" }; dit = ""; await appelerSecours(); R.refus = { dit, texte:msgs.join(" | ") };
  pose({ c:3 }); rep = null; await appelerSecours(); R.muet = msgs.join(" | ");
  appels = 0; pose({ c:30 }); await appelerSecours(); R.pas_en_panne = [appels, msgs[0]];
  // le secteur du serveur
  pose({ c:30, s:"silene" }); appliquerColonnesProfil({ secteur:"ecart" }); R.secteur = [etat.secteur]; appliquerColonnesProfil({ secteur:"n_importe" }); R.secteur.push(etat.secteur); etat.secteur = "braise"; etat.surface = { x:1, y:1 }; appliquerColonnesProfil({ secteur:"silene" }); R.secteur.push(etat.secteur, etat.surface);
  // Mes ventes
  marcheFaction = () => "ignis"; _marcheMonId = "moi"; const d = j => new Date(Date.now() - j * 864e5).toISOString();
  _offresCache = [{ id:1, faction:"ignis", vendeur_id:"moi", item_id:"biofibre", quantite:5, prix:10, acquis_le:d(6.1) }, { id:2, faction:"ignis", vendeur_id:"moi", item_id:"biofibre", quantite:2, prix:10, acquis_le:d(1) }];
  _mesOffresPartout = async () => _offresCache; await ouvrirMesVentes(); const m = q("#marche-mesventes");
  R.ventes = [[...m.querySelectorAll("[data-retirer]")].map(b => b.dataset.retirer).join(), m.querySelectorAll("[data-retq]").length, /Périmé, bientôt retiré/.test(m.textContent)];
  return R;
})()
