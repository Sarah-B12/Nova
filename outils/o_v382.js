// ⚠ PÉRIMÉ en partie par la v3.83 : il attend ?v=485 (le jeu est en ?v=486) ; le reste vaut toujours.
// Banc v3.82 (descente sur La Braise / Le Suaire à 8 L ; halo des messages reçus non lus ; « Mes ventes » sur tous les marchés,
// en lecture seule ailleurs) — lancé par l'assistant.
// Usage : NODE_PATH=…/jsdom node outils/o_v382.js <racine du jeu>   (lance le scénario jsdom « mesventes »)
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
const sansCom = s => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
{ const idx = lire("index.html");
  vrai(!/\?v=4[0-7]\d\b|\?v=48[0-4]\b/.test(idx) && (idx.match(/\?v=485/g) || []).length >= 70 && lire("version.txt").trim() === "485", "?v=485 partout, version.txt = 485"); }
const br = sansCom(lire("js/braise.js"));
vrai(/const PLANETE_LITRES = \[8, 18\];/.test(br), "braise.js : PLANETE_LITRES = 8/18 (serveur : _carburant_saut 'planete', v346)");
vrai((br.match(/planete:true/g) || []).length === 2, "La Braise et Le Suaire marqués planete:true (pas Ancolie)");
vrai(/_payerSaut\(`Descente sur \$\{c\.nom\}`, cs, cle\)/.test(br) && /const cs = coutSautPlanete\(\);/.test(br), "descendreBraise : vérifie et annonce 8 L (coutSautPlanete)");
vrai(/_payerSaut\(`Décollage — \$\{c\.nom\}`, coutSautPlanete\(\), "ecart"\)/.test(br), "decollerBraise : remontée à 8 L");
const co = lire("js/comm.js");
vrai(/\.msg-item\.nouveau \.msg-obj\{[^}]*text-shadow:0 0 8px rgba\(255,170,90,\.85\)/.test(co), "comm.js : halo sur l'objet des reçus non lus (variante 2)");
const ma = sansCom(lire("js/marche.js"));
vrai(/sb\.from\("offres"\)\.select\("\*"\)\.eq\("vendeur_id", _marcheMonId\)/.test(ma), "marche.js : Mes ventes lit toutes MES offres (tous marchés)");
vrai(/html\.mv-ouverte, html\.mv-ouverte body \{ overflow:hidden; \}/.test(lire("css/composants.css")), "composants.css : la page derrière ne défile pas (mv-ouverte)");
let r = null;
try { r = JSON.parse(execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "mesventes"], { encoding: "utf8", env: process.env, timeout: 120000 })); }
catch(e) { ko("scénario mesventes : " + (e.stdout || e.message).slice(0, 200)); }
if(r){
  vrai(r.ouverte && r.bloque && !r.ferme_bloque && r.fond.join() === "true,false,true", "fenêtre ouverte = page bloquée ; Fermer ou clic à côté = débloquée");
  vrai(r.retirer.sort().join() === "1,2", "ici : mes 2 offres, retirables (pas celle d'un autre)");
  vrai(r.blocs.join("|") === "La Toundra:2:ouvert|Le Rouage:1:fermé" && r.boutons_loin === 0, "ailleurs : un volet par marché, aucun bouton ni champ (lecture seule)");
  vrai(r.msg_recus.join("|") === "msg-item nonlu nouveau|msg-item" && r.msg_envoyes.join() === "msg-item nonlu", "halo : reçus non lus seulement (pas les envois)");
  const c = r.cout, S = { fab_navette_legere: [18, 8], fab_vaisseau_maitre: [27, 12], fab_vaisseau_cargo: [36, 16] };
  for(const [v, [s, p]] of Object.entries(S))
    vrai(c[v].saut[0] === s && c[v].planete[0] === p && c[v].braise === p && c[v].suaire === p && c[v].planete[1] === c[v].saut[1] && c[v].ancolie[0] === Math.ceil(s / 2),
      `${v} : saut ${s} L, Braise/Suaire ${p} L (énergie inchangée), Ancolie ${Math.ceil(s / 2)} L`);
}
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
