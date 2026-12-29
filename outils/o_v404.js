// ⚠ PÉRIMÉ en partie (v4.05 : ?v=508). Voir o_v405.js.
// Banc v4.04 — arène au téléphone : les lignes « Défis reçus » et « Adversaires » passent à la ligne (plus de bouton hors de l'écran). Sans SQL.
// Usage : node outils/o_v404.js <racine du jeu>. L'affichage lui-même a été contrôlé dans Chrome à 320, 390 et 820 px (jsdom ne met pas en page).
const fs = require("fs"), path = require("path");
const RAC = process.argv[2] || ".", lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html"), A = lire("js/arene.js"), C = lire("css/carte.css");
vrai(!/\?v=(4\d\d|50[0-6])\b/.test(idx) && (idx.match(/\?v=507/g) || []).length >= 72 && lire("version.txt").trim() === "507", "?v=507 partout, version.txt = 507");
vrai((A.match(/class="dist-ligne arene-ligne"/g) || []).length === 3 && !/class="dist-ligne" /.test(A), "les trois listes de l'arène ont leur style");
vrai(/\.arene-ligne \{[^}]*flex-wrap:wrap/.test(C) && /\.arene-ligne span \{ white-space:normal/.test(C), "la ligne et son texte peuvent passer à la ligne");
vrai(C.indexOf(".arene-ligne span") > C.indexOf(".dist-ligne span"), "le style de l'arène vient après celui des distances");
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
