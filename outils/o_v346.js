// Banc v3.46 (v334, couple et enfants) — lancé par l'assistant (Node n'est pas chez l'autrice).
// Usage : node outils/o_v346.js <racine du jeu> <v334_couple.sql>
// Vérifie que chaque refus que les fonctions de couple et d'enfants peuvent renvoyer a son texte dans le jeu,
// et qu'aucun nouveau texte ne porte d'émoji.
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".", SQL = process.argv[3];
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
const ctx = {};
vm.createContext(ctx);
const extraire = (src, nom) => {   // le bloc « const NOM = { … }; », accolades équilibrées
  const i = src.indexOf("const " + nom + " = {"); if(i < 0) return null;
  let j = src.indexOf("{", i), n = 0;
  for(; j < src.length; j++){ if(src[j] === "{") n++; else if(src[j] === "}" && --n === 0) break; }
  return src.slice(i, j + 1) + ";";
};
const couple = lire("js/couple.js"), hist = lire("js/histoires.js");
for(const [src, nom] of [[couple, "UNION_REFUS"], [couple, "FOUILLE_REFUS"], [hist, "HIST_REFUS"]]){
  const bloc = extraire(src, nom); if(!bloc) { console.log("✗ introuvable :", nom); process.exitCode = 1; continue; }
  vm.runInContext(bloc.replace("const " + nom, "this." + nom), ctx);
}
const sql = fs.readFileSync(SQL, "utf8");
const fonctions = { union_agir:"U", union_demander:"U", union_repondre:"U", union_emmenager:"U", union_choisir_faction:"U",
  union_texte_sauver:"U", reserve_deposer:"U", reserve_retirer:"U", enfant_geste:"U", enfant_nommer:"U", histoire_agir:"H", enfant_fouiller:"F" };
const geres = new Set(["non_connecte", "conflit", "delai", "trop_recent", "attente", "hote_sans_maison", "regent", "candidat"]);   // traités à part par _uRefus / l'écran
let manque = 0, vus = 0;
for(const [f, quoi] of Object.entries(fonctions)){
  const m = sql.match(new RegExp("FUNCTION public\\." + f + "\\([\\s\\S]*?\\$function\\$;")); if(!m){ console.log("✗ fonction absente du SQL :", f); manque++; continue; }
  const errs = new Set([...m[0].matchAll(/'err',\s*'([a-z_]+)'/g)].map(x => x[1]));
  for(const x of [...m[0].matchAll(/then '([a-z_]+)'/g)]) errs.add(x[1]);
  errs.add("mort"); errs.add("pause"); errs.add("prison");   // _couple_geste_refus (K350)
  for(const e of errs){
    if(["ok","moi","cible"].includes(e)) continue;
    vus++;
    const t = quoi === "H" ? ((ctx.HIST_REFUS || {})[e] || ctx.UNION_REFUS[e]) : quoi === "F" ? ((ctx.FOUILLE_REFUS || {})[e] || ctx.UNION_REFUS[e]) : ctx.UNION_REFUS[e];
    if(!t && !geres.has(e) && !(e === "manque" && quoi === "H")){ console.log(`✗ ${f} → « ${e} » sans texte`); manque++; }
  }
}
const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
for(const [nom, o] of Object.entries({ UNION_REFUS: ctx.UNION_REFUS, FOUILLE_REFUS: ctx.FOUILLE_REFUS, HIST_REFUS: ctx.HIST_REFUS }))
  for(const [k, v] of Object.entries(o || {})) if(emoji.test(v)){ console.log(`✗ émoji dans ${nom}.${k}`); manque++; }
if(ctx.UNION_REFUS.aucune !== "Aucune demande en cours."){ console.log("✗ UNION_REFUS.aucune écrasé"); manque++; }
console.log(manque ? `${manque} problème(s) sur ${vus} refus` : `✓ ${vus} refus, tous avec leur texte ; aucun émoji ; « aucune » n'est plus écrasé`);
process.exitCode = manque ? 1 : 0;
