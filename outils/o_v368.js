// ⚠ PÉRIMÉ en partie par la v3.69 : il attend ?v=471 (le jeu est en ?v=472) ; le reste vaut toujours.
// Banc v3.68 (le sac réunit les objets identiques qui périssent le même jour) — lancé par l'assistant.
// Usage : node outils/o_v368.js <racine du jeu>
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const fn = (src, n) => { const i = src.indexOf("function " + n + "("); const j = src.indexOf("\n}", i); return src.slice(i, j + 2); };

// 0. Version.
{ const idx = lire("index.html");
  vrai(!/\?v=4[0-6]\d\b|\?v=470\b/.test(idx) && (idx.match(/\?v=471/g) || []).length >= 70 && lire("version.txt").trim() === "471", "?v=471 partout, version.txt = 471"); }

// 1. Les vraies fonctions, avec des lots inventés.
const I = lire("js/inventaire.js");
const ctx = { Date, Math, Map, Object, JOUR_MS: 864e5, etat: { lots: [] },
  dureeVie: () => 30, dureeViePerso: () => 30, estObjetLie: id => id === "insigne" };
vm.createContext(ctx);
vm.runInContext(fn(I, "_joursLotAffiche") + "\n" + fn(I, "fusionLotsMemeJour") + "\n" + fn(I, "lotsAffichage"), ctx);
const H = 36e5, now = Date.now();
ctx.etat.lots = [
  { item:"givrite", lieu:"sac", qte:1, acquis: now - 5*H },
  { item:"cristal", lieu:"sac", qte:1, acquis: now - 4*H },
  { item:"givrite", lieu:"sac", qte:2, acquis: now - 3*H },
  { item:"givrite", lieu:"sac", qte:3, acquis: now - 1*H },
  { item:"givrite", lieu:"sac", qte:4, acquis: now - 10*24*H },   // 10 jours plus vieux : 20j
  { item:"insigne", lieu:"sac", qte:1, acquis: now - 40*24*H },   // objet lié : ne périt pas
  { item:"insigne", lieu:"sac", qte:1, acquis: now - 2*H },
  { item:"givrite", lieu:"coffre", qte:7, acquis: now - 2*H },    // autre lieu : à part
];
const r = vm.runInContext(`lotsAffichage("sac")`, ctx).map(l => l.item + ":" + l.qte + ":" + ctx._joursLotAffiche(l));
vrai(JSON.stringify(r) === JSON.stringify(["insigne:2:lie", "givrite:4:20", "givrite:6:30", "cristal:1:30"]),
  "sac : les givrites du même jour réunies (6), la vieille pile à part (20 j), les objets liés réunis — " + JSON.stringify(r));
vrai(vm.runInContext(`lotsAffichage("coffre")`, ctx).length === 1, "coffre : à part du sac");
vrai(ctx.etat.lots.find(l => l.acquis === now - 5*H).qte === 1, "les lots du jeu ne sont pas modifiés (copies)");
{ const total = vm.runInContext(`lotsAffichage("sac")`, ctx).reduce((a, l) => a + l.qte, 0);
  vrai(total === 13, "aucune unité perdue ni ajoutée (13)"); }
// Repli avant la synchro (acquis inconnu) : rien n'est réuni à tort.
ctx.etat.lots = [];
vrai(Array.isArray(vm.runInContext(`lotsAffichage("sac")`, ctx)), "repli sans lots : pas d'erreur");

// 2. Le sac (rendu.js) et le texte d'aide.
vrai(/fusionLotsMemeJour : \(x=>x\)\)\(lots\.slice\(\)\.sort/.test(lire("js/rendu.js")), "le sac passe par fusionLotsMemeJour");
vrai(/s'empilent \(une icône, un compteur\), sauf s'ils ne périssent pas le même jour/.test(lire("index.html")), "aide du sac : l'exception expliquée");

console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
