// ⚠ PÉRIMÉ en partie par la v3.61 : il attend ?v=463 (le jeu est en ?v=464) ; le reste vaut toujours.
// Banc v3.60 (le duel accepté ne s'écrit plus deux fois : le compte rendu du serveur est noté comme reçu avant d'être tu)
// — lancé par l'assistant. Usage : node outils/o_v360.js <racine du jeu>
// Fait tourner le VRAI code de gouvernement.js (syncEffetsCombat → _evenementsAppliquer, accusé de réception de la v3.50),
// avec un serveur simulé qui renvoie une nouvelle tant qu'aucune sauvegarde ne l'a déclarée reçue.
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const entre = (src, a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i + 1); if(i < 0 || j < 0) throw new Error("introuvable : " + a); return src.slice(i, j); };
const G = lire("js/gouvernement.js");
const bloc = entre(G, "let _xpDejaDit = 0;", "/* v3.35 (K331)").replace(/^(const|let) /gm, "var ");

function monde(){
  const ctx = { console, Set, Number, String, Array, Math, Promise, lignes: [], serveurEvs: [], effets: null }; vm.createContext(ctx);
  vm.runInContext(`
    var etat = { evVus: [] }; var SERVEUR_DISPO = true; var _journalServeur = 0;
    function _catchLog(){} function sauvegarder(){} async function sauverMaintenant(){} function afficher(){}
    function adopterXpTotal(){} async function agirServeur(){} function journal(t){ lignes.push(t); }
    // Le serveur (v339) : une nouvelle reste tant que la dernière sauvegarde (etat.evVus) ne la déclare pas reçue.
    var sb = { rpc: async (nom) => nom === "consommer_effets" ? { data: effets } : { data: serveurEvs.filter(e => true).map(e => ({ ...e })) } };
  ` + bloc + `
    async function _evenementsAppliquerFond(evs){ for(const ev of (evs || [])) journal(ev.texte); }
  `, ctx);
  return ctx;
}
(async () => {
  // L'autrice accepte un duel contre Vortex et gagne : arene.js pose _duelLocal, lance syncEffetsCombat, puis écrit SA ligne.
  const c = monde();
  c.serveurEvs.push({ num: 41, cat: "combat", texte: "⚔️ Duel contre Vortex : victoire. +6 XP." });
  c.effets = { xp: 6, xp_total: 1006 };
  vm.runInContext(`_duelLocal = { adv: "Vortex", xp: 0 }`, c);
  await vm.runInContext(`syncEffetsCombat()`, c);
  const xp = vm.runInContext(`_duelLocal.xp`, c); vm.runInContext(`_duelLocal = null`, c);
  c.lignes.push(`⚔️ Victoire contre Vortex.${xp > 0 ? ` +${xp} XP.` : ""}`);
  vrai(xp === 6, "l'XP du duel est rendue à la ligne de l'Arène (+" + xp + ")");
  vrai(vm.runInContext(`etat.evVus.includes(41)`, c), "le compte rendu du serveur est noté comme reçu (etat.evVus)");
  // Une minute plus tard, la veille relève les nouvelles : le serveur renvoie le compte rendu (la sauvegarde n'est pas encore passée).
  await vm.runInContext(`_evenementsAppliquer(serveurEvs.map(e => ({ ...e })), _evReleveNum())`, c);
  const duels = c.lignes.filter(t => /Vortex/.test(t));
  vrai(duels.length === 1 && duels[0] === "⚔️ Victoire contre Vortex. +6 XP.", "une seule ligne pour le duel : " + JSON.stringify(duels));
  // Une autre nouvelle, arrivée entre-temps, s'écrit toujours (une fois).
  c.serveurEvs.push({ num: 42, cat: "combat", texte: "Pillage contre la Toundra : succès !" });
  await vm.runInContext(`_evenementsAppliquer(serveurEvs.map(e => ({ ...e })), _evReleveNum())`, c);
  await vm.runInContext(`_evenementsAppliquer(serveurEvs.map(e => ({ ...e })), _evReleveNum())`, c);
  vrai(c.lignes.filter(t => /Pillage/.test(t)).length === 1, "les autres nouvelles : écrites une fois");
  // Un duel que le joueur n'a PAS accepté lui-même (il avait lancé le défi) : le compte rendu du serveur s'écrit, une fois.
  c.serveurEvs.push({ num: 43, cat: "combat", texte: "⚔️ Duel contre Nanamy : défaite. +2 XP." });
  await vm.runInContext(`_evenementsAppliquer(serveurEvs.map(e => ({ ...e })), _evReleveNum())`, c);
  await vm.runInContext(`_evenementsAppliquer(serveurEvs.map(e => ({ ...e })), _evReleveNum())`, c);
  vrai(c.lignes.filter(t => /Nanamy/.test(t)).length === 1, "un défi lancé : le compte rendu du serveur, une fois");
  const idx = lire("index.html");
  vrai(!/\?v=4[0-5]\d\b|\?v=46[0-2]\b/.test(idx) && (idx.match(/\?v=463/g) || []).length >= 70 && lire("version.txt").trim() === "463", "?v=463 partout, version.txt = 463");
  console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `Banc v3.60 : ${ok} vérifications, tout est bon.`);
  process.exit(pb ? 1 : 0);
})().catch(e => { console.log("✗ le banc a planté : " + (e && e.stack || e)); process.exit(1); });
