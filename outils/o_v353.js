// ⚠ PÉRIMÉ en partie par la v3.54 : il attend ?v=456 (le jeu est en ?v=457) ; le reste vaut toujours.
// Banc v3.53 (fragments de la faction et objets du Fléau sur la fiche : UNE PETITE LIGNE chacun, comme la boisson, sans image ;
// rappels v3.52 : images des fragments du Gouvernement à 112 px, « classement du » au Fléau, v340) — lancé par l'assistant.
// Usage : node outils/o_v353.js <racine du jeu> [v340_fleau.sql]
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".", SQL = process.argv[3];
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
(async () => {
  // ---------- le bloc « En ce moment », en faisant tourner atouts.js ----------
  const z = { innerHTML: "", hidden: true, querySelector: () => null, querySelectorAll: () => [] };
  const ctx = { console, Date, Math, encodeURIComponent, setInterval: () => 0, document: undefined };
  vm.createContext(ctx);
  vm.runInContext(`var document = { querySelector: s => s === "#fiche-atouts" ? __z : (s === "#atouts-style" ? {} : null), querySelectorAll: () => [], createElement: () => ({}), head: { appendChild(){} } };
    var __style = 0; function _barStyle(){ __style++; }
    function echapper(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
    var etat = { faction: "nomades" }; var _fleauObjets = {}; var appels = [];
    function fleauObjetsCharger(){ appels.push("fleau"); return Promise.resolve(); }
    var __frags = [];
    var sb = { from: t => ({ select: () => ({ eq: (k, v) => { appels.push(t + ":" + k + "=" + v); return Promise.resolve({ data: __frags, error: null }); } }) }) };`, ctx);
  ctx.__z = z;
  vm.runInContext(lire("js/atouts.js").replace(/^const /gm, "var ").replace(/^let /gm, "var ").replace(/if\(typeof document !== "undefined"\) document\.addEventListener[\s\S]*?\}\);\n/, ""), ctx);
  const R = c => vm.runInContext(c, ctx);
  await R("majAtouts()");
  vrai(z.hidden === true && z.innerHTML === "", "rien d'actif → bloc caché");
  vrai(R("appels").includes("fragments:detenteur=nomades") && R("appels").includes("fleau"), "lit les fragments de SA faction et les objets du Fléau");
  R(`__frags = [{ id:"frag_elan", nom:"Fragment de l'Élan", effet:"Enrôlement −3 % d'énergie.", detenteur:"nomades" }];
     _fleauObjets = { pique: new Date(Date.now() + 5.5*86400000).toISOString(), lentille: new Date(Date.now() - 1000).toISOString() };`);
  await R("majAtouts()");
  vrai(z.hidden === false && R("__style") > 0, "lignes affichées, avec les styles de la boisson");
  vrai(!/<img|images\//.test(z.innerHTML) && !/En ce moment/.test(z.innerHTML), "plus d'image ni de titre");
  vrai((z.innerHTML.match(/class="bo-ligne atout-ligne"/g) || []).length === 2, "deux lignes (le fragment, la pique)");
  vrai(/<b>Fragment de l'Élan<\/b> <span class="itip-gris">· faction<\/span>/.test(z.innerHTML) && /Enrôlement −3 %/.test(z.innerHTML), "fragment : nom, « faction », effet dans la bulle");
  vrai(/<b>Pique du Fléau<\/b> <span class="itip-gris">· 6 j<\/span>/.test(z.innerHTML) && /aucun voleur ne réussit contre toi/.test(z.innerHTML) && /encore 6 jours \(jusqu'au /.test(z.innerHTML), "pique : « 6 j », effet et date dans la bulle");
  vrai(!/lentille/i.test(z.innerHTML), "objet expiré : absent");
  // ---------- branchements ----------
  const idx = lire("index.html"), boot = lire("js/bootstrap.js"), G = lire("js/gouvernement.js");
  const iB = idx.indexOf('id="fiche-boisson"'), iA = idx.indexOf('id="fiche-atouts"'), iV = idx.indexOf('<div class="fiche-comp">');
  vrai(iB > 0 && iA > iB && iA < iV, "fiche : les lignes juste sous la boisson (dans .vitaux)");
  vrai(/<script src="js\/atouts\.js\?v=456"><\/script>/.test(idx), "atouts.js chargé");
  vrai(/await Promise\.all\(t\);\s*\n\s*if\(typeof majAtouts==="function"\) majAtouts\(\);/.test(boot), "connexion : majAtouts après les chargements (objets du Fléau compris)");
  vrai(/\.frag-slot\{ width:112px; height:112px;/.test(G), "Gouvernement : images des fragments à 112 px");
  vrai(!/\+2 si elle tient/.test(G) && /\+1 toutes les 5 défenses, qu'elle tienne ou non/.test(G), "aide Gouvernement : réputation des défenses à jour (K369)");
  vrai(!/\?v=45[0-5]\b/.test(idx) && (idx.match(/\?v=456/g) || []).length >= 70 && lire("version.txt").trim() === "456", "?v=456 partout, version.txt = 456");
  if(SQL){
    const s = fs.readFileSync(SQL, "utf8");
    vrai(/classement du %s/.test(s) && !/format\('Le Fléau, classement de %s/.test(s), "v340 : « classement du »");
    vrai(/revoke all on function public\._fleau_podiums_payer\(\) from public, anon, authenticated/.test(s), "v340 : fonction interne");
  }
  console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `Banc v3.53 : ${ok} vérifications, tout est bon.`);
  process.exit(pb ? 1 : 0);
})().catch(e => { console.log("✗ banc cassé : " + e.stack); process.exit(1); });
