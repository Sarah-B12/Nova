// ⚠ PÉRIMÉ en partie par la v3.70 : il attend ?v=472 et un encart sans minuterie (il part seul au bout de 10 s) ; le reste vaut toujours.
// Banc v3.69 (l'encart de résultat ; les bulles restent 5 s ; la mine nomme ses minerais) — lancé par l'assistant.
// Usage : node outils/o_v369.js <racine du jeu>
// (Le rendu dans la page — icônes, survie au changement de vue, clic qui ferme, 2 encarts au plus — a été vérifié
//  avec o_banc.js et un scénario temporaire : voir PASSATION v3.69.)
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const fn = (src, n) => { const i = src.indexOf("function " + n + "("); const j = src.indexOf("\n}", i); return src.slice(i, j + 2); };

// 0. Version.
{ const idx = lire("index.html");
  vrai(!/\?v=4[0-6]\d\b|\?v=47[01]\b/.test(idx) && (idx.match(/\?v=472/g) || []).length >= 70 && lire("version.txt").trim() === "472", "?v=472 partout, version.txt = 472"); }

// 1. La capture : les lignes écrites pendant avecEncart ne font pas de bulle, elles vont dans UN encart.
const S = lire("js/systeme.js");
vrai(/const BULLE_MS = 5000/.test(S), "bulles ordinaires : 5 s");
vrai((S.match(/_bulleOuEncart\(t, type\);/g) || []).length === 2 && !/\n\s*_bulle\(t, type\);/.test(S.slice(S.indexOf("function journal("), S.indexOf("BULLES —"))), "journal() passe toujours par _bulleOuEncart");
{ const ctx = { bulles: [], encarts: [] }; vm.createContext(ctx);
  vm.runInContext("let _encartCapture = null;\nfunction _bulle(t, type){ bulles.push(t); }\nfunction encartResultat(titre, l, x){ encarts.push({ titre, l, x }); }\n"
    + fn(S, "_bulleOuEncart") + "\n" + fn(S, "avecEncart") + "\nfunction journal(t, type){ _bulleOuEncart(t, type); }", ctx);
  vm.runInContext(`journal("avant","")`, ctx);
  const n = vm.runInContext(`avecEncart("Mine", { objets:{ givrite:2 } }, () => { journal("Mine : +2 Givrite.","gain"); journal("Trouvaille doublée !","gain"); })`, ctx);
  vm.runInContext(`journal("après","")`, ctx);
  vrai(n === 2 && ctx.encarts.length === 1 && ctx.encarts[0].l.length === 2 && ctx.encarts[0].titre === "Mine", "deux lignes → un seul encart « Mine »");
  vrai(JSON.stringify(ctx.bulles) === JSON.stringify(["avant", "après"]), "les autres lignes gardent leur bulle ordinaire");
  vm.runInContext(`try{ avecEncart("X", {}, () => { journal("a",""); throw new Error("boum"); }); }catch(e){}`, ctx);
  vm.runInContext(`journal("ensuite","")`, ctx);
  vrai(ctx.bulles[ctx.bulles.length - 1] === "ensuite", "une erreur dans fn ne laisse pas la capture ouverte");
  vrai(vm.runInContext(`avecEncart("Vide", {}, () => {})`, ctx) === 0 && ctx.encarts.length === 1, "rien d'écrit : pas d'encart vide"); }

// 2. Les encarts : à part des bulles ordinaires, tenaces (survivent au changement de vue), fermés au clic.
vrai(/b\.className = "bulle encart tenace " \+ type;/.test(S), "l'encart est « tenace » : il survit à fermerToutesBulles()");
vrai(/const ENCART_MAX = 2;/.test(S) && /filter\(x => !x\.classList\.contains\("encart"\)/.test(fn(S, "_bulleLimiter")), "3 bulles ordinaires + 2 encarts au plus, comptés à part");
vrai(!/\.bulle\.encart[^}]*_t = setTimeout/.test(fn(S, "encartResultat")) && !/setTimeout/.test(fn(S, "encartResultat")), "l'encart ne part pas tout seul");
vrai(/_encEchap\(l\.t\)/.test(fn(S, "encartResultat")), "le texte de l'encart est échappé");

// 3. Branché aux bons endroits.
const T = lire("js/terrain.js"), P = lire("js/patrouille.js"), D = lire("js/debris.js"), O = lire("js/orbite.js"), V = lire("js/voler.js");
vrai(/avecEncart : \(t,x,f\)=>f\(\)\)\("Mine", \{ objets:aj \}/.test(T) && /journal\(`Mine : \$\{noms\.length \? noms\.join\(", "\) : "rien"\}/.test(T) && !/journal\(`Mine : \+\$\{pr\} minerai/.test(T), "mine : encart, minerais nommés");
vrai(/\("Récolte", \{ objets:res\.ajoutes \|\| \{\} \}/.test(T), "récolte : encart");
vrai(/\(_encT, _encX, \(\)=>\{/.test(P) && /"Patrouille neutralisée"/.test(P) && /`−\$\{d\.sante\|0\} santé`/.test(P), "patrouille : encart (victoire, défaite, fuite, piratage)");
vrai(/\("Débris", \{ objets:data\.ajoutes/.test(D), "débris : encart");
vrai(/\("Gisement"/.test(O), "gisement (orbite) : encart");
vrai(/\(_encT, _encX, \(\)=>\{/.test(V) && /" réussi" : " raté"/.test(V), "vol, hack, cambriolage, soute : encart");
for(const [f, src] of [["terrain", T], ["patrouille", P], ["debris", D], ["orbite", O], ["voler", V]])
  vrai(/typeof avecEncart==="function" \? avecEncart : \(t,x,f\)=>f\(\)/.test(src), f + " : repli si avecEncart manque");

console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
