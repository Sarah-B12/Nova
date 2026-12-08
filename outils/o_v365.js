// ⚠ PÉRIMÉ en partie par la v3.66 : il attend ?v=468 (le jeu est en ?v=469) ; le reste vaut toujours.
// Banc v3.65 (le marché passe avant la poste : marché 8 %, Fragment 6 %, Marchand ÷ 2 ; poste 8 % sur Silène ; perturbation ×2) —
// lancé par l'assistant. Usage : node outils/o_v365.js <racine du jeu> [v344_taxes.sql]
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".", SQL = process.argv[3];
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const sansCom = t => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");

// 0. Version.
{ const idx = lire("index.html");
  vrai(!/\?v=4[0-5]\d\b|\?v=46[0-7]\b/.test(idx) && (idx.match(/\?v=468/g) || []).length >= 70 && lire("version.txt").trim() === "468", "?v=468 partout, version.txt = 468"); }

// 1. La poste : le vrai code de tauxPoste et _posteMultTaxe.
{ const P = lire("js/poste.js");
  const f = n => P.split("\n").filter(l => new RegExp("^function " + n + "\\(").test(l)).join("\n");
  const ctx = { sol: true }; vm.createContext(ctx);
  vm.runInContext(`function surBase(){ return !sol; } var _postePert = null; function _postePerturbee(){ return !!(_postePert && _postePert.active); }\n`
    + f("tauxPoste") + "\n" + f("_posteMultTaxe"), ctx);
  vrai(vm.runInContext("tauxPoste()", ctx) === 0.08, "poste : 8 % sur Silène");
  vm.runInContext("sol = false", ctx);
  vrai(vm.runInContext("tauxPoste()", ctx) === 0.15, "poste : 15 % ailleurs (inchangé)");
  vm.runInContext("_postePert = { active:true }", ctx);
  vrai(vm.runInContext("_posteMultTaxe()", ctx) === 2, "poste perturbée : ×2 si le serveur ne dit rien");
  vm.runInContext("_postePert = { active:true, taxe_mult:2 }", ctx);
  vrai(vm.runInContext("_posteMultTaxe()", ctx) === 2, "poste perturbée : ×2 (serveur)");
  const T = sansCom(P);
  vrai(!/triplée/.test(T) && (T.match(/doublée/g) || []).length >= 4, "poste : « doublée » partout, plus de « triplée » (hors commentaires)");
  vrai(/15 %<\/b> au lieu de 8 %/.test(T), "poste du Perchoir : « 15 % au lieu de 8 % »");
  vrai(/taxe ×2/.test(lire("js/dev-console.js")) && !/taxe ×3/.test(lire("js/dev-console.js")), "console : « taxe ×2 » au calendrier");
}

// 2. Le marché.
{ const M = sansCom(lire("js/marche.js"));
  vrai(/"4 % du prix total \(Marchand\)" : "8 % du prix total"/.test(M), "marché : 8 % (4 % avec Marchand)");
  vrai(/"3 %" : "6 %"\} si la faction de ce marché détient le Fragment de Négoce/.test(M), "marché : 6 % (3 %) avec le Fragment de Négoce");
  vrai(!/10 % du prix total|5 % du prix total/.test(M), "marché : plus de 10 % ni de 5 %");
  vrai(/4 % au lieu de 8 % \(3 % au lieu de 6 % avec le Fragment de Négoce\)/.test(lire("js/aptitudes-data.js")), "aptitude Marchand : 4 % au lieu de 8 %");
}

// 3. La migration (si on la donne).
if(SQL){ const S = fs.readFileSync(SQL, "utf8");
  const corps = S.split("CREATE OR REPLACE FUNCTION");
  const fn = n => corps.find(c => c.startsWith(" public." + n + "(")) || "";
  vrai(/then 0\.06 else 0\.08 end/.test(fn("deposer_offre")) && !/0\.10/.test(fn("deposer_offre")), "v344 : deposer_offre 8 % / 6 %");
  vrai((fn("poste_envoyer").match(/then 0\.08 else 0\.15 end/g) || []).length === 2 && !/then 0\.05/.test(fn("poste_envoyer")), "v344 : poste_envoyer 8 % / 15 % (crédits et objets)");
  vrai((fn("poste_perturbee").match(/'taxe_mult', 2/g) || []).length === 2, "v344 : poste_perturbee ×2");
  vrai(/Taxe du marché 8% → 6%/.test(S), "v344 : l'effet du Fragment de Négoce");
  vrai((S.match(/grant execute on function public\.\w+\([^)]*\) to authenticated;/g) || []).length === 3
       && (S.match(/revoke all on function public\.\w+\([^)]*\) from public, anon;/g) || []).length === 3, "v344 : droits (authenticated seulement)");
}

console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
