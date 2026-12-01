// ⚠ PÉRIMÉ par la v3.53 : le bloc « En ce moment » (cartes, images) est devenu des lignes discrètes — voir o_v353.js.
// Banc v3.52 (« En ce moment » sur la fiche : fragments de la faction, objets du Fléau ; images des fragments agrandies ;
// « classement du » au Fléau, v340) — lancé par l'assistant. Usage : node outils/o_v352.js <racine du jeu> [v340_fleau.sql]
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".", SQL = process.argv[3];
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
(async () => {
  // ---------- le bloc « En ce moment », en faisant tourner atouts.js ----------
  const z = { innerHTML: "", hidden: true };
  const ctx = { console, Date, Math, encodeURIComponent, setInterval: () => 0, document: undefined };
  vm.createContext(ctx);
  vm.runInContext(`var document = { querySelector: s => s === "#fiche-atouts" ? __z : (s === "#atouts-style" ? {} : null), createElement: () => ({}), head: { appendChild(){} } };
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
  vrai(z.hidden === false && /En ce moment/.test(z.innerHTML), "bloc affiché");
  vrai(/images\/items\/frag_elan\.png/.test(z.innerHTML) && /Fragment de l&#39;Élan|Fragment de l'Élan/.test(z.innerHTML) && /Enrôlement −3 %/.test(z.innerHTML), "fragment : image, nom, effet");
  vrai(/images\/items\/fleau_pique\.png/.test(z.innerHTML) && /aucun voleur ne réussit contre toi/.test(z.innerHTML) && /Encore 6 jours \(jusqu'au /.test(z.innerHTML), "pique : effet, jours restants, date — " + (z.innerHTML.match(/Encore[^<]*/) || [""])[0]);
  vrai(!/lentille/.test(z.innerHTML), "objet expiré : absent");
  vrai(/onerror=/.test(z.innerHTML) && /🗡️/.test(z.innerHTML), "sans image : icône de repli");
  // ---------- branchements ----------
  const idx = lire("index.html"), boot = lire("js/bootstrap.js"), G = lire("js/gouvernement.js");
  vrai(/<div id="fiche-atouts" class="fiche-atouts" hidden><\/div>/.test(idx) && idx.indexOf("fiche-atouts") > idx.indexOf('id="medailles"'), "fiche : bloc sous les médailles");
  vrai(/<script src="js\/atouts\.js\?v=455"><\/script>/.test(idx), "atouts.js chargé");
  vrai(/await Promise\.all\(t\);\s*\n\s*if\(typeof majAtouts==="function"\) majAtouts\(\);/.test(boot), "connexion : majAtouts après les chargements (objets du Fléau compris)");
  vrai(/\.frag-slot\{ width:112px; height:112px;/.test(G), "Gouvernement : images des fragments à 112 px");
  vrai(!/\+2 si elle tient/.test(G) && /\+1 toutes les 5 défenses, qu'elle tienne ou non/.test(G), "aide Gouvernement : réputation des défenses à jour (K369)");
  vrai(!/\?v=45[0-4]\b/.test(idx) && (idx.match(/\?v=455/g) || []).length >= 70 && lire("version.txt").trim() === "455", "?v=455 partout, version.txt = 455");
  if(SQL){
    const s = fs.readFileSync(SQL, "utf8");
    vrai(/classement du %s/.test(s) && !/format\('Le Fléau, classement de %s/.test(s), "v340 : « classement du »");
    vrai(/revoke all on function public\._fleau_podiums_payer\(\) from public, anon, authenticated/.test(s), "v340 : fonction interne");
  }
  console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `Banc v3.52 : ${ok} vérifications, tout est bon.`);
  process.exit(pb ? 1 : 0);
})().catch(e => { console.log("✗ banc cassé : " + e.stack); process.exit(1); });
