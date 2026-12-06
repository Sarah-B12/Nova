// ⚠ PÉRIMÉ en partie par la v3.57 : il attend ?v=459 (le jeu est en ?v=460) ; le reste vaut toujours.
// Banc v3.56 (plus de récit d'expédition : le compte rendu redevient le bilan seul ; le nom des factions reste accordé)
// — lancé par l'assistant. Usage : node outils/o_v356.js <racine du jeu>
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const entre = (src, a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i + 1); if(i < 0 || j < 0) throw new Error("introuvable : " + a); return src.slice(i, j); };
const idx = lire("index.html"), G = lire("js/gouvernement.js");
vrai(!fs.existsSync(path.join(RAC, "js/recits.js")) && !/recits\.js/.test(idx), "recits.js retiré (fichier et chargement)");
vrai(!/recitExpedition|RECITS_/.test(G), "gouvernement.js n'appelle plus de récit");
// le journal, en faisant tourner le vrai code
const ctx = { console, lignes: [] }; vm.createContext(ctx);
const sansConst = s => s.replace(/^const /gm, "var ");
vm.runInContext(sansConst(lire("js/config.js")), ctx);
vm.runInContext('var OBJECTIFS=[{id:"pillage",nom:"Pillage"},{id:"raid",nom:"Raid éclair"}];', ctx);
vm.runInContext(entre(G, "function _sansPicto(", "\n/* v1.").split("\n")[0], ctx);
vm.runInContext(sansConst(entre(G, "const _BATAILLE_MOTIFS", "/* v3.37 (K333 A")), ctx);
vm.runInContext(sansConst(entre(G, "function _tonServeur(", "      /* ⚠ v3.50 (K370 A) — le serveur ne les efface plus")) + "}\n}", ctx);
vm.runInContext(`var _ANNONCE_MOTIFS = []; function journal(t, ton, onglet){ lignes.push({ t, ton, onglet }); }`, ctx);
vm.runInContext(`_evenementsAppliquerFond([
  { num:1, cat:"combat", texte:"{fac:nomades} a tenté un {obj:raid} contre notre faction — attaque repoussée ! Tu défendais : +22 XP." },
  { num:2, cat:"combat", texte:"{obj:pillage} contre {fac:toundra} : succès ! Ta part du butin : 2284 ₡. +22 XP." },
  { num:3, cat:"combat", texte:"Attaque du Protocole REPOUSSÉE ! Notre défense a tenu. Tu défendais : +10 XP." }])`, ctx);
const [a, b, c] = ctx.lignes;
vrai(a && a.t === "Les Nomades ont tenté un raid éclair contre notre faction — attaque repoussée ! Tu défendais : +22 XP." && a.onglet === "faction", "défense : bilan seul, accordé, onglet Faction — " + (a && a.t));
vrai(b && b.t === "Pillage contre la Toundra : succès ! Ta part du butin : 2284 ₡. +22 XP." && b.onglet === "faction", "attaque : bilan seul, accordé — " + (b && b.t));
vrai(c && c.t === "Attaque du Protocole REPOUSSÉE ! Notre défense a tenu. Tu défendais : +10 XP." && c.onglet === "faction", "Protocole : bilan seul — " + (c && c.t));
vrai(!/\?v=45[0-8]\b/.test(idx) && (idx.match(/\?v=459/g) || []).length >= 70 && lire("version.txt").trim() === "459", "?v=459 partout, version.txt = 459");
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `Banc v3.56 : ${ok} vérifications, tout est bon.`);
process.exit(pb ? 1 : 0);
