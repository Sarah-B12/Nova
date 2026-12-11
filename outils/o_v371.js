// ⚠ PÉRIMÉ en partie par la v3.72 : il attend ?v=474 (le jeu est en ?v=475) ; le reste vaut toujours.
// Banc v3.71 (la question « joueur en ligne, prendre la main ? » et l'avertissement d'inactivité passent devant la console) — lancé par l'assistant.
// Usage : node outils/o_v371.js <racine du jeu>
// (Vérifié aussi dans Chrome : une console ouverte (#dev-modale, 9999), confirmerJoli() → le centre de la boîte est bien la boîte ;
//  sur la v3.70, c'était la console.)
const fs = require("fs"), path = require("path");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const z = (src, re) => { const m = src.match(re); return m ? +m[1] : NaN; };
{ const idx = lire("index.html");
  vrai(!/\?v=4[0-6]\d\b|\?v=47[0-3]\b/.test(idx) && (idx.match(/\?v=474/g) || []).length >= 70 && lire("version.txt").trim() === "474", "?v=474 partout, version.txt = 474"); }
const console_ = z(lire("js/dev-console.js"), /#dev-modale\{[^}]*z-index:(\d+)/);
const question = z(lire("js/gouvernement.js"), /#cj-fond\{[^}]*z-index:(\d+)/);
const inactif = z(lire("js/navigation.js"), /#inactif-avert[\s\S]{0,200}?z-index:(\d+)/) || z(lire("js/navigation.js"), /d\.id = "inactif-avert";\s*d\.style\.cssText = "[^"]*z-index:(\d+)/);
const bandeau = z(lire("js/controle.js"), /controle-bandeau[\s\S]{0,200}?z-index:(\d+)/);
vrai(console_ === 9999, "console dev/admin : 9999 (" + console_ + ")");
vrai(question > console_, "la question (confirmerJoli) passe devant la console (" + question + ")");
vrai(inactif > console_, "l'avertissement d'inactivité passe devant la console (" + inactif + ")");
vrai(question < bandeau, "le bandeau du mode contrôle reste devant tout (" + bandeau + ")");
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
