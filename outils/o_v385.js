// ⚠ PÉRIMÉ en partie par la v3.86 : il attend ?v=488 (le jeu est en ?v=489) ; le reste vaut toujours.
// Banc v3.85 — deux retours de joueuses : « Mes ventes » ouvre tous les autres marchés FERMÉS ; le message de session
// expirée ne dit plus « Rien n'a été débité » (on croyait à une opération bancaire). Lance le scénario jsdom « mesventes ».
// Usage : NODE_PATH=…/jsdom node outils/o_v385.js <racine du jeu>
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=4[0-7]\d\b|\?v=48[0-7]\b/.test(idx) && (idx.match(/\?v=488/g) || []).length >= 70 && lire("version.txt").trim() === "488", "?v=488 partout, version.txt = 488");
const sv = lire("js/serveur.js");
vrai(!/Rien n'a été débité/.test(sv) && /Ta session a expiré : recharge la page pour te reconnecter\. Ton personnage n'a rien perdu\./.test(sv), "session expirée : « Ton personnage n'a rien perdu. »");
vrai(/<details class="mv-bloc">/.test(lire("js/marche.js")) && !/mv-bloc"\$\{/.test(lire("js/marche.js")), "marche.js : aucun volet ouvert d'office");
let r = null;
try { r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "mesventes"], { encoding:"utf8", env:process.env, timeout:120000 })); }
catch(e){ vrai(false, "scénario mesventes : " + (e.stdout || e.message).slice(0, 200)); }
if(r) vrai(r.blocs.join("|") === "La Toundra:2:fermé|Le Rouage:1:fermé" && r.boutons_loin === 0 && r.retirer.sort().join() === "1,2", "Mes ventes : les autres marchés fermés, en lecture seule ; ici, retirables");
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
