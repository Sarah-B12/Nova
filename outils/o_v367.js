// ⚠ PÉRIMÉ en partie par la v3.68 : il attend ?v=470 (le jeu est en ?v=471) ; le reste vaut toujours.
// Banc v3.67 (les cadres d'avatar visibles par tous ; le blason de secours ne plante plus) — lancé par l'assistant.
// Usage : node outils/o_v367.js <racine du jeu>
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const fn = (src, n) => { const i = src.indexOf("function " + n + "("); const j = src.indexOf("\n}", i); return src.slice(i, j + 2); };

// 0. Version.
{ const idx = lire("index.html");
  vrai(!/\?v=4[0-5]\d\b|\?v=46\d\b/.test(idx) && (idx.match(/\?v=470/g) || []).length >= 70 && lire("version.txt").trim() === "470", "?v=470 partout, version.txt = 470"); }

// 1. Les cadres : visibles pour un joueur qui n'est pas dev.
{ const A = lire("js/avatar.js");
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext((A.match(/^const CADRES_VISIBLES = .*$/m) || [""])[0].replace("const", "var") + "\n"
    + (A.match(/^const AV_CADRES = .*$/m) || [""])[0].replace("const", "var") + "\nfunction estDev(){ return false; }\n" + fn(A, "cadreAvatarHtml"), ctx);
  vrai(/cadre_admins\.png/.test(vm.runInContext(`cadreAvatarHtml({ cadre:"admins" })`, ctx)), "cadre admin visible pour un joueur (pas dev)");
  vrai(/cadre_testeurs\.png/.test(vm.runInContext(`cadreAvatarHtml({ cadre:"testeurs" })`, ctx)), "cadre testeurs visible pour un joueur");
  vrai(vm.runInContext(`cadreAvatarHtml({ cadre:"pirate" })`, ctx) === "" && vm.runInContext(`cadreAvatarHtml({})`, ctx) === "", "pas de cadre inconnu ni sans cadre"); }

// 2. Le blason de secours (image manquante) : le code du onerror est du JavaScript valide et pose le symbole.
{ const G = lire("js/gouvernement.js");
  const ctx = { etat: {}, FACTIONS: [{ id:"ignis", nom:"Ignis" }], CERCLES: [{ id:"veilleurs", ic:"👁", nom:"Veilleurs" }], repPalier: () => false };
  vm.createContext(ctx);
  const iP = G.indexOf("const REP_PALIERS"), jP = G.indexOf("];", iP) + 2;
  vm.runInContext(G.slice(iP, jP).replace("const", "var") + "\n" + fn(G, "_repProchainPalier") + "\n" + fn(G, "_badgesReput"), ctx);
  let html = ""; try { html = vm.runInContext(`_badgesReput(3, { veilleurs: 2 }, "ignis")`, ctx); } catch(e) { ko("_badgesReput plante : " + e.message); }
  const codes = [...html.matchAll(/onerror="([^"]*)"/g)].map(m => m[1].replace(/&quot;/g, '"').replace(/&amp;/g, "&"));
  vrai(codes.length >= 2, "des blasons avec repli (" + codes.length + ")");
  let poses = 0;
  for(const c of codes){
    try { const el = { set outerHTML(v){ this._o = v; } }; new Function(c).call(el); if(/<span class='rep-ic'>/.test(el._o)) poses++; }
    catch(e) { ko("onerror invalide : " + e.message + " — " + c.slice(0, 80)); }
  }
  vrai(poses === codes.length, "chaque repli pose son symbole (" + poses + "/" + codes.length + ")"); }

console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
