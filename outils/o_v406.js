// ⚠ PÉRIMÉ en partie (v4.07 : ?v=510). Voir o_v407.js.
// Banc v4.06 (K417) — la guerre des Ombres (v363) : poser une cible, fouiller son réseau, « L'intrus » ; console rangée, libellés du relevé.
// Usage : NODE_PATH=…/jsdom node outils/o_v406.js <racine du jeu> [chemin de v363_cibles_ombres.sql]
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".", SQL = process.argv[3], lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=(4\d\d|50[0-8])\b/.test(idx) && (idx.match(/\?v=509/g) || []).length >= 72 && lire("version.txt").trim() === "509", "?v=509 partout, version.txt = 509");
const r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "v406s"], { encoding:"utf8", env:process.env, timeout:180000, maxBuffer:1e8 }));
vrai(r.appels.join() === "espionnage_purge,releve_lire,cibles_lire", "le bureau demande les cibles une fois");
vrai(r.trouvee.length === 1 && /Posée par nousLa Toundra/.test(r.trouvee[0]) && /Posée sur nousoui, une/.test(r.trouvee[0]) && /Par qui▓/.test(r.trouvee[0]), "cible trouvée, auteur encore caché");
vrai(r.qui.length === 2 && /oui, deux/.test(r.qui[0]) && /Par quiLes Nomades/.test(r.qui[0]) && /Par quiLe Rouage/.test(r.qui[1]) && r.fait, "deux cycles, plusieurs cibles ; fouille du jour faite");
vrai(/Posée sur nous▓/.test(r.inconnu[0]) && !/Par qui/.test(r.inconnu[0]) && /aucune \(vu mardi\)/.test(r.aucune[0]), "rien su, ou rien trouvé");
vrai(!r.bouton[1] && /1 essai/.test(r.bouton[0]) && r.silence && r.panne, "bouton ; Protocole éteint ; serveur muet");
vrai(r.option === "caisse,expedition_cible,enroles,annonce,cible", "poser une cible : avec l'espionnage");
vrai(/déjà posé/.test(r.deja[0]) && !r.deja[1] && /déjà ciblé/.test(r.meme[0]) && !r.meme[1], "une par semaine, jamais deux fois de suite la même : dit avant de jouer");
vrai(/Cible posée dans le dos du Rouage/.test(r.pose[0]) && /espionner:true:cible/.test(r.pose[1]) && /n'est pas posée/.test(r.pose_rate[0]) && /déjà posé/.test(r.pose_serveur[0]), "posée, ratée, refusée par le serveur");
vrai(/une cible est posée sur nous/.test(r.f_presence[0]) && r.f_presence[1] === "fouille_ouvrir,fouille_finir:true" && r.f_presence[2], "cinq grilles justes : on apprend la cible");
vrai(/posée pour lundi vient du Rouage/.test(r.f_auteur[0]) && /ratée/.test(r.f_rate[0]) && r.f_rate[1] === "fouille_ouvrir,fouille_finir:false", "l'auteur ; une erreur suffit à rater");
vrai(/déjà été fouillé/.test(r.f_limite[0]) && r.f_limite[1] === "fouille_ouvrir" && r.f_limite[2], "une fouille par jour, refusée par le serveur");
vrai(r.mauvaises === 0, "2 000 grilles : un seul signe unique, les autres au moins trois fois");
vrai(r.membre.length === 0 && r.membre_appels === "espionnage_purge,releve_lire", "un membre ne voit pas les cibles et ne les demande pas");
vrai(/Renforcé depuis lundi/.test(r.libelles) && /Cible prioritaire/.test(r.libelles) && /son anneau$/.test(r.libelles), "libellés du relevé");
vrai(r.console[0] === 3 && r.console[1] === "2,5,1" && r.console[2] === "Le Rouage" && r.console.slice(3).every(Boolean), "console rangée : unités, attaques, factions (la plus visée d'abord), cibles");
if(SQL){ const s = fs.readFileSync(SQL, "utf8"); vrai(/'annonce','cible'\) then/.test(s) && /interval '5 seconds' and interval '5 minutes'/.test(s), "le serveur accepte « cible » ; durée d'une fouille"); }
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
