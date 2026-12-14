// ⚠ PÉRIMÉ en partie par la v3.81 : il attend ?v=483 (le jeu est en ?v=484) ; le reste vaut toujours.
// Banc v3.80 (le mur se recharge : à l'arrivée de « X a écrit sur ton mur », et à l'ouverture de l'onglet Profil) — lancé par l'assistant.
// Usage : NODE_PATH=…/jsdom node outils/o_v380.js <racine du jeu>   (lance le scénario jsdom « murneuf »)
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
{ const idx = lire("index.html");
  vrai(!/\?v=4[0-7]\d\b|\?v=48[0-2]\b/.test(idx) && (idx.match(/\?v=483/g) || []).length >= 70 && lire("version.txt").trim() === "483", "?v=483 partout, version.txt = 483"); }
let r = null;
try { r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "murneuf"], { encoding: "utf8", env: process.env, timeout: 120000 })); }
catch(e) { ko("scénario murneuf : " + (e.stdout || e.message).slice(0, 200)); }
if(r){
  vrai(r.ouvertureOnglet === 1, "ouvrir l'onglet Profil relit le mur");
  vrai(r.apresEvenement === 1, "« Kobra a écrit sur ton mur » : le mur affiché se relit aussitôt");
  vrai(r.autreEvenement === 0, "un autre événement ne relit pas le mur");
  vrai(r.murCache === 0 && r.retourProfil === 1, "onglet Profil fermé : relu en y revenant");
}
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
