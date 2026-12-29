// Scénario v4.05 (o_banc.js .. v405s) : le relevé du cycle et le carnet de l'Ombre, le piratage du Protocole, la console (K416).
(async function(){
  await new Promise(x => setTimeout(x, 300));
  const R = {}, msgs = []; journal = m => { msgs.push(m); };
  let appels = [], rep = {}; sb.rpc = async (n, a) => { appels.push(a && a.p_texte !== undefined ? n + ":" + a.p_texte : n); return { data: typeof rep[n] === "function" ? rep[n](a) : (rep[n] === undefined ? null : rep[n]), error:null }; };
  const L = { ok:true, silence:false, fin:"2027-01-04", total:8, lignes:{ anneau:46, critere:"caisse", correction:"anneau", premiere:"rouage", chez_nous:[{ jour:"2026-12-31", force:"forte" }, { jour:"2027-01-02", force:"moyenne" }] }, carnet:"Rouage : <b>47</b>", carnet_par:"X", barricade:null, ombre:true };
  _chargerMesRolesGouv = async () => ["espion"]; rep.releve_lire = L; rep.releve_noter = a => ({ ok:true, carnet:a.p_texte });
  const el = document.createElement("div"); document.body.appendChild(el); await majBureauOmbre(el, "ignis");
  R.appels = appels.slice(); R.lignes = [...el.querySelectorAll(".releve-ligne")].map(x => x.textContent);
  R.tete = el.querySelector(".releve-tete").textContent; R.carnet = el.querySelector("#releve-carnet").value; R.espion = !!el.querySelector("#esp-sonder");
  el.querySelector("#releve-carnet").value = "Nouveau"; appels = []; el.querySelector("#releve-noter").click(); await new Promise(x => setTimeout(x, 50)); R.note = [appels.slice(), el.querySelector("#releve-note-etat").textContent];
  _chargerMesRolesGouv = async () => []; rep.releve_lire = { ...L, barricade:"2026-12-31" }; await majBureauOmbre(el, "ignis");
  R.membre = [!!el.querySelector("#releve-carnet"), el.querySelector(".releve-carnet").innerHTML.includes("&lt;b&gt;"), /barricadé jusqu'à jeudi/.test(el.textContent)];
  rep.releve_lire = { ok:true, silence:true }; await majBureauOmbre(el, "ignis"); R.silence = /ne transmet rien/.test(el.textContent);
  rep.releve_lire = null; await majBureauOmbre(el, "ignis"); R.panne = /illisible/.test(el.textContent);
  R.vide = _releveValeur("chez_nous", []) + "|" + _releveValeur("epargnee", "aucune");
  // le piratage
  surAnneauProtocole = () => true; enPrison = () => false; patienterMin = async () => {}; _lancerHackProto = async () => true; majCentre = () => {}; gagnerXp = () => {};
  const hack = async (dispo, res) => { rep.hack_protocole_dispo = dispo; rep.jeu_engager = { ok:true }; rep.hacker_protocole = res; msgs.length = 0; appels = []; await hackerProtocoleDepuisCarte(); return [msgs.join(" | "), appels.includes("hacker_protocole")]; };
  const D = { ombre:true, restant:1, limite:1, deja:false, silence:false, complet:false, veilleurs:false };
  R.h_ok = await hack(D, { ok:true, reussi:true, ligne:"premiere", valeur:"toundra" }); R.h_deja = await hack({ ...D, restant:0, deja:true }); R.h_rate = await hack({ ...D, restant:0 });
  R.h_silence = await hack({ ...D, silence:true }); R.h_complet = await hack({ ...D, complet:true });
  // la console
  const z = document.createElement("div"); z.id = "dev-proto"; document.querySelectorAll("#dev-proto").forEach(e => e.remove()); document.body.appendChild(z);
  rep.admin_protocole_etat = { ok:true, actif:true, defense:69, forteresse:false, menace:null, cycle:{ lundi:"2026-12-28", u_anneau:46, u_attaques:32, u_patrouilles:22, critere:"caisse", critere_depuis:2, premiere:"rouage", epargnee:"nomades", correction:"anneau", niveaux:{ ignis:0, rouage:3 }, notes:{ ignis:20.5 }, patr_battues:4, patr_gagnees:9 }, attaques:[{ cible:"ignis", puissance:"faible", quand:"2026-12-30T18:20:00Z", resolue:true, gagne:false }] };
  await _devChargerProto(); R.console = [/anneau 46 · attaques 32 · patrouilles 22/.test(z.textContent), /repoussée/.test(z.textContent), /très forte/.test(z.textContent)];
  rep.admin_protocole_etat = { ok:true, actif:false, defense:60, cycle:null, attaques:[] }; await _devChargerProto(); R.console.push(/Aucun cycle/.test(z.textContent));
  return R;
})()
