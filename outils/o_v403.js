// ⚠ PÉRIMÉ en partie (v4.04 : ?v=507). Voir o_v404.js.
// Banc v4.03 (K415) — bouton « Appeler les secours », seulement en panne ; secteur relu du serveur ; « Mes ventes » : périmé, bientôt retiré. Sans SQL.
// Usage : NODE_PATH=…/jsdom node outils/o_v403.js <racine du jeu>
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".", lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=(4\d\d|50[0-5])\b/.test(idx) && (idx.match(/\?v=506/g) || []).length >= 72 && lire("version.txt").trim() === "506", "?v=506 partout, version.txt = 506");
const r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "v403s"], { encoding:"utf8", env:process.env, timeout:120000 }));
const oui = c => c + ",true,true", non = ",false,false";
vrai(r.trop_loin === oui("loin"), "à court loin du Perchoir : le bouton est là");
vrai(r.peut_voler === non && r.bidon === non, "de quoi voler, ou un bidon au sac : pas de bouton");
vrai(r.au_perchoir === non, "au Perchoir avec de quoi acheter : pas de bouton");
vrai(r.pauvre === oui("sec") && r.cloue === oui("cloue") && r.sans === oui("sans") && r.braise_sec === oui("sec"), "sans argent, coque à zéro, sans vaisseau, à sec sur La Braise : le bouton est là");
vrai(r.braise_ok === non && r.silene === non && r.pause === false, "de quoi redécoller, sur Silène, en pause : pas de bouton");
vrai(r.appel.appels === 1 && /au Perchoir\.[\s\S]*200 ₡/.test(r.appel.dit) && /remorque\. −200 ₡/.test(r.appel.texte) && r.appel.perchoir && r.appel.bouton === false, "l'appel : prix annoncé, remorqué, bouton retiré");
vrai(/chez toi, sur Silène\.[\s\S]*200 ₡/.test(r.refus.dit) && /ne se déplacent pas/.test(r.refus.texte), "à sec : 20 % des crédits annoncés ; refus du serveur dit au joueur");
vrai(/n'a pas répondu/.test(r.muet), "pas de réponse : dit au joueur");
vrai(r.pas_en_panne[0] === 0 && /propres moyens/.test(r.pas_en_panne[1]), "pas en panne : aucun appel");
vrai(JSON.stringify(r.secteur) === '["ecart","ecart","silene",null]', "le secteur vient du serveur au chargement");
vrai(JSON.stringify(r.ventes) === '["2",1,true]', "Mes ventes : pas de bouton « Retirer » sur un lot périmé");
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
