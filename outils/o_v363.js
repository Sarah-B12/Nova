// ⚠ PÉRIMÉ en partie par la v3.64 : il attend ?v=466 (le jeu est en ?v=467) ; le reste vaut toujours.
// Banc v3.63 (l'espace en fond : page d'accueil, et côtés du jeu sur ordinateur) — lancé par l'assistant.
// Usage : node outils/o_v363.js <racine du jeu> [dossier des images fonds/]
const fs = require("fs"), path = require("path");
const RAC = process.argv[2] || ".", IMG = process.argv[3] || path.join(RAC, "images/fonds");
const lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const ko = m => { console.log("✗ " + m); pb++; }; const vrai = (c, m) => c ? ok++ : ko(m);
const B = lire("css/base.css"), N = lire("js/navigation.js");
const calque = (B.match(/body::before\{[\s\S]*?\n  \}/) || [""])[0];
vrai(/position:fixed/.test(calque) && /z-index:-1/.test(calque) && /pointer-events:none/.test(calque), "côtés : un calque fixe, derrière le jeu, qui ne prend aucun clic");
vrai(/url\("\.\.\/images\/fonds\/espace\.webp"\)/.test(calque), "côtés : images/fonds/espace.webp (chemin depuis css/)");
vrai(/calc\(50% - 480px\)/.test(calque) && /calc\(50% \+ 480px\)/.test(calque), "côtés : assombri derrière la colonne du jeu (980 px)");
vrai(/var\(--bg\) 100%/.test(calque), "côtés : fondu vers le bas jusqu'au fond du jeu");
vrai(!/background-attachment\s*:\s*fixed/.test((B + N).replace(/\/\*[\s\S]*?\*\//g, "")), "pas de background-attachment: fixed (iPhone)");
vrai(/@media \(max-width:1100px\)\{\s*body::before\{[\s\S]*?position:absolute[\s\S]*?height:420px[\s\S]*?espace_960\.webp/.test(B), "tablette et téléphone : une bande derrière l'en-tête, image légère");
vrai(/#page-entree\{[\s\S]*?url\("images\/fonds\/espace\.webp"\) center \/ cover[\s\S]*?linear-gradient\(160deg,#0a1428,#0a0f1e\); \}/.test(N), "accueil : l'image, un voile, et l'ancien dégradé en dernier (si l'image manque)");
vrai(/@media \(max-width:700px\)\{\s*#page-entree\{ background:[\s\S]*?espace_960\.webp/.test(N), "accueil sur téléphone : l'image légère");
if(fs.existsSync(IMG)){
  for(const [f, max] of [["espace.webp", 300], ["espace_960.webp", 120]]){
    const p = path.join(IMG, f); const ko2 = !fs.existsSync(p);
    vrai(!ko2 && fs.statSync(p).size / 1024 <= max, `${f} présent, ${ko2 ? "?" : Math.round(fs.statSync(p).size / 1024)} Ko (≤ ${max})`);
  }
}
const idx = lire("index.html");
vrai(!/\?v=4[0-5]\d\b|\?v=46[0-5]\b/.test(idx) && (idx.match(/\?v=466/g) || []).length >= 70 && lire("version.txt").trim() === "466", "?v=466 partout, version.txt = 466");
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `Banc v3.63 : ${ok} vérifications, tout est bon.`);
process.exit(pb ? 1 : 0);
