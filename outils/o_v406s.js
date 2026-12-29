// Scénario v4.06 (o_banc.js .. v406s) : les cibles des Ombres, la fouille et son mini-jeu, la console rangée (K417).
(async function(){
  await new Promise(x => setTimeout(x, 300)); const dors = ms => new Promise(x => setTimeout(x, ms));
  const R = {}, msgs = []; journal = m => { msgs.push(m); };
  let appels = [], rep = {}; sb.rpc = async (n, a) => { appels.push(n + (a && a.p_reussi !== undefined ? ":" + a.p_reussi : "") + (a && a.p_info ? ":" + a.p_info : "")); return { data: typeof rep[n] === "function" ? rep[n](a) : (rep[n] === undefined ? null : rep[n]), error:null }; };
  _chargerMesRolesGouv = async () => ["espion"]; rep.releve_lire = { ok:true, silence:true }; majCentre = () => {}; gagnerXp = () => {}; enPrison = () => false; patienterMin = async () => {}; _espConsigne = async () => {};
  const C = { ok:true, silence:false, cycle:"2026-12-28", prochain:"2027-01-04", posees:{ "2027-01-04":"toundra" }, sur_nous:[{ lundi:"2027-01-04", auteur:null }], vu_le:"2026-12-29", restant:1 };
  const el = document.createElement("div"); document.body.appendChild(el);
  const bureau = async d => { rep.cibles_lire = d; appels = []; await majBureauOmbre(el, "ignis"); return [...el.querySelectorAll(".releve")].map(x => x.textContent); };
  R.trouvee = await bureau(C); R.appels = appels.slice(); R.bouton = [el.querySelector("#esp-fouiller").textContent, el.querySelector("#esp-fouiller").disabled];
  R.option = [...el.querySelectorAll("#esp-info option")].map(o => o.value).join();
  R.qui = await bureau({ ...C, sur_nous:[{ lundi:"2026-12-28", auteur:"rouage" }, { lundi:"2027-01-04", auteur:"nomades" }, { lundi:"2027-01-04", auteur:null }], restant:0 }); R.fait = el.querySelector("#esp-fouiller").disabled;
  R.inconnu = await bureau({ ...C, posees:{}, sur_nous:[], vu_le:null }); R.aucune = await bureau({ ...C, posees:{}, sur_nous:[] });
  await bureau({ ok:true, silence:true }); R.silence = /personne ne pose de cible/.test(el.textContent) && !el.querySelector("#esp-fouiller"); await bureau(null); R.panne = /Les cibles sont illisibles/.test(el.textContent);
  // poser
  const poser = async (d, fac, res) => { await bureau(d); rep.espionnage_cible = { ok:true, detection:0, restant:2, contre:false }; rep.jeu_engager = { ok:true }; rep.espionner = res; _espF1 = _espF2 = async () => true;
    el.querySelector("#esp-cible").value = fac; el.querySelector("#esp-info").value = "cible"; el.querySelector("#esp-sonder").click(); await dors(20); msgs.length = 0; appels = []; el.querySelector("#esp-hack").click(); await dors(60); return [msgs.join(" | "), appels.join()]; };
  R.deja = await poser(C, "rouage", {}); R.meme = await poser({ ...C, posees:{ "2026-12-28":"rouage" } }, "rouage", {});
  R.pose = await poser({ ...C, posees:{} }, "rouage", { ok:true, reussi:true, resultat:"posée" }); R.pose_rate = await poser({ ...C, posees:{} }, "rouage", { ok:true, reussi:false }); R.pose_serveur = await poser({ ...C, posees:{} }, "rouage", { ok:false, err:"deja_posee" });
  // la fouille : on joue vraiment les cinq grilles
  const unique = () => { const c = [...document.querySelectorAll("#esp-intrus .int-case")], m = {}; c.forEach((e, i) => (m[e.innerHTML] = m[e.innerHTML] || []).push(i)); const u = Object.values(m).filter(x => x.length === 1); return u.length === 1 ? { c, i:u[0][0] } : null; };
  const fouille = async (bon, res) => { rep.fouille_ouvrir = { ok:true }; rep.fouille_finir = res; msgs.length = 0; appels = []; const p = fouillerReseau(); for(let g = 0; g < 5; g++){ await dors(g ? 480 : 40); const u = unique(); if(!u) break; u.c[bon ? u.i : (u.i + 1) % u.c.length].click(); if(!bon) break; } await p; return [msgs.join(" | "), appels.join(), !document.querySelector("#esp-intrus")]; };
  R.f_presence = await fouille(true, { ok:true, reussi:true, resultat:"presence", nb:1 }); R.f_auteur = await fouille(true, { ok:true, reussi:true, resultat:"auteur", auteur:"rouage", pour_lundi:true }); R.f_rate = await fouille(false, { ok:true, reussi:false, resultat:"rate" });
  rep.fouille_ouvrir = { ok:false, err:"limite" }; msgs.length = 0; appels = []; await fouillerReseau(); R.f_limite = [msgs.join(), appels.join(), !document.querySelector("#esp-intrus")];
  let mauvaises = 0; for(let x = 0; x < 400; x++) for(let g = 0; g < 5; g++){ const T = _intTirer(g), m = {}; T.cases.forEach(c => m[c] = (m[c] || 0) + 1); const v = Object.values(m); if(T.cases.length !== T.n * T.n || m[T.cases[T.ou]] !== 1 || v.filter(y => y === 1).length !== 1 || Math.min(...v.filter(y => y > 1)) < 3) mauvaises++; } R.mauvaises = mauvaises;
  // un membre
  _chargerMesRolesGouv = async () => []; R.membre = await bureau(C); R.membre_appels = appels.join();
  R.libelles = RELEVE_LIGNES.map(x => x[1]).join("|") + "|" + _releveValeur("correction", "anneau");
  // la console
  const z = document.createElement("div"); z.id = "dev-proto"; document.querySelectorAll("#dev-proto").forEach(e => e.remove()); document.body.appendChild(z);
  const A = { ok:true, actif:true, defense:69, cycle:{ lundi:"2026-12-28", u_anneau:46, u_attaques:32, u_patrouilles:22, critere:"caisse", critere_depuis:2, premiere:"rouage", epargnee:"nomades", correction:"anneau", niveaux:{ ignis:1, cultivateurs:0, toundra:1, rouage:2, nomades:3 }, notes:{ ignis:31.5, cultivateurs:22, toundra:40.5, rouage:58, nomades:12 }, patr_battues:41, patr_gagnees:52 },
    attaques:[{ cible:"toundra", puissance:"moyenne", quand:"2026-12-29T18:42:00Z", resolue:true, gagne:false }, { cible:"rouage", puissance:"forte", quand:"2026-12-31T18:20:00Z" }], cibles:[{ lundi:"2027-01-04", auteur:"rouage", cible:"ignis", trouvee:true, auteur_connu:false }] };
  rep.admin_protocole_etat = A; await _devChargerProto(); R.console = [z.querySelectorAll(".dev-unite").length, [...z.querySelectorAll("table")].map(t => t.querySelectorAll("tbody tr").length).join(), z.querySelectorAll("table")[1].querySelector("tbody td").textContent, /cible prioritaire/.test(z.textContent), !!z.querySelector("#dev-proto-switch")];
  rep.admin_protocole_etat = { ok:true, actif:false, defense:60, cycle:null, attaques:[] }; await _devChargerProto(); R.console.push(/Aucun cycle/.test(z.textContent));
  return R;
})()
