// ⚠ PÉRIMÉ en partie (v4.09 : ?v=512). Voir o_v409.js.
// Banc v4.08 (K420) — le Protocole lit les défenses (v365) : neuvième ligne du relevé, console, aide de l'Architecte.
// Usage : NODE_PATH=…/jsdom node outils/o_v408.js <racine du jeu> [chemin de v365_lecture_defenses.sql]
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".", SQL = process.argv[3], lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=(4\d\d|50\d|510)\b/.test(idx) && (idx.match(/\?v=511/g) || []).length >= 72 && lire("version.txt").trim() === "511", "?v=511 partout, version.txt = 511");
const r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "v408s"], { encoding:"utf8", env:process.env, timeout:120000, maxBuffer:1e8 }));
vrai(r.lignes === 9 && r.nom === "Défenses vues chez nous" && r.val.join("|") === "2 sur 4|0 sur 4|rien à voir", "neuvième ligne : nom et valeurs");
vrai(/1 ligne sur 9/.test(r.releve) && /Défenses vues chez nous2 sur 4/.test(r.releve), "relevé sur 9 lignes");
vrai(/^Le Rouage\|58\|2\/4 🛡️ 1\|faible\|cible prioritaire$/.test(r.console[0]) && r.console.some(x => /^Ignis\|20\|4\/4 🛡️ 13\|forte/.test(x)) && r.console.some(x => /^La Toundra\|25\|aucune\|faible/.test(x)), "console : défenses vues et force envoyée");
vrai(/^Le Rouage\|58\|—\|moyenne/.test(r.ancien[0]), "cycle d'avant la v365 : lisible");
vrai(/Elle cache aussi vos objets de défense au <b>Protocole<\/b>/.test(lire("js/gouvernement.js")), "aide de l'Architecte");
if(SQL){ const s = fs.readFileSync(SQL, "utf8"); const m = s.match(/select array\[([^\]]+)\]/), l = m ? m[1].replace(/'/g, "").split(",") : []; const js = [...lire("js/espionnage.js").split("const RELEVE_LIGNES")[1].split("];")[0].matchAll(/\["(\w+)","/g)].map(x => x[1]);
  vrai(l.join() === js.join(), "mêmes lignes au serveur et dans le jeu"); vrai(/dt\.det \/ 3/.test(s) && /p_vu >= 10 then 1 when p_vu <= 3 then -1/.test(s), "règles : 3 points par objet, crans à 3 et 10"); }
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
