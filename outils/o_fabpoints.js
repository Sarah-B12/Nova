// v3.47 (v335, K356) — SOURCE des points de formation du serveur (`_fab_points()`, sql/v335_terrain.sql, BACKEND_PLAN §235) :
//   pour chaque recette de FORMATIONS (js/formations.js), clé « formation:seuil » → points que rapporte UNE fabrication
//   (ptsFab(nom)), plafond CAP_RECETTE par recette ; et, par formation, son nom et sa maîtrise.
//   node outils/o_banc.js . fabpoints
// ⚠ Changer une recette, un seuil, PTS_FAB_SEUILS / PTS_FAB_FORCES ou CAP_RECETTE dans le jeu, c'est changer le serveur
//   (barème dupliqué, §6) : relancer, comparer avec `_fab_points()` en base, passer une migration.
(function(){
  const P = {}, F = {};
  for(const cle of Object.keys(FORMATIONS).sort()){
    F[cle] = { nom: FORMATIONS[cle].nom, maitrise: maitriseDe(cle), recettes: FORMATIONS[cle].recettes.length };
    for(const [seuil, nom] of FORMATIONS[cle].recettes) P[cle + ":" + seuil] = ptsFab(nom);
  }
  const trie = o => { const t = {}; for(const k of Object.keys(o).sort()) t[k] = o[k]; return t; };
  return { cap: CAP_RECETTE, recettes: Object.keys(P).length, formations: trie(F), points: JSON.stringify(trie(P)),
           noms: JSON.stringify(Object.fromEntries(Object.keys(F).sort().map(k => [k, F[k].nom]))) };
})()
