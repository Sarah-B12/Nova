// ⚠ PÉRIMÉ en partie (v3.95 : ?v=498). Voir o_v395.js.
// Banc v3.94 (K404) — le câble / la corde (Q17 « Le câble », mission de l'encordeur) : on mesure la distance au TRACÉ
// (segments), avec 3 px de marge au-delà du couloir dessiné, en suivant le tracé dans l'ordre. Vérifié aussi dans un
// vrai navigateur (souris) : centre, ±7, 9,5 px → réussi ; 12 px (hors du couloir) → raté.
// Usage : node outils/o_v394.js <racine du jeu>
const fs = require("fs"), path = require("path"), vm = require("vm");
const RAC = process.argv[2] || ".";
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=4[0-8]\d\b|\?v=49[0-6]\b/.test(idx) && (idx.match(/\?v=497/g) || []).length >= 70 && lire("version.txt").trim() === "497", "?v=497 partout, version.txt = 497");
const mi = lire("js/missions.js"), qj = lire("js/quetes-jeux.js");
vrai(/noeudProche\(pts, N\.prog, x, y, noeudTol\(N\.k\)\)/.test(qj) && /noeudProche\(pts, _noeud\.prog, x, y, noeudTol\(_noeud\.k\)\)/.test(mi), "quête et mission utilisent la même mesure");
const a = mi.indexOf("const NOEUD_TOL"), b = mi.indexOf("function _mNoeudHtml");
const ctx = {}; vm.createContext(ctx); vm.runInContext(mi.slice(a, b).replace(/const /g, "var "), ctx);
const { noeudProche, noeudTol, _noeudTracer } = ctx;
vrai(noeudTol(2) === 11 && noeudTol(0) === 19, "tolérance = demi-couloir + 3");
// un trajet décalé de d le long du tracé k=2 : réussit-on ?
const suivre = (d, k) => { const pts = _noeudTracer(k); let prog = 0;
  for(let i = 1; i < pts.length; i++){ const p = pts[i-1], c = pts[i], dx = c[0]-p[0], dy = c[1]-p[1], l = Math.hypot(dx, dy) || 1;
    const r = noeudProche(pts, prog, c[0] - dy/l*d, c[1] + dx/l*d, noeudTol(k)); if(r.d > noeudTol(k)) return false; prog = r.i; }
  return prog >= pts.length - 2; };
let tous = true; for(let n = 0; n < 30; n++){ if(!suivre(0, 2) || !suivre(7, 2) || !suivre(-7, 2) || !suivre(9.5, 2) || !suivre(14, 0)) tous = false; }
vrai(tous, "dans le couloir (centre, ±7, 9,5 ; 14 au premier tronçon), sur 30 tracés au hasard : toujours réussi");
let jamais = true; for(let n = 0; n < 30; n++){ if(suivre(12, 2)) jamais = false; }
vrai(jamais, "hors du couloir (12 au 3ᵉ tronçon) : toujours raté");
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
