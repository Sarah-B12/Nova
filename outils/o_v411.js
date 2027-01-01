// ⚠ PÉRIMÉ en partie (v4.12) : voir o_v412.js.
// Banc v4.11 (K423) — une page, un appel ; la sauvegarde ne part que pour quelque chose (v368).
// Usage : NODE_PATH=…/jsdom node outils/o_v411.js <racine du jeu> [chemin de v368_une_page_un_appel.sql]
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".", SQL = process.argv[3], lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++), egal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const idx = lire("index.html");
vrai(!/\?v=(4\d\d|50\d|51[0-3])\b/.test(idx) && (idx.match(/\?v=514/g) || []).length >= 73 && lire("version.txt").trim() === "514", "?v=514 partout");
const L = lire("js/serveur.js").match(/LOT_FONCTIONS = new Set\(`([^`]+)`/)[1].trim().split(/\s+/);
vrai(L.length === new Set(L).size && !L.some(f => /sauver|agir|acheter|crediter|admin_|vendre|deplacer|poste_(envoyer|recuperer)/.test(f)), "le lot : des lectures, sans doublon");
if(SQL){ const cfg = JSON.parse(fs.readFileSync(SQL, "utf8").match(/cfg constant jsonb := '(\{[\s\S]*?\})'/)[1]); vrai(Object.keys(cfg).sort().join() === [...L].sort().join(), "le lot : même liste au jeu et au serveur"); }
const r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "v411s"], { encoding:"utf8", env:process.env, timeout:180000, maxBuffer:1e8 }));
vrai(r.memes.length === 9 && !r.differents.length, "neuf pages : l'écran est le même qu'avec les lectures d'avant " + JSON.stringify(r.differents));
vrai(r.montre.every(Boolean) && r.inchange, "les pages montrent bien leur contenu ; « rien n'a changé » redonne le même écran");
vrai(r.repli.split(",").length === 9, "sans la v368, chaque page revient aux lectures d'avant");
const n = k => r.appels[k][1]; vrai(["messages", "poste", "mur", "gouvernement", "centre", "atouts"].every(k => n(k) === 1) && n("profil") === 3 && n("amis") === 2 && n("marche") === 3, "appels par page");
const s = r.sauve; vrai(s.rien === 0 && s.quitter_rien === 0, "sauvegarde : rien de neuf (énergie et position comprises), rien ne part");
vrai(s.journal_ecart === 1 && s.journal_a_3s === 0 && s.journal_a_10s === 1 && s.plafond_20s === 1, "sauvegarde : le journal seul attend 10 s, 20 au plus");
vrai(s.quete_ecart === 2 && s.quete === 1 && s.melange === 1 && s.quitter === 1, "sauvegarde : une quête part en 2,5 s, quitter la page tout de suite");
vrai(s.echec_ecart === 2 && egal(s.apres_echec, [1, 0]) && s.cinq_min === 1 && egal(s.credits, [1, 0]), "sauvegarde : un échec est refait ; une toutes les 5 min ; les crédits n'attendent pas");
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
