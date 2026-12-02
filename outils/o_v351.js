// ⚠ PÉRIMÉ par la v3.56 : les récits d'expédition (recits.js) sont retirés. Les parties « nom des factions » restent vraies (voir o_v356.js).
// ⚠ PÉRIMÉ en partie par la v3.52 : il attend ?v=454 (le jeu est en ?v=455) ; le reste vaut toujours.
// Banc v3.51 (récits d'expédition, K372 → K374 ; le nom des factions dans les phrases) — lancé par l'assistant (Node n'est
// pas chez l'autrice). Usage : node outils/o_v351.js <racine du jeu>
// Fait TOURNER le code du jeu (config.js, recits.js, le tri du journal de gouvernement.js) dans un bac à sable :
//  (1) toutes les combinaisons de récits (attaque : intro × action × issue × 6 cibles ; défense : × 5 factions) : aucun
//      jeton oublié, longueur de chaque morceau ≤ 145, pas de mot genré connu, pas de réplique du joueur entre guillemets ;
//  (2) chaque phrase du serveur qui reçoit un récit est reconnue, et seulement elle (restés en arrière, absents, duels : non) ;
//  (3) même nouvelle → même récit (le numéro), deux nouvelles → récits variés ;
//  (4) le journal : récit + « — » + bilan, onglet « Faction », bilan corrigé (« contre la Toundra », « Les Nomades ont ») ;
//  (5) rendreLibelles sur toutes les phrases du serveur qui contiennent un nom de faction (N1, 01/12) ;
//  (6) les phrases du jeu qui collaient un nom de faction : plus de « de Le… », « à Les… », « chez La… » ;
//  (7) ?v=454 partout, recits.js chargé avant gouvernement.js.
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const entre = (src, a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i + 1); if(i < 0 || j < 0) throw new Error("introuvable : " + a); return src.slice(i, j); };

const ctx = { console, lignes: [] };
vm.createContext(ctx);
const sansConst = s => s.replace(/^const /gm, "var ");
vm.runInContext(sansConst(lire("js/config.js")), ctx);
vm.runInContext('var OBJECTIFS=[{id:"pillage",nom:"Pillage"},{id:"sabotage",nom:"Sabotage"},{id:"raid",nom:"Raid éclair"},{id:"assaut",nom:"Assaut"}];', ctx);
vm.runInContext(sansConst(lire("js/recits.js")), ctx);
const G = lire("js/gouvernement.js");
vm.runInContext(entre(G, "function _sansPicto(", "\n/* v1.").split("\n")[0], ctx);
vm.runInContext(sansConst(entre(G, "const _BATAILLE_MOTIFS", "/* v3.37 (K333 A")), ctx);
vm.runInContext(sansConst(entre(G, "function _tonServeur(", "      /* ⚠ v3.50 (K370 A) — le serveur ne les efface plus")) + "}\n}", ctx);
vm.runInContext(`var _ANNONCE_MOTIFS = typeof _ANNONCE_MOTIFS !== "undefined" ? _ANNONCE_MOTIFS : [];
  function journal(t, ton, onglet, q){ lignes.push({ t, ton, onglet }); }`, ctx);
const R = c => vm.runInContext(c, ctx);
const FAC = ["ignis", "cultivateurs", "toundra", "rouage", "nomades"];

// ---------- (1) toutes les combinaisons ----------
const GENRES = /(?<!\p{L})(prêt|paré|assommé|sonné|évacué|fier|tout seul|sourd|perdu|blessé|furieux|surpris|persuadé|content|heureux|épuisé|allongé|assis)(?!\p{L})/iu;   // « un seul morceau » : permis
let combis = 0;
for(const [nom, L, issues, jeton, cibles] of [["attaque", "RECITS_ATTAQUE", ["victoire", "defaite"], "{de_cible}", FAC.concat("protocole")],
                                              ["défense", "RECITS_DEFENSE", ["tenue", "percee"], "{de_attaquant}", FAC]]){
  const l = R(L);
  for(const k of ["intro", "action", ...issues]){
    vrai(Array.isArray(l[k]) && l[k].length >= 4, `${nom} : liste ${k} trop courte`);
    for(const t of l[k]){
      const n = t.replace(jeton, "de la Toundra").length;
      vrai(n <= 145, `${nom} ${k} : ${n} caractères — ${t.slice(0, 50)}…`);
      vrai(!GENRES.test(t), `${nom} ${k} : mot genré — ${t}`);
      vrai(!/\{(?!de_cible\}|de_attaquant\})/.test(t), `${nom} ${k} : jeton inconnu — ${t}`);
      vrai(!(nom === "attaque" ? /\{de_attaquant\}/ : /\{de_cible\}/).test(t), `${nom} ${k} : mauvais jeton — ${t}`);
      vrai(/[.!?…]$/.test(t), `${nom} ${k} : pas de point final — ${t}`);
    }
  }
  for(const c of cibles) for(const i of l.intro) for(const a of l.action) for(const is of issues) for(const x of l[is]){
    const s = [i, a, x].join(" ").replace(/\{de_(cible|attaquant)\}/g, R(`facNom(${JSON.stringify(c)}, "de")`));
    combis++;
    if(/\{|\bde (Le|La|Les) [A-Z]|\bde (le|les) (Rhizome|Rouage|Nomades|Protocole)|\bde Ignis|  /.test(s)) ko(`${nom} : combinaison mal formée — ${s}`);
  }
}
vrai(combis > 1500, "combinaisons : " + combis);
// « chaque issue après chaque action » : relu à la main (règles en tête de recits.js) ; ici, le garde-fou de défense :
vrai(!R("RECITS_DEFENSE.action").some(t => /(cours|courir|fonces?) (à|vers) ton poste|sirènes?.*hurl/i.test(t)), "défense : une action redevient une surprise (course vers le poste, sirènes)");

// ---------- (2) quelles phrases reçoivent un récit ----------
const rec = s => R(`recitReconnaitre(${JSON.stringify(s)})`);
const cas = [
  ["{obj:raid} contre {fac:ignis} : succès ! Ta part du butin : 2284 ₡. +22 XP.", "attaque", true],
  ["{obj:pillage} contre {fac:nomades} : échec. L'expédition est repoussée. +11 XP.", "attaque", false],
  ["Assaut victorieux contre le Protocole ! Butin : 1350 ₡. Fragment récupéré : X ! +18 XP.", "attaque", true],
  ["Assaut repoussé par le Protocole. Les pertes sont lourdes. +9 XP.", "attaque", false],
  ["{fac:nomades} a tenté un {obj:raid} contre notre faction — attaque repoussée ! Tu défendais : +22 XP.", "defense", true],
  ["{fac:cultivateurs} a mené un {obj:pillage} contre notre faction — la défense a cédé. Caisse pillée : -3100 ₡. Tu défendais : +9 XP.", "defense", false],
  ["Attaque du Protocole REPOUSSÉE ! Notre défense a tenu. Tu défendais : +10 XP.", "defense", true],
  ["LE PROTOCOLE A FRAPPÉ notre faction — la défense a cédé. 2 objet(s) de défense détruit(s). Tu défendais : +4 XP.", "defense", false],
];
for(const [s, camp, g] of cas){ const r = rec(s); vrai(r && r.camp === camp && r.gagne === g, `reconnu : ${s.slice(0, 60)} → ${JSON.stringify(r)}`); }
for(const s of ["Notre {obj:raid} contre {fac:ignis} a RÉUSSI (3 participant(s)).",
                "Notre assaut contre le Protocole a ÉCHOUÉ (2 participant(s)).",
                "{fac:nomades} a tenté un {obj:raid} contre notre faction — attaque repoussée !",
                "Expédition contre {fac:ignis} annulée : aucun enrôlé n'était en état de combattre.",
                "Attaque du Protocole REPOUSSÉE ! Notre défense a tenu.",
                "LE PROTOCOLE A FRAPPÉ notre faction — la défense a cédé. Les Assembleurs ont récupéré 3 pièce(s) dans les débris.",
                "Pendant ton absence, le Protocole a démonté 2 installation(s) de ton terrain. Rien n'a été emporté — répare-les sur place.",
                "⚔️ Duel contre Kyraa : victoire", "Kyraa te défie à l'arène"])
  vrai(rec(s) === null, "ne doit PAS recevoir de récit : " + s);

// ---------- (3) stable et varié ----------
const recit = (s, num) => R(`recitExpedition(${JSON.stringify(s)}, { num: ${num} })`);
vrai(recit(cas[0][0], 41) === recit(cas[0][0], 41), "même nouvelle → même récit");
const vus = new Set(); for(let n = 1; n <= 60; n++) vus.add(recit(cas[0][0], n));
vrai(vus.size >= 40, "60 nouvelles → au moins 40 récits différents (" + vus.size + ")");
vrai(/des Nomades|aux abords des Nomades|positions des Nomades|lignes des Nomades|troupes des Nomades/.test(
  [...Array(30)].map((_, n) => recit(cas[4][0], n)).join(" ")), "défense contre les Nomades : « des Nomades »");

// ---------- (4) le journal ----------
ctx.lignes.length = 0;
R(`_evenementsAppliquerFond([{ num: 7, cat: "combat", quand: "2026-11-29T18:18:36Z", texte: ${JSON.stringify(cas[4][0])} },
                             { num: 8, cat: "combat", texte: ${JSON.stringify(cas[1][0])} },
                             { num: 9, cat: "combat", texte: "Notre {obj:raid} contre {fac:toundra} a ÉCHOUÉ (1 participant(s)) : leur défense a tenu." }])`);
R(`_evenementsAppliquerFond([{ num: 10, cat: "combat", texte: "Attaque du Protocole REPOUSSÉE ! Notre défense a tenu. Tu défendais : +10 XP." }])`);
const [l1, l2, l3, l4] = ctx.lignes;
vrai(l4 && / — Attaque du Protocole REPOUSSÉE ! Notre défense a tenu\. Tu défendais : \+10 XP\.$/.test(l4.t) && l4.onglet === "faction" && l4.t.length > 200, "journal Protocole : " + (l4 && l4.t));
vrai(l1 && /[.!?…] — Les Nomades ont tenté un raid éclair contre notre faction — attaque repoussée ! Tu défendais : \+22 XP\.$/.test(l1.t), "journal défense : " + (l1 && l1.t));
vrai(l1 && l1.onglet === "faction" && l1.ton === "bataille", "journal défense : onglet Faction, violet");
vrai(l2 && / — Pillage contre les Nomades : échec\./.test(l2.t), "journal attaque : " + (l2 && l2.t));
vrai(l3 && l3.t === "Notre raid éclair contre la Toundra a ÉCHOUÉ (1 participant(s)) : leur défense a tenu.", "resté en arrière : bilan seul, corrigé — " + (l3 && l3.t));

// ---------- (5) les phrases du serveur avec un nom de faction (N1) ----------
const rl = s => R(`rendreLibelles(${JSON.stringify(s)})`);
const attendu = [
  ["Expédition contre {fac:nomades} annulée : aucun enrôlé n'était en état de combattre.", "Expédition contre les Nomades annulée : aucun enrôlé n'était en état de combattre."],
  ["{obj:raid} contre {fac:toundra} : succès ! Aucun butin. +4 XP.", "Raid éclair contre la Toundra : succès ! Aucun butin. +4 XP."],
  ["{obj:assaut} contre {fac:cultivateurs} : échec. L'expédition est repoussée. +5 XP.", "Assaut contre le Rhizome : échec. L'expédition est repoussée. +5 XP."],
  ["Notre {obj:sabotage} contre {fac:nomades} a RÉUSSI (2 participant(s)).", "Notre sabotage contre les Nomades a RÉUSSI (2 participant(s))."],
  ["Notre {obj:raid} contre {fac:ignis} a ÉCHOUÉ (1 participant(s)) : leur défense a tenu.", "Notre raid éclair contre Ignis a ÉCHOUÉ (1 participant(s)) : leur défense a tenu."],
  ["{fac:nomades} a mené un {obj:pillage} contre notre faction — la défense a cédé. Caisse pillée : -10 ₡.", "Les Nomades ont mené un pillage contre notre faction — la défense a cédé. Caisse pillée : -10 ₡."],
  ["{fac:rouage} a tenté un {obj:assaut} contre notre faction — attaque repoussée !", "Le Rouage a tenté un assaut contre notre faction — attaque repoussée !"],
];
attendu.push(
  ["Ton offre de 3 × givrite a disparu de la vitrine de {fac:cultivateurs} pendant la nuit : un casse.", "Ton offre de 3 × givrite a disparu de la vitrine du Rhizome pendant la nuit : un casse."],
  ["Vendu au marché : 1× givrite pour 40 ₡, payés par la caisse de {fac:nomades}.", "Vendu au marché : 1× givrite pour 40 ₡, payés par la caisse des Nomades."],
  ["Kyraa a choisi la cible : le marché de {fac:ignis}.", "Kyraa a choisi la cible : le marché d'Ignis."],
  ["plainte du 29/11, prime de 50 ₡ ({fac:toundra})", "plainte du 29/11, prime de 50 ₡ (la Toundra)"],
  ["Capturé. 6 h de prison ({fac:rouage}), où tu as été conduit. −5 réputation de faction.", "Capturé. 6 h de prison (le Rouage), où tu as été conduit. −5 réputation de faction."],
  ["{fac:nomades} est en prison.", "Les Nomades sont en prison."],
  ["Expédition contre le Protocole annulée.", "Expédition contre le Protocole annulée."]);
for(const [s, a] of attendu) vrai(rl(s) === a, `rendreLibelles : « ${rl(s)} » au lieu de « ${a} »`);
vrai(rl("Transmission de {fac:ignis}, puis de {fac:cultivateurs}. À {fac:nomades} !") === "Transmission d'Ignis, puis du Rhizome. Aux Nomades !", "contractions : " + rl("Transmission de {fac:ignis}, puis de {fac:cultivateurs}. À {fac:nomades} !"));

// ---------- (6) les phrases du jeu ----------
const tous = fs.readdirSync(path.join(RAC, "js")).filter(f => f.endsWith(".js")).map(f => [f, lire("js/" + f)]);
const COLLE = /(\bde|\bà|chez|dans|Rejoins|Rejoindre|rejoindre|marchent sur|appellent) \$\{\s*(?:echapper\()?(?:f\.nom|fc\.nom|_expCibleNom\(|_factionNom\(|_gouvFacNom\(|FACTIONS\.find\([^)]*\)\.nom|facLib\()/;
for(const [f, src] of tous) src.split("\n").forEach((l, i) => { if(COLLE.test(l) && !/^\s*\/\//.test(l)) ko(`nom de faction collé (${f}:${i + 1}) : ${l.trim().slice(0, 120)}`); });
vrai(R('facNom("cultivateurs", "de")') === "du Rhizome" && R('facNom("nomades", "a")') === "aux Nomades" && R('facNom("ignis", "de")') === "d'Ignis" && R('facNom("toundra", "Le")') === "La Toundra", "facNom : formes");

// ---------- (7) version ----------
const idx = lire("index.html");
vrai(!/\?v=45[0-3]\b/.test(idx) && (idx.match(/\?v=454/g) || []).length >= 70, "index.html : ?v=454 partout");
vrai(idx.indexOf("js/recits.js") > 0 && idx.indexOf("js/recits.js") < idx.indexOf("js/gouvernement.js"), "recits.js chargé avant gouvernement.js");
vrai(lire("version.txt").trim() === "454", "version.txt = 454");

console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `Banc v3.51 : ${ok} vérifications (${combis} combinaisons de récits), tout est bon.`);
process.exit(pb ? 1 : 0);
