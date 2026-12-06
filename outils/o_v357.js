// ⚠ PÉRIMÉ en partie par la v3.58 : il attend ?v=460 (le jeu est en ?v=461) ; le reste vaut toujours.
// Banc v3.57 (la fin de quête : le serveur paie d'abord ; une quête restée « au-delà de sa dernière étape » est reprise ;
// Q30 ne dit la réparation du calculateur qu'une fois payée) — lancé par l'assistant. Usage : node outils/o_v357.js <racine du jeu>
// Fait tourner le VRAI code de js/quetes.js et js/quetes-data.js, serveur simulé.
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const sansConst = s => s.replace(/^(const|let) /gm, "var ");

function monde(serveur){
  const ctx = { console, Date, Math, JSON, Promise, setTimeout, clearTimeout, setInterval: () => 0, clearInterval: () => {},
                lignes: [], photos: [], appels: 0, serveur };
  vm.createContext(ctx);
  vm.runInContext(`
    var etat = {}; var document = undefined;
    function journal(t, ton){ lignes.push({ t, ton }); }
    function _photo(){ const a = etat.quetes && etat.quetes.active; photos.push(a ? a.etape : null); }
    function sauvegarder(){ _photo(); }
    async function sauverMaintenant(){ _photo(); return true; }
    function rafraichirQuetes(){} function jourDeJeu(){ return 100; }
    function gagnerPA(n){ etat.pa = (etat.pa|0) + n; }
    function adopterXpTotal(){} function _catchLog(){}
    async function rpcAvecSolde(nom, args){ appels++; return serveur(nom, args); }
  `, ctx);
  vm.runInContext(sansConst(lire("js/quetes-data.js")), ctx);
  vm.runInContext(sansConst(lire("js/quetes.js")), ctx);
  vm.runInContext(`rafraichirQuetes = function(){}; queteArrivee = function(){};`, ctx);   // l'affichage n'est pas testé ici
  return ctx;
}
const Q30 = c => vm.runInContext(`queteData("q30")`, c);
const preparer = (c, etape, resolu) => vm.runInContext(`etat = { verrouMaar:true, quetes:{ done:["q29"], paRecu:["q29"], gardiens:true,
  active:{ id:"q30", etape:${etape}, _sur:true, _resolu:${resolu} } } }`, c);
const payee = { data: { ok: true, credits: 3300, xp: 335, xp_total: 9999 } };

(async () => {
  // 1. Q30 : la réussite ne parle plus du calculateur ; `fin` le dit, une fois payée.
  { const c = monde(() => payee), q = Q30(c), der = q.etapes[q.etapes.length - 1];
    vrai(!der.defi.reussite.join(" ").includes("calculateur"), "Q30 : la réussite de la dernière étape ne parle plus du calculateur");
    vrai(/calculateur l'accepte/.test(q.fin || ""), "Q30 : `fin` porte la réparation du calculateur");
    vrai(q.recompense.flags.verrouMaar === false, "Q30 : la récompense lève toujours le verrou");
  }
  // 2. Paiement accepté : quête faite, drapeaux posés, texte de fin APRÈS « accomplie », jamais d'étape hors de la quête sauvegardée.
  { const c = monde(() => payee), n = Q30(c).etapes.length; preparer(c, n - 1, true);
    await vm.runInContext(`avancerQuete()`, c);
    const e = vm.runInContext(`etat`, c), L = c.lignes.map(l => l.t);
    vrai(e.quetes.active === null && e.quetes.done.includes("q30"), "payée : Q30 faite, plus de quête ouverte");
    vrai(e.verrouMaar === false && e.asulfToundra === true && e.pa === 1, "payée : calculateur réparé, Asulf à La Toundra, 1 PA");
    const iA = L.findIndex(t => /accomplie/.test(t)), iF = L.findIndex(t => /calculateur l'accepte/.test(t));
    vrai(iA >= 0 && iF === iA + 1, "payée : la réparation est dite juste après « accomplie »");
    vrai(c.photos.every(x => x === null || x < n), "payée : aucune sauvegarde n'emporte une étape au-delà de la dernière — " + c.photos);
  }
  // 3. Refus (règle du lendemain) : rien n'est posé, on reste sur la dernière étape résolue, aucun texte de réparation.
  { const c = monde(() => ({ data: { ok: false, err: "lendemain" } })), n = Q30(c).etapes.length; preparer(c, n - 1, true);
    await vm.runInContext(`avancerQuete()`, c);
    const e = vm.runInContext(`etat`, c), L = c.lignes.map(l => l.t).join(" | ");
    vrai(e.quetes.active && e.quetes.active.etape === n - 1 && e.quetes.active._resolu === true, "refus : dernière étape, résolue (le bouton revient)");
    vrai(e.verrouMaar === true && !e.quetes.done.includes("q30"), "refus : calculateur toujours en panne, Q30 pas faite");
    vrai(/à partir de demain/.test(L) && !/calculateur l'accepte/.test(L), "refus : le motif est dit, la réparation non");
  }
  // 4. Page coupée pendant la réponse : ce qui est en base est la dernière étape, résolue (avant : l'étape 5, introuvable).
  { const c = monde(() => new Promise(() => {})), n = Q30(c).etapes.length; preparer(c, n - 1, true);
    vm.runInContext(`avancerQuete()`, c); await new Promise(r => setTimeout(r, 20));
    const a = vm.runInContext(`etat.quetes.active`, c);
    vrai(a.etape === n - 1 && a._resolu === true && c.photos.every(x => x < n), "coupée : on ne sort jamais de la quête avant la réponse");
  }
  // 5. Le cas du testeur : quête payée au serveur, partie restée à l'étape 5 (= nombre d'étapes) → reprise.
  { const c = monde(() => ({ data: { ok: true, deja: true } })), n = Q30(c).etapes.length; preparer(c, n, false);
    const a = vm.runInContext(`queteActive()`, c);
    vrai(a.etape === n - 1 && a._resolu === true && a._sur === true, "reprise : remis sur la dernière étape, résolue");
    vrai(vm.runInContext(`!!etapeActive()`, c), "reprise : l'étape existe (le panneau ne plante plus)");
    await vm.runInContext(`avancerQuete()`, c);
    const e = vm.runInContext(`etat`, c), L = c.lignes.map(l => l.t).join(" | ");
    vrai(e.quetes.done.includes("q30") && e.verrouMaar === false && e.asulfToundra === true && e.pa === 1,
         "reprise : « déjà payée » → calculateur réparé, quête faite, PA donné");
    vrai(/déjà touchée/.test(L) && /calculateur l'accepte/.test(L), "reprise : le journal le dit");
  }
  // 6. Double clic pendant la réponse : un seul paiement demandé, une seule fois « faite ».
  { let lacher; const c = monde(() => new Promise(r => { lacher = () => r(payee); })), n = Q30(c).etapes.length; preparer(c, n - 1, true);
    const p1 = vm.runInContext(`avancerQuete()`, c), p2 = vm.runInContext(`avancerQuete()`, c);
    await new Promise(r => setTimeout(r, 10)); lacher(); await p1; await p2;
    const e = vm.runInContext(`etat`, c);
    vrai(c.appels === 1 && e.quetes.done.filter(x => x === "q30").length === 1, "double clic : un seul appel, Q30 une seule fois dans les quêtes faites");
  }
  // 7. Une étape du milieu avance toujours comme avant.
  { const c = monde(() => payee); preparer(c, 1, true);
    await vm.runInContext(`avancerQuete()`, c);
    vrai(vm.runInContext(`etat.quetes.active.etape`, c) === 2 && c.appels === 0, "étape du milieu : +1, sans appel au serveur");
  }
  const idx = lire("index.html");
  vrai(!/\?v=45\d\b/.test(idx) && (idx.match(/\?v=460/g) || []).length >= 70 && lire("version.txt").trim() === "460", "?v=460 partout, version.txt = 460");
  console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `Banc v3.57 : ${ok} vérifications, tout est bon.`);
  process.exit(pb ? 1 : 0);
})().catch(e => { console.log("✗ le banc a planté : " + (e && e.stack || e)); process.exit(1); });
