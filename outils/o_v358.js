// ⚠ PÉRIMÉ en partie par la v3.59 : il attend ?v=461 (le jeu est en ?v=462) ; le reste vaut toujours.
// Banc v3.58 (les rappels après une réponse perdue, K376 : la compétence d'un choix de quête, le dernier jour d'affût, le saut
// de la Gorge) — lancé par l'assistant. Usage : node outils/o_v358.js <racine du jeu>
// Fait tourner le VRAI code de js/quetes.js, js/quetes-data.js et js/quetes-jeux.js, serveur simulé (réponses de v341).
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const sansConst = s => s.replace(/^(const|let) /gm, "var ");

function monde(serveur){
  const ctx = { console, Date, Math, JSON, Promise, setTimeout, clearTimeout, setInterval: () => 0, clearInterval: () => {},
                lignes: [], appels: [], serveur };
  vm.createContext(ctx);
  vm.runInContext(`
    var etat = {}; var document = undefined; var CAP_COMP = 200;
    var COMPETENCES = [{id:"force",nom:"Force"},{id:"agilite",nom:"Agilité"},{id:"intelligence",nom:"Intelligence"}];
    function journal(t, ton){ lignes.push({ t, ton }); }
    function sauvegarder(){} async function sauverMaintenant(){ return true; } async function sauverSurServeur(){}
    function jourDeJeu(){ return 100; } function afficher(){} function adopterXpTotal(){} function _catchLog(){}
    function gagnerPA(n){ etat.pa = (etat.pa|0) + n; } function fermerOrbite(){} function majApresDeplacement(){}
    function surfaceCfg(){ return { lieux:[{ id:"chute", x:510, y:620 }] }; }
    var sb = { rpc: async (nom, args) => { appels.push(nom); return serveur(nom, args); } };
    async function rpcAvecSolde(nom, args){ return sb.rpc(nom, args); }
  `, ctx);
  for(const f of ["js/quetes-data.js", "js/quetes.js", "js/quetes-jeux.js"]) vm.runInContext(sansConst(lire(f)), ctx);
  vm.runInContext(`rafraichirQuetes = function(){}; queteArrivee = function(){};`, ctx);
  return ctx;
}
const E = (c, s) => vm.runInContext(s, c);
// Une fiche de niveau 3 : 6 points de niveau, tous placés en Force (16) — 30 de départ à part.
const fiche = `etat = { niveauCredite:3, competences:{ force:16, agilite:10, intelligence:10 }, pointsCompetence:0,
                        quetes:{ done:[], paRecu:[], gardiens:true, active:null } }`;

(async () => {
  // 1. Choix « compétence » payé, réponse reçue : +1, et la quête est notée.
  { const c = monde(() => ({ data:{ ok:true, gains:{ comp:"agilite" }, credits:0, xp:2500 } })); E(c, fiche);
    await E(c, `_gainChoixQ("q24", 1)`);
    vrai(E(c, `etat.competences.agilite`) === 11 && E(c, `(etat.compChoix||[]).includes("q24")`), "payé : +1 Agilité, noté");
  }
  // 2. Réponse perdue, puis « déjà payé » (v341 : avec les gains et la limite) : le point est rattrapé.
  { let n = 0; const c = monde(() => (++n === 1 ? { data:null } : { data:{ ok:true, deja:true, gains:{ comp:"agilite" }, pts:{ max:7, niveau:3 } } }));
    E(c, fiche);
    await E(c, `_gainChoixQ("q24", 1)`);
    vrai(E(c, `etat.competences.agilite`) === 10 && E(c, `etat.choixAttente && etat.choixAttente.q24`) === 1, "perdue : rien d'ajouté, le choix attend");
    await E(c, `choixRejouer()`);
    vrai(E(c, `etat.competences.agilite`) === 11 && E(c, `(etat.compChoix||[]).includes("q24")`), "rappel « déjà » : +1 Agilité rattrapé");
    vrai(c.lignes.some(l => /perdu en route : \+1 Agilité/.test(l.t)), "le journal le dit");
  }
  // 3. Déjà ajouté avant la v3.58 (pas de marque, fiche pleine) : rien de plus, on note.
  { const c = monde(() => ({ data:{ ok:true, deja:true, gains:{ comp:"agilite" }, pts:{ max:7, niveau:3 } } }));
    E(c, `etat = { niveauCredite:3, competences:{ force:16, agilite:11, intelligence:10 }, pointsCompetence:0, quetes:{ done:[], active:null } }`);
    await E(c, `_gainChoixQ("q24", 1)`);
    vrai(E(c, `etat.competences.agilite`) === 11 && E(c, `(etat.compChoix||[]).includes("q24")`), "déjà ajouté : aucun point en double, noté");
  }
  // 4. Niveau pas encore le même des deux côtés : on ne touche à rien (ni point, ni marque).
  { const c = monde(() => ({ data:{ ok:true, deja:true, gains:{ comp:"agilite" }, pts:{ max:10, niveau:4 } } })); E(c, fiche);
    await E(c, `_gainChoixQ("q24", 1)`);
    vrai(E(c, `etat.competences.agilite`) === 10 && !E(c, `(etat.compChoix||[]).includes("q24")`), "niveaux différents : rien, on réessaiera");
  }
  // 5. À la connexion (quete_choix_retro, v341 : comps + pts) : rattrapé une fois, pas deux.
  { const rep = { data:{ ok:true, payes:[], comps:[{ quete:"q24", comp:"intelligence" }, { quete:"q28", comp:"force" }], pts:{ max:8, niveau:3 } } };
    const c = monde(() => rep); E(c, fiche);
    await E(c, `choixRetro()`);
    vrai(E(c, `etat.competences.intelligence`) === 11 && E(c, `etat.competences.force`) === 17, "connexion : les deux points manquants rendus");
    await E(c, `choixRetro()`);
    vrai(E(c, `etat.competences.intelligence`) === 11 && E(c, `etat.competences.force`) === 17, "connexion suivante : rien en double");
  }
  // 6. Rattrapage avec une compétence au plafond : un point à placer.
  { const c = monde(() => ({ data:{ ok:true, payes:[], comps:[{ quete:"q24", comp:"force" }], pts:{ max:191, niveau:3 } } }));
    E(c, `etat = { niveauCredite:3, competences:{ force:200, agilite:10, intelligence:10 }, pointsCompetence:0, quetes:{ done:[], active:null } }`);
    await E(c, `choixRetro()`);
    vrai(E(c, `etat.competences.force`) === 200 && E(c, `etat.pointsCompetence`) === 1, "au plafond : un point à placer");
  }
  // 7. L'affût : le 5e jour tenu au serveur, réponse perdue, rappel « déjà tenu » avec n = 5 → l'étape est validée.
  { const c = monde(() => ({ data:{ ok:true, n:5, deja:true, dernier:"2026-12-06" } }));
    const q = E(c, `queteData("q15")`); const i = q.etapes.findIndex(e => e.defi && e.defi.type === "affut");
    E(c, `etat = { quetes:{ done:[], paRecu:[], gardiens:true, active:{ id:"q15", etape:${i}, _sur:true, _resolu:false, _affut:{ n:4 } } } }`);
    const z = { querySelector: () => ({ disabled:false, addEventListener(t, f){ this.f = f; } }) };
    const bouton = z.querySelector(); z.querySelector = () => bouton;
    E(c, `(function(z, d){ _wireAffut(z, d); })`)(z, q.etapes[i].defi); await bouton.f();
    vrai(E(c, `etat.quetes.active._resolu`) === true, "affût : 5 jours au serveur → étape validée, même sur « déjà tenu »");
  }
  { const c = monde(() => ({ data:{ ok:true, n:3, deja:true, dernier:"2026-12-06" } }));
    const q = E(c, `queteData("q15")`); const i = q.etapes.findIndex(e => e.defi && e.defi.type === "affut");
    E(c, `etat = { quetes:{ done:[], paRecu:[], gardiens:true, active:{ id:"q15", etape:${i}, _sur:true, _resolu:false } } }`);
    const bouton = { disabled:false, addEventListener(t, f){ this.f = f; } };
    E(c, `(function(z, d){ _wireAffut(z, d); })`)({ querySelector: () => bouton }, q.etapes[i].defi); await bouton.f();
    vrai(E(c, `etat.quetes.active._resolu`) === false && c.lignes.some(l => /déjà tenu/.test(l.t)), "affût : 3 jours, « déjà tenu » → pas validée");
  }
  // 8. Le saut de la Gorge rappelé (v341 : « déjà ») → la suite se joue comme pour un saut.
  { const c = monde(() => ({ data:{ ok:true, deja:true, secteur:"ancolie", surface:{ x:510, y:620, abord:false } } }));
    E(c, `etat = { secteur:"ecart", quetes:{ done:[], paRecu:[], gardiens:true, active:{ id:"q20", etape:1, _sur:true, _resolu:false } } }`);
    const bouton = { disabled:false, addEventListener(t, f){ this.f = f; } };
    E(c, `QUETES_JEUX.saut`).wire({ querySelector: () => bouton }, { type:"saut", carte:"ancolie", lieu:"chute" }); await bouton.f();
    vrai(E(c, `etat.secteur`) === "ancolie" && E(c, `etat.ancolie`) === true && E(c, `etat.quetes.active._resolu`) === true, "saut rappelé : en Ancolie, étape validée");
  }
  const idx = lire("index.html");
  vrai(!/\?v=4[0-5]\d\b|\?v=460\b/.test(idx) && (idx.match(/\?v=461/g) || []).length >= 70 && lire("version.txt").trim() === "461", "?v=461 partout, version.txt = 461");
  console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `Banc v3.58 : ${ok} vérifications, tout est bon.`);
  process.exit(pb ? 1 : 0);
})().catch(e => { console.log("✗ le banc a planté : " + (e && e.stack || e)); process.exit(1); });
