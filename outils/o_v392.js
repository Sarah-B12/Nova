// ⚠ PÉRIMÉ en partie (v3.93 : ?v=496). Voir o_v393.js.
// Banc v3.92 (K400, K401) — niveaux requis relevés (même table que le serveur, v352), objets portés le 23/12 gardés
// 30 jours (niveaux_acquis_lire), XP d'atelier inchangée, « Mes ventes » garde sa place. Lance le scénario « v392s ».
// Usage : NODE_PATH=…/jsdom node outils/o_v392.js <racine du jeu>
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=4[0-8]\d\b|\?v=49[0-4]\b/.test(idx) && (idx.match(/\?v=495/g) || []).length >= 70 && lire("version.txt").trim() === "495", "?v=495 partout, version.txt = 495");
vrai(/chargerNiveauxAcquis\(\)/.test(lire("js/serveur.js")), "chargement : niveaux_acquis_lire");
vrai(/c\.scrollTop = _haut/.test(lire("js/marche.js")), "Mes ventes : la place est gardée");
let r = null;
try { r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "v392s"], { encoding:"utf8", env:process.env, timeout:120000 })); }
catch(e){ vrai(false, "scénario v392s : " + (e.stdout || e.message).slice(0, 200)); }
if(r){
  vrai(JSON.stringify(r.niv) === "[10,14,22,22,26,28,30,36,33,40]", "niveaux : 10, 14, 22, 22, 26, 28, 30, 36 ; implants et canon inchangés");
  vrai(r.lame === true && r.ordi === false && r.casque === true && r.expire === false, "objet gardé : compte jusqu'à sa date, pas les autres");
  vrai(r.mentions[0][0] === "Utilisable dès le niveau 22 — le tien compte encore jusqu'au " + r.mentions[0][0].slice(-5) && !r.mentions[0][1] && r.mentions[1][1], "mention : « le tien compte encore jusqu'au … »");
  vrai(JSON.stringify(r.xp) === "[0,0,true]", "XP d'atelier : la règle d'avant (pas pour la lame ni le pistolet à plasma)");
  vrai(JSON.stringify(r.volets) === "[[false,false],[true,true]]" && r.volets_reouvert === false, "Mes ventes : les volets ouverts le restent après un retrait, fermés à la réouverture");
}
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
