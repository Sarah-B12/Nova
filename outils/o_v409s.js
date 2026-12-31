// Scénario v4.09 (o_banc.js .. v409s) : la tournée du Nouvel An (K421).
(async function(){
  await new Promise(x => setTimeout(x, 300)); const dors = ms => new Promise(x => setTimeout(x, ms)); const R = {}, rep = {}, msgs = [], appels = []; journal = m => { msgs.push(m); };
  sb.rpc = async (n, a) => { appels.push(n + (a && a.p_boisson ? ":" + a.p_boisson : "")); return rep[n] instanceof Error ? { data:null, error:{ message:"x" } } : { data: rep[n] === undefined ? null : rep[n], error:null }; };
  _cadeauLibre = () => true; _cadeauImgMax = 10; etat.inscrit = true; etat.nom = "<b>Kyraa"; etat.boisson = null;
  const T = { cadeau:"nouvel_an_2027", fin:"2027-01-03T23:00:00Z", verres:[["poussiere_de_route","Poussière de route","nomades",{patrouille:.5,energie_depl:.85}],["seve_de_silene","Sève de silène","cultivateurs",{recolte:1.5,sante_immediate:10}],["braise_noire","Braise noire","ignis",{force:5,butin:1.25}],["huile_claire","Huile claire","rouage",{energie_cout:.8,intelligence:5}],["gel_sec","Gel sec","toundra",{agilite:5,boutique:.85}]].map(([id,nom,faction,mods]) => ({ id, nom, faction, mods })) };
  const m = () => document.querySelector("#tournee"), b = () => m().querySelector(".to-bouton"), clic = id => m().querySelector(`[data-v="${id}"]`).click();
  rep.cadeau_etat = { ok:true, dispo:false }; await cadeauVerifier(); R.rien = !m();
  rep.cadeau_etat = { ok:true, dispo:false, tournee:T }; await cadeauVerifier(); await dors(20);
  R.ouverte = [m().querySelectorAll(".to-verre").length, b().disabled, m().querySelector(".to-titre").textContent, m().querySelector(".to-titre").children.length, /jusqu'au 3 janvier inclus/.test(m().textContent), /remplacera/.test(m().textContent), !!m().querySelector(".to-bar")];
  R.effets = [...m().querySelectorAll(".to-eff")].map(x => x.innerHTML);
  clic("gel_sec"); clic("braise_noire"); R.choix = [b().textContent, b().disabled, m().querySelectorAll('[aria-checked="true"]').length, appels.filter(x => /trinquer/.test(x)).length];
  rep.tournee_trinquer = new Error("x"); b().click(); await dors(20); R.panne = [m().querySelector(".to-texte").textContent, b().textContent, b().disabled];
  rep.tournee_trinquer = { ok:true, id:"braise_noire", fin:T.fin, jauges:{ o2:80, sante:90, moral:70 } }; rep.boisson_etat = { ok:true, active:true, id:"braise_noire", nom:"Braise noire", tirage:"bon", mods:{ force:5, butin:1.25 }, fin:new Date(Date.now() + 9e7).toISOString() };
  msgs.length = 0; b().click(); await dors(40); R.servi = [m().querySelector(".to-titre").textContent, msgs.join("|"), etat.jauges.sante, boissonMod("force"), !!m().querySelector(".to-servi img"), appels.filter(x => /trinquer/.test(x)).pop()];
  b().click(); R.fermee = !m();
  rep.cadeau_etat = { ok:true, dispo:false, tournee:T }; await cadeauVerifier(); await dors(20); R.remplace = /remplacera ton verre en cours \(Braise noire\)/.test(m().textContent); clic("gel_sec"); rep.tournee_trinquer = { ok:false, err:"deja", boisson:"seve_de_silene" }; b().click(); await dors(20); R.deja = [m().querySelector(".to-titre").textContent, m().querySelector(".to-servi img").getAttribute("src")]; b().click();
  await cadeauVerifier(); await dors(20); clic("gel_sec"); rep.tournee_trinquer = { ok:false, err:"fini" }; b().click(); await dors(20); R.fini = m().querySelector(".to-titre").textContent; b().click();
  rep.cadeau_etat = { ok:true, dispo:true, cadeau:"noel_2026", item:"regulateur_arepo", qte:1, tournee:T }; await cadeauVerifier(); await dors(80); R.noel = [!!document.querySelector("#cadeau-noel"), !m()]; cadeauFermer(); await dors(20); R.apres_noel = [!document.querySelector("#cadeau-noel"), !!m()]; tourneeFermer();
  _cadeauLibre = () => false; rep.cadeau_etat = { ok:true, dispo:false, tournee:T }; await cadeauVerifier(); await dors(20); R.attend = !m(); clearTimeout(_tourneeMinuterie);
  return R;
})()
