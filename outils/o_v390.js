// ⚠ PÉRIMÉ en partie (v3.91 : ?v=494). Voir o_v391.js.
// Banc v3.90 (K393 → K396) — aperçu du mur (bouton, texte sous le nom, champ à 15 px), filtre « Mes annonces », ✓ du
// bio-dôme et de l'enclos quand tout est fait, nom du marché dans le message de vente (v350). Lance le scénario « v390s ».
// Usage : NODE_PATH=…/jsdom node outils/o_v390.js <racine du jeu>
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=4[0-8]\d\b|\?v=49[0-2]\b/.test(idx) && (idx.match(/\?v=493/g) || []).length >= 70 && lire("version.txt").trim() === "493", "?v=493 partout, version.txt = 493");
const pp = lire("js/profil-page.js"), ter = lire("css/terrain.css");
vrai(/\.mur-msg \.mur-txt\{ display:block/.test(pp) && /\.mur-ecrire textarea\{ font-size:15px; line-height:1\.5; \}/.test(pp), "mur : texte sous le nom, champ à 15 px");
vrai(/_brancherApercuMur\("#pp-mur-champ"\)/.test(pp) && /_brancherApercuMur\("#mur-champ"\)/.test(lire("js/bootstrap.js")), "mur : aperçu sur son mur et sur celui des autres");
vrai(/\.fait-ok \{/.test(ter) && /\.struct-fait \{/.test(ter), "terrain : styles ✓");
let r = null;
try { r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "v390s"], { encoding:"utf8", env:process.env, timeout:120000 })); }
catch(e){ vrai(false, "scénario v390s : " + (e.stdout || e.message).slice(0, 200)); }
if(r){
  vrai(JSON.stringify(r.mur_boutons) === '["Aperçu","Publier"]' && r.mur_cache_au_depart, "mur : bouton Aperçu avant Publier, aperçu caché au départ");
  const a = r.mur_apercu || {};
  vrai(a.visible && a.champ_cache && a.outils_caches && a.bouton === "Modifier" && a.html === "Bonjour <b>tout</b> le monde<br>ligne 2 &lt;script&gt;", "mur : l'aperçu remplace le champ, même rendu que le mur (gras, retour, HTML échappé)");
  vrai(r.mur_retour.cache && r.mur_retour.champ && r.mur_retour.bouton === "Aperçu" && r.mur_vide, "mur : Modifier revient au champ ; message vide");
  vrai(JSON.stringify(r.ann_boutons) === '["Toutes (4)","Mes annonces (2)"]' && r.ann_miennes === 2 && r.ann_actif === "Mes annonces (2)", "annonces : Mes annonces (n), filtre");
  vrai(r.ann_sans === 0 && r.ann_retombe === "tout" && r.ann_seule === 0, "annonces : pas de bouton sans annonce à soi ni quand on est seul");
  const t = r.ter || {};
  vrai(t.bio_fait && !t.bio_pas_arrose && !t.bio_mur && !t.bio_vide, "bio-dôme : fait = tout arrosé, rien de mûr, au moins une plante");
  vrai(t.enc_fait && !t.enc_jeune && !t.enc_pas_tondu && !t.mine, "enclos : fait = adultes tondus ; un jeune compte « à faire »");
  vrai(t.tuile && !t.tuile_non && t.modale === "✓ Tout est fait pour aujourd'hui. L'arrosage revient à minuit." && !t.modale_non, "terrain : pastille et ligne de la fenêtre, seulement quand c'est fait");
  vrai(JSON.stringify(r.vente.slice(0,2)) === '["Vendu au marché d\'Ignis : 1× voltane pour 40 ₡.","Vendu au marché de la Toundra : 2× sylve pour 18 ₡."]', "vente : « au marché d'Ignis », « de la Toundra »");
}
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
