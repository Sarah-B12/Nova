// ⚠ PÉRIMÉ en partie (v3.96 : ?v=499). Voir o_v396.js.
// Banc v3.95 (K405) — à sec sur La Braise / Le Suaire / Ancolie : « Décoller » demande le secours (le serveur, cas
// « sec », rapatrie sur Silène) au lieu de répéter « pas assez de carburant ». Scénario « v395s ».
// Usage : NODE_PATH=…/jsdom node outils/o_v395.js <racine du jeu>
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=4[0-8]\d\b|\?v=49[0-7]\b/.test(idx) && (idx.match(/\?v=498/g) || []).length >= 70 && lire("version.txt").trim() === "498", "?v=498 partout, version.txt = 498");
let r = null;
try { r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "v395s"], { encoding:"utf8", env:process.env, timeout:120000 })); }
catch(e){ vrai(false, "scénario v395s : " + (e.stdout || e.message).slice(0, 200)); }
if(r){
  vrai(r.litres === 8 && r.sansRetour === true, "2 L pour une remontée de 8 L : à sec");
  vrai(r.secours_a_sec === 1 && r.paye_a_sec === 0, "à sec : Décoller demande le secours");
  vrai(r.sansRetour_plein === false && r.secours_plein === 0 && r.paye_plein === 1, "assez de carburant : on décolle normalement");
}
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
