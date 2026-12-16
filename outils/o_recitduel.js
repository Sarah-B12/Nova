// Scénario v3.84 (o_banc.js .. recitduel) : le récit des duels et le salut (js/recit-duel.js, js/arene.js, Paramètres).
(async function(){
  await new Promise(x => setTimeout(x, 1500));
  const R = {}, appels = [];
  const H = (id, jetais, gagne, marge, armeMoi, armeLui, saluts) => ({ id, statut:"accepte", quand:new Date().toISOString(), adversaire:"Kyraa", jetais, gagne, marge,
    rapport:{ xp_challenger:4, xp_defie:8, rep_challenger:0, rep_defie:0, vainqueur:"x", duel_du_jour:1 },
    moi:{ nom:"Mira", niveau:8, faction:"cultivateurs", avatar:null, arme:armeMoi, arme_connue:true },
    lui:{ nom:"Kyraa", niveau:14, faction:"ignis", avatar:{ genre:"f", visage:6 }, arme:armeLui, arme_connue:true },
    salut_moi:(saluts||[])[0] || null, salut_lui:(saluts||[])[1] || null });
  const hist = [ H(41, "defie", false, "large", null, "fab_lame_a_plasma"), { id:40, statut:"refuse", quand:new Date().toISOString(), adversaire:"Bob", gagne:null } ];
  const vraiRpc = sb.rpc;
  sb.rpc = (nom, args) => { appels.push([nom, args]);
    if(nom === "arene_mes_defis") return Promise.resolve({ data:{ ok:true, recus:[], envoyes:[], historique:hist }, error:null });
    if(nom === "arene_saluer") return Promise.resolve({ data:{ ok:true, geste:args.p_geste }, error:null });
    return vraiRpc(nom, args); };
  const z = document.createElement("div"); document.body.appendChild(z);
  await rendreDuelsComm(z);
  R.boutons = [...z.querySelectorAll("[data-recit]")].map(b => b.dataset.recit);
  z.querySelector("[data-recit]").click();
  const m = document.querySelector("#recit-duel");
  R.ouverte = !!m && !m.hidden;
  R.lignes_visibles_debut = m.querySelectorAll(".rd-l:not(.cache)").length;
  await new Promise(x => setTimeout(x, 1500));
  R.lignes_visibles_1_5s = m.querySelectorAll(".rd-l:not(.cache)").length;
  m.querySelector("[data-rd]").click();   // Passer
  R.apres_passer = { lignes: m.querySelectorAll(".rd-l:not(.cache)").length, verdict: m.querySelector(".rd-verdict").textContent,
    fin_visible: !m.querySelector(".rd-fin").classList.contains("cache"), bouton: m.querySelector("[data-rd]").textContent,
    gestes: m.querySelectorAll("[data-geste]").length, jauges: [...m.querySelectorAll(".rd-jauge > i")].map(i => i.style.width) };
  R.texte = [...m.querySelectorAll(".rd-l")].map(p => p.textContent).concat(m.querySelector(".rd-foule").textContent);
  m.querySelector('[data-geste="bravo"]').click();
  await new Promise(x => setTimeout(x, 50));
  R.salut_rpc = appels.filter(a => a[0] === "arene_saluer").map(a => a[1]);
  R.salut_affiche = m.querySelector(".rd-salut").textContent.trim();
  m.querySelector("[data-rd]").click();   // Fermer
  R.fermee = m.hidden;
  // Les deux joueurs lisent les mêmes trois phrases (graine = numéro du duel) ; la foule dépend de qui regarde.
  const vu1 = recitDuelCalcul(H(77, "challenger", true, "serre", "fab_pistolet_cinetique", null));
  const h2 = H(77, "defie", false, "serre", null, "fab_pistolet_cinetique"); h2.moi = { nom:"Kyraa", arme:null, arme_connue:true }; h2.lui = { nom:"Mira", arme:"fab_pistolet_cinetique", arme_connue:true };
  const vu2 = recitDuelCalcul(h2);
  R.meme_recit = vu1.lignes.join("|") === vu2.lignes.join("|");
  // Tous les cas : aucun gabarit oublié, aucune phrase vide.
  let mauvais = [], n = 0;
  for(let id = 1; id <= 400; id++) for(const marge of ["exploit","serre","net","large",undefined]) for(const a of [null, "fab_lame_a_plasma", "fab_fusil_a_ions", "fab_couteau_de_survie"]) for(const g of [true,false]){
    const h = H(id, id % 2 ? "challenger" : "defie", g, marge, a, a); if(id % 7 === 0){ h.moi.arme_connue = false; h.lui.arme_connue = false; }
    const c = recitDuelCalcul(h); n++;
    const t = c.lignes.concat(c.foule).join(" ");
    if(/[{}]|undefined|\bnull\b/.test(t) || c.lignes.some(l => !l || l.length < 20)) mauvais.push(t.slice(0, 120));
    const f = c.jauges[3]; if(!(g ? f[0] > f[1] : f[0] < f[1])) mauvais.push("jauges " + JSON.stringify(c.jauges));
  }
  R.cas = n; R.mauvais = mauvais.slice(0, 5); R.nb_mauvais = mauvais.length;
  // Option désactivée : ni bouton, ni fenêtre.
  etat.recitDuels = false;
  await rendreDuelsComm(z);
  R.off_boutons = z.querySelectorAll("[data-recit]").length;
  R.off_ouvre = ouvrirRecitDuel(hist[0], true);
  majParametres(); R.param_off = document.querySelector("#param-recit").textContent;
  document.querySelector("#param-recit").click(); R.param_on = document.querySelector("#param-recit").textContent; R.etat_on = etat.recitDuels;
  // Le ton du salut reçu au journal : vert (« message »).
  R.ton_salut = _tonServeur("Kyraa te salue après votre duel : « Bien joué ».", "combat");
  R.ton_duel = _tonServeur("Duel contre Kyraa : défaite. +8 XP.", "combat");
  sb.rpc = vraiRpc;
  return R;
})()
