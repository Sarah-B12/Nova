// ⚠ PÉRIMÉ en partie par la v3.87 : il attend ?v=489 (le jeu est en ?v=490) ; le reste vaut toujours.
// Banc v3.86 — retour d'un joueur : avec le Verger, le bouton disait encore « Récolter (5-9) ». La fourchette suit maintenant
// _recolte_tirer (serveur) : 5-9 ; Verger 7-11 ; Surrégime 8-14 ; les deux 11-17 (la boisson reste secrète).
// Usage : NODE_PATH=…/jsdom node outils/o_v386.js <racine du jeu>
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=4[0-7]\d\b|\?v=48[0-8]\b/.test(idx) && (idx.match(/\?v=489/g) || []).length >= 70 && lire("version.txt").trim() === "489", "?v=489 partout, version.txt = 489");
const t = lire("js/terrain.js");
vrai(!/Récolter \(5-9\)/.test(t) && /btn\(`Récolter \(\$\{rmn\}-\$\{rmx\}\)`/.test(t), "terrain.js : le bouton affiche la fourchette calculée");
let r = null;
try { r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "fourchette"], { encoding:"utf8", env:process.env, timeout:120000 })); }
catch(e){ vrai(false, "scénario fourchette : " + (e.stdout || e.message).slice(0, 200)); }
if(r) vrai(/^Récolter \(7-11\)/.test(r.bouton || ""), `bouton affiché avec le Verger : « ${r.bouton} »`);
if(r) vrai(r.rien === "5-9" && r.verger === "7-11" && r.surregime === "8-14" && r.les_deux === "11-17", `fourchettes : ${JSON.stringify(r)} (attendu 5-9, 7-11, 8-14, 11-17 — comme le serveur)`);
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
