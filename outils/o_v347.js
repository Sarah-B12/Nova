// Banc v3.47 (v335, terrain, maison et atelier) — lancé par l'assistant (Node n'est pas chez l'autrice).
// Usage : node outils/o_v347.js <racine du jeu> <v335_terrain.sql>
// Vérifie : (1) chaque refus que les fonctions réécrites ou nouvelles peuvent renvoyer a son texte dans le jeu ;
// (2) aucun nouveau texte ne porte d'émoji ; (3) le jeu ne tire plus rien lui-même (mine, récolte, tonte, drones) ;
// (4) la formation est au serveur : CLES_SERVEUR, ni poussée ni écrite par le jeu, relue au chargement du terrain.
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".", SQL = process.argv[3];
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
const ctx = {}; vm.createContext(ctx);
const extraire = (src, nom) => {
  const i = src.indexOf("const " + nom + " = {"); if(i < 0) return null;
  let j = src.indexOf("{", i), n = 0;
  for(; j < src.length; j++){ if(src[j] === "{") n++; else if(src[j] === "}" && --n === 0) break; }
  return src.slice(i, j + 1) + ";";
};
const ts = lire("js/terrain-serveur.js"), fo = lire("js/formations.js"), te = lire("js/terrain.js"), dr = lire("js/drones.js"),
      sv = lire("js/serveur.js"), inv = lire("js/inventaire.js"), deb = lire("js/debris.js"), integ = lire("js/integrite.js");
let pb = 0; const ko = m => { console.log("✗ " + m); pb++; };
for(const [src, nom] of [[ts, "TERRAIN_REFUS"], [fo, "FAB_REFUS"], [fo, "FORMATION_REFUS"]]){
  const bloc = extraire(src, nom); if(!bloc){ ko("introuvable : " + nom); continue; }
  vm.runInContext(bloc.replace("const " + nom, "this." + nom), ctx);
}
// _terrainRefus traite à part :
const GENERIQUES = new Set(["energie", "prison", "sac_plein", "manque", "credits", "niveau", "mort", "non_connecte"]);
const sql = fs.readFileSync(SQL, "utf8");
const corps = f => { const m = sql.match(new RegExp("FUNCTION public\\." + f + "\\([\\s\\S]*?\\$function\\$;")); return m ? m[0] : null; };
const errs = f => { const c = corps(f); if(!c) return null;
  const e = new Set([...c.matchAll(/'err',\s*'([a-z_]+)'/g)].map(x => x[1]));
  if(/_terrain_refus\(/.test(c)) ["acces","loin","mort","prison","pause"].forEach(x => e.add(x));
  if(/_maison_refus_acteur\(/.test(c)) ["acces","loin","mort","prison","pause"].forEach(x => e.add(x));
  if(/_terrain_chez_soi\(/.test(c)) e.add("chez_soi");
  if(/_terrain_perime\(/.test(c)) e.add("perime");
  if(/_eco_refus\(/.test(c)) ["mort","pause","prison"].forEach(x => e.add(x));
  return e; };
const T = { };
for(const f of ["terrain_miner","terrain_recolter","terrain_tondre","terrain_planter","terrain_elever","terrain_nourrir","terrain_poser_mousse",
                "drone_poser","drone_assigner","drone_retirer","maison_placer","maison_demolir","maison_agrandir","maison_deposer","maison_travailler"]) T[f] = ctx.TERRAIN_REFUS;
T.atelier_fabriquer = Object.assign({}, ctx.TERRAIN_REFUS, ctx.FAB_REFUS);
T.formation_commencer = Object.assign({}, ctx.TERRAIN_REFUS, ctx.FORMATION_REFUS);
T.formation_abandonner = Object.assign({}, ctx.TERRAIN_REFUS, ctx.FORMATION_REFUS);
T.reparer_structure = Object.assign({ energie:1, manque:1, intacte:1, chez_soi:1 }, ctx.TERRAIN_REFUS);   // integrite.js, puis _terrainRefus
let vus = 0;
for(const [f, textes] of Object.entries(T)){
  const e = errs(f); if(!e){ ko("fonction absente du SQL : " + f); continue; }
  for(const x of e){ vus++; if(!textes[x] && !GENERIQUES.has(x)) ko(`${f} → « ${x} » sans texte`); }
}
// ranger (inventaire.js) et débris (debris.js) : les refus ajoutés
for(const x of ["coffre_loin","pause","prison","mort"]) if(!inv.includes(`err === "${x}"`)) ko(`ranger → « ${x} » sans texte`);
if(!deb.includes(`err === "pause"`)) ko("debris_fouiller → « pause » sans texte");
if(!integ.includes("_terrainRefus(data)")) ko("reparer_structure : les autres refus ne passent pas par _terrainRefus");
if(ctx.FORMATION_REFUS && ctx.FORMATION_REFUS.deja === ctx.TERRAIN_REFUS.deja) ko("FORMATION_REFUS.deja reprend le texte du terrain");
// émojis
const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
for(const [nom, o] of Object.entries({ TERRAIN_REFUS: ctx.TERRAIN_REFUS, FAB_REFUS: ctx.FAB_REFUS, FORMATION_REFUS: ctx.FORMATION_REFUS }))
  for(const [k, v] of Object.entries(o || {})) if(emoji.test(v)) ko(`émoji dans ${nom}.${k}`);
// (3) plus de tirage dans le jeu
for(const motif of ["aptGivriteForcee()", "aptVeineCristal()", "tirerMatiere(0, aptMoinsCendrite())", "alea(rr.min,rr.max)", "alea(2,3)+aptTonteBonus()"])
  if(te.includes(motif)) ko("terrain.js tire encore : " + motif);
if(dr.includes("_dronesTirages")) ko("drones.js tire encore (_dronesTirages)");
if(!dr.includes("data.gele")) ko("drones.js ne connaît pas la pause (gele)");
// (4) la formation
const cles = sv.slice(sv.indexOf("const CLES_SERVEUR = ["), sv.indexOf("];", sv.indexOf("const CLES_SERVEUR = [")));
if(!/"formation"/.test(cles)) ko("« formation » absente de CLES_SERVEUR");
if(/^\s*formation:\s*_nomFormation\(\)/m.test(sv)) ko("la sauvegarde pousse encore la formation");
if(/etat\.formation\s*=\s*\{\s*cle/.test(fo)) ko("formations.js écrit encore la formation lui-même");
if(/f\.points\s*\+=/.test(fo)) ko("formations.js compte encore les points");
if(!/chargerFormation\(\)/.test(ts)) ko("chargerTerrain ne relit pas la formation");
for(const r of ["formation_lire","formation_commencer","formation_abandonner"]) if(!fo.includes(`"${r}"`)) ko("formations.js n'appelle pas " + r);
console.log(pb ? `${pb} problème(s) sur ${vus} refus` : `✓ ${vus} refus, tous avec leur texte ; aucun émoji ; le jeu ne tire plus rien ; la formation est au serveur`);
process.exitCode = pb ? 1 : 0;
