// ⚠ PÉRIMÉ en partie (v4.03 : ?v=506). Voir o_v403.js.
// Banc v4.02 (K414) — le secours quand on ne peut plus rejoindre le comptoir (v361) ; la descente sur une planète garde de quoi rentrer.
// Usage : NODE_PATH=…/jsdom node outils/o_v402.js <racine du jeu> [chemin de v361_secours_loin.sql]
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".", SQL = process.argv[3], lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=(4\d\d|50[0-4])\b/.test(idx) && (idx.match(/\?v=505/g) || []).length >= 72 && lire("version.txt").trim() === "505", "?v=505 partout, version.txt = 505");
const r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "v402s"], { encoding:"utf8", env:process.env, timeout:120000 }));
vrai(r.refus.paye === 0 && /rejoindre le Perchoir coûte 21 L.*Il te manque 1 L/.test(r.refus.texte), "descente refusée s'il manque 1 L pour rentrer au Perchoir");
vrai(r.accord.paye === 1, "descente acceptée avec juste de quoi rentrer");
vrai(r.tropLoin[0] === true && r.tropLoin[1] === false, "à court loin du Perchoir, avec des crédits : reconnu");
vrai(r.secours.ok && r.secours.auPerchoir && r.secours.secteur === "ecart" && /remorque\. −200 ₡/.test(r.secours.texte), "remorqué au Perchoir, 200 ₡, dit au joueur");
vrai(r.volRefuse.appels.join() === "secours_orbite" && r.volRefuse.auPerchoir, "un vol refusé appelle le secours");
vrai(r.peutRentrer === false && !r.volLoin.appels.length && /calculateur de bord refuse/.test(r.volLoin.texte), "qui peut rejoindre le Perchoir n'est pas remorqué");
vrai(r.pauvre[0] === true, "pas de quoi payer le remorquage et le plein : ramené chez soi");
vrai(!r.auComptoir[0] && !r.auComptoir[1], "au comptoir, avec de quoi acheter : rien");
vrai(r.mobile[0] === false && r.mobile[1] === true, "Boutique mobile : seulement si elle vend ce carburant");
vrai(r.ceres[0] && r.ceresAuNid && /rejoindre le Nid/.test(r.ceresTexte) && !/cargo/.test(r.ceresTexte), "Cérès : au Nid, sans cargo");
vrai(/await secoursOrbite\(\);   \/\/ v4\.02/.test(lire("js/braise.js")), "après un décollage de La Braise ou du Suaire, le secours est vérifié");
if(SQL){ const s = fs.readFileSync(SQL, "utf8"); vrai(/'cas','loin'/.test(s) && /cas->>'cas' = 'loin'/.test(s), "la migration connaît le cas « loin »"); }
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
