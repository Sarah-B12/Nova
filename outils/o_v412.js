// Banc v4.12 (K424) — gras, italique, souligné et aperçu dans les messages privés ; « En pause » sur le profil visité (v369).
// Usage : NODE_PATH=…/jsdom node outils/o_v412.js <racine du jeu> [chemin de v369_profil_en_pause.sql]
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".", SQL = process.argv[3], lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++), egal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const idx = lire("index.html");
vrai(!/\?v=(4\d\d|50\d|51[0-4])\b/.test(idx) && (idx.match(/\?v=515/g) || []).length >= 73 && lire("version.txt").trim() === "515", "?v=515 partout");
if(SQL){ const s = fs.readFileSync(SQL, "utf8"); vrai(/security_invoker = false/.test(s) && /\(pause_depuis is not null\) as en_pause/.test(s) && !/,\s*pause_depuis\s*(,|from)/.test(s), "la vue : un oui ou un non, pas la date"); }
const r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "v412s"], { encoding:"utf8", env:process.env, timeout:180000, maxBuffer:1e8 }));
vrai(r.boutons === "BIU😊" && r.palette, "la barre : B, I, U et les emojis " + r.boutons);
vrai(r.gras === "salut [b]toi[/b]" && r.brouillon === r.gras && egal(r.vide, ["x[i][/i]", 4]), "gras sur le mot choisi, brouillon gardé, curseur entre les balises");
const bon = h => /<b>Gras<\/b> et <i>penché<\/i>, <u>trait<\/u><br>ligne 2/.test(h) && !/<img/.test(h);
vrai(bon(r.apercu) && /comme dans sa messagerie/.test(r.apercu) && r.cache && r.revenu && r.un_bouton === 1, "l'aperçu, puis retour au texte");
vrai(r.envoye, "le texte part tel qu'il est écrit");
vrai(bon(r.lu) && r.objet === "Objet <b>", "le message lu est mis en forme ; aucun HTML ne passe");
vrai(/Aperçu — comme sur le mur/.test(r.mur) && !/\[b\]/.test(r.mur) && r.sans === 0, "le mur garde son aperçu ; la demande en mariage reste sans mise en forme");
vrai(/^En pause · dernière activité/.test(r.pause) && /^Hors ligne · /.test(r.libre) && /^Hors ligne · /.test(r.ancien), "le profil : En pause / Hors ligne / sans la v369 comme avant " + JSON.stringify([r.pause, r.libre, r.ancien]));
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
