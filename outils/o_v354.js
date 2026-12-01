// ⚠ PÉRIMÉ en partie par la v3.55 : .gsec a quitté gouvernement.js pour css/composants.css, et le jeu est en ?v=458.
// Banc v3.54 (Stratège › Mercenaires : sans émoji, plafond expliqué ; plus d'air entre les sections) — lancé par l'assistant.
// Usage : node outils/o_v354.js <racine du jeu>
const fs = require("fs"), path = require("path");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const G = lire("js/gouvernement.js");
vrai(!/\$\{cMerc\.ic\}/.test(G), "Mercenaires : plus d'émoji devant le nom du Cercle");
// le texte du plafond, en faisant tourner la même expression que le jeu
const ligne = (cur, mx, rp) => { const prochain = mx < 3 ? ` (${mx + 1} à ${mx === 1 ? 70 : 90})` : "";
  return `${cur} engagé${cur>1?"s":""} sur ${mx} possible${mx>1?"s":""} · réputation ${rp}${prochain}`; };
vrai(G.includes('const prochain = mx < 3 ? ` (${mx + 1} à ${mx === 1 ? 70 : 90})` : "";') && G.includes('${cur} engagé${cur>1?"s":""} sur ${mx} possible${mx>1?"s":""} · réputation ${rp}${prochain}'), "Mercenaires : la ligne du jeu est bien celle testée ici");
vrai(ligne(1, 1, 50) === "1 engagé sur 1 possible · réputation 50 (2 à 70)", ligne(1, 1, 50));
vrai(ligne(0, 2, 75) === "0 engagé sur 2 possibles · réputation 75 (3 à 90)", ligne(0, 2, 75));
vrai(ligne(3, 3, 92) === "3 engagés sur 3 possibles · réputation 92", ligne(3, 3, 92));
vrai(/cMercChez/.test(G) && /<b>Combien<\/b> : 1 à 50 de réputation, 2 à 70, 3 à 90/.test(G) && /parmi le Régent, l'Architecte, le Stratège et l'Ombre/.test(G), "Mercenaires : l'aide dit comment en avoir plus");
vrai(/\.gsec\{[^}]*margin:6px 0 12px;/.test(G) && /\* \+ \.gsec\{ margin-top:36px; \}/.test(G) && /\.ar-class \+ \.ar-class\{ margin-top:30px; \}/.test(G), "sections : 36 px avant un titre (sauf en tête), 12 px après");
const idx = lire("index.html");
vrai(!/\?v=45[0-6]\b/.test(idx) && (idx.match(/\?v=457/g) || []).length >= 70 && lire("version.txt").trim() === "457", "?v=457 partout, version.txt = 457");
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `Banc v3.54 : ${ok} vérifications, tout est bon.`);
process.exit(pb ? 1 : 0);
