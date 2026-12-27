// ⚠ PÉRIMÉ en partie (v4.00 : ?v=503). Voir o_v400.js.
// Banc v3.99 (K409, K410) — l'annonce de la développeuse (v358) et la phrase du journal après un combat de quête. Scénario « v399s ».
// Usage : NODE_PATH=…/jsdom node outils/o_v399.js <racine du jeu>
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const RAC = process.argv[2] || ".", lire = f => fs.readFileSync(path.join(RAC, f), "utf8");
let pb = 0, ok = 0; const vrai = (c, m) => c ? ok++ : (console.log("✗ " + m), pb++);
const idx = lire("index.html");
vrai(!/\?v=(4\d\d|50[01])\b/.test(idx) && (idx.match(/\?v=502/g) || []).length >= 72 && lire("version.txt").trim() === "502", "?v=502 partout, version.txt = 502");
vrai(idx.includes("js/annonce-dev.js?v=502"), "annonce-dev.js chargé");
const q = lire("js/quetes.js"); vrai(!/journal\(`Emporté par/.test(q) && q.includes("journal(`Ta façon de te battre a plu : ${ef}.`"), "K410 : la phrase du journal");
const brut = execFileSync("node", [path.join(__dirname, "o_banc.js"), RAC, "v399s"], { encoding:"utf8", env:process.env, timeout:120000 });
let r; try{ r = JSON.parse(brut); }catch(e){ r = null; }
vrai(!!r, "le scénario répond"); if(!r){ console.log(brut.slice(0, 1500)); process.exit(1); }
if(process.env.VOIR) console.log(r);
vrai(r.sans_v358 && r.rien, "sans la v358 ou sans annonce : rien");
vrai(r.titre === "<b>Titre</b> A" && r.neutre && /27 décembre/.test(r.date), "titre, date, HTML neutralisé, gras et retours à la ligne");
vrai(r.une_seule === 1 && r.remplacee === "Titre B", "une seule fenêtre ; la nouvelle remplace");
vrai(r.fermee && r.pas_rouverte && String(r.vues) === "8,8" && r.calme === 2, "« J'ai lu » : une fois, renoté si la réponse s'est perdue");
vrai(r.vieille_veille === "C" && r.retiree && r.jamais, "retirée : se referme, ou ne s'ouvre jamais");
vrai(r.attend_saisie && r.attend_jeu && r.puis === "D", "attend la fin d'une saisie ou d'un mini-jeu");
vrai(r.admin_cache && r.dev_voit && r.aucune, "l'onglet : dev seulement");
vrai(r.vide && r.compteur === "7" && r.brouillon === "Bonjour" && r.apercu === "Mise à jour" && r.apercu_muet, "vide refusé, compteur, brouillon gardé, aperçu sans rien noter");
vrai(r.refuse === 0 && r.panne_garde === "Bonjour" && r.un_envoi === 1 && r.vide_apres === "0" && r.encours, "confirmation, panne sans perte, double clic, champs vidés, en cours");
vrai(String(r.retrait) === "12" && r.texte_rendu === "Bonjour", "retirer rend le texte");
console.log(pb ? `\n${pb} problème(s), ${ok} vérification(s) bonnes.` : `\nTout est bon : ${ok} vérifications.`);
process.exit(pb ? 1 : 0);
