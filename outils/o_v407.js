// ⚠ PÉRIMÉ en partie (v4.08 : ?v=511). Voir o_v408.js.
// Banc v4.07 (K418, K419) — l'air des cités et les recharges (v364) ; confirmation de démolir ; cases du bio-dôme au téléphone.
// Usage : NODE_PATH=…/jsdom node outils/o_v407.js <racine du jeu> [chemin de v364_oxygene.sql]
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".", SQL = process.argv[3], lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=(4\d\d|50\d)\b/.test(idx) && (idx.match(/\?v=510/g) || []).length >= 72 && lire("version.txt").trim() === "510", "?v=510 partout, version.txt = 510");
const r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "v407s"], { encoding:"utf8", env:process.env, timeout:120000, maxBuffer:1e8 }));
vrai(r.retard[0] === "Recharge d'oxygène : +25 O₂." && r.retard[1] === 90 && r.retard[2] === 1, "jauge en retard : le gain dit est celui du serveur, 25 et non 72");
vrai(r.ancien[0] === "Recharge d'oxygène : +25 O₂.", "serveur d'avant v364 : comme avant");
vrai(/respires déjà ici/.test(r.air[0]) && r.air[1] === 100 && r.air[2] === 2, "refus « air » : dit, jauge à jour, objet gardé");
vrai(/déjà au maximum/.test(r.plein[0]) && r.plein[2] === 2, "refus « plein » : dit, objet gardé");
vrai(/L'air de la cité remplit/.test(r.arrivee[0]) && r.arrivee[1] === 100 && !/L'air de la cité/.test(r.dehors), "arrivée en cité : 100 tout de suite, et dit");
vrai(r.dome[0] === "Démolir : Bio-dôme" && /200 ₡/.test(r.dome[1]) && /^2 plantes encore dedans, perdues/.test(r.dome[2]) && r.dome[3] === "", "confirmation : nom, prix, pertes ; annulée, rien ne part");
vrai(/^1 animal/.test(r.enclos[2]) && /^320 minerais/.test(r.mine[2]) && r.vide[2] === "", "enclos, mine, bâtiment vide");
const css = lire("css/terrain.css"); vrai(/repeat\(2,minmax\(0,1fr\)\)/.test(css) && /\.struct-case\.plot \{ min-width:0; \}/.test(css), "cases : elles ne débordent plus");
if(SQL){ const s = fs.readFileSync(SQL, "utf8"); vrai(/'err','air'/.test(s) && /'err','plein'/.test(s) && /'gain',v_gain/.test(s) && /'air',v_air/.test(s), "le SQL rend air, plein, gain"); }
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
