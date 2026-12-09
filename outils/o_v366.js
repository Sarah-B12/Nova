// ⚠ PÉRIMÉ en partie par la v3.67 : il attend ?v=469 (le jeu est en ?v=470) ; le reste vaut toujours.
// Banc v3.66 (la fiche affichait parfois « Métier : Aucun (en formation) » au démarrage) — lancé par l'assistant.
// Usage : node outils/o_v366.js <racine du jeu>
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const sansCom = t => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");

// 0. Version.
{ const idx = lire("index.html");
  vrai(!/\?v=4[0-5]\d\b|\?v=46[0-8]\b/.test(idx) && (idx.match(/\?v=469/g) || []).length >= 70 && lire("version.txt").trim() === "469", "?v=469 partout, version.txt = 469"); }

// 1. Le démarrage attend la formation : chargerTerrain l'attend, et bootstrap attend chargerTerrain (via chargerIntegrite) avant afficher().
{ const T = sansCom(lire("js/terrain-serveur.js"));
  const corps = T.slice(T.indexOf("async function chargerTerrain"), T.indexOf("const TERRAIN_REFUS"));
  vrai(/await Promise\.all\(\[[\s\S]*chargerFormation\(\)[\s\S]*chargerMunitions\(\)[\s\S]*\]\)/.test(corps), "chargerTerrain attend chargerFormation et chargerMunitions");
  vrai(!/^\s*if\(typeof chargerFormation === "function"\) chargerFormation\(\);/m.test(corps), "plus de chargerFormation() lancée sans attendre");
  vrai(/return chargerTerrain\(\)/.test(lire("js/integrite.js")), "chargerIntegrite rend la promesse de chargerTerrain");
  const B = sansCom(lire("js/bootstrap.js"));
  const iInt = B.indexOf("t.push(chargerIntegrite())"), iAll = B.indexOf("await Promise.all(t);", iInt), iAff = B.indexOf("afficher();", iAll);
  vrai(iInt > 0 && iAll > iInt && iAff > iAll, "bootstrap : chargerIntegrite attendue avant afficher()"); }

// 2. Et si elle arrive tard quand même (autres chemins) : la ligne « Métier » se met à jour seule.
{ const F = lire("js/formations.js"), R = lire("js/rendu.js");
  const f = (src, n) => { const i = src.indexOf("function " + n + "("); let j = src.indexOf("\n}", i); return src.slice(i, j + 2); };
  const el = { textContent: "" };
  const ctx = { document: { querySelector: s => s === "#stat-metier" ? el : null }, etat: { formation: null, metier: null } };
  vm.createContext(ctx);
  vm.runInContext(`var FORMATIONS = { vaisseaux: { nom: "Constructeur de vaisseaux" } }; function palierDe(){ return "Apprenti"; }\n`
    + f(R, "majMetierAffiche") + "\n" + f(F, "_adopterFormation"), ctx);
  vm.runInContext("majMetierAffiche()", ctx);
  vrai(el.textContent === "Aucun (en formation)", "sans formation : « Aucun (en formation) »");
  vm.runInContext(`_adopterFormation({ cle: "vaisseaux", points: 12 })`, ctx);
  vrai(el.textContent === "Constructeur de vaisseaux · Apprenti", "la formation arrive : la fiche suit aussitôt (" + el.textContent + ")");
  vrai(/majMetierAffiche\(\);/.test(f(R, "afficher")), "afficher() passe par majMetierAffiche()"); }

console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
