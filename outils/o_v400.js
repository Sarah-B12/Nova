// ⚠ PÉRIMÉ en partie (v4.01 : ?v=504). Voir o_v401.js.
// Banc v4.00 (K411) — moins d'appels au serveur (v359). Scénario « v400s », et la liste du lot comparée à la migration.
// Usage : NODE_PATH=…/jsdom node outils/o_v400.js <racine du jeu> [chemin de v359_moins_d_appels.sql]
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".", SQL = process.argv[3], lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=(4\d\d|50[0-2])\b/.test(idx) && (idx.match(/\?v=503/g) || []).length >= 72 && lire("version.txt").trim() === "503", "?v=503 partout, version.txt = 503");
const L = lire("js/serveur.js").match(/LOT_FONCTIONS = new Set\(`([^`]+)`/)[1].trim().split(/\s+/);
vrai(L.length === new Set(L).size && !L.some(f => /sauver|agir|acheter|crediter|admin_|vendre|deplacer|poste_(envoyer|recuperer)/.test(f)), "le lot : des lectures, sans doublon");
if(SQL){ const cfg = JSON.parse(fs.readFileSync(SQL, "utf8").match(/cfg constant jsonb := '(\{[\s\S]*?\})'/)[1]); vrai(Object.keys(cfg).sort().join() === [...L].sort().join(), "le lot : même liste au jeu et au serveur"); }
let r = null; const brut = execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "v400s"], { encoding:"utf8", env:process.env, timeout:120000 });
try{ r = JSON.parse(brut); }catch(e){} vrai(!!r && !!r.un_appel, "le scénario répond"); if(!r || !r.un_appel){ console.log(brut.slice(0, 1500)); process.exit(1); }
if(process.env.VOIR) console.log(r);
vrai(r.un_appel === "lot:union_lire+credits_ami+missions_lire+amis_de+sac_lire" && r.reponses === '[{"ok":true,"u":1},42,"E42P01",[{"nom":"Zoé"}],null]', "cinq lectures, un appel, chacune sa réponse");
vrai(r.doublon === "lot:union_lire+credits_ami+credits_ami" && r.copie && r.consomme === "lot:consommer_effets+consommer_effets", "doublons : une lecture, deux copies ; jamais pour ce qui consomme");
vrai(r.seule === "union_lire" && r.action, "une lecture seule et les actions partent en direct");
vrai(r.reseau && r.sql && r.absent, "pannes : réseau, erreur SQL, serveur sans la v359");
vrai(r.noms === '[{"1":"Asulf","2":"Vortex"},{"1":"Asulf","2":"Vortex"}]' && r.noms_demandes === "1,2,9", "les noms : demandés une fois");
vrai(r.mur === 0, "dix actions : le mur n'est pas relu");
vrai(r.marche_ouvert === 1 && r.marche_redessin === 0 && r.marche_achat === 1 && r.marche_minute, "le marché : relu à l'ouverture, après un achat, après une minute, jamais au redessin");
vrai(r.centre === 0 && r.centre_action === 1 && r.formations, "Le Centre : pas relu au redessin ; une action le relit ; les formations se redessinent");
vrai(r.presence === "0,1", "la présence : portée par la veille, sinon envoyée comme avant");
vrai(r.param <= 2, "les paramètres : pas de boucle sans réponse");
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
