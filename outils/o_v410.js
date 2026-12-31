// ⚠ PÉRIMÉ en partie depuis la v4.11 (o_v411.js) : la version attendue.
// Banc v4.10 (K422) — la Combinaison pressurisée se porte, l'O₂ à bord s'arrête à 40 (v367).
// Usage : NODE_PATH=…/jsdom node outils/o_v410.js <racine du jeu> [chemin de v367_combinaison_oxygene.sql]
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".", SQL = process.argv[3], lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++), egal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const idx = lire("index.html");
vrai(!/\?v=(4\d\d|50\d|51[0-2])\b/.test(idx) && (idx.match(/\?v=513/g) || []).length >= 73 && lire("version.txt").trim() === "513", "?v=513 partout");
const r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "v410s"], { encoding:"utf8", env:process.env, timeout:120000, maxBuffer:1e8 }));
vrai(egal(r.nu, { braise:[12,21,24,8], suaire:[8,18,20,29,21], ancolie:[23,29,31] }), "prix du pas sans Combinaison (relevés au serveur, _deplacement_sol_cout)");
vrai(egal(r.combi, { braise:[9,16,18,6], suaire:[6,14,15,22,16], ancolie:[17,22,23] }) && egal(r.combi_apt, { braise:[7,14,16,5], suaire:[5,11,13,19,14], ancolie:[15,19,20] }), "prix du pas avec la Combinaison (et deux aptitudes)");
const pire = Object.values(r.nu).flat(); vrai(pire.every(c => 40 - c + 25 > c), "une seule Recharge suffit toujours pour revenir");
vrai(Object.values(r.combi.braise).every(c => 40 - c > c), "La Braise : la Combinaison suffit partout");
vrai(40 - r.combi.ancolie[0] > r.combi.ancolie[0] && 40 - r.nu.ancolie[0] <= r.nu.ancolie[0], "le lac gelé : une Recharge, ou la Combinaison");
vrai(r.objet[0] === "torse" && r.objet[1] === "−25 % d'O₂ en déplacement" && r.objet[2] === 1 && r.objet[3] === 0 && r.objet[4] === "armures" && r.objet[5] === "Torse", "se porte à la place du plastron, ne protège pas, sans niveau");
vrai(egal(r.recettes, [1, 1, true, 3544]), "Villa, Palace, Cargo et son prix");
vrai(r.averti && /il te restera 16 d'O₂, et il en faut 24 pour revenir au vaisseau/.test(r.averti[1]) && /sans être bien préparé/.test(r.averti[1]), "avertissement de non-retour");
vrai(/remonte à 40/.test(r.bord[0]) && !/remonte/.test(r.bord80[0]) && /remonte à 40/.test(r.station[0]) && /O₂ à bord : 40 au plus/.test(r.ligne), "à bord et à la station : ce que l'air a fait est dit, sans mentir");
vrai(r.phrases.slice(0, 2).concat(r.phrases[3]).every(p => /40/.test(p) && /Prépare-toi bien/.test(p)) && !/standard/.test(r.phrases[2]) && !/te coûte le double/.test(lire("js/quetes-data.js")), "textes d'arrivée et réplique de la Q8");
if(SQL){ const s = fs.readFileSync(SQL, "utf8");
  vrai(/"braise":\{"w":2400,"h":1600,"o2":1\.5/.test(s) && /"ancolie":\{"w":2400,"h":1600,"o2":2\.5/.test(s) && /0\.75::float8/.test(s) && /else 40 end/.test(s), "SQL : mêmes nombres que le jeu"); }
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
