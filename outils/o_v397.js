// ⚠ PÉRIMÉ en partie (v3.98 : ?v=501). Voir o_v398.js.
// Banc v3.97 (K407) — les combats de quête : le total des trois compétences, des niveaux relevés, un écran sans chiffre.
// Usage : NODE_PATH=…/jsdom node outils/o_v397.js <racine du jeu>
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".", lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const banc = s => JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, s], { encoding:"utf8", env:process.env, timeout:120000 }));
const idx = lire("index.html");
vrai(!/\?v=4\d\d\b/.test(idx) && (idx.match(/\?v=500/g) || []).length >= 71 && lire("version.txt").trim() === "500", "?v=500 partout, version.txt = 500");
// Les puissances du jeu = celles du serveur (v356, _quete_epreuves).
const SERVEUR = { "q4:2":65, "q10:1":89, "q11:3":104, "q16:2":120, "q19:2":129, "q27:1":145, "q30:1":151 };
const ep = JSON.parse(banc("quetessrv").epreuves).combats;
vrai(JSON.stringify(ep) === JSON.stringify(SERVEUR), "puissances du jeu = serveur v356 : " + JSON.stringify(ep));
const g = banc("gardiens");
vrai(!g.erreurs.length && Object.entries({ q11:18, q16:22, q19:25, q27:29, q30:31 }).every(([q, n]) => g.gardiens[q].passeMoyen === n), "niveaux visés, armé : 18, 22, 25, 29, 31");
const r = banc("v397s");
vrai(["force", "reparti", "intel"].every(n => r.total[n] === "rude"), "même total = même verdict, quelle que soit la répartition");
vrai(JSON.stringify(r.bords) === JSON.stringify({ dur:"dur", presque:"presque", presque2:"presque", rude:"rude", rude2:"rude", net:"net" }), "les bords : 82, 83, 88, 89, 103, 104");
vrai(Object.values(r.textes).every(t => !/\d/.test(t) && !/Force|Agilité|Intelligence|puissance/.test(t)), "aucun chiffre ni nom de compétence");
vrai(/trop fort pour toi/.test(r.textes.dur) && /s'en faut de peu/.test(r.textes.presque) && /laisseras de la santé/.test(r.textes.rude) && /nettement le dessus/.test(r.textes.net), "les quatre verdicts");
vrai(!/Toutes tes compétences/.test(r.textes.net) && /Toutes tes compétences comptent autant/.test(r.textes.dur), "la phrase d'aide, sauf quand c'est gagné d'avance");
vrai(/faisable/.test(r.avert) && r.avertDur, "l'écran de proposition suit la même règle");
vrai(r.appels === 1 && r.sante === 40 && !r.journalChiffre, "double clic : un seul combat ; la santé vient du serveur");
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
