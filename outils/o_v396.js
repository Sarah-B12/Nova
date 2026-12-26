// ⚠ PÉRIMÉ en partie (v3.97 : ?v=500). Voir o_v397.js.
// Banc v3.96 (K406) — le cadeau de Noël : une fenêtre, une seule fois par personnage (le serveur décide, v355). Scénario « v396s ».
// Usage : NODE_PATH=…/jsdom node outils/o_v396.js <racine du jeu>
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html"), src = lire("js/cadeau.js");
vrai(!/\?v=4[0-8]\d\b|\?v=49[0-8]\b/.test(idx) && (idx.match(/\?v=499/g) || []).length >= 71 && lire("version.txt").trim() === "499", "?v=499 partout, version.txt = 499");
vrai(["congere", "sol", "fond", "corps", "couvercle", "regulateur", "mini"].every(n => fs.existsSync(path.join(RAC, "images/cadeau/" + n + ".webp"))), "les 7 images de images/cadeau/");
vrai(/NOVA_CONTROLE\) return;/.test(src), "jamais en mode contrôle");
let r = null;
try { r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "v396s"], { encoding:"utf8", env:process.env, timeout:120000 })); }
catch(e){ vrai(false, "scénario v396s : " + (e.stdout || e.message).slice(0, 300)); }
if(r){
  vrai(r.deja_recu === false && r.style_inutile === false, "déjà reçu : aucune fenêtre, rien de chargé");
  vrai(r.sans_v355 === false, "serveur sans la v355 : silence");
  vrai(r.montre === true && r.titre === "Joyeux Noël, <b>Té</b> !" && r.titre_sur, "la fenêtre s'ouvre ; le pseudo n'est jamais du HTML");
  vrai(r.appels_ouvrir === 1, "trois clics d'affilée : un seul appel");
  vrai(r.titre_ouvert === "Un régulateur d'AREPO !" && r.sac === 1 && r.journal === 1, "ouvert : dans le sac, une ligne au journal");
  vrai(r.sans_vaisseau && r.avec_vaisseau, "la phrase des débutants seulement sans vaisseau");
  vrai(r.ferme === true && r.une_seule === 1, "« Merci » ferme tout ; jamais deux fenêtres");
  vrai(r.plein === "Ton sac est plein" && r.rappel && r.rappel_ouvre, "sac plein : le bouton attend, et rouvre la fenêtre");
  vrai(r.panne === "Réessayer" && r.apres_panne === "Un régulateur d'AREPO !", "réponse perdue : réessayer montre le cadeau déjà donné");
  vrai(r.fini === "Fermer" && r.fini_ferme, "après le 31 : fermé, sans bouton qui traîne");
  vrai(r.sans_avatar === false && r.puis_montre === true, "attend que l'apparence soit choisie");
}
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
