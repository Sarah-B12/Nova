// Scénario v3.99 (o_banc.js .. v399s) : l'annonce de la développeuse — une seule fois, remplacée, retirée, réponse perdue, serveur
// sans la v358, mode d'attente, HTML neutralisé, et l'onglet « Annonce » de la console dev.
(async function(){
  await new Promise(x => setTimeout(x, 1500));
  const R = {}, $ = s => document.querySelector(s), dodo = ms => new Promise(x => setTimeout(x, ms));
  _anDevAttente = 30; etat.avatar = { genre:"f" };
  const rpc0 = sb.rpc, appels = []; let suite = {};
  sb.rpc = async (n, a) => { if(!/annonce_dev|^veille$/.test(n)) return rpc0(n, a);
    appels.push([n, a]); await dodo(10); const v = suite[n]; if(v === "panne") throw new Error("réseau"); return v || { data:null, error:null }; };
  const A = { id:7, titre:"<b>Titre</b> A", texte:"Un <img src=x onerror=1>\n[b]gras[/b]", le:"2026-12-27T10:00:00Z" }, B = { id:8, titre:"Titre B", texte:"b", le:"2026-12-28T10:00:00Z" };
  const F = () => $("#annonce-dev"), titre = () => F() && $("#an-titre").textContent, vues = () => appels.filter(x => x[0] === "annonce_dev_vue").map(x => x[1].p_id);
  const veille = v => { suite.veille = { data:{ ok:true, prison:null, effets:[], evenements:[], sac:null, empreinte:"x", notifs:null, poste:0, annonce:null, ...v }, error:null }; return veilleMinute(); };
  // serveur sans la v358, puis rien à lire
  suite.annonce_dev_lire = { data:null, error:{ code:"PGRST202", message:"Could not find the function" } };
  await annonceDevVerifier(); await veille({}); await dodo(60); R.sans_v358 = !F();
  suite.annonce_dev_lire = { data:null, error:null }; await annonceDevVerifier(); await dodo(60); R.rien = !F() && !_anDevStyleMonte;
  // à la connexion
  suite.annonce_dev_lire = { data:A, error:null }; await annonceDevVerifier(); await dodo(40);
  R.titre = titre(); R.neutre = !$("#an-titre b") && !$(".an-texte img") && !!$(".an-texte b") && !!$(".an-texte br"); R.date = $(".an-date").textContent;
  await veille({ annonce_dev:A }); R.une_seule = document.querySelectorAll("#annonce-dev").length;
  // une nouvelle remplace celle qui est ouverte
  await veille({ annonce_dev:B }); R.remplacee = titre();
  // « J'ai lu », réponse perdue : pas rouverte, renotée à la veille suivante
  suite.annonce_dev_vue = "panne"; $(".an-bouton").click(); await dodo(30); R.fermee = !F();
  suite.annonce_dev_vue = { data:{ ok:true }, error:null }; await veille({ annonce_dev:B }); await dodo(60); R.pas_rouverte = !F(); R.vues = vues();
  await veille({ annonce_dev:null }); R.calme = vues().length;
  // retirée pendant la lecture ; une vieille veille (serveur d'avant) ne ferme rien
  const C = { ...B, id:9, titre:"C" }; await veille({ annonce_dev:C }); await dodo(40); await veille({}); R.vieille_veille = titre(); await veille({ annonce_dev:null }); R.retiree = !F();
  // attend son tour : une saisie, un mini-jeu de quête, une autre fenêtre ; puis s'ouvre
  const D = { ...B, id:10, titre:"D" }; _anDevGeste = Date.now(); await veille({ annonce_dev:D }); await dodo(80); R.attend_saisie = !F();
  _anDevGeste = 0; _queteTouche = Date.now(); await dodo(80); R.attend_jeu = !F();
  _queteTouche = 0; await dodo(80); R.puis = titre();
  await veille({ annonce_dev:null });
  // retirée AVANT d'avoir pu s'ouvrir : jamais montrée
  _anDevGeste = Date.now(); await veille({ annonce_dev:{ ...B, id:11 } }); await veille({ annonce_dev:null }); _anDevGeste = 0; await dodo(80); R.jamais = !F();
  // LA CONSOLE
  etat.roleAdmin = "admin"; _devRelireRole = async () => {}; await ouvrirDev(); R.admin_cache = $('[data-dev="annonce"]').style.display === "none";
  etat.roleAdmin = "dev"; await ouvrirDev(); R.dev_voit = $('[data-dev="annonce"]').style.display === "";
  suite.admin_annonce_dev_etat = { data:{ ok:true, annonce:null }, error:null };
  _devMontrerOnglet("annonce"); await dodo(40); R.aucune = /Aucune/.test($("#dev-ann-cours").textContent);
  const T = $("#dev-ann-titre"), X = $("#dev-ann-texte"), dits = []; window.alert = m => dits.push(m); let oui = false; window.confirm = () => oui;
  $("#dev-ann-envoyer").click(); await dodo(30); R.vide = dits.length === 1 && !appels.some(x => x[0] === "admin_annonce_dev_envoyer");
  T.value = "Mise à jour"; X.value = "Bonjour"; X.dispatchEvent(new Event("input")); R.compteur = $("#dev-ann-n").textContent;
  majDev(); fermerDev(); await ouvrirDev(); _devMontrerOnglet("annonce"); R.brouillon = $("#dev-ann-texte").value;
  $("#dev-ann-apercu").click(); R.apercu = F().dataset.apercu === "1" && titre(); const nv = vues().length; $(".an-bouton").click(); R.apercu_muet = !F() && vues().length === nv;
  const envois = () => appels.filter(x => x[0] === "admin_annonce_dev_envoyer").length;
  $("#dev-ann-envoyer").click(); await dodo(30); R.refuse = envois();
  oui = true; suite.admin_annonce_dev_envoyer = "panne"; $("#dev-ann-envoyer").click(); await dodo(60); R.panne_garde = X.value;
  suite.admin_annonce_dev_envoyer = { data:{ ok:true, id:12 }, error:null };
  suite.admin_annonce_dev_etat = { data:{ ok:true, annonce:{ id:12, titre:"Mise à <i>jour</i>", texte:"Bonjour", le:"2026-12-27T10:00:00Z", lues:2 } }, error:null };
  const n0 = envois(); $("#dev-ann-envoyer").click(); $("#dev-ann-envoyer").click(); devAnnonceEnvoyer(); await dodo(80); R.un_envoi = envois() - n0; R.vide_apres = X.value + T.value + $("#dev-ann-n").textContent;
  R.encours = /Lue par 2 joueurs/.test($("#dev-ann-cours").textContent) && !$("#dev-ann-cours i");
  suite.admin_annonce_dev_retirer = { data:{ ok:true }, error:null }; $("#dev-ann-retirer").click(); await dodo(60);
  R.retrait = appels.filter(x => x[0] === "admin_annonce_dev_retirer").map(x => x[1].p_id); R.texte_rendu = X.value;
  fermerDev(); sb.rpc = rpc0;
  return R;
})()
