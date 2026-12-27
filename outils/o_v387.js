// ⚠ PÉRIMÉ en partie (v3.98 : Biocarburant 150 ₡). Voir o_v398.js.
// ⚠ PÉRIMÉ en partie par la v3.88 : il attend ?v=490 (le jeu est en ?v=491) ; le reste vaut toujours.
// Banc v3.87 (v348, K386, K387) — l'économie : Biocarburant 280 ₡ partout ; le catalogue du jeu = celui du serveur v348.
// (Patrouilles 100-140 ₡ et sondes 170-380 / 55-125 ₡ : tirées par le serveur seul, essayées sur la copie de la base.)
// Usage : NODE_PATH=…/jsdom node outils/o_v387.js <racine du jeu> [chemin de v348_economie.sql]
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".", SQL = process.argv[3] || "/home/claude/travail/v378/livr/v348_economie.sql";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=4[0-8]\d\b/.test(idx) && (idx.match(/\?v=490/g) || []).length >= 70 && lire("version.txt").trim() === "490", "?v=490 partout, version.txt = 490");
const d = lire("js/data.js");
vrai((d.match(/id:"fab_biocarburant", +nom:"Biocarburant", +prix:280,/g) || []).length === 2 && !/fab_biocarburant", +nom:"Biocarburant", +prix:320/.test(d), "data.js : Biocarburant 280 ₡ (Boutique des cités, comptoir du Perchoir)");
let r = null;
try { r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "boutique"], { encoding:"utf8", env:process.env, timeout:120000 })); }
catch(e){ vrai(false, "scénario boutique : " + (e.stdout || e.message).slice(0, 200)); }
if(r){
  vrai(r.catalogue.cite.fab_biocarburant === 280 && r.catalogue.perchoir.fab_biocarburant === 280 && r.catalogue.nid.fab_biocarburant === 280, "catalogue du jeu : 280 ₡ à la cité, au Perchoir et au Nid");
  if(fs.existsSync(SQL)) vrai(fs.readFileSync(SQL, "utf8").includes(`select '${r.jsonb}'::jsonb`), "le catalogue du serveur (v348) est exactement celui du jeu");
}
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
