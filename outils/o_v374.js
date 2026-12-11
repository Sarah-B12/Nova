// ⚠ PÉRIMÉ en partie par la v3.75 : il attend ?v=477 (le jeu est en ?v=478) ; le reste vaut toujours.
// Banc v3.74 (profil d'un joueur : sa liste d'amis par ordre alphabétique) — lancé par l'assistant.
// Usage : NODE_PATH=…/jsdom node outils/o_v374.js <racine du jeu>
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const fn = (src, n) => { const i = src.indexOf("async function " + n + "("); const j = src.indexOf("\n}", i); return src.slice(i, j + 2); };
{ const idx = lire("index.html");
  vrai(!/\?v=4[0-6]\d\b|\?v=47[0-6]\b/.test(idx) && (idx.match(/\?v=477/g) || []).length >= 70 && lire("version.txt").trim() === "477", "?v=477 partout, version.txt = 477"); }
const { JSDOM } = require("jsdom");
const dom = new JSDOM(`<!doctype html><body><div id="pp-amis"></div></body>`);
const amis = ["Yann","The fallen Angel","Lunariss","Kyraa","trou2memoir","Rlyeh","Thessalie","Vortex","Kobra","Darkangel","Kaelen","Mgaed",
  "L-Irlandaise","Orion","Naos","Surya","Sweet","Oryn-Balthasa-ophi","Élane","ange","<b>x</b>"];
const ctx = { document: dom.window.document, echapper: s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),
  ouvrirPageProfil: () => {}, sb: { rpc: async () => ({ data: amis.map(nom => ({ nom })) }) } };
vm.createContext(ctx);
vm.runInContext(fn(lire("js/profil-page.js"), "_ppChargerAmis"), ctx);
(async () => {
  await vm.runInContext(`_ppChargerAmis("x")`, ctx);
  const z = dom.window.document.querySelector("#pp-amis");
  const lus = [...z.querySelectorAll(".comm-nom")].map(b => b.textContent);
  const attendu = amis.slice().sort((a, b) => a.localeCompare(b, "fr", { sensitivity:"base", numeric:true }));
  vrai(JSON.stringify(lus) === JSON.stringify(attendu), "ordre alphabétique : " + lus.slice(0, 8).join(", ") + "…");
  vrai(lus.indexOf("ange") < lus.indexOf("Darkangel") && lus.indexOf("Élane") < lus.indexOf("Kaelen") && lus.indexOf("trou2memoir") > lus.indexOf("Thessalie"),
    "sans tenir compte des majuscules ni des accents (ange, Élane, trou2memoir à leur place)");
  vrai(!z.querySelector("b") && lus.includes("<b>x</b>"), "les noms sont échappés");
  vrai(z.querySelectorAll(".pp-ami").length === amis.length && z.querySelectorAll(".pp-ami")[amis.length - 1].textContent.indexOf("·") < 0, "un « · » colle à chaque nom, sauf le dernier");
  console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
  process.exit(pb ? 1 : 0);
})();
