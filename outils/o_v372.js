// ⚠ PÉRIMÉ en partie par la v3.73 : il attend ?v=475 (le jeu est en ?v=476) ; le reste vaut toujours.
// Banc v3.72 (cadenas des quêtes : une case pas encore choisie est VIDE, plus « ? ») — lancé par l'assistant.
// Usage : node outils/o_v372.js <racine du jeu>
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const fn = (src, n) => { const i = src.indexOf("function " + n + "("); const j = src.indexOf("\n}", i); return src.slice(i, j + 2); };
{ const idx = lire("index.html");
  vrai(!/\?v=4[0-6]\d\b|\?v=47[0-4]\b/.test(idx) && (idx.match(/\?v=475/g) || []).length >= 70 && lire("version.txt").trim() === "475", "?v=475 partout, version.txt = 475"); }
const Q = lire("js/quetes.js");
const ctx = { VERROU_DEFI_H: 5, _par: () => "" }; vm.createContext(ctx);
vm.runInContext(fn(Q, "_htmlCadenas"), ctx);
const h = vm.runInContext(`_htmlCadenas({ longueur:3, symboles:["▣","⌁","⚑","⊘"], essais:8 })`, ctx);
const premiers = [...h.matchAll(/<select class="q-cad-slot"[^>]*><option value="">([^<]*)<\/option>/g)].map(m => m[1]);
vrai(premiers.length === 3 && premiers.every(t => t === "&nbsp;"), "les 3 cases commencent vides (" + JSON.stringify(premiers) + ")");
vrai(!/<option value="">\?<\/option>/.test(h), "plus de « ? » dans les cases");
vrai(/\.q-cad-slot\{[^}]*min-width:3\.2em/.test(Q), "la case vide garde sa largeur");
vrai(/if\(g\.some\(v=>!v\)\)\{ journal\("Choisis un symbole pour chaque case\."/.test(Q), "tester avec une case vide : toujours refusé");
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
