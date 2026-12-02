// ⚠ PÉRIMÉ en partie par la v3.56 : il attend ?v=458 (le jeu est en ?v=459) ; le reste vaut toujours.
// Banc v3.55 (les titres orange des sections, .gsec : le même espacement PARTOUT) — lancé par l'assistant.
// Usage : node outils/o_v355.js <racine du jeu>
const fs = require("fs"), path = require("path");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const css = lire("css/composants.css");
vrai(/\n\.gsec\{[^}]*margin:36px 0 12px;/.test(css), "composants.css : .gsec à 36 px avant, 12 après");
vrai(/h2 \+ \.gsec, h2 \+ \* > \.gsec:first-child, h2 \+ \* > :first-child > \.gsec:first-child, \.modale \.gsec:first-child/.test(css), "composants.css : seule exception, le titre tout en haut d'un onglet ou d'une fenêtre");
const js = fs.readdirSync(path.join(RAC, "js")).filter(f => f.endsWith(".js"));
let titres = 0;
for(const f of js){
  const s = lire("js/" + f);
  titres += (s.match(/class="gsec"/g) || []).length;
  if(/class="gsec"[^>]*style="[^"]*margin/.test(s)) ko(`${f} : un titre de section garde une marge écrite à la main`);
  if(/\.gsec\s*\{/.test(s.replace(/\/\*[\s\S]*?\*\//g, ""))) ko(`${f} : redéfinit .gsec (il doit venir de composants.css seulement)`);
}
vrai(titres >= 50, "titres de section trouvés : " + titres);
const idx = lire("index.html");
vrai(idx.indexOf("css/composants.css") > 0, "composants.css chargé");
vrai(!/\?v=45[0-7]\b/.test(idx) && (idx.match(/\?v=458/g) || []).length >= 70 && lire("version.txt").trim() === "458", "?v=458 partout, version.txt = 458");
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `Banc v3.55 : ${ok} vérifications (${titres} titres de section), tout est bon.`);
process.exit(pb ? 1 : 0);
