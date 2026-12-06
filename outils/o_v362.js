// ⚠ PÉRIMÉ en partie par la v3.63 : il attend ?v=465 (le jeu est en ?v=466) ; le reste vaut toujours.
// Banc v3.62 (plus de « Ouvre l'onglet Quêtes. » au journal ; « présent mais mal placé » ; plus de noms de logement) — lancé par
// l'assistant. Usage : node outils/o_v362.js <racine du jeu>
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const tous = fs.readdirSync(path.join(RAC, "js")).filter(f => f.endsWith(".js") && !f.startsWith("vendor")).map(f => lire("js/" + f)).join("\n")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");   // sans les commentaires

// 1. L'arrivée sur le lieu d'une quête : plus de ligne au journal (le vrai code de queteArrivee).
{ const ctx = { console, Date, Math, JSON, lignes: [] }; vm.createContext(ctx);
  vm.runInContext(`var etat = {}; function journal(t){ lignes.push(t); } function sauvegarder(){} async function sauverMaintenant(){}
    function jourDeJeu(){ return 1; }`, ctx);
  vm.runInContext(lire("js/quetes-data.js").replace(/^(const|let) /gm, "var "), ctx);
  vm.runInContext(lire("js/quetes.js").replace(/^(const|let) /gm, "var "), ctx);
  vm.runInContext(`rafraichirQuetes = function(){}; _dansCible = function(){ return true; }; _chasseSignal = function(){};
    etat = { quetes:{ done:[], paRecu:[], gardiens:true, active:{ id:"q2", etape:0, _sur:false, _resolu:false } } };`, ctx);
  vm.runInContext(`queteArrivee()`, ctx);
  vrai(vm.runInContext(`etat.quetes.active._sur`, ctx) === true, "l'arrivée est bien notée (_sur)");
  vrai(!ctx.lignes.some(t => /onglet Quêtes/.test(t)), "plus de « Ouvre l'onglet Quêtes. » au journal");
  vrai(!/Ouvre l'onglet Quêtes\.|ouvre l'onglet Quêtes\./.test(tous), "la phrase n'existe plus dans le jeu");
}
// 2. Les codes à trouver : « présent mais mal placé ».
{ const Q = lire("js/quetes.js");
  vrai(/présent\$\{h\.pres>1\?"s":""\} mais mal placé/.test(Q) && !/bien placé\(s\)|présent\(s\)/.test(Q), "quêtes : « N présent(s) mais mal placé(s) », accordé");
  vrai(/~ présent dans le code, mais pas à cette place/.test(Q), "quêtes : la légende sous l'énoncé");
  vrai(!/○ présent \(mauvaise position\)|○ présent ailleurs/.test(tous) && (tous.match(/○ présent mais mal placé/g) || []).length >= 3, "vol et espionnage : « ○ présent mais mal placé »");
}
// 3. Plus de noms de logement.
{ const M = lire("js/maison.js");
  vrai(!/MAISON_NOMS_FACTION|MAISON_NOMS_NOMADES/.test(tous), "plus de liste de noms par faction");
  for(const n of ["Grotte", "Abri de basalte", "Hutte", "Igloo", "Baraque", "Tente équipée", "Station boréale", "Palais de rouille"])
    vrai(!new RegExp(n).test(tous), "plus de « " + n + " »");
  vrai(/Construis ton premier logement dans le sous-onglet Maison\./.test(M), "« Construis ton premier logement dans le sous-onglet Maison. » (sans nom)");
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(M.split("\n").filter(l => /^function nomPalierFaction|^function nomPalier\(/.test(l)).join("\n") + "\nvar etat = { faction:'ignis' };", ctx);
  vrai(vm.runInContext(`nomPalier(1)`, ctx) === "Logement (palier 1)" && vm.runInContext(`nomPalierFaction('nomades', 5)`, ctx) === "Logement (palier 5)", "nomPalier → « Logement (palier N) »");
  vrai(!/une Cabane\)|pour une Cabane/.test(lire("js/couple.js")), "couple : « au premier palier », sans « Cabane »");
}
const idx = lire("index.html");
vrai(!/\?v=4[0-5]\d\b|\?v=46[0-4]\b/.test(idx) && (idx.match(/\?v=465/g) || []).length >= 70 && lire("version.txt").trim() === "465", "?v=465 partout, version.txt = 465");
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `Banc v3.62 : ${ok} vérifications, tout est bon.`);
process.exit(pb ? 1 : 0);
