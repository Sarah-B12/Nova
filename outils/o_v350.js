// ⚠ PÉRIMÉ en partie par la v3.51 : il attend ?v=453 (le jeu est en ?v=454) ; le reste vaut toujours.
// Banc v3.50 (v339 : nouvelles et dons de PA avec accusé de réception, batailles de faction dans « Faction ») — lancé par
// l'assistant (Node n'est pas chez l'autrice). Usage : node outils/o_v350.js <racine du jeu> <v339_nouvelles.sql>
// Vérifie, en FAISANT TOURNER le code du jeu (extrait des fichiers, dans un bac à sable) :
//  (1) K370 : une nouvelle n'est écrite qu'une fois même si le serveur la renvoie ; elle est oubliée quand le serveur ne la
//      renvoie plus ; une réponse en retard est écartée ; une page rechargée sans la nouvelle dans sa sauvegarde la récrit ;
//      un serveur sans numéros (avant v339) : tout passe comme avant ; un serveur sans p_suivi : repli pour la session ;
//  (2) K371 : un don de PA n'est ajouté qu'une fois, revient si la fiche est corrigée, repli consommer_dons_pa ;
//  (3) K368 : les comptes rendus d'expédition et du Protocole vont dans « Faction », les duels restent dans « Combats » ;
//  (4) la veille passe p_suivi et le numéro de relève ; (5) les fonctions appelées existent dans le SQL, avec les droits ;
//  (6) aucun refus ajouté par v339 sans texte (il n'y en a pas : non_connecte est générique) ; (7) ?v=453 partout.
// ⚠ Bancs périmés par v339 : aucun (aucun ancien banc ne simulait consommer_evenements ni consommer_dons_pa).
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".", SQL = process.argv[3];
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const entre = (src, a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i + 1); if(i < 0 || j < 0) throw new Error("introuvable : " + a); return src.slice(i, j); };
const G = lire("js/gouvernement.js"), A = lire("js/aptitudes.js"), V = lire("js/veille.js");

// ---------- bac à sable ----------
const ctx = { console, journalLignes: [], sauvees: 0, immediates: 0, rpcs: [], reponses: {} };
vm.createContext(ctx);
vm.runInContext(`
  var etat = { evVus: undefined, aptitudes: { pa: 0, pris: [] } };
  function journal(t, ton, onglet){ journalLignes.push({ t, ton, onglet }); }
  function sauvegarder(){ sauvees++; }
  function sauverMaintenant(){ immediates++; return Promise.resolve(true); }
  function aptEtat(){ return etat.aptitudes; }
  function majAptitudes(){}
  var sb = { rpc: async (nom, args) => { rpcs.push({ nom, args }); const f = reponses[nom]; return f ? f(args) : { data: null, error: { code: "PGRST202" } }; } };
`, ctx);
vm.runInContext(entre(G, "function _sansPicto(", "\n/* v1.") .split("\n")[0], ctx);
vm.runInContext(entre(G, "const _BATAILLE_MOTIFS", "/* v3.37 (K333 A"), ctx);
vm.runInContext(entre(G, "const EV_VUS_MAX", "async function _evenementsAppliquer("), ctx);
vm.runInContext(entre(A, "let _donsReleve", 'if(typeof window!=="undefined"){ setTimeout(aptConsommerDons'), ctx);
const R = c => vm.runInContext(c, ctx);
const ev = (num, texte) => ({ num, texte: texte || "Nouvelle " + num, cat: "gain", quand: "2026-11-29T18:18:36Z" });
const filtrer = (evs, rel) => { ctx.__e = evs; ctx.__r = rel; return R("_evFiltrer(__e, __r)"); };

// ---------- (1) K370 ----------
let r1 = R("_evReleveNum()"), r2 = R("_evReleveNum()");
let n = filtrer([ev(10), ev(11), ev(12)], r2);
vrai(n.length === 3, "K370 : 1re relève, 3 nouvelles attendues (" + n.length + ")");
vrai(JSON.stringify(R("etat.evVus")) === "[10,11,12]", "K370 : evVus = [10,11,12] (" + JSON.stringify(R("etat.evVus")) + ")");
n = filtrer([ev(10), ev(11), ev(12)], r1);   // la relève 1, partie avant, arrive après la 2
vrai(n.length === 0 && JSON.stringify(R("etat.evVus")) === "[10,11,12]", "K370 : réponse en retard écartée");
let r3 = R("_evReleveNum()");
n = filtrer([ev(10), ev(11), ev(12)], r3);   // la sauvegarde n'est pas encore acceptée : le serveur renvoie tout
vrai(n.length === 0, "K370 : renvoyées tant que non sauvegardées — écrites une seule fois (" + n.length + ")");
let r4 = R("_evReleveNum()");
n = filtrer([ev(12), ev(13, "Rapport gouvernement : 29/11 19:18")], r4);   // 10, 11 effacées par le serveur ; 13 arrive
vrai(n.length === 1 && n[0].num === 13, "K370 : seule la 13 est neuve");
vrai(JSON.stringify(R("etat.evVus")) === "[12,13]", "K370 : 10 et 11 oubliées (" + JSON.stringify(R("etat.evVus")) + ")");
// page rechargée depuis une sauvegarde qui n'avait que [12] : la 13 revient et est écrite
R("etat.evVus = [12]; _evTraitee = 0;");
n = filtrer([ev(12), ev(13)], R("_evReleveNum()"));
vrai(n.length === 1 && n[0].num === 13, "K370 : sauvegarde sans la 13 (page périmée, réponse perdue) → récrite");
// des déchets dans la liste sauvegardée ne cassent rien
R('etat.evVus = ["x", -3, 1.5, null, 14];');
n = filtrer([ev(14), ev(15)], R("_evReleveNum()"));
vrai(n.length === 1 && n[0].num === 15 && JSON.stringify(R("etat.evVus")) === "[14,15]", "K370 : liste abîmée nettoyée");
// serveur d'avant v339 : pas de numéro → tout passe
n = filtrer([{ texte: "a", cat: "gain" }, { texte: "b" }], R("_evReleveNum()"));
vrai(n.length === 2, "K370 : sans numéro, tout passe comme avant");
// une liste vide sans neuf : la sauvegarde part quand même (la liste a changé)
const s0 = ctx.sauvees; R("etat.evVus = [20];"); filtrer([], R("_evReleveNum()"));
vrai(ctx.sauvees === s0 + 1 && JSON.stringify(R("etat.evVus")) === "[]", "K370 : liste vidée → sauvegardée");
// repli : la fonction à un argument n'existe pas → appel sans argument, une fois pour toutes
(async () => {
  ctx.reponses.consommer_evenements = a => a && a.p_suivi ? { data: null, error: { code: "PGRST202", message: "Could not find the function" } } : { data: [ev(30)], error: null };
  let r = await R("_rpcEvenements()");
  vrai(r.data && r.data[0].num === 30 && R("_evSuiviHS") === true, "K370 : repli sans p_suivi (serveur v338)");
  ctx.rpcs.length = 0; await R("_rpcEvenements()");
  vrai(ctx.rpcs.length === 1 && !ctx.rpcs[0].args, "K370 : repli gardé pour la session");
  R("_evSuiviHS = false");
  ctx.reponses.consommer_evenements = a => ({ data: a && a.p_suivi ? [ev(31)] : null, error: null });
  r = await R("_rpcEvenements()");
  vrai(r.data && r.data[0].num === 31, "K370 : serveur v339 → p_suivi:true");

  // ---------- (2) K371 ----------
  ctx.reponses.dons_pa_recevoir = () => ({ data: { ok: true, dons: [{ id: 7, n: 2 }] }, error: null });
  ctx.journalLignes.length = 0;
  await R("aptConsommerDons()");
  vrai(R("etat.aptitudes.pa") === 2 && JSON.stringify(R("etat.aptitudes.donsVus")) === "[7]", "K371 : don reçu une fois (+2 PA)");
  await R("aptConsommerDons()");
  vrai(R("etat.aptitudes.pa") === 2, "K371 : renvoyé tant que non sauvegardé — pas ajouté deux fois");
  vrai(ctx.journalLignes.filter(l => /point/.test(l.t)).length === 1, "K371 : une seule ligne au journal");
  // le serveur corrige la fiche : aptitudes d'avant (sans le don ni sa liste) → le don revient
  R("etat.aptitudes = { pa: 0, pris: [] }");
  await R("aptConsommerDons()");
  vrai(R("etat.aptitudes.pa") === 2, "K371 : fiche corrigée → le don revient");
  ctx.reponses.dons_pa_recevoir = () => ({ data: { ok: true, dons: [] }, error: null });
  await R("aptConsommerDons()");
  vrai(JSON.stringify(R("etat.aptitudes.donsVus")) === "[]" && R("etat.aptitudes.pa") === 2, "K371 : don effacé par le serveur → oublié, PA gardés");
  ctx.reponses.dons_pa_recevoir = () => ({ data: null, error: { code: "PGRST202" } });
  ctx.reponses.consommer_dons_pa = () => ({ data: 3, error: null });
  await R("aptConsommerDons()");
  vrai(R("etat.aptitudes.pa") === 5 && R("_donsAncien") === true, "K371 : repli consommer_dons_pa (serveur v338)");

  // ---------- (3) K368 ----------
  const fac = t => R("_estBatailleFaction(" + JSON.stringify(t) + ")");
  vrai(fac("Notre {obj:raid} contre {fac:ignis} a échoué"), "K368 : expédition (restés en arrière) → Faction");
  vrai(fac("{obj:pillage} contre {fac:nomades} : succès ! Ta part du butin : 2284 ₡. +22 XP."), "K368 : expédition (participant) → Faction");
  vrai(fac("{fac:nomades} a tenté un {obj:raid} contre notre faction — attaque repoussée ! Tu défendais : +22 XP."), "K368 : faction visée → Faction");
  vrai(fac("Attaque du Protocole REPOUSSÉE"), "K368 : Protocole → Faction");
  vrai(!fac("⚔️ Duel contre Kyraa : victoire"), "K368 : duel → reste dans Combats");
  vrai(!fac("Kyraa te défie à l'arène"), "K368 : défi d'arène → reste dans Combats");
  vrai(/if\(ton === "bataille" && _estBatailleFaction\(brut\)\) onglet = "faction";/.test(G), "K368 : onglet forcé dans _evenementsAppliquerFond");

  // ---------- (4) la veille ----------
  vrai(/a\.p_suivi = true/.test(V) && /_evenementsAppliquer\(d\.evenements, releve\)/.test(V), "veille : p_suivi et numéro de relève");
  vrai(/_evenementsAppliquer\(evs, releve\)/.test(G) && /_rpcEvenements\(\)/.test(G), "syncEffetsCombat : relève numérotée, p_suivi");
  vrai(/_veilleManque\(r\.error\) && typeof _evSuiviActif/.test(V), "veille : repli sans p_suivi si le serveur est en v338");

  // ---------- (5) le SQL ----------
  if(SQL){
    const sql = fs.readFileSync(SQL, "utf8");
    for(const f of ["consommer_evenements(p_suivi boolean", "veille(p_faction text DEFAULT NULL::text, p_empreinte text DEFAULT NULL::text, p_suivi boolean", "dons_pa_recevoir()", "consommer_dons_pa()"])
      vrai(sql.includes("FUNCTION public." + f), "SQL : fonction absente — " + f);
    for(const g of ["consommer_evenements(boolean)", "veille(text, text, boolean)", "dons_pa_recevoir()"])
      vrai(sql.includes("grant execute on function public." + g + " to authenticated") && sql.includes("revoke all on function public." + g + " from public, anon"), "SQL : droits — " + g);
    vrai(/revoke all on function public\._ids_lus\(jsonb\) from public, anon, authenticated/.test(sql), "SQL : _ids_lus interne");
    // (6) refus ajoutés : chaque 'err' des fonctions neuves est générique
    const neuves = sql.slice(sql.indexOf("FUNCTION public.dons_pa_recevoir"), sql.indexOf("FUNCTION public.consommer_dons_pa()"));
    const errs = [...neuves.matchAll(/'err',\s*'([a-z_]+)'/g)].map(x => x[1]).filter(e => e !== "non_connecte");
    vrai(errs.length === 0, "refus ajoutés sans texte : " + errs.join(", "));
  }
  // ---------- (7) version ----------
  const idx = lire("index.html");
  vrai(!/\?v=452/.test(idx) && (idx.match(/\?v=453/g) || []).length >= 70, "index.html : ?v=453 partout");
  vrai(lire("version.txt").trim() === "453", "version.txt = 453");

  console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `Banc v3.50 : ${ok} vérifications, tout est bon.`);
  process.exit(pb ? 1 : 0);
})().catch(e => { console.log("✗ banc cassé : " + e.stack); process.exit(1); });
