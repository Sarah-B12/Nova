// ⚠ PÉRIMÉ en partie par la v3.71 : il attend ?v=473 (le jeu est en ?v=474) ; le reste vaut toujours.
// Banc v3.70 (l'encart de résultat part seul au bout de 10 s ; il s'arrête sous la souris) — lancé par l'assistant.
// Usage : NODE_PATH=…/jsdom node outils/o_v370.js <racine du jeu>
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const fn = (src, n) => { const i = src.indexOf("function " + n + "("); const j = src.indexOf("\n}", i); return src.slice(i, j + 2); };

{ const idx = lire("index.html");
  vrai(!/\?v=4[0-6]\d\b|\?v=47[012]\b/.test(idx) && (idx.match(/\?v=473/g) || []).length >= 70 && lire("version.txt").trim() === "473", "?v=473 partout, version.txt = 473"); }

// Les vraies fonctions dans un vrai DOM (jsdom), avec une horloge simulée.
const { JSDOM } = require("jsdom");
const dom = new JSDOM("<!doctype html><body></body>");
const S = lire("js/systeme.js");
const minuteries = []; let maintenant = 0;
const ctx = { document: dom.window.document, Event: dom.window.Event, item: id => ({ nom: id }), iconeItem: () => "",
  setTimeout: (f, ms) => { minuteries.push({ f, quand: maintenant + ms, id: minuteries.length + 1 }); return minuteries.length; },
  clearTimeout: id => { const m = minuteries.find(x => x.id === id); if(m) m.annule = true; } };
vm.createContext(ctx);
const cst = n => (S.match(new RegExp("^const " + n + " = [^;]*;", "m")) || [""])[0].replace("const", "var");
vm.runInContext([cst("BULLE_MS = 5000, BULLE_MAX"), "var BULLE_MS = 5000, BULLE_MAX = 3;", cst("ENCART_MAX"), cst("ENCART_MS"),
  "let _bulleDer = '', _bulleDerEl = null, _bulleDerN = 1, _encartCapture = null;",
  fn(S, "_bulleStyle"), fn(S, "_bulleFermer"), fn(S, "_bulleLimiter"), fn(S, "_encEchap"), fn(S, "encartResultat"), fn(S, "fermerToutesBulles")].join("\n"), ctx);
const avancer = ms => { maintenant += ms; for(const m of minuteries.slice()) if(!m.annule && !m.fait && m.quand <= maintenant){ m.fait = true; m.f(); } };
const nb = () => dom.window.document.querySelectorAll("#bulles .encart:not(.part)").length;

vrai(vm.runInContext("ENCART_MS", ctx) === 10000, "ENCART_MS = 10 s");
const b = vm.runInContext(`encartResultat("Mine", [{ t:"Mine : +2 Givrite.", type:"gain" }], { objets:{ givrite:2 } })`, ctx);
vrai(nb() === 1, "l'encart apparaît");
vm.runInContext("fermerToutesBulles()", ctx);
vrai(nb() === 1, "il survit au changement d'écran");
avancer(9000); vrai(nb() === 1, "toujours là à 9 s");
avancer(1500); vrai(nb() === 0, "parti seul après 10 s");
// Sous la souris : le temps s'arrête, puis repart à la sortie.
const b2 = vm.runInContext(`encartResultat("Patrouille", [{ t:"Patrouille neutralisée.", type:"gain" }], {})`, ctx);
avancer(5000); b2.dispatchEvent(new dom.window.Event("mouseenter"));
avancer(30000); vrai(nb() === 1, "sous la souris : il reste (30 s)");
b2.dispatchEvent(new dom.window.Event("mouseleave"));
avancer(9000); vrai(nb() === 1, "souris partie : encore là 9 s après");
avancer(1500); vrai(nb() === 0, "puis il part (10 s après la sortie)");
// Le clic ferme tout de suite.
const b3 = vm.runInContext(`encartResultat("Débris", [{ t:"Débris.", type:"gain" }], {})`, ctx);
b3.dispatchEvent(new dom.window.Event("click")); vrai(nb() === 0, "un clic le ferme tout de suite");

console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
