// ⚠ PÉRIMÉ en partie par la v3.80 : il attend ?v=482 (le jeu est en ?v=483) ; le reste vaut toujours.
// Banc v3.79 (un solde renvoyé par le serveur n'est plus renvoyé une 2e fois par pousserCredits) — lancé par l'assistant.
// Usage : NODE_PATH=…/jsdom node outils/o_v379.js <racine du jeu>   (lance le scénario jsdom « soldeserveur »)
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const sansCom = t => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
{ const idx = lire("index.html");
  vrai(!/\?v=4[0-7]\d\b|\?v=48[01]\b/.test(idx) && (idx.match(/\?v=482/g) || []).length >= 70 && lire("version.txt").trim() === "482", "?v=482 partout, version.txt = 482"); }
// Nulle part (hors serveur.js) on n'écrit « etat.credits = … » : un solde du serveur passe par appliquerSoldeServeur.
const fautifs = [];
for(const f of fs.readdirSync(path.join(RAC, "js")).filter(f => f.endsWith(".js") && f !== "serveur.js"))
  for(const l of sansCom(lire("js/" + f)).split("\n")) if(/etat\.credits\s*=(?!=)/.test(l)) fautifs.push(f + " : " + l.trim().slice(0, 80));
vrai(fautifs.length === 0, "aucun « etat.credits = » hors serveur.js " + JSON.stringify(fautifs));
let r = null;
try { r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "soldeserveur"], { encoding: "utf8", env: process.env, timeout: 120000 })); }
catch(e) { ko("scénario soldeserveur : " + (e.stdout || e.message).slice(0, 200)); }
if(r){
  vrai(r.reserve.appels.length === 0 && r.reserve.serveur === 950 && r.reserve.local === 950, "réserves : 50 ₡ débités une seule fois " + JSON.stringify(r.reserve));
  vrai(r.quete.appels.length === 0 && r.quete.local === 1070, "choix de quête : +120 ₡ sans « crediter_refuse » " + JSON.stringify(r.quete));
}
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
