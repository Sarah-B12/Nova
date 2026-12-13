// ⚠ PÉRIMÉ en partie par la v3.78 : il attend ?v=480 (le jeu est en ?v=481) ; le reste vaut toujours.
// Banc v3.77 (les petites annonces affichent leur date et heure de publication) — lancé par l'assistant.
// Usage : node outils/o_v377.js <racine du jeu>
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const fn = (src, n) => { const i = src.indexOf("function " + n + "("); const j = src.indexOf("\n}", i); return src.slice(i, j + 2); };
{ const idx = lire("index.html");
  vrai(!/\?v=4[0-6]\d\b|\?v=47\d\b/.test(idx) && (idx.match(/\?v=480/g) || []).length >= 70 && lire("version.txt").trim() === "480", "?v=480 partout, version.txt = 480"); }
const C = lire("js/comm.js");
vrai(/moi:a\.auteur_id===_monId, cree_le:a\.cree_le \}\)\);/.test(C), "la date de publication est gardée (cree_le)");
const ctx = { echapper: s => String(s).replace(/</g, "&lt;"), _facNomComm: f => f, _annTagNom: t => t, estAdmin: () => false };
vm.createContext(ctx);
vm.runInContext(C.match(/^function _dateHeure\(iso\)\{.*\}$/m)[0] + "\n" + fn(C, "_carteAnnonce"), ctx);
const iso = new Date(2026, 11, 13, 21, 7).toISOString();
const h = vm.runInContext(`_carteAnnonce({ id:1, objet:"Vends givrite", texte:"Prix doux", tag:"vente", auteur:"Lunariss", faction:"Ignis", moi:false, cree_le:${JSON.stringify(iso)} })`, ctx);
vrai(/— <button class="comm-nom"[^>]*>Lunariss<\/button> · Ignis · <span class="annonce-date">le 13\/12 à 21:07<\/span>/.test(h), "signature : « — Lunariss · Ignis · le 13/12 à 21:07 »");
const h2 = vm.runInContext(`_carteAnnonce({ id:2, objet:"x", texte:"y", auteur:"A", moi:false })`, ctx);
vrai(!/annonce-date/.test(h2), "sans date connue : rien d'affiché");
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
