// Banc v3.49 (v338, bar et jeux — 9ᵉ et dernière zone) — lancé par l'assistant (Node n'est pas chez l'autrice).
// Usage : node outils/o_v349.js <racine du jeu> <v338_bar.sql>
// Vérifie : (1) chaque refus AJOUTÉ par v338 (pause, pas_sur_place, hors_carte, perime, pas_au_perchoir…) a son texte là où la
// réponse est lue ; (2) aucun nouveau texte ne porte d'émoji ; (3) le jeu ne décompte plus les balles (K363 A : consommerMunitions
// disparue, munEntamees dans CLES_SERVEUR, relu par chargerMunitions, réponses du serveur appliquées) ; (4) munitions_lire est
// appelée, les portes fermées ne le sont pas, ni bar_boissons ni le rapport des duels ne sont lus en direct ; (5) plus de « bars
// de Silène » ; (6) la version ?v=452 partout.
// ⚠ Bancs périmés par v338 : aucun ancien banc ne testait le décompte des balles côté jeu.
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
const S = { bar: lire("js/bar.js"), arene: lire("js/arene.js"), patr: lire("js/patrouille.js"), quetes: lire("js/quetes.js"),
            equip: lire("js/equipement.js"), serveur: lire("js/serveur.js"), terrain: lire("js/terrain-serveur.js"), actions: lire("js/actions.js") };
for(const [k, nom] of [["bar","RESERVES_ERREURS"], ["arene","ARENE_ERREURS"], ["patr","PATROUILLE_REFUS"]]){
  const b = extraire(S[k], nom); if(!b){ ko("introuvable : " + nom); continue; }
  vm.runInContext(b.replace("const " + nom, "this." + nom), ctx);
}
// _barRefus : les refus communs du bar
const iR = S.bar.indexOf("function _barRefus("); if(iR < 0) ko("bar.js : _barRefus absente");
const blocR = S.bar.slice(iR, S.bar.indexOf("\n}", iR));
const BAR_REFUS = new Set([...blocR.matchAll(/([a-z_]+):"/g)].map(x => x[1]));
const corpsJs = (src, debut) => { const i = src.indexOf(debut); if(i < 0) return ""; const j = src.indexOf("\nfunction ", i + 10), k = src.indexOf("\nasync function ", i + 10);
  const fin = [j, k].filter(x => x > 0).reduce((a, b) => Math.min(a, b), src.length); return src.slice(i, fin); };
const apresRpc = (src, f, n = 1400) => { const i = src.indexOf(`rpc("${f}"`); return i < 0 ? "" : src.slice(i, i + n); };
const dit = (bloc, e) => new RegExp(`(e|er|err)\\s*===\\s*"${e}"`).test(bloc) || (/_barRefus\(/.test(bloc) && BAR_REFUS.has(e));
const bon = corpsJs(S.bar, "function _bonErreur("), q4 = corpsJs(S.bar, "function _q4Erreur(");
const lecteurs = {
  jeu_des:           e => dit(apresRpc(S.bar, "jeu_des"), e),
  cuve_ouvrir:       e => dit(apresRpc(S.bar, "cuve_ouvrir"), e),
  cuve_tirer:        e => dit(apresRpc(S.bar, "cuve_tirer", 300), e),
  cuve_encaisser:    e => dit(apresRpc(S.bar, "cuve_encaisser", 300), e),
  bonneteau_ouvrir:  e => dit(bon, e),
  bonneteau_choisir: e => dit(apresRpc(S.bar, "bonneteau_choisir", 400), e),
  quatre_ouvrir:     e => dit(q4, e),
  quatre_jouer:      e => dit(q4, e) && /_q4Erreur\(r\)/.test(apresRpc(S.bar, "quatre_jouer", 400)),
  boire:             e => dit(apresRpc(S.bar, "boire"), e),
  reserves_acheter:  e => !!ctx.RESERVES_ERREURS[e],
  reserves_manger:   e => !!ctx.RESERVES_ERREURS[e],
  arene_defier:      e => !!ctx.ARENE_ERREURS[e],
  patrouille_agir:   e => !!ctx.PATROUILLE_REFUS[e],
};
const sql = fs.readFileSync(SQL, "utf8");
const retour = fs.readFileSync(SQL.replace("v338_bar.sql", "v338_retour.sql"), "utf8");
const corps = (txt, f) => { const m = txt.match(new RegExp("FUNCTION public\\." + f + "\\([\\s\\S]*?\\$function\\$;")); return m ? m[0] : ""; };
const errs = c => { const e = new Set([...c.matchAll(/'err',\s*'([a-z_]+)'/g)].map(x => x[1]));
  if(/_voyage_refus\(|_eco_refus\(/.test(c)) ["mort","pause","prison"].forEach(x => e.add(x)); return e; };
const GENERIQUES = new Set(["non_connecte"]);
let vus = 0;
for(const [f, lit] of Object.entries(lecteurs)){
  const n = corps(sql, f); if(!n){ ko("fonction absente du SQL : " + f); continue; }
  const avant = errs(corps(retour, f));
  for(const e of errs(n)){
    if(avant.has(e) || GENERIQUES.has(e)) continue;
    vus++; if(!lit(e)) ko(`${f} → « ${e} » (ajouté par v338) sans texte`);
  }
}
// (2) émojis
const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
for(const nom of ["RESERVES_ERREURS","ARENE_ERREURS"]) for(const [k, v] of Object.entries(ctx[nom] || {})) if(emoji.test(v)) ko(`émoji dans ${nom}.${k}`);
if(emoji.test(blocR)) ko("émoji dans _barRefus");
// (3) K363 A
const tout = Object.values(S).join("\n") + lire("index.html");
if(/consommerMunitions/.test(tout)) ko("le jeu décompte encore les balles (consommerMunitions)");
if(/motif\s*:\s*"munitions"/.test(tout)) ko("le jeu retire encore un chargeur lui-même (motif munitions)");
if(!/"munEntamees"\s*\]/.test(S.serveur.slice(S.serveur.indexOf("const CLES_SERVEUR"), S.serveur.indexOf("const CLES_SERVEUR") + 9000))) ko("munEntamees n'est pas dans CLES_SERVEUR");
if(!/chargerMunitions\(\)/.test(S.terrain)) ko("terrain-serveur.js ne relit pas les munitions (chargerMunitions)");
if(!/appliquerMunitions\(d\.munitions\)/.test(S.patr)) ko("patrouille.js n'applique pas la réponse munitions");
if(!/appliquerMunitions\(r\.munitions\)/.test(S.quetes)) ko("quetes.js n'applique pas la réponse munitions");
for(const k of ["'munitions',v_mun"]) if(!corps(sql, "patrouille_agir").includes(k) || !corps(sql, "quete_combat").includes(k)) ko("patrouille_agir / quete_combat ne renvoient pas munitions");
// (4) appels
if(!/rpc\("munitions_lire"\)/.test(S.equip)) ko("munitions_lire n'est pas appelée");
for(const p of ["boisson_purge","jeu_bonneteau","bar_jeu_blocage","boisson_mods","_munitions_consommer","_bar_station"])
  if(new RegExp(`rpc\\(\\s*"${p}"`).test(tout)) ko(`le jeu appelle ${p} (fermée au joueur)`);
const jsTous = fs.readdirSync(path.join(RAC, "js")).filter(f => f.endsWith(".js")).map(f => lire("js/" + f)).join("\n");
if(/from\("bar_boissons"\)/.test(jsTous)) ko("le jeu lit bar_boissons en direct (fermée, K366 A)");
for(const m of jsTous.matchAll(/from\("arene_defis"\)\.select\("([^"]*)"/g)) if(!/^(id|statut|defie|challenger|cree_le|repondu_le|,|\s)+$/.test(m[1])) ko("arene_defis lue avec des colonnes cachées : " + m[1]);
// (5) textes
if(/bars de Silène/.test(S.bar)) ko("bar.js parle encore des « bars de Silène »");
// (6) version
const idx = lire("index.html"), ver = lire("version.txt").trim();
if(ver !== "452") ko("version.txt ≠ 452 : " + ver);
if(/\?v=(?!452)\d+/.test(idx)) ko("index.html : une ressource n'est pas en ?v=452");
console.log(pb ? `${pb} problème(s) sur ${vus} refus ajoutés` :
  `✓ ${vus} refus ajoutés par v338, tous dits ; aucun émoji ; le jeu ne décompte plus les balles ; munitions_lire appelée, portes fermées non appelées ; ni bar_boissons ni rapport lus en direct ; ?v=452`);
process.exitCode = pb ? 1 : 0;
