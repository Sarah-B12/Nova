// ⚠ PÉRIMÉ en partie par la v3.62 : il attend ?v=464 (le jeu est en ?v=465) ; le reste vaut toujours.
// Banc v3.61 (les remerciements au pied de page ; le personnage neuf posé dans sa cité est côté serveur : v342_position.sql,
// testé sur la copie de la base) — lancé par l'assistant. Usage : node outils/o_v361.js <racine du jeu>
const fs = require("fs"), path = require("path");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const idx = lire("index.html"), css = lire("css/composants.css");
const pied = (idx.match(/<footer>[\s\S]*?<\/footer>/) || [""])[0];
const iM = pied.indexOf('class="merci-bas"'), iC = pied.indexOf('class="credits-bas"');
vrai(iM > 0 && iC > iM, "les remerciements sont dans le pied de page, juste au-dessus des crédits");
const merci = (pied.match(/<p class="merci-bas">([\s\S]*?)<\/p>/) || ["", ""])[1].replace(/<[^>]+>/g, "");
for(const n of ["Elane", "Kallindra", "Nanamy", "Lady Sparrow", "Vortex", "Asulf"]) vrai(merci.includes(n), "nommé : " + n);
vrai(/admins/.test(merci) && /bêta-testeurs/.test(merci) && /tout particulièrement <b>Asulf<\/b>|tout particulièrement Asulf/.test(merci + pied), "admins, bêta-testeurs, « tout particulièrement Asulf »");
vrai(/Code fait en collaboration avec Claude et images avec ChatGPT/.test(pied), "la ligne des crédits est inchangée");
vrai(/\.merci-bas\{[^}]*text-align:center/.test(css) && /\.merci-bas b\{/.test(css), "style : centré, noms mis en valeur");
vrai(!/\?v=4[0-5]\d\b|\?v=46[0-3]\b/.test(idx) && (idx.match(/\?v=464/g) || []).length >= 70 && lire("version.txt").trim() === "464", "?v=464 partout, version.txt = 464");
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `Banc v3.61 : ${ok} vérifications, tout est bon.`);
process.exit(pb ? 1 : 0);
