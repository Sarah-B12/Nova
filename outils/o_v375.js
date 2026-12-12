// ⚠ PÉRIMÉ en partie par la v3.76 : il attend ?v=478 (le jeu est en ?v=479) ; le reste vaut toujours.
// Banc v3.75 (le marché : les lignes ne bougent plus sous le doigt) — lancé par l'assistant.
// Usage : NODE_PATH=…/jsdom node outils/o_v375.js <racine du jeu>   (lance aussi le scénario jsdom « marchestable »)
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
{ const idx = lire("index.html");
  vrai(!/\?v=4[0-6]\d\b|\?v=47[0-7]\b/.test(idx) && (idx.match(/\?v=478/g) || []).length >= 70 && lire("version.txt").trim() === "478", "?v=478 partout, version.txt = 478"); }
vrai(/renderMarche\(rafraichir \? undefined : \{ ouvrir:true \}\)/.test(lire("js/navigation.js")), "ouvrir le marché remet l'ordre à neuf ; un simple rafraîchissement le garde");
vrai(/\.marche-ligne\.marche-epuise \{ opacity:\.45; \}/.test(lire("css/composants.css")), "ligne épuisée grisée");
let r = null;
try { r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "marchestable"], { encoding: "utf8", env: process.env, timeout: 120000 })); }
catch(e) { ko("scénario marchestable : " + (e.stdout || e.message).slice(0, 200)); }
if(r){
  vrai(JSON.stringify(r.a) === JSON.stringify(["cendrite:4","givrite:3","silite:1","voltane:5"]), "à l'ouverture : ordre alphabétique " + JSON.stringify(r.a));
  vrai(r.b[2] === "silite:2" && r.b[3] === "voltane(épuisé):undefined" && r.b[4] === "cristal:6" && r.b[0] === "cendrite:4",
    "après un achat (le lot à 5 ₡ épuisé, la silite passe à 30 ₡) : les lignes gardent leur place, l'épuisée reste grisée, le nouveau en bas " + JSON.stringify(r.b));
  vrai(JSON.stringify(r.c) === JSON.stringify(["cendrite:4","cristal:6","givrite:3","silite:2"]), "réouverture : alphabétique à neuf, sans l'épuisée " + JSON.stringify(r.c));
}
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
