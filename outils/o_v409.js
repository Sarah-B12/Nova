// ⚠ PÉRIMÉ en partie depuis la v4.10 (o_v410.js) : la version attendue.
// Banc v4.09 (K421) — la tournée du Nouvel An (v366).
// Usage : NODE_PATH=…/jsdom node outils/o_v409.js <racine du jeu> [chemin de v366_tournee_nouvel_an.sql]
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".", SQL = process.argv[3], lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=(4\d\d|50\d|51[01])\b/.test(idx) && (idx.match(/\?v=512/g) || []).length >= 73 && lire("version.txt").trim() === "512" && /js\/tournee\.js/.test(idx), "?v=512 partout, tournee.js chargé");
const r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "v409s"], { encoding:"utf8", env:process.env, timeout:120000, maxBuffer:1e8 }));
vrai(r.rien, "sans tournée : rien");
vrai(r.ouverte[0] === 5 && r.ouverte[1] && /^(Bonne année|Bon réveillon), <b>Kyraa !$/.test(r.ouverte[2]) && r.ouverte[3] === 0 && r.ouverte[4] && !r.ouverte[5] && !r.ouverte[6], "cinq verres, pseudo en texte, date de fin, pas d'image du bar");
vrai(r.effets.join("|") === "-50 % de rencontres de patrouille<br>-15 % d'énergie en déplacement|+50 % aux récoltes<br>+10 santé|+5 Force<br>+25 % de butin|-20 % d'énergie par action<br>+5 Intelligence|+5 Agilité<br>-15 % sur les prix en boutique", "effets affichés");
vrai(r.choix[0] === "Trinquer : Braise noire" && !r.choix[1] && r.choix[2] === 1 && r.choix[3] === 0, "choisir n'envoie rien ; un seul choisi");
vrai(/n'a pas entendu/.test(r.panne[0]) && r.panne[1] === "Réessayer" && !r.panne[2], "serveur muet : réessayer");
vrai(r.servi[0] === "Santé !" && /Braise noire\. \+5 Force, \+25 % de butin, jusqu'au 3 janvier inclus/.test(r.servi[1]) && r.servi[2] === 90 && r.servi[3] === 5 && r.servi[4] && r.servi[5] === "tournee_trinquer:braise_noire" && r.fermee, "servi : journal, jauges, effet actif");
vrai(r.remplace && /déjà trinqué/.test(r.deja[0]) && /seve_de_silene/.test(r.deja[1]) && /fermé/.test(r.fini), "verre remplacé dit ; déjà ; fini");
vrai(r.noel.every(Boolean) && r.apres_noel.every(Boolean), "le cadeau de Noël d'abord, la tournée ensuite");
vrai(r.attend, "attend que l'écran soit libre");
if(SQL){ const s = fs.readFileSync(SQL, "utf8"); vrai(/2027-01-04 00:00:00 Europe\/Paris/.test(s) && /"energie_depl":0\.85/.test(s) && /"agilite":5,"boutique":0\.85/.test(s) && !/o2_cout/.test(s), "SQL : date et effets"); }
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
