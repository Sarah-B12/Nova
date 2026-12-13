// ⚠ PÉRIMÉ en partie par la v3.79 : il attend ?v=481 (le jeu est en ?v=482) ; le reste vaut toujours.
// Banc v3.78 (le texte du Registre ne promet plus le butin au-delà de 5 patrouilles) — lancé par l'assistant.
// Usage : node outils/o_v378.js <racine du jeu>
const fs = require("fs"), path = require("path");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
{ const idx = lire("index.html");
  vrai(!/\?v=4[0-7]\d\b|\?v=480\b/.test(idx) && (idx.match(/\?v=481/g) || []).length >= 70 && lire("version.txt").trim() === "481", "?v=481 partout, version.txt = 481"); }
const P = lire("js/patrouille.js");
vrai(!/tu gagnes toujours ton butin/.test(P.replace(/\/\*[\s\S]*?\*\//g, "")), "plus de « tu gagnes toujours ton butin »");
vrai(/Au-delà, le Registre ne compte plus\.<br>Et après 5 patrouilles battues ou piratées dans la journée, les suivantes se méfient : <b>plus de butin<\/b>/.test(P), "le texte explique la méfiance");
vrai(/^const PATR_BUTIN_JOUR = 5\b/m.test(P), "PATR_BUTIN_JOUR = 5 (le chiffre du texte)");
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
