// ⚠ PÉRIMÉ en partie par la v3.82 : il attend ?v=484 (le jeu est en ?v=485) ; le reste vaut toujours.
// Banc v3.81 (le temps minimum des parties : une victoire trop rapide attend avant d'être annoncée au serveur) — lancé par l'assistant.
// Usage : NODE_PATH=…/jsdom node outils/o_v381.js <racine du jeu>   (lance le scénario jsdom « tempsmin »)
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
{ const idx = lire("index.html");
  vrai(!/\?v=4[0-7]\d\b|\?v=48[0-3]\b/.test(idx) && (idx.match(/\?v=484/g) || []).length >= 70 && lire("version.txt").trim() === "484", "?v=484 partout, version.txt = 484"); }
// Chaque partie : l'ouverture est notée, la victoire attend au moins le minimum du serveur (+ une marge).
const CAS = [ ["sonde.js", "sonde", 2400, 2], ["espionnage.js", "espion", 3400, 3], ["espionnage.js", "hack", 3400, 3], ["selenite.js", "selenite", 3400, 3],
              ["voler.js", "vol", 4400, 4], ["traque.js", "traque", 15400, 15], ["missions.js", "mission", 3400, 3] ];
for(const [f, cle, ms, mini] of CAS){
  const s = lire("js/" + f);
  vrai(s.includes(`noterEngagement("${cle}")`) && s.includes(`patienterMin("${cle}", ${ms})`) && ms >= mini * 1000 + 300,
    `${f} : « ${cle} » noté puis ${ms} ms au moins (serveur : ${mini} s)`);
}
vrai(/const _MISSION_PARTIE = \["balise_crevasse","balise_message","balise_noeud","casse_poste","infiltration_breche","infiltration_ranger",\s*"satellite_coeur","satellite_sas","satellite_tir"\];/.test(lire("js/missions.js")),
  "missions : les 9 gestes qui exigent une partie (serveur : _jeu_partie)");
let r = null;
try { r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "tempsmin"], { encoding: "utf8", env: process.env, timeout: 120000 })); }
catch(e) { ko("scénario tempsmin : " + (e.stdout || e.message).slice(0, 200)); }
if(r){
  vrai(r.ecart_ms >= 2400, "sonde gagnée d'un coup : annoncée " + r.ecart_ms + " ms après l'ouverture (≥ 2 s)");
  vrai(/Tu récupères 150 ₡/.test(r.journal[0]), "et elle compte : « " + r.journal[0] + " »");
}
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
