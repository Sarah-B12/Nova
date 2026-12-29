// ⚠ PÉRIMÉ en partie (v4.06 : ?v=509, cibles_lire, libellés du relevé, console rangée). Voir o_v406.js.
// Banc v4.05 (K416) — le Cycle du Protocole (v362) : relevé, carnet de l'Ombre, une ligne par jour, console.
// Usage : NODE_PATH=…/jsdom node outils/o_v405.js <racine du jeu> [chemin de v362_cycle_protocole.sql]
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".", SQL = process.argv[3], lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html"), E = lire("js/espionnage.js");
vrai(!/\?v=(4\d\d|50[0-7])\b/.test(idx) && (idx.match(/\?v=508/g) || []).length >= 72 && lire("version.txt").trim() === "508", "?v=508 partout, version.txt = 508");
const r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "v405s"], { encoding:"utf8", env:process.env, timeout:120000 }));
vrai(r.appels.join() === "espionnage_purge,releve_lire", "le bureau ne demande qu'une fois le relevé");
vrai(r.lignes.length === 8 && r.lignes.filter(x => /▓/.test(x)).length === 3 && /5 lignes sur 8/.test(r.tete), "huit lignes ; ce qui n'est pas découvert reste caché");
vrai(/jeudi, forte · samedi, moyenne/.test(r.lignes[7]) && r.vide === "aucune|aucune", "les attaques chez nous : jour et force");
vrai(r.carnet === "Rouage : <b>47</b>" && r.note[0][0] === "releve_noter:Nouveau" && r.note[1] === "Enregistré.", "le carnet : l'Ombre écrit");
vrai(r.membre[0] === false && r.membre[1] && r.membre[2], "un membre lit sans écrire, texte échappé ; barricade annoncée");
vrai(r.silence && r.panne, "Protocole éteint, serveur muet : c'est dit");
vrai(/Première cible : La Toundra/.test(r.h_ok[0]) && r.h_ok[1], "un piratage réussi dit la ligne");
vrai(/sa ligne du jour/.test(r.h_deja[0]) && !r.h_deja[1] && !r.h_rate[1] && !r.h_silence[1] && !r.h_complet[1], "une ligne par jour ; rien n'est tenté pour rien");
vrai(r.console.every(Boolean), "la console montre le plan entier");
vrai(!/hpLecture|hack_protocole_purge/.test(E), "l'ancien renseignement au hasard est retiré");
if(SQL){ const s = fs.readFileSync(SQL, "utf8"), l = s.match(/select array\[([^\]]*)\]   -- v362 : les 8 lignes/)[1].replace(/'/g, "");
  vrai(l === [...E.matchAll(/\["(\w+)","/g)].map(m => m[1]).join(), "mêmes lignes au serveur et dans le jeu");
  vrai(/crits text\[\] := array\['caisse','defense','absents','fragments'\]/.test(s) && ["caisse", "defense", "absents", "fragments"].every(c => new RegExp("\\b" + c + ":\"").test(E)), "mêmes critères"); }
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
