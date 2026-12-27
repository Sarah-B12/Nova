// ⚠ PÉRIMÉ en partie (v3.99 : ?v=502). Voir o_v399.js.
// Banc v3.98 (K408) — le carburant : Biocarburant = 2 Biogel, prix du marché, des comptoirs et du serveur (v357) d'accord entre eux.
// Usage : NODE_PATH=…/jsdom node outils/o_v398.js <racine du jeu>
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".", lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const banc = s => JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, s], { encoding:"utf8", env:process.env, timeout:120000 }));
const idx = lire("index.html");
vrai(!/\?v=(4\d\d|500)\b/.test(idx) && (idx.match(/\?v=501/g) || []).length >= 71 && lire("version.txt").trim() === "501", "?v=501 partout, version.txt = 501");
const rec = JSON.parse(banc("recettes").jsonb);
vrai(JSON.stringify(rec["biotech:60"]) === '{"p":"fab_biocarburant","i":[["fab_biogel",2,0]]}', "Biocarburant = 2 Biogel (= serveur v357)");
vrai(JSON.stringify(rec["biotech:130"].i) === '[["fab_biocarburant",2,0],["fab_cellule_d_energie",1,0]]' && JSON.stringify(rec["biotech:20"].i) === '[["nectine",3,1]]', "raffiné et Biogel : recettes inchangées");
const P = {}; for(const m of lire("js/prix.js").matchAll(/\n  (\w+): \{ min:(\d+), moy:(\d+), max:(\d+) \}/g)) P[m[1]] = m.slice(2).map(Number);
const ATT = { fab_biocarburant:[38,54,97], fab_biocarburant_raffine:[146,208,374], fab_reservoir:[84,120,216], fab_navette_legere:[969,1384,2491], fab_bloc_de_propulsion:[1287,1839,3310], fab_vaisseau_cargo:[2124,3034,5461], fab_biogel:[16,23,41] };
vrai(Object.entries(ATT).every(([k, v]) => JSON.stringify(P[k]) === JSON.stringify(v)), "les six prix changés, le Biogel non");
vrai(/67 objets sur 67 identiques/.test(execFileSync("node", [path.join(__dirname, "o_economie.js"), RAC, "--prix"], { encoding:"utf8" })), "tout le barème suit la règle (o_economie)");
const cat = banc("boutique").catalogue;
vrai([cat.cite, cat.perchoir, cat.nid].every(c => c.fab_biocarburant === 150) && cat.perchoir.fab_biocarburant_raffine === 900 && cat.nid.fab_biocarburant_raffine === 900, "comptoirs : 150 et 900 ₡ (= serveur v357)");
vrai(150 > P.fab_biocarburant[2] && 900 > P.fab_biocarburant_raffine[2], "acheter au comptoir pour revendre au marché : toujours perdant");
vrai(2 * P.fab_biogel[1] + 8 === P.fab_biocarburant[1], "le prix moyen couvre les ingrédients");
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
