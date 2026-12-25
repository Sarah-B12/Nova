// Scénario v3.96 (o_banc.js .. v396s) : le cadeau de Noël — rien à ouvrir, ouverture, double clic, déjà reçu, sac plein,
// réponse perdue, serveur sans la v355, mode contrôle, fenêtre déjà ouverte.
(async function(){
  await new Promise(x => setTimeout(x, 1500));
  const R = {}, $ = s => document.querySelector(s), dodo = ms => new Promise(x => setTimeout(x, ms));
  _cadeauImgMax = 5; _cadeauAttente = 40;
  etat.avatar = { genre:"f" }; etat.nom = "<b>Té</b>"; etat.vaisseau = null;
  const rpc0 = sb.rpc, appels = []; let suite = {};
  const SAC = { sac:{ regulateur_arepo:1 }, coffre:{}, soute:{}, lots:[], equipe:{} };
  sb.rpc = async (n, a) => { if(!/^cadeau_/.test(n)) return rpc0(n, a);
    appels.push(n); await dodo(20); const v = suite[n]; if(v === "panne") throw new Error("réseau"); return v; };
  const dispo = { data:{ ok:true, dispo:true, cadeau:"noel_2026", item:"regulateur_arepo", qte:1 }, error:null };
  const verif = async () => { await cadeauVerifier(); await dodo(30); return !!$("#cadeau-noel"); };
  const bouton = () => $("#cadeau-noel .cn-bouton");

  suite = { cadeau_etat:{ data:{ ok:true, dispo:false }, error:null } };
  R.deja_recu = await verif(); R.style_inutile = _cadeauStyleMonte;
  suite = { cadeau_etat:{ data:null, error:{ code:"PGRST202", message:"Could not find the function" } } };
  R.sans_v355 = await verif();
  // ouverture, avec un double clic
  suite = { cadeau_etat:dispo, cadeau_ouvrir:{ data:{ ok:true, item:"regulateur_arepo", qte:1, etat:SAC }, error:null } };
  R.montre = await verif(); R.titre = $(".cn-titre").textContent; R.titre_sur = !$(".cn-titre b");
  appels.length = 0; bouton().click(); bouton().click(); cadeauOuvrir(); await dodo(60);
  R.appels_ouvrir = appels.filter(x => x === "cadeau_ouvrir").length; R.titre_ouvert = $(".cn-titre").textContent;
  R.sans_vaisseau = /Pas encore de vaisseau/.test($(".cn-texte").textContent); R.sac = etat.sac.regulateur_arepo;
  R.journal = etat.journal.filter(e => /Cadeau de Noël/.test(e.t || e.texte || JSON.stringify(e))).length;
  bouton().click(); R.ferme = !$("#cadeau-noel") && !$("#cadeau-rappel");
  // une fenêtre à la fois
  suite.cadeau_etat = dispo; await verif(); await cadeauVerifier(); await dodo(30); R.une_seule = document.querySelectorAll("#cadeau-noel").length;
  // sac plein → rappel → place faite
  suite.cadeau_ouvrir = { data:{ ok:false, err:"sac_plein" }, error:null }; etat.vaisseau = "fab_navette_legere";
  bouton().click(); await dodo(60); R.plein = $(".cn-titre").textContent; bouton().click();
  R.rappel = !$("#cadeau-noel") && !!$("#cadeau-rappel");
  $("#cadeau-rappel").click(); R.rappel_ouvre = !!$("#cadeau-noel") && !$("#cadeau-rappel");
  // réponse perdue, puis « déjà »
  suite.cadeau_ouvrir = "panne"; bouton().click(); await dodo(60); R.panne = bouton().textContent;
  suite.cadeau_ouvrir = { data:{ ok:false, err:"deja", etat:SAC }, error:null }; bouton().click(); await dodo(60);
  R.apres_panne = $(".cn-titre").textContent; R.avec_vaisseau = /30 jours dans le sac/.test($(".cn-texte").textContent); bouton().click();
  // fini
  await verif(); suite.cadeau_ouvrir = { data:{ ok:false, err:"fini" }, error:null }; bouton().click(); await dodo(60);
  R.fini = bouton().textContent; bouton().click(); R.fini_ferme = !$("#cadeau-noel") && !$("#cadeau-rappel");
  // attend l'apparence
  etat.avatar = null; R.sans_avatar = await verif(); etat.avatar = { genre:"f" }; await dodo(120); R.puis_montre = !!$("#cadeau-noel");
  cadeauFermer(); sb.rpc = rpc0;
  return R;
})()
