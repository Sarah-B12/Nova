// ⚠ PÉRIMÉ en partie par la v3.65 : il attend ?v=467 (le jeu est en ?v=468) ; le reste vaut toujours.
// Banc v3.64 (des livraisons dans les dernières quêtes ; le permis de vaisseau nomme sa quête) — lancé par l'assistant.
// Usage : node outils/o_v364.js <racine du jeu>
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const sansCom = t => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");

// 0. Version.
{ const idx = lire("index.html");
  vrai(!/\?v=4[0-5]\d\b|\?v=46[0-6]\b/.test(idx) && (idx.match(/\?v=467/g) || []).length >= 70 && lire("version.txt").trim() === "467", "?v=467 partout, version.txt = 467"); }

// Le vrai jeu de données : quêtes, objets, recettes.
const ctx = { console, Date, Math, JSON }; vm.createContext(ctx);
for(const f of ["js/config.js", "js/data.js", "js/formations.js", "js/quetes-data.js"])
  vm.runInContext(lire(f).replace(/^(const|let) /gm, "var "), ctx);
const Q = id => vm.runInContext(`QUETES.find(q => q.id === ${JSON.stringify(id)})`, ctx);
const types = id => Q(id).etapes.map(e => e.defi.type);

// 1. Les étapes attendues, dans l'ordre. Le serveur repère les choix (_choix_etape, _quete_cercles) et le combat de Q30
//    par leur numéro : ils ne doivent pas avoir bougé.
const ATTENDU = {
  q26: ["livraison", "scene", "sequence", "choix"],
  q28: ["livraison", "enigme", "choix"],
  q30: ["livraison", "combat", "crevasse", "scene", "choix"],
  q34: ["traversee", "livraison", "attente", "choix", "scene"],
  q37: ["brouillage", "choix", "crevasse", "livraison", "scene"],
  q40: ["scene", "memoire", "livraison", "choix", "scene"],
  q41: ["sequence", "ronde", "livraison", "choix", "scene"],
  q44: ["livraison", "message", "attente", "choix", "scene"],
};
for(const [id, t] of Object.entries(ATTENDU)) vrai(JSON.stringify(types(id)) === JSON.stringify(t), id + " : " + t.join(" · ") + " (trouvé : " + types(id).join(" · ") + ")");
const SERVEUR_CHOIX = { q26: 3, q28: 2, q30: 4, q34: 3, q37: 1, q40: 3, q41: 3, q44: 3 };   // _choix_etape() en base
for(const [id, n] of Object.entries(SERVEUR_CHOIX)) vrai(types(id)[n] === "choix", id + " : le choix est toujours l'étape " + n + " (serveur)");
vrai(types("q30")[1] === "combat", "q30 : le combat est toujours l'étape 1 (serveur)");

// 2. Les livraisons : objets existants, de plus en plus exigeantes, textes et image présents.
const OBJ = {
  q26: { fab_ration_chaude: 2, fab_kit_de_soin: 1 },
  q28: { fab_plaque_de_coque: 2, fab_circuit_imprime: 1 },
  q30: { fab_composant_avance: 1, fab_cablage: 2 },
  q34: { fab_cellule_d_energie: 3, fab_cablage: 2 },
  q37: { fab_recharge_d_oxygene: 3 },
  q40: { fab_ration_chaude: 4, fab_biogel: 2 },
  q41: { givrite: 3, cristal: 1, fab_composant_avance: 1 },
  q44: { fab_servomoteur: 2, fab_panneau_composite: 1 },
};
for(const [id, o] of Object.entries(OBJ)) {
  const e = Q(id).etapes[types(id).indexOf("livraison")];
  vrai(JSON.stringify(e.defi.objets) === JSON.stringify(o), id + " : livraison " + JSON.stringify(o));
  for(const k of Object.keys(e.defi.objets)) vrai(!!vm.runInContext(`item(${JSON.stringify(k)})`, ctx), id + " : l'objet " + k + " existe");
  vrai(e.indice && e.cible && e.image, id + " : indice, lieu (cible) et image présents");
  vrai(e.arrivee.length >= 1 && e.defi.texte.length >= 1 && e.defi.reussite.length >= 1, id + " : arrivée, demande et réussite écrites");
  vrai(!/Un temps\./.test(JSON.stringify(e)), id + " : pas de « Un temps. »");
}
{ const f = Q("q40").etapes[2].image;
  vrai(f && f.src === "images/quetes/q40/fete.png" && f.repli === "images/quetes/q40/4.png", "q40 : la fête a son image, avec un repli tant qu'elle n'est pas dessinée"); }
vrai(Q("q40").etapes[2].cible.lieu === "e2_base" && Q("q40").etapes[3].cible.lieu === "e2_base", "q40 : la fête et le choix se passent au Nid");
vrai(!Q("q40").etapes[2].cible.dimanche && Q("q40").etapes[3].cible.dimanche === true, "q40 : les préparatifs n'importe quel jour, le choix le dimanche");
vrai(!/labyrinthe/.test(types("q40").join()) && /archives/.test(Q("q40").etapes[1].indice) && /couloirs d'étagères/.test(Q("q40").etapes[1].arrivee[0]), "q40 : plus de labyrinthe, le chemin des archives est raconté");

// 3. Le permis de vaisseau nomme sa quête, plus de « à venir ».
{ const N = "la quête « L'appareil de réserve »";
  vrai(vm.runInContext(`QUETES.some(q => q.nom === "L'appareil de réserve")`, ctx), "la quête « L'appareil de réserve » existe");
  const fic = { "js/vaisseau.js": 3, "js/formations.js": 1, "js/marche.js": 1 };
  for(const [f, n] of Object.entries(fic)) {
    const t = sansCom(lire(f));
    vrai((t.split(N).length - 1) === n, f + " : " + n + " message(s) qui nomment la quête");
    vrai(!/permis[^\n]*à venir/i.test(t), f + " : plus de « à venir » dans les messages du permis");
  }
  vrai(/🔒 <b>Permis de vaisseau requis\.<\/b> Il s'obtient avec la quête « L'appareil de réserve »\. Sans lui : ni achat, ni construction, ni pilotage de vaisseau\./.test(lire("js/vaisseau.js")), "vaisseau : le message 🔒 dans la forme voulue");
}

console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
