// ⚠ PÉRIMÉ en partie par la v3.84 : il attend ?v=486 (le jeu est en ?v=487) ; le reste vaut toujours.
// Banc v3.83 — correctif : en v3.82, un commentaire ajouté au milieu des lignes de La Braise et du Suaire (js/braise.js)
// avalait img, w, h → cartes vides. Vérifie que CHAQUE surface (Braise, Suaire, Ancolie) a son image et sa taille HORS commentaire.
// Usage : node outils/o_v383.js <racine du jeu>
const fs = require("fs"), path = require("path");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=4[0-7]\d\b|\?v=48[0-5]\b/.test(idx) && (idx.match(/\?v=486/g) || []).length >= 70 && lire("version.txt").trim() === "486", "?v=486 partout, version.txt = 486");
const br = lire("js/braise.js");
const a = br.indexOf("const SURFACES"), b = br.indexOf("\n};", a);
vrai(a > 0 && b > a, "SURFACES trouvé dans braise.js");
const bloc = br.slice(a, b).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");   // le code SANS commentaires
for(const [cle, img] of [["braise", "carte_braise"], ["suaire", "carte_suaire"], ["ancolie", null]]){
  const i = bloc.search(new RegExp("\\n\\s*" + cle + "\\s*:\\s*\\{"));
  vrai(i >= 0, `surface « ${cle} » présente`);
  const j = bloc.indexOf("lieux", i), morceau = bloc.slice(i, j);
  vrai(/img:"images\/[a-z_]+\.png"/.test(morceau) && (!img || morceau.includes(img)) && /\bw:\d+/.test(morceau) && /\bh:\d+/.test(morceau),
       `« ${cle} » : img, w et h hors commentaire`);
}
vrai((bloc.match(/planete:true/g) || []).length === 2, "planete:true sur Braise et Suaire seulement (8 L, v346)");
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
