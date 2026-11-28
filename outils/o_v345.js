// v3.45 — vérification de la faction (node outils/o_banc.js . v345) : serveur v333, K344 → K349.
// Chaque refus nouveau du serveur a son texte ; le second tour (K347) et le siège vide (K346) sont montrés ;
// le mois de l'élection est celui de Paris ; la console lit le Protocole par admin_protocole_etat.
(async function(){
  const r = {}; const dort = ms => new Promise(x => setTimeout(x, ms));
  await dort(1500);
  const lignes = []; journal = (t, type) => lignes.push({ t:String(t), type });
  const dernier = () => lignes.length ? lignes[lignes.length - 1].t : "";
  sauvegarder = () => {}; afficher = () => {}; majCentre = () => {};
  confirmerJoli = async () => true;
  const MOI = "00000000-0000-0000-0000-0000000000a1", C1 = "00000000-0000-0000-0000-0000000000c1", C2 = "00000000-0000-0000-0000-0000000000c2", C3 = "00000000-0000-0000-0000-0000000000c3";
  sessionActuelle = async () => ({ user:{ id:MOI } });
  let reponse = {};   // nom de fonction -> réponse du serveur
  const appels = [];
  sb.rpc = async (n, a) => { appels.push(n); return { data: (n in reponse) ? reponse[n] : null, error:null }; };
  let tables = {};
  sb.from = t => { const q = { select(){ return q; }, eq(){ return q; }, order(){ return q; }, limit(){ return q; },
                               maybeSingle(){ return Promise.resolve({ data:(tables[t]||[])[0]||null, error:null }); },
                               in(){ return Promise.resolve({ data:tables[t]||[], error:null }); },
                               then(ok, ko){ return Promise.resolve({ data:tables[t]||[], error:null }).then(ok, ko); } }; return q; };
  const REFUS = ["mort", "pause", "prison", "non_connecte"];
  const attendu = e => GOUV_REFUS[e];
  // 1. K344 A — les gestes du gouvernement disent le refus du serveur
  const gestes = {
    enroler:        async () => _expEnroler(true),
    supprimer:      async () => _expSupprimer(),
    fabriquer:      async () => _fabriquerDefense("def_vigie"),
    mercenaires:    async () => _mercEngager("langues"),
    rompre:         async () => _mercRompre("langues"),
  };
  const fnDe = { enroler:"enroler", supprimer:"supprimer_expedition", fabriquer:"fabriquer_defense", mercenaires:"mercenaires_engager", rompre:"mercenaires_rompre" };
  for(const g in gestes) for(const e of REFUS){
    reponse = { [fnDe[g]]: { ok:false, err:e } }; await gestes[g]();
    r["refus_" + g + "_" + e] = dernier() === attendu(e);
  }
  // création d'une expédition : cible, échéance, refus
  const form = document.createElement("div");
  form.innerHTML = `<select id="exp-cible"><option value="rouage" selected>r</option></select><select id="exp-obj"><option value="pillage" selected>p</option></select><textarea id="exp-desc"></textarea><select id="exp-jours"><option value="2" selected>2</option></select>`;
  for(const [e, txt] of [["cible", "Cible inconnue : le Protocole ou une autre faction."], ["echeance", "L'échéance d'une expédition va de 1 à 5 jours."], ["pause", GOUV_REFUS.pause]]){
    reponse = { creer_expedition: { ok:false, err:e } }; await _expCreer(form); r["creer_" + e] = dernier() === txt;
  }
  // vote et candidature
  for(const e of ["mort", "prison", "pas_ex_aequo"]){
    reponse = { voter: { ok:false, err:e } }; await _voter(C1, "Cyr");
    r["vote_" + e] = dernier() === (e === "pas_ex_aequo" ? "Au second tour, on ne vote que pour l'un des ex-æquo." : GOUV_REFUS[e]);
  }
  const ta = document.createElement("textarea"); ta.id = "cand-prog"; ta.value = "Programme"; document.body.appendChild(ta);
  reponse = { candidater: { ok:false, err:"pause" } }; await _soumettreCandidature(); r.candidature_pause = dernier() === GOUV_REFUS.pause;
  ta.remove();
  // démission du Régent
  reponse = { demissionner: { ok:false, err:"regent" } }; await _demissionner("regent");
  r.demission_regent = /transmet sa charge/.test(dernier());
  // 2. le mois de l'élection : celui de Paris
  const p = new Intl.DateTimeFormat("fr-FR", { timeZone:"Europe/Paris", year:"numeric", month:"2-digit" }).formatToParts(new Date());
  r.cycle_paris = _cycleActuel() === p.find(x => x.type === "year").value + "-" + p.find(x => x.type === "month").value;
  // 3. K347 — le second tour : seuls les ex-æquo, bouton « Voter » si l'on n'a pas voté
  tables = { candidatures: [{ profil_id:C1, programme:"a" }, { profil_id:C2, programme:"b" }, { profil_id:C3, programme:"c" }],
             profils_publics: [{ id:C1, nom:"Cyr" }, { id:C2, nom:"Dun" }, { id:C3, nom:"Eve" }],
             votes: [{ candidat_id:C1, votant_id:C1 }, { candidat_id:C2, votant_id:C2 }] };
  const fin = new Date(Date.now() + 20 * 3600000).toISOString();
  reponse = { phase_election:"resultat", depouiller:{ ok:true, gagnant:null, second_tour:true, fin, candidats:[C1, C2] } };
  const el = document.createElement("div"); document.body.appendChild(el);
  await majElections(el); await dort(30);
  r.t2_titre = /Second tour/.test(el.textContent);
  r.t2_seuls_ex_aequo = el.querySelectorAll("[data-voter]").length === 2 && !el.querySelector(`[data-voter="${C3}"]`);
  r.t2_heure_de_paris = /heure de Paris/.test(el.textContent);
  tables.votes.push({ candidat_id:C1, votant_id:MOI });
  await majElections(el); await dort(30);
  r.t2_deja_vote = el.querySelectorAll("[data-voter]").length === 0 && /ta voix compte déjà/.test(el.textContent);
  // 4. K346 — le siège vide
  reponse = { phase_election:"resultat", depouiller:{ ok:true, gagnant:null, aucune_voix:true, vide:true } };
  await majElections(el); await dort(30);
  r.siege_vide = /pas de Régent jusqu'à la prochaine élection/.test(el.textContent);
  r.regle_affichee = /second tour de 24 h/.test(el.textContent) && /Sans candidat/.test(el.textContent);
  el.remove();
  // 5. la console : admin_protocole_etat, plus protocole_menace / protocole_defense
  appels.length = 0;
  const z = document.createElement("div"); z.id = "dev-proto"; document.body.appendChild(z);
  reponse = { admin_protocole_etat:{ ok:true, actif:true, defense:65, forteresse:false, menace:{ active:true, jours:2, cible:"nomades", puissance:"forte" } } };
  await _devChargerProto(); await dort(20);
  r.console_appel = appels.includes("admin_protocole_etat") && !appels.includes("protocole_menace") && !appels.includes("protocole_defense");
  r.console_texte = /défense×15/.test(z.textContent) && /nomades/.test(z.textContent) && /65/.test(z.textContent);
  z.remove();
  // 6. le piratage loin du mur
  surAnneauProtocole = () => true; enPrison = () => false;
  reponse = { hack_protocole_dispo:{ ombre:true, restant:1, limite:1 }, jeu_engager:{ ok:false, err:"anneau" } };
  await hackerProtocoleDepuisCarte();
  r.hack_anneau = dernier() === "Approche-toi du mur du Protocole pour le hacker.";
  reponse = { hack_protocole_dispo:{ ombre:true, restant:1, limite:1 }, jeu_engager:{ ok:false, err:"pause" } };
  await hackerProtocoleDepuisCarte();
  r.hack_pause = dernier() === GOUV_REFUS.pause;
  // 7. aucun pictogramme dans les nouveaux textes
  r.sans_picto = !/[\u{1F300}-\u{1FAFF}☀-➿]/u.test(JSON.stringify(GOUV_REFUS));
  r.tout_vrai = Object.values(r).every(v => v === true);
  return r;
})()
