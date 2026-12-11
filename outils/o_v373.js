// ⚠ PÉRIMÉ en partie par la v3.74 : il attend ?v=476 (le jeu est en ?v=477) ; le reste vaut toujours.
// Banc v3.73 (les noms des nouveaux arrivants : bouton « comm-nom », plus un lien bleu du navigateur) — lancé par l'assistant.
// Usage : node outils/o_v373.js <racine du jeu>
const fs = require("fs"), path = require("path");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const sansCom = t => t.replace(/\/\*[\s\S]*?\*\//g, "");
{ const idx = lire("index.html");
  vrai(!/\?v=4[0-6]\d\b|\?v=47[0-5]\b/.test(idx) && (idx.match(/\?v=476/g) || []).length >= 70 && lire("version.txt").trim() === "476", "?v=476 partout, version.txt = 476"); }
const G = sansCom(lire("js/gouvernement.js"));
vrai(/<div class="reg-nouveau"><button class="comm-nom" data-profil=/.test(G), "nouveaux arrivants : bouton comm-nom");
// Aucun lien <a> sans classe ni style dans le jeu (le navigateur le peindrait en bleu par défaut).
const nus = [];
for(const f of fs.readdirSync(path.join(RAC, "js")).filter(f => f.endsWith(".js"))){
  for(const m of sansCom(lire("js/" + f)).matchAll(/<a\s[^>]*>/g)) if(!/class=|style=/.test(m[0]) && !/data-pp-conjoint/.test(m[0])) nus.push(f + " : " + m[0]);
}
vrai(nus.length === 0, "aucun lien sans classe dans js/ " + JSON.stringify(nus));
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
