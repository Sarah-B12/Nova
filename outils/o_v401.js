// ⚠ PÉRIMÉ en partie (v4.02 : ?v=505). Voir o_v402.js.
// Banc v4.01 (K412, K413) — patrouilles : les trois compétences, celle du choix double ; arène : pas entre personnages liés (v360).
// Usage : NODE_PATH=…/jsdom node outils/o_v401.js <racine du jeu> [chemin de v360_patrouilles_arene.sql]
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".", SQL = process.argv[3], lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=(4\d\d|50[0-3])\b/.test(idx) && (idx.match(/\?v=504/g) || []).length >= 72 && lire("version.txt").trim() === "504", "?v=504 partout, version.txt = 504");
const TMP = path.join(require("os").tmpdir(), "patrsrv_" + process.pid + ".json"), fd = fs.openSync(TMP, "w");   // un fichier : la réponse, longue, serait coupée dans un tube
execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "patrsrv"], { env:process.env, timeout:120000, stdio:["ignore", fd, "inherit"] }); fs.closeSync(fd);
const r = JSON.parse(fs.readFileSync(TMP, "utf8")); fs.unlinkSync(TMP);
vrai(r.n === 600 && Object.values(r.lues).every(Boolean), "o_patrsrv relit les formules du jeu");
const P = lire("js/patrouille.js"), T = eval("(" + P.match(/const PATR_CHANCES = (\{[\s\S]*?\});/)[1] + ")");
const ch = (k, F, A, I) => { const s = (F + A + I + (k === "combat" ? F : k === "faufiler" ? A : I)) / 4, t = T[k]; for(let i = 1; i < t.length; i++) if(s < t[i][0]) return Math.round(100 * (t[i-1][1] + (t[i][1] - t[i-1][1]) * (s - t[i-1][0]) / (t[i][0] - t[i-1][0]))); return Math.round(100 * t[t.length-1][1]); };
vrai([ch("combat",10,10,10), ch("combat",35,26,24), ch("combat",44,44,44), ch("combat",80,26,26)].join() === "22,40,61,69", "combattre : 22, 40, 61 et 69 %");
vrai([ch("faufiler",10,10,10), ch("faufiler",35,26,24), ch("faufiler",44,44,44), ch("pirater",10,10,10), ch("pirater",35,26,24), ch("pirater",44,44,44)].join() === "33,45,59,32,40,51", "se faufiler et pirater");
let perte = 0; for(const k of ["combat", "faufiler", "pirater"]) for(let m = 10; m <= 150; m += 5) for(const a of [10, 20, 40]) { const v = k === "combat" ? .22 + .0042 * (m - 16) : k === "faufiler" ? .3 + m / 300 : .3 + m / 500;
  perte = Math.max(perte, Math.round(100 * v) - (k === "combat" ? ch(k, m, a, a) : k === "faufiler" ? ch(k, a, m, a) : ch(k, a, a, m))); }
vrai(perte <= 3, "personne n'y perd vraiment (au pire " + perte + " points)");
vrai(["combat", "faufiler", "pirater"].every(k => T[k].every((p, i) => !i || (p[0] > T[k][i-1][0] && p[1] > T[k][i-1][1]))), "les courbes montent toujours");
vrai(/Surtout la Force · butin possible/.test(P) && /Surtout l'Agilité · /.test(P) && /"Surtout l'Intelligence · /.test(P), "la fenêtre dit quelle compétence compte le plus");
vrai(/int\/500/.test(P) && /chanceHack/.test(lire("js/sonde.js")), "les sondes gardent leur formule");
vrai(/\n  lie: {2,}"Vous partagez/.test(lire("js/arene.js")), "l'arène : le refus entre personnages liés est dit");
vrai(/au marché et à l'arène/.test(lire("js/dev-console.js")), "la console le dit aussi");
if(SQL){ const s = fs.readFileSync(SQL, "utf8"); vrai(s.includes(r.cfg), "_patrouille_cfg du serveur = celui du jeu"); vrai((s.match(/_lies_ip\(moi, /g) || []).length === 2, "arène : liste et défi filtrés au serveur"); }
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
