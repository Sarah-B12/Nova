// Scénario v3.97 (o_banc.js .. v397s) : les combats de quête sur le TOTAL des compétences — verdicts, textes, avertissement.
(async function(){
  await new Promise(x => setTimeout(x, 1500));
  const R = {}, d = queteData("q11").etapes[3].defi;
  etat.equipement = {}; etat.boisson = null; etat.jauges.moral = 80;
  const pose = (f, a, i) => { etat.competences = { force:f, agilite:a, intelligence:i }; };
  const lu = () => { const z = document.createElement("div"); z.innerHTML = _htmlCombat(d); return z.textContent.replace(/\s+/g, " "); };
  R.total = {};
  for(const [n, c] of Object.entries({ force:[69,10,10], reparti:[30,30,29], intel:[10,10,69] })){ pose(...c); R.total[n] = _verdictCombat(d); }
  const t = {}; for(const [n, c] of Object.entries({ dur:[82,0,0], presque:[83,0,0], presque2:[88,0,0], rude:[89,0,0], rude2:[103,0,0], net:[104,0,0] })){ pose(c[0]-20, 10, 10); t[n] = _verdictCombat(d); }
  R.bords = t;
  R.textes = {}; for(const [n, f] of Object.entries({ dur:30, presque:65, rude:75, net:90 })){ pose(f, 10, 10); R.textes[n] = lu(); }
  pose(75, 10, 10); R.avert = _avertCombatQuete(queteData("q11")).replace(/<[^>]+>/g, "");
  pose(30, 10, 10); R.avertDur = /quete-avert dur/.test(_avertCombatQuete(queteData("q11")));
  // l'étape : la réponse du serveur, victoire arrachée
  etat.quetes = { done:["q1","q2","q3","q4","q5","q6","q7","q8","q9","q10"], active:{ id:"q11", etape:3 }, gardiens:true };
  const z = document.createElement("div"); z.innerHTML = _htmlCombat(d); document.body.appendChild(z);
  const rpc0 = sb.rpc; let n = 0;
  sb.rpc = async (nom, a) => nom === "quete_combat" ? (n++, { data:{ ok:true, issue:"echec", puissance:104, seuil:89, perte:12, atout:{ force:30, agilite:10, intelligence:10, best:"force", val:30, total:50 }, jauges:{ o2:41, sante:40, moral:63 } }, error:null }) : rpc0(nom, a);
  _wireCombat(z, d); z.querySelector("#q-cbt-btn").click(); z.querySelector("#q-cbt-btn").click(); await new Promise(x => setTimeout(x, 200));
  R.appels = n; R.sante = etat.jauges.sante; R.journalChiffre = etat.journal.slice(0, 3).some(e => /puissance|atout/.test(JSON.stringify(e)));
  sb.rpc = rpc0; return R;
})()
