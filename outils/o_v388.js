// ⚠ PÉRIMÉ en partie (v3.89 : ?v=492). Voir o_v389.js.
// Banc v3.88 (K389) — « Ranger à la maison » dans la fenêtre d'un objet du sac (maquette A). Lance le scénario « maisonsac ».
// Usage : NODE_PATH=…/jsdom node outils/o_v388.js <racine du jeu>
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=4[0-8]\d\b|\?v=490\b/.test(idx) && (idx.match(/\?v=491/g) || []).length >= 70 && lire("version.txt").trim() === "491", "?v=491 partout, version.txt = 491");
vrai(/rangerServeur\(id, n, "coffre", "sac"\)/.test(lire("js/menu-objet.js")), "menu-objet.js : le rangement passe par ranger (serveur), du sac au coffre");
let r = null;
try { r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "maisonsac"], { encoding:"utf8", env:process.env, timeout:120000 })); }
catch(e){ vrai(false, "scénario maisonsac : " + (e.stdout || e.message).slice(0, 200)); }
if(r){
  vrai(r.ici && r.ici.titre === "🏠 Ranger à la maison — 7 places libres sur 10" && !r.ici.off && r.ici.ordre === "vendre>MAISON>ranger-maison>brader", "chez soi : titre avec les places, entre « Vendre » et « Brader »");
  vrai(r.apres_tout === "5" && JSON.stringify(r.appels) === '[["fab_munitions_cinetiques",5,"coffre","sac"]]' && r.sac_apres === 0 && r.coffre_apres === 5 && /×5 rangé à la maison\./.test(r.journal || ""), "« Tout (5) » puis Ranger : 5 vont au coffre, une ligne au journal");
  vrai(r.peu && r.peu.tout === "Tout (2)", "« Tout » se limite aux places libres");
  vrai(r.pleine_agrandir && r.pleine_agrandir.off && r.pleine_agrandir.note === "Agrandis ta maison pour y ranger davantage." && /pleine \(10\/10\)/.test(r.pleine_agrandir.titre), "pleine et agrandissable : la phrase");
  vrai(r.pleine_max && r.pleine_max.off && r.pleine_max.note === null, "pleine au dernier palier : aucune phrase (choix de l'autrice)");
  vrai(r.loin && r.loin.off && r.loin.note === "Ta maison est dans ta faction : rejoins-la pour y ranger." && r.loin.bouton === null, "hors de chez soi : grisé, « … dans ta faction »");
  vrai(r.un && r.un.bouton === "Ranger à la maison" && r.un.tout === null, "un seul exemplaire : un bouton, sans quantité");
  vrai(r.sans_maison === null, "pas de maison : pas de bloc");
}
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
