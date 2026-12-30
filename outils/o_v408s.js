// Scénario v4.08 (o_banc.js .. v408s) : la neuvième ligne du relevé, la console, l'aide de l'Architecte (K420).
(async function(){
  await new Promise(x => setTimeout(x, 300)); const R = {}, rep = {}, msgs = []; journal = m => { msgs.push(m); };
  sb.rpc = async n => ({ data: rep[n] === undefined ? null : rep[n], error:null });
  R.lignes = RELEVE_LIGNES.length; R.nom = _releveNom("vues"); R.val = [{ vus:2, total:4 }, '{"vus":0,"total":4}', { vus:0, total:0 }].map(v => _releveValeur("vues", v));
  const d = document.createElement("div"); d.innerHTML = releveHtml({ ok:true, silence:false, total:9, fin:"2027-01-04", lignes:{ vues:{ vus:2, total:4 } } }, false); R.releve = d.textContent;
  const z = document.createElement("div"); z.id = "dev-proto"; document.querySelectorAll("#dev-proto").forEach(e => e.remove()); document.body.appendChild(z);
  const cycle = { lundi:"2026-12-28", u_anneau:46, u_attaques:32, u_patrouilles:22, critere:"caisse", critere_depuis:1, premiere:"rouage", epargnee:"nomades", correction:"aucune", niveaux:{ ignis:1, cultivateurs:1, toundra:1, rouage:1, nomades:1 }, notes:{ ignis:20, cultivateurs:30, toundra:25, rouage:58, nomades:12 } };
  rep.admin_protocole_etat = { ok:true, actif:true, defense:69, attaques:[], cycle:{ ...cycle, vues:{ rouage:{ def:1, vus:2, total:4 }, ignis:{ def:13, vus:4, total:4 }, toundra:{ def:0, vus:0, total:0 } }, forces:{ rouage:0, ignis:2, toundra:0, cultivateurs:0, nomades:0 } } };
  await _devChargerProto(); const lig = () => [...z.querySelectorAll("table tbody tr")].map(t => [...t.children].map(c => c.textContent.trim()).join("|")); R.console = lig();
  rep.admin_protocole_etat = { ok:true, actif:true, defense:69, attaques:[], cycle }; await _devChargerProto(); R.ancien = lig();
  return R;
})()
