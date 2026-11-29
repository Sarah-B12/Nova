// Banc v3.48 (v337, déplacements et espace) — lancé par l'assistant (Node n'est pas chez l'autrice).
// Usage : node outils/o_v348.js <racine du jeu> <v337_deplacements.sql>
// Vérifie : (1) chaque refus AJOUTÉ par v337 (pause, prison, patrouille, perime, vaisseau_sac…) a son texte dans le jeu, là où
// la réponse est lue ; (2) aucun nouveau texte ne porte d'émoji ; (3) le jeu ne tire plus les patrouilles ni leur issue
// (tenterPatrouille, patrouilleNeutraliseeServeur, registreSignaler, Math.random après un hack raté) ; (4) les trois portes
// fermées au joueur ne sont plus appelées (saut_payer, patrouille_neutralisee, registre_patrouille) ; (5) la reprise d'une
// rencontre en attente au démarrage ; (6) la version ?v=451 partout.
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".", SQL = process.argv[3];
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0; const ko = m => { console.log("✗ " + m); pb++; };
const ctx = {}; vm.createContext(ctx);
const extraire = (src, nom) => {
  const i = src.indexOf("const " + nom + " = {"); if(i < 0) return null;
  let j = src.indexOf("{", i), n = 0;
  for(; j < src.length; j++){ if(src[j] === "{") n++; else if(src[j] === "}" && --n === 0) break; }
  return src.slice(i, j + 1) + ";";
};
const fic = { carte:"js/carte.js", braise:"js/braise.js", orbite:"js/orbite.js", vaisseau:"js/vaisseau.js", sonde:"js/sonde.js",
              patr:"js/patrouille.js", actions:"js/actions.js", espion:"js/espionnage.js", boot:"js/bootstrap.js" };
const S = {}; for(const [k, f] of Object.entries(fic)) S[k] = lire(f);
for(const [k, nom] of [["patr","PATROUILLE_REFUS"], ["vaisseau","VAISSEAU_REFUS"], ["vaisseau","COQUE_REFUS"], ["orbite","GRAVIER_REFUS"], ["actions","SOIN_REFUS"]]){
  const b = extraire(S[k], nom); if(!b){ ko("introuvable : " + nom); continue; }
  vm.runInContext(b.replace("const " + nom, "this." + nom), ctx);
}
// Une fonction de refus : le corps entre « function nom( » et la fonction suivante.
const corpsJs = (src, debut) => { const i = src.indexOf(debut); if(i < 0) return ""; const j = src.indexOf("\nfunction ", i + 10), k = src.indexOf("\nasync function ", i + 10);
  const fin = [j, k].filter(x => x > 0).reduce((a, b) => Math.min(a, b), src.length); return src.slice(i, fin); };
const dit = (bloc, e) => new RegExp(`err\\s*===\\s*"${e}"`).test(bloc);
const refusDepl = corpsJs(S.carte, "function _refusDeplacement("), refusEsp = corpsJs(S.orbite, "function _refusEspace(");
const secSol = corpsJs(S.carte, "async function secoursSol("), secOrb = corpsJs(S.orbite, "async function secoursOrbite(");
const plein = S.vaisseau.slice(S.vaisseau.indexOf('"carburant_plein"'), S.vaisseau.indexOf('"carburant_plein"') + 1500);
// Où chaque réponse est lue → comment un refus y est dit.
const SILENCE = "silence";   // refus volontairement muet (secours au démarrage : rien à faire)
const lecteurs = {
  deplacer:          e => dit(refusDepl, e),
  deplacer_sol:      e => dit(refusDepl, e) && S.braise.includes("_refusDeplacement(r)"),
  secours_sol:       e => dit(secSol, e),
  carte_changer:     e => dit(refusEsp, e),
  espace_voler:      e => dit(refusEsp, e),
  carburant_plein:   e => dit(plein, e) || dit(refusEsp, e),
  coque_reparateur:  e => !!ctx.COQUE_REFUS[e],
  coque_reparer_kit: e => !!ctx.COQUE_REFUS[e],
  vaisseau_equiper:  e => !!ctx.VAISSEAU_REFUS[e],
  vaisseau_ranger:   e => !!ctx.VAISSEAU_REFUS[e],
  gravier_miner:     e => !!ctx.GRAVIER_REFUS[e],
  soin_consommer:    e => !!ctx.SOIN_REFUS[e],
  sonde_engager:     e => dit(corpsJs(S.sonde, "async function sondeEngager("), e) || dit(S.sonde, e),
  sonde_victoire:    e => dit(S.sonde, e),
  sonde_brouiller:   e => dit(corpsJs(S.sonde, "async function sondeBrouiller("), e),
  sonde_deriver:     e => dit(corpsJs(S.sonde, "async function sondeDeriver("), e),
  patrouille_agir:   e => !!ctx.PATROUILLE_REFUS[e] || dit(corpsJs(S.patr, "async function _patrouilleAgir("), e),
  secours_orbite:    e => e === "vaisseau_sac" ? dit(secOrb, e) : SILENCE,
  xp_gagner:         e => SILENCE,   // mort / pause : « accorde 0 », rien à dire
};
// Refus ajoutés : ceux du SQL v337 moins ceux de la définition d'avant (le retour les contient).
const sql = fs.readFileSync(SQL, "utf8");
const retour = fs.readFileSync(SQL.replace("v337_deplacements.sql", "v337_retour.sql"), "utf8");
const corps = (txt, f) => { const m = txt.match(new RegExp("FUNCTION public\\." + f + "\\([\\s\\S]*?\\$function\\$;")); return m ? m[0] : ""; };
const errs = c => { const e = new Set([...c.matchAll(/'err',\s*'([a-z_]+)'/g)].map(x => x[1]));
  if(/_voyage_refus\(|_eco_refus\(/.test(c)) ["mort","pause","prison"].forEach(x => e.add(x)); return e; };
const GENERIQUES = new Set(["mort", "non_connecte"]);   // couloir de la mort / session perdue : traités partout
let vus = 0, muets = 0;
for(const [f, lit] of Object.entries(lecteurs)){
  const n = corps(sql, f); if(!n){ ko("fonction absente du SQL : " + f); continue; }
  const avant = errs(corps(retour, f));
  for(const e of errs(n)){
    if(avant.has(e) || GENERIQUES.has(e)) continue;
    vus++; const v = lit(e);
    if(v === SILENCE){ muets++; continue; }
    if(!v) ko(`${f} → « ${e} » (ajouté par v337) sans texte`);
  }
}
// patrouille_agir est neuve : TOUS ses refus doivent être dits
for(const e of errs(corps(sql, "patrouille_agir"))) if(!GENERIQUES.has(e) && e !== "pas_de_patrouille" && !lecteurs.patrouille_agir(e)) ko(`patrouille_agir → « ${e} » sans texte`);
// (2) émojis
const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
for(const nom of ["PATROUILLE_REFUS","VAISSEAU_REFUS","COQUE_REFUS","GRAVIER_REFUS","SOIN_REFUS"])
  for(const [k, v] of Object.entries(ctx[nom] || {})) if(emoji.test(v)) ko(`émoji dans ${nom}.${k}`);
// (3) le jeu ne tire plus les patrouilles
const tout = Object.values(S).join("\n");
for(const m of [/function tenterPatrouille\s*\(/, /tenterPatrouille\(\)/, /patrouilleNeutraliseeServeur\(/, /registreSignaler\(/])
  if(m.test(tout)) ko("le jeu tire ou paie encore les patrouilles : " + m);
if(/Math\.random\(\)\s*<\s*0\.7/.test(S.espion)) ko("espionnage.js tire encore la patrouille d'un hack raté");
if(!/res\.patrouille/.test(S.espion)) ko("espionnage.js ne lit pas `patrouille` (hacker_protocole)");
if(!/r\.patrouille/.test(corpsJs(S.carte, "async function voyager("))) ko("carte.js (voyager) ne lit pas `patrouille`");
if(!/r\.patrouille/.test(S.braise)) ko("braise.js ne lit pas `patrouille`");
if(!/"patrouille_agir"/.test(S.patr) || !/"patrouille_etat"/.test(S.patr)) ko("patrouille.js n'appelle pas patrouille_agir / patrouille_etat");
const rc = corpsJs(S.actions, "function resoudreCombat(").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
if(/agirServeur|gagnerXp|journal\(/.test(rc)) ko("resoudreCombat agit encore (elle doit rester une RÉFÉRENCE)");
// (4) portes fermées
for(const p of ["saut_payer", "patrouille_neutralisee", "registre_patrouille"])
  if(new RegExp(`(rpc|rpcAvecSolde|_espaceRpc|_coqueRpc)\\(\\s*"${p}"`).test(tout)) ko(`le jeu appelle encore ${p} (fermée au joueur)`);
// (5) reprise
if(!/patrouilleReprendre\(\)/.test(S.boot)) ko("bootstrap.js ne reprend pas une patrouille en attente");
// (6) version
const idx = lire("index.html"), ver = lire("version.txt").trim();
if(ver !== "451") ko("version.txt ≠ 451 : " + ver);
if(/\?v=(?!451)\d+/.test(idx)) ko("index.html : une ressource n'est pas en ?v=451");
console.log(pb ? `${pb} problème(s) sur ${vus} refus ajoutés` :
  `✓ ${vus} refus ajoutés par v337 (${muets} muets voulus), tous dits ; aucun émoji ; le jeu ne tire plus les patrouilles ; portes fermées non appelées ; reprise au démarrage ; ?v=451`);
process.exitCode = pb ? 1 : 0;
