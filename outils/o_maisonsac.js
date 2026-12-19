// Scénario v3.88 (o_banc.js .. maisonsac) : « Ranger à la maison » dans la fenêtre d'un objet du sac.
(async function(){
  await new Promise(x => setTimeout(x, 1500));
  const R = {}, appels = [];
  const vraiR = rangerServeur, vraiC = coffreAccessible;
  rangerServeur = async (id, n, vers, depuis) => { appels.push([id, n, vers, depuis]); etat.sac[id] -= n; etat.coffre[id] = (etat.coffre[id] || 0) + n; return { ok:true, deplace:n }; };
  const id = "fab_munitions_cinetiques";
  const lire = () => { const m = document.querySelector("#menu-objet"); const g = m.querySelector(".menu-maison");
    return g ? { titre: g.querySelector(".menu-groupe-t").textContent, note: (g.querySelector(".menu-maison-note") || {}).textContent || null,
                 off: g.classList.contains("off"), bouton: (g.querySelector("[data-act]") || {}).textContent || null,
                 tout: (g.querySelector('[data-mq="max"]') || {}).textContent || null,
                 ordre: [...m.querySelectorAll(".menu-act, .menu-groupe")].map(e => e.classList.contains("menu-maison") ? "MAISON" : (e.dataset.act || (e.querySelector("[data-act]") || {}).dataset?.act || "?")).filter((v, i, a) => a.indexOf(v) === i).join(">") } : null; };
  etat.coffre = { givrite: 3 }; etat.sac[id] = 5;
  // 1. chez soi, Petite maison (10 places), 3 occupées
  etat.maison = Object.assign({}, etat.maison || {}, { palier:2, plot:etat.maison && etat.maison.plot != null ? etat.maison.plot : 0 });
  coffreAccessible = () => true;
  ouvrirMenuObjet(id); R.ici = lire();
  document.querySelector('#menu-objet [data-mq="max"]').click(); R.apres_tout = document.querySelector("#maison-n").textContent;
  document.querySelector('#menu-objet [data-act="ranger-maison"]').click();
  await new Promise(x => setTimeout(x, 30));
  R.appels = appels.slice(); R.sac_apres = etat.sac[id] || 0; R.coffre_apres = etat.coffre[id] || 0;
  R.journal = (etat.journal || []).map(e => (e && (e.texte || e.t || e.msg)) || String(e)).find(t => /rangé à la maison/.test(t)) || null;
  // 2. plus que 2 places : « Tout » se limite à 2
  etat.sac[id] = 5; etat.coffre = { givrite: 8 }; ouvrirMenuObjet(id); R.peu = lire(); fermerMenuObjet();
  // 3. pleine, Petite maison (peut s'agrandir) / pleine, Palace (dernier palier : pas de phrase)
  etat.coffre = { givrite: 10 }; ouvrirMenuObjet(id); R.pleine_agrandir = lire(); fermerMenuObjet();
  etat.maison.palier = 5; etat.coffre = { givrite: 40 + (aptPris("to3") ? 10 : 0) }; ouvrirMenuObjet(id); R.pleine_max = lire(); fermerMenuObjet();
  // 4. hors de chez soi
  etat.maison.palier = 2; etat.coffre = { givrite: 3 }; coffreAccessible = () => false; ouvrirMenuObjet(id); R.loin = lire(); fermerMenuObjet();
  // 5. pas de maison ; un seul exemplaire
  coffreAccessible = () => true; etat.sac[id] = 1; ouvrirMenuObjet(id); R.un = lire(); fermerMenuObjet();
  etat.maison.palier = 0; etat.sac[id] = 5; ouvrirMenuObjet(id); R.sans_maison = lire(); fermerMenuObjet();
  rangerServeur = vraiR; coffreAccessible = vraiC;
  return R;
})()
