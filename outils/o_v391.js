// ⚠ PÉRIMÉ en partie (v3.92 : ?v=495). Voir o_v392.js.
// Banc v3.91 (K397 → K399) — Veine de cristal (texte ; le serveur : v351), prix de la réattribution lu au serveur et
// console « Offrir une réattribution », atelier : fabriquer plusieurs fois (− / +). Lance le scénario « v391s ».
// Usage : NODE_PATH=…/jsdom node outils/o_v391.js <racine du jeu>
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=4[0-8]\d\b|\?v=49[0-3]\b/.test(idx) && (idx.match(/\?v=494/g) || []).length >= 70 && lire("version.txt").trim() === "494", "?v=494 partout, version.txt = 494");
const dev = lire("js/dev-console.js"), apt = lire("js/aptitudes.js");
vrai(/admin_offrir_reattribution/.test(dev) && /id="dev-respec-btn"/.test(dev), "console : Offrir une réattribution");
vrai(/aptitudes_reattribution_cout/.test(apt) && /await _aptRafraichirCout\(true\)/.test(apt), "aptitudes : prix relu au serveur avant de réattribuer");
vrai(/\.fab-pas \{/.test(lire("css/composants.css")), "atelier : styles − / +");
let r = null;
try { r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "v391s"], { encoding:"utf8", env:process.env, timeout:120000 })); }
catch(e){ vrai(false, "scénario v391s : " + (e.stdout || e.message).slice(0, 200)); }
if(r){
  vrai(r.depart.n === "1" && r.depart.bouton === "Fabriquer" && r.depart.moins === true && r.depart.plus === false, "atelier : départ à 1, − grisé");
  vrai(r.apres_plus2.n === "2" && r.apres_plus2.bouton === "Fabriquer ×2" && r.plafond.n === "2" && r.plafond.plus === true, "atelier : 9 Cendrite → 2 lingots au plus (4 chacun), + grisé au plafond");
  vrai(!r.pendant.encours && r.pendant_grises, "atelier : pendant la série, pas de compteur, les boutons grisés");
  vrai(r.appels === 2 && r.reste === 1 && r.fin.bouton === "Fabriquer", "atelier : « Fabriquer ×2 » en fait 2, puis retour à 1");
  vrai(r.journal.length === 1 && /^Fabriqué : 2× Lingot de Cendrite \(\+1 en série\)\. \+2 pts de formation\.$/.test(r.journal[0]), "atelier : une seule ligne de journal");
  vrai(r.plein_ok === true && r.plein_ko === false && r.plein_ok2 === true && r.plein_appels === 0 && /Pas assez de place dans ton sac pour fabriquer 2× Lingot de Cendrite : rien n'a été fabriqué\./.test(r.plein_msg), "atelier : sac trop plein → rien, et le journal le dit");
  vrai(JSON.stringify(r.munitions) === "[10,1]", "atelier : « ×10 » compte 10 places");
  vrai(r.manque.gris === true && r.manque.n === null && r.un_seul.n === null && r.un_seul.gris === false, "atelier : pas de − / + s'il manque une matière ou pour un seul");
  vrai(/^2 % de chance/.test(r.veine) && /quête 23/.test(r.veine) && /Avant, cette aptitude ne trouve rien/.test(r.veine), "Veine de cristal : 2 %, après la quête 23");
  vrai(r.respec_offert === false && r.respec_gratuit === true, "réattribution : le prix du serveur fait foi (offerte)");
}
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
