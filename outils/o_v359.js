// ⚠ PÉRIMÉ en partie par la v3.60 : il attend ?v=462 (le jeu est en ?v=463) ; le reste vaut toujours.
// Banc v3.59 (journaux propres : les trois relances seulement avec un joueur connecté ; le journal des erreurs du serveur ;
// `emprisonner` hors de la liste des fonctions appelées) — lancé par l'assistant. Usage : node outils/o_v359.js <racine du jeu>
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const entre = (src, a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i + 1); if(i < 0 || j < 0) throw new Error("introuvable : " + a); return src.slice(i, j); };

(async () => {
  // 1. Les trois relances : rien tant que personne n'est connecté, la même chose qu'avant ensuite.
  for(const [f, nom, fn] of [["js/debris.js", "debris", "debrisCharger"], ["js/patrouille.js", "patrouille", "chargerFacteurPatrouille"],
                              ["js/aptitudes.js", "dons_pa", "aptConsommerDons"]]){
    const src = lire(f);
    const ctx = { appels: 0, rythmes: {}, pret: false, window: undefined, console }; vm.createContext(ctx);
    vm.runInContext(`function rythme(n, p, f){ rythmes[n] = f; } function _pretASynchro(){ return pret; } function ${fn}(){ appels++; }`, ctx);
    const ligne = src.split("\n").filter(l => l.includes(`rythme("${nom}"`) || l.startsWith("function _aptDonsSiConnecte")).join("\n");
    vm.runInContext(ligne.replace(/if\(typeof window!=="undefined"\)\{[^}]*\}/, `rythme("${nom}", 0, _aptDonsSiConnecte);`), ctx);
    const r = ctx.rythmes[nom];
    if(!r){ ko(`${nom} : relance introuvable`); continue; }
    r(); const avant = ctx.appels; ctx.pret = true; r();
    vrai(avant === 0 && ctx.appels === 1, `${nom} : rien sans joueur connecté, appelée une fois connecté (${avant} puis ${ctx.appels})`);
  }
  vrai(/setTimeout\(_aptDonsSiConnecte, 15000\)/.test(lire("js/aptitudes.js")), "dons de PA : le premier appel (15 s) attend aussi un joueur connecté");

  // 2. Le journal des erreurs du serveur, avec un faux client Supabase PARESSEUX (la requête part à chaque `then`).
  const S = lire("js/serveur.js");
  const bloc = entre(S, "const _rpcErrVues", "function estAdmin(");
  const ctx = { console, Set, String, Object, JSON, Promise, envois: [], requetes: 0, reponse: null, document: undefined }; vm.createContext(ctx);
  vm.runInContext(`
    function _diagSync(type, detail, envoyer){ if(envoyer) envois.push({ type, detail }); }
    function Builder(){ } Builder.prototype.then = function(ok, ko){ requetes++; return Promise.resolve(reponse).then(ok, ko); };
    var sb = { rpc(nom, args){ return new Builder(); } };
  ` + bloc.replace(/^const /gm, "var "), ctx);
  const appel = async (rep, nom = "terrain_lire", args = { p_x: 3 }) => { ctx.reponse = rep; return await vm.runInContext(`sb.rpc(${JSON.stringify(nom)}, ${JSON.stringify(args)})`, ctx); };
  let r = await appel({ data: { ok: true }, error: null });
  vrai(ctx.requetes === 1 && r.data.ok === true && ctx.envois.length === 0, "réponse normale : une requête, réponse intacte, rien noté");
  r = await appel({ data: null, error: { code: "42703", message: "column x does not exist" } });
  vrai(ctx.requetes === 2 && r.error.code === "42703" && ctx.envois.length === 1 && ctx.envois[0].type === "rpc_erreur"
       && ctx.envois[0].detail.fn === "terrain_lire" && JSON.stringify(ctx.envois[0].detail.args) === '["p_x"]', "erreur SQL : notée une fois (fonction, code, noms des arguments sans valeurs)");
  await appel({ data: null, error: { code: "42703", message: "column x does not exist" } });
  vrai(ctx.envois.length === 1, "la même erreur dans la même page : pas notée deux fois");
  await appel({ data: null, error: { code: "PGRST202", message: "Could not find the function" } }, "fonction_disparue");
  vrai(ctx.envois.length === 2, "fonction introuvable (PGRST202) : notée");
  for(const e of [{ code: "", message: "TypeError: Failed to fetch" }, { code: "PGRST301", message: "JWT expired" }, { code: "57014", message: "canceling statement" }])
    await appel({ data: null, error: e }, "x_" + e.code);
  vrai(ctx.envois.length === 2, "réseau, session expirée, délai dépassé : pas notés");
  r = await appel({ data: { ok: false, err: "credits" }, error: null }, "boutique_acheter");
  vrai(ctx.envois.length === 2 && r.data.err === "credits", "refus normal du jeu ({ok:false}) : pas noté, réponse intacte");
  for(let i = 0; i < 30; i++) await appel({ data: null, error: { code: "P0001", message: "e" + i } }, "f" + i);
  vrai(ctx.envois.length === 20, "20 lignes au plus par page (" + ctx.envois.length + ")");

  // 3. `emprisonner` n'est plus comptée comme appelée par le jeu (un vieux commentaire la faisait relever).
  vrai(!/sb\.rpc\(\s*["']emprisonner["']/.test(fs.readdirSync(path.join(RAC, "js")).filter(f => f.endsWith(".js")).map(f => lire("js/" + f)).join("\n")),
       "plus aucun « sb.rpc(\"emprisonner\" » dans le jeu, même en commentaire");

  const idx = lire("index.html");
  vrai(!/\?v=4[0-5]\d\b|\?v=46[01]\b/.test(idx) && (idx.match(/\?v=462/g) || []).length >= 70 && lire("version.txt").trim() === "462", "?v=462 partout, version.txt = 462");
  console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `Banc v3.59 : ${ok} vérifications, tout est bon.`);
  process.exit(pb ? 1 : 0);
})().catch(e => { console.log("✗ le banc a planté : " + (e && e.stack || e)); process.exit(1); });
