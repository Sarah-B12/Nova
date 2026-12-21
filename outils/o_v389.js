// ⚠ PÉRIMÉ en partie (v3.90 : ?v=493). Voir o_v390.js.
// Banc v3.89 (K390, K391, K392) — Poste perturbée (jamais après la fin), marché sans les lots des personnages liés par
// l'adresse IP (marche_offres), console : alertes Poste / Marché / Arène et « Délier ». Lance le scénario « liensip ».
// Usage : NODE_PATH=…/jsdom node outils/o_v389.js <racine du jeu>
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=4[0-8]\d\b|\?v=49[01]\b/.test(idx) && (idx.match(/\?v=492/g) || []).length >= 70 && lire("version.txt").trim() === "492", "?v=492 partout, version.txt = 492");
const mar = lire("js/marche.js"), pos = lire("js/poste.js"), dev = lire("js/dev-console.js");
vrai(/sb\.rpc\("marche_offres", \{ p_faction: faction \}\)/.test(mar), "marche.js : les lots viennent de marche_offres");
vrai(!/met <b>48 h<\/b>/.test(pos) && !/colis remis dans 48 h/.test(pos), "poste.js : plus de « 48 h » fixe annoncé");
vrai(/admin_liens_ip/.test(dev) && /admin_delier_ip/.test(dev) && /dev-alertes-type/.test(dev), "console : liens IP, délier, filtre par type");
let r = null;
try { r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "liensip"], { encoding:"utf8", env:process.env, timeout:120000 })); }
catch(e){ vrai(false, "scénario liensip : " + (e.stdout || e.message).slice(0, 200)); }
if(r){
  vrai(r.marche && r.marche.appel && r.marche.appel[1].p_faction === "ignis" && r.marche.n === 1 && r.marche.id === 7, "marché : marche_offres(p_faction) et ses lots");
  vrai(r.repli === true, "marché : repli sur la table si la fonction manque");
  vrai(/^[45] h \d+ min$/.test(r.delai_fin) && /^2 j 0 h$|^1 j 23 h$/.test(r.delai_48), "Poste : délai = la fin si elle vient avant 48 h, sinon 48 h");
  vrai(/jusqu'à 48 h/.test(r.bandeau) && /dès la fin des perturbations/.test(r.bandeau), "Poste : bandeau « jusqu'à 48 h … dès la fin »");
  vrai(JSON.stringify(r.entetes) === '["Quand","Type","De → à","Quoi","Pourquoi","Adresse"]', "alertes : colonne Type");
  vrai(r.alertes && r.alertes[0][0] === "📦 Poste" && r.alertes[1][0] === "⚖️ Marché" && r.alertes[1][2] === "1 × Silite pour 9 ₡" && /déliés par un modérateur/.test(r.alertes[1][3])
       && r.alertes[2][0] === "⚔️ Arène" && r.alertes[2][2] === "duel n° 42 — gagné par Dee", "alertes : les trois types, « déliés », le vainqueur");
  vrai(JSON.stringify(r.filtre_arene) === '["⚔️ Arène"]', "alertes : le filtre par type");
  vrai(r.liens && r.liens[0][3] === "Délier" && /lots cachés/.test(r.liens[0][2]) && r.liens[1][3] === "Relier" && /délié par Kyraa/.test(r.liens[1][2]), "fiche : liés / déliés, boutons");
  vrai(JSON.stringify(r.delier) === '[{"p_profil":"d1","p_autre":"s1","p_delier":true}]', "fiche : « Délier » appelle admin_delier_ip");
}
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
