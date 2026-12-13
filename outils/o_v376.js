// ⚠ PÉRIMÉ en partie par la v3.77 : il attend ?v=479 (le jeu est en ?v=480) ; le reste vaut toujours.
// Banc v3.76 (v345 : l'expéditeur apprend que son envoi est récupéré ; se faufiler rapporte de l'XP) — lancé par l'assistant.
// Usage : node outils/o_v376.js <racine du jeu> [v345_poste_patrouille.sql]
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".", SQL = process.argv[3];
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
{ const idx = lire("index.html");
  vrai(!/\?v=4[0-6]\d\b|\?v=47[0-8]\b/.test(idx) && (idx.match(/\?v=479/g) || []).length >= 70 && lire("version.txt").trim() === "479", "?v=479 partout, version.txt = 479"); }
const P = lire("js/patrouille.js");
vrai(/^const XP_PATROUILLE_FAUFILE = 5;/m.test(P), "XP_PATROUILLE_FAUFILE = 5");
vrai(/d\.issue === "faufile"\) journal\(`Tu te faufiles hors de portée de la patrouille\. Rien perdu\$\{d\.xp \? `, \+\$\{d\.xp\} XP` : ""\}\.`/.test(P), "journal : « Rien perdu, +5 XP. »");
vrai(/faufile: XP_PATROUILLE_FAUFILE/.test(lire("outils/o_patrsrv.js")), "o_patrsrv écrit xp.faufile dans _patrouille_cfg");
// La ligne de l'expéditeur, telle que le jeu l'affichera (joliserItems : « 3 × givrite » → « 3 × Givrite »).
{ const I = lire("js/inventaire.js"); const i = I.indexOf("function joliserItems("), j = I.indexOf("\n}", i);
  const ctx = { TOUS_ITEMS: [{ id:"givrite", nom:"Givrite" }] }; vm.createContext(ctx);
  vm.runInContext("let _nomsItems = null;\n" + I.slice(i, j + 2), ctx);
  const t = vm.runInContext(`joliserItems("Lunariss a récupéré ton envoi à la Poste : 3 × givrite (tu reçois 40 ₡).")`, ctx);
  vrai(t === "Lunariss a récupéré ton envoi à la Poste : 3 × Givrite (tu reçois 40 ₡).", "la ligne de l'expéditeur nomme l'objet : " + t); }
if(SQL){ const S = fs.readFileSync(SQL, "utf8");
  vrai((S.match(/insert into public\.evenements\(profil_id, texte, cat\)/g) || []).length === 2 && /o\.statut = 'attente' and o\.de_id is not null and o\.de_id <> moi/.test(S), "v345 : deux lignes pour l'expéditeur (objet, crédits), jamais pour un retour");
  vrai(/"xp":\{"combat":10,"hack":8,"defaite":3,"faufile":5\}/.test(S), "v345 : _patrouille_cfg avec faufile 5");
  vrai(/return x \|\| jsonb_build_object\('ok',true,'choix',p_choix,'issue','faufile','xp',v_xp\);/.test(S), "v345 : faufiler donne l'XP (× Registre)");
  vrai(/revoke all on function public\._patrouille_cfg\(\) from public, anon, authenticated;/.test(S), "v345 : _patrouille_cfg reste interne"); }
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
