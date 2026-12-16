// ⚠ PÉRIMÉ en partie par la v3.85 : il attend ?v=487 (le jeu est en ?v=488) ; le reste vaut toujours.
// Banc v3.84 (v347, K385) — le récit des duels et le salut d'après-combat. Lance le scénario jsdom « recitduel ».
// Usage : NODE_PATH=…/jsdom node outils/o_v384.js <racine du jeu>
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=4[0-7]\d\b|\?v=48[0-6]\b/.test(idx) && (idx.match(/\?v=487/g) || []).length >= 70 && lire("version.txt").trim() === "487", "?v=487 partout, version.txt = 487");
vrai(/<script src="js\/arene\.js\?v=487"><\/script>\s*<script src="js\/recit-duel\.js\?v=487"><\/script>/.test(idx), "recit-duel.js chargé juste après arene.js");
const rd = lire("js/recit-duel.js");
vrai(/sb\.rpc\("arene_saluer", \{ p_defi: Number\(h\.id\), p_geste: geste \}\)/.test(rd), "le salut passe par arene_saluer (v347)");
vrai((rd.match(/\{ id:"[a-z_]+", +e:"/g) || []).length === 6, "six gestes (les mêmes que le serveur : respect, bravo, revanche, tu_vas_voir, rigole, salut)");
for(const g of ["respect","bravo","revanche","tu_vas_voir","rigole","salut"]) vrai(rd.includes(`id:"${g}"`), `geste ${g}`);
{ const a = rd.indexOf("const RECIT_OUVERTURES"), b = rd.indexOf("function recitDuelsActif");
  const ok3 = ["il n'a pas de doigts", "ils ont tous les deux une tête de canard", "ils n'ont rien eu à faire"];   // l'arbitre, les hologrammes, les soigneurs
  let t = rd.slice(a, b).replace(/\/\/.*$/gm, ""); ok3.forEach(x => { t = t.split(x).join(""); });
  vrai(a > 0 && !/\b(il|elle|ils|elles)\b/.test(t), "aucun « il / elle » sur un combattant dans les phrases (on ne sait pas qui est qui)"); }
const ar = lire("js/arene.js");
vrai(/recitApresAcceptation\(id\)/.test(ar) && (ar.match(/_areneBrancherRecits\(z, hist\);/g) || []).length === 2, "arene.js : récit après acceptation ; « Voir le récit » dans l'arène et dans l'onglet Duels");
vrai(/recitDuels:true/.test(lire("js/etat.js")) && /id="param-recit"/.test(lire("js/parametres.js")), "option « Récit des duels » (activée par défaut) dans les Paramètres");
vrai(/ te salue après votre duel\/\.test\(s\)\) return "message"/.test(lire("js/gouvernement.js")), "le salut reçu s'écrit en vert (quelqu'un s'adresse à toi)");
let r = null;
try { r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "recitduel"], { encoding:"utf8", env:process.env, timeout:120000 })); }
catch(e){ vrai(false, "scénario recitduel : " + (e.stdout || e.message).slice(0, 200)); }
if(r){
  vrai(r.boutons.join() === "41" && r.ouverte && r.lignes_visibles_debut === 0 && r.lignes_visibles_1_5s >= 1 && r.lignes_visibles_1_5s <= 2, "« Voir le récit » sur le duel combattu seulement ; les phrases arrivent une à une");
  vrai(r.apres_passer.lignes === 3 && r.apres_passer.verdict === "DÉFAITE" && r.apres_passer.fin_visible && r.apres_passer.bouton === "Fermer" && r.apres_passer.gestes === 6, "« Passer » : tout s'affiche, verdict, six gestes, « Fermer »");
  vrai(r.salut_rpc.length === 1 && r.salut_rpc[0].p_defi === 41 && r.salut_rpc[0].p_geste === "bravo" && /Tu as salué : 👏 Bien joué/.test(r.salut_affiche) && r.fermee, "un salut part une fois, puis s'affiche ; Fermer ferme");
  vrai(r.meme_recit, "les deux joueurs lisent les mêmes trois phrases");
  vrai(r.cas === 16000 && r.nb_mauvais === 0, "16 000 récits tirés : aucun gabarit oublié, le gagnant finit toujours devant");
  vrai(r.off_boutons === 0 && r.off_ouvre === false && r.param_off === "Activer" && r.param_on === "Désactiver" && r.etat_on === true, "option désactivée : ni bouton ni fenêtre ; le bouton des Paramètres bascule");
  vrai(r.ton_salut === "message" && r.ton_duel === "bataille", "couleurs du journal : salut en vert, duel en violet");
}
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
