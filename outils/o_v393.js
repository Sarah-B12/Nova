// ⚠ PÉRIMÉ en partie (v3.94 : ?v=497). Voir o_v394.js.
// Banc v3.93 (K403) — équiper l'exemplaire CHOISI : la fenêtre d'une main liste chaque exemplaire (plus neuf d'abord,
// avec ses jours) ; la case du sac → menu → Équiper prend ce lot ; le serveur reçoit p_acquis (v354). Scénario « v393s ».
// Usage : NODE_PATH=…/jsdom node outils/o_v393.js <racine du jeu>
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=4[0-8]\d\b|\?v=49[0-5]\b/.test(idx) && (idx.match(/\?v=496/g) || []).length >= 70 && lire("version.txt").trim() === "496", "?v=496 partout, version.txt = 496");
vrai(/args\.p_acquis = new Date\(acquis\)\.toISOString\(\)/.test(lire("js/inventaire.js")), "rangerServeur : p_acquis seulement s'il est donné");
let r = null;
try { r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "v393s"], { encoding:"utf8", env:process.env, timeout:120000 })); }
catch(e){ vrai(false, "scénario v393s : " + (e.stdout || e.message).slice(0, 200)); }
if(r){
  vrai(r.lignes.length === 3 && r.lignes[1][1] === 0.1 && r.lignes[2][1] === 18.5 && /30 jours avant rupture/.test(r.lignes[1][2]) && /12 jours avant rupture/.test(r.lignes[2][2]), "fenêtre : une ligne par exemplaire, le plus neuf d'abord, avec ses jours");
  vrai(JSON.stringify(r.choix) === '[["sac","equipe",null],["equipe","sac",18.5]]', "fenêtre : on range l'ancien, puis on équipe CELUI cliqué (12 j)");
  vrai(r.cases === 2 && r.menu_bouton && JSON.stringify(r.sac_choix) === '[["sac","equipe",null],["equipe","sac",0.1]]', "sac : la case cliquée → Équiper prend cet exemplaire");
  vrai(JSON.stringify(r.sans_lots) === '[["fab_couteau_de_survie",null]]' && JSON.stringify(r.sans_lots_appel) === "[false]", "sans lots (avant la synchro) : une ligne, pas de date envoyée");
}
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
