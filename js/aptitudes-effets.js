/* ===========================================================
   APTITUDES-EFFETS — Effets passifs des aptitudes (LOT 1 : boucle d'action).
   Fonctions pures : elles lisent les nœuds pris (aptPris) et renvoient une
   valeur modifiée. Tout l'équilibrage des aptitudes vit ICI, à un seul endroit ;
   les fichiers de jeu ne portent que des hooks d'une ligne.

   Lot 2 (à venir) : structures & atelier — Filon profond, Réparateur, Chantier,
   Recyclage, Surrégime, Verger, Cultures vivaces, et les 4 nœuds Artisan.
   Effets dormants (non branchés) : zones chaudes/froides (Ignis, Toundra ; −15 % énergie/O₂ prévu, cohérence Endurance),
   PvP (Intrusion), marché des joueurs (Marchand), équipement (Cœur de forge),
   (v1.25 : Fléau du Protocole supprimé, remplacé par Traque — effet serveur.)
   =========================================================== */

function _apt(id){ return typeof aptPris === "function" && aptPris(id); }

/* ---------- Sac ---------- */
function capaciteSac(){ return SAC_MAX + (_apt("pr4") ? 15 : 0); }              // Sac renforcé +15

/* ---------- Énergie ---------- */
/* Sang de magma (ig1) / Isolation (to1) : −15 % en zone chaude / froide. */
function aptZoneThermique(){
  const chaud = _apt("ig1") && typeof enZoneChaude==="function" && enZoneChaude();
  const froid = _apt("to1") && typeof enZoneFroide==="function" && enZoneFroide();
  return (chaud || froid) ? 0.85 : 1;
}
/* v2.52 (K185) — la Survie adoucie : Endurance −10 % (était −15 %), Récupération +1 %/h (était +2).
   ⚠ DUPLIQUÉ au serveur : _terrain_cout (sv4 0,90) et energie_serveur (sv2 +1), v271. */
const APT_ENDURANCE = 0.90, APT_RECUP_H = 1;
/* ⚠ v0.59 — Endurance (sv4) n'était appliquée qu'à l'AFFICHAGE : les actions
   débitaient COUT_TERRAIN brut. agirServeur() l'applique désormais aux motifs
   d'action (voir MOTIFS_ACTION, inventaire.js). */
/* v0.79 — chaque effet de boisson passe par ces mêmes fonctions : un seul
   point de branchement par effet, comme pour les aptitudes. `_boi` vaut 1
   (neutre) tant qu'aucune boisson n'est active. */
function _boi(cle){ return (typeof boissonMod==="function") ? boissonMod(cle, 1) : 1; }
function aptEnergieAction(cout){ return Math.max(1, Math.round(cout * (_apt("sv4") ? APT_ENDURANCE : 1) * aptZoneThermique() * _boi("energie_cout"))); }                                  // Endurance −15 %
/* v1.33g — Endurance SEULE (−15 % ; −10 % depuis la v2.52, K185). Pour les coûts calculés hors des trois
   fonctions ci-dessus : saut en atmosphère (descente/décollage La Braise, Le
   Suaire, Silène ⇄ Triptolème) et vols de vaisseau dans Triptolème (orbite.js). Retour testeur :
   Endurance ne marchait pas en entrant en atmosphère. */
function aptEndurance(cout){ return Math.max(1, Math.round(cout * (_apt("sv4") ? APT_ENDURANCE : 1))); }
/* v1.34b/c — Sauts en atmosphère (descente/décollage La Braise, Le Suaire,
   Silène ⇄ Triptolème) ET vols de vaisseau dans Triptolème (v1.34c) :
   Endurance −15 % et Pas léger −20 % (décisions de l'autrice, 28/09). */
/* v1.99 — retour de l'autrice : les vols en vaisseau ignoraient les boissons. Un vol, un
   saut sont des DÉPLACEMENTS : ils suivent `energie_depl` (Trouble ×0,8, Poussière de route
   ×0,75), comme la marche. `energie_cout` (« par action » : Remontant ×1,25, Gel sec ×1,2,
   Huile claire ×0,8…) reste pour les actions (vol, terrain, mine, sondes…), comme avant. */
function aptSaut(cout){ return Math.max(1, Math.round(cout * (_apt("sv4") ? APT_ENDURANCE : 1) * (_apt("om3") ? 0.8 : 1) * _boi("energie_depl"))); }
function aptEnergieExplore(cout){ return Math.max(1, Math.round(cout * (_apt("sv4") ? APT_ENDURANCE : 1))); }        // Endurance (v1.25 : Repérage n'agit plus ici)
function aptEnergieDeplacement(cout){ let m = 1; if(_apt("om3")) m *= 0.8;   // v1.26 : Voyageur (no4) agit sur le carburant (aptCarburant)
  if(_apt("sv4")) m *= APT_ENDURANCE; m *= aptZoneThermique(); m *= _boi("energie_depl");
  return Math.max(1, Math.round(cout * m)); }   // Pas léger · Endurance · zones (multiplicatif) — Repérage = O₂ seulement
/* v1.26 — Voyageur (no4, Nomades) : −20 % de carburant pour les vols et les
   sauts du vaisseau (décision de l'autrice : il doublait Pas léger). Le
   carburant est une donnée client (etat.carburant). */
/* v1.36ab — décision de l'autrice (03/10, idée d'un testeur) : l'Intelligence
   calcule de meilleures trajectoires — −1 % de carburant par tranche de 10
   points, 20 % au plus (atteint à 200). Se multiplie avec Voyageur (no4). */
function intelBonusVaisseau(){
  const i = (typeof intelligenceEffective === "function") ? intelligenceEffective() : ((etat && etat.competences && etat.competences.intelligence) || 0);
  return Math.max(0, Math.min(0.20, i / 1000));
}
function aptCarburant(litres){ return Math.max(1, Math.ceil(litres * (_apt("no4") ? 0.8 : 1) * (1 - intelBonusVaisseau()))); }
/* O₂ d'un déplacement à découvert : Repérage (om2) −10 %, zones thermiques −15 %. */
/* v4.10 (v367, K422) : × 0,75 avec la Combinaison pressurisée portée (equipO2Mult), en dernier, comme _deplacement_cout / _deplacement_prix. */
function aptO2Deplacement(c){ return Math.max(1, Math.round(c * (_apt("om2") ? 0.9 : 1) * aptZoneThermique() * _boi("o2_cout") * (typeof equipO2Mult==="function" ? equipO2Mult() : 1))); }
function aptRegenEnergie(){ return (_apt("sv2") ? APT_RECUP_H : 0) + (_apt("cu4") ? 1 : 0); }                                                   // Récupération + Organisme (+%/h)

/* ---------- Oxygène ---------- */
function aptO2Bonus(){ return _apt("sv1") ? 1 : 0; }                            // Poumons d'acier −1 (appliqué dans coutO2)

/* ---------- Régénération passive (O₂ / santé / moral) ; l'énergie passe par regenEnergie ---------- */
/* v2.92 (v294, K266) — calculée par le SERVEUR (`regen_aptitudes`) : Photosynthèse (cu3) +5 O₂/h jusqu'à 100,
   Organisme (cu4) +1 santé et +1 moral par heure jusqu'à 60, 24 h rattrapées au plus, rien en prison ni en pause ;
   des jauges déjà pleines ne mettent plus le temps en réserve. Le jeu appelle toutes les 10 minutes s'il a l'une des
   deux aptitudes. Avant : le jeu calculait le gain et l'envoyait à agir(), qui le croyait. */
const REGEN_APPEL_MS = 10 * 60000;
let _regenDer = 0, _regenEnCours = false;
function regenPassif(){
  if(!(_apt("cu3") || _apt("cu4"))) return;
  if(typeof SERVEUR_DISPO !== "undefined" && !SERVEUR_DISPO) return;
  if(!etat || !etat.inscrit || typeof soinServeur !== "function") return;
  const now = Date.now();
  if(_regenEnCours || now - _regenDer < REGEN_APPEL_MS) return;
  _regenDer = now; _regenEnCours = true;
  soinServeur("regen_aptitudes", {}, true).finally(() => { _regenEnCours = false; });
}

/* ---------- Crédits ---------- */
/* ⚠ v2.91 (v293) — RÉFÉRENCE : la récompense des quêtes est calculée par le SERVEUR (`quete_terminer`) avec cette
   formule (Négociant × 1,15, puis boisson « crédits », arrondi). Changer un coefficient = changer aussi le serveur. */
function aptCredits(g){ return Math.round(g * (_apt("no3") ? 1.15 : 1) * _boi("credits")); }                                        // Négociant +15 %
function aptButinExplore(g){ return Math.round(g * (_apt("no3") ? 1.15 : 1)); }        // v1.25 : Repérage ne s'applique plus à l'exploration
/* ⚠ v2.89 (v291) — RÉFÉRENCE : le butin des patrouilles est calculé par le SERVEUR (`patrouille_neutralisee`),
   avec cette formule ; gardée pour outils/o_aptitudes.js. Changer un coefficient = changer aussi le serveur. */
function aptButinCombat(g){ let m = (_apt("no3") ? 1.15 : 1); if(_apt("tr3")) m *= 1.25;   // v1.26 : Cœur de forge (ig4) → Force, plus butin
  if(_apt("om2")) m *= 1.25;                                                        // Repérage
  if(_apt("ig2") && typeof enZoneChaude==="function" && enZoneChaude()) m *= 1.25;  // Fournaise
  m *= _boi("butin");
  return Math.round(g * m); }
function aptCombatBonusProtocole(){ return 0; }   // v1.25 : Fléau du Protocole (tr4) supprimé — gardée à 0 pour actions.js

/* ---------- Combat ---------- */
/* v1.26 — Cœur de forge (ig4) : +5 Force tant qu'une ARME est équipée
   (l'Ordinateur de hacking n'en est pas une). Même règle côté serveur dans
   force_combat_serveur (expéditions, défense). */
const APT_FORGE_FORCE = 15;   // v2.52 (K183) : 5 → 15 ; dupliqué : force_combat_serveur (v271). Pas l'Arène (force_duel_serveur ne le compte pas).
function aptForceForge(){
  if(!_apt("ig4") || !etat.equipement) return 0;
  const hack = (typeof ITEM_HACK!=="undefined") ? ITEM_HACK : "fab_ordinateur_de_hacking";
  const arme = [etat.equipement.arme, etat.equipement.arme2].some(id => id && id !== hack);
  return arme ? APT_FORGE_FORCE : 0;
}
/* ⚠ v0.71 — « Instinct de combat » (tr1) et « Combustion » (ig3) ne retiraient
   que 2 à la dureté de la patrouille. Or la chance de victoire valait alors
   0,22 + 0,0042×(Force − dureté) : 2 points de dureté ne valent que
   +0,84 POINT de victoire. Une aptitude payée un PA ne se voyait donc pas —
   23,7 % de victoire sans elle, 24,5 % avec. Elles agissent maintenant
   directement sur la chance de victoire (voir aptCombatBonusVictoire). */
function aptCombatFcReduc(){ return 0; }
/* Bonus de victoire en patrouille, en points de pourcentage. */
function aptCombatBonusVictoire(){
  return (_apt("tr1") ? 0.08 : 0)      // Instinct de combat : +8 points
       + (_apt("ig3") ? 0.06 : 0);     // Combustion        : +6 points
}
/* v1.36r — Cuirasse (tr2) a quitté les patrouilles (décision de l'autrice,
   01/10) : elle réduit désormais les pertes des expéditions et des attaques du
   Protocole, AU SERVEUR (_cuirasse, v158). Restent ici Trempe et Métabolisme. */
function aptCombatDegats(d){ let m = 1; if(_apt("sv3")) m *= 0.75; return Math.max(1, Math.round(d * m)); } // Métabolisme (v2.54, K188 : Trempe retirée)
// (Discrétion agit désormais sur le taux de patrouille dans patrouille.js — voir chancePatrouille().)

/* ---------- Mine (v3.47, v335, K357) ----------
   Le minage est TIRÉ PAR LE SERVEUR (_mine_tirer) : lot 3 à 6, Surrégime (ro4) × 1,5, Fournaise (ig2, zone chaude)
   × 1,15, boisson « mine » ; chaque minerai : Isolation (to1, zone froide) 15 % de Givrite, sinon Cendrite 40 (24 avec
   l'Œil du mineur, pr3), Voltane 30, Silite 18, Givrite 9 ; Veine de cristal (to4, zone froide ; v3.91 : après Q23, seleniteConnue) 2 % d'un Cristal de
   Sélénite, hors réserve et jamais doublé (K179, K184). aptMoinsCendrite, aptMineLot, aptGivriteForcee et
   aptVeineCristal sont retirées (plus rien ne les lisait). Changer une de ces règles = changer _mine_tirer. */
const APT_VEINE_ITEM = "selenite";   // le Cristal de la Veine, à part dans le compte rendu du minage

/* ---------- Soin (consommables) ---------- */
/* ⚠ v2.92 (v294) — RÉFÉRENCE : le soin des objets est appliqué par le SERVEUR (`soin_consommer`) avec ce coefficient
   (Autarcie × 1,3, arrondi) ; lu par outils/o_soinssrv.js. Changer un coefficient = changer aussi le serveur. */
function aptSoin(soin){ return Math.round(soin * (_apt("cu1") ? 1.3 : 1)); }                                      // Autarcie +30 %

/* ---------- Maison ---------- */
/* ⚠ v0.92 — `aptMaisonParNiveau()` a été SUPPRIMÉE. Elle n'était appelée nulle
   part ET elle était FAUSSE : elle annonçait « 5 par niveau, +1 avec to3 »
   alors que la vraie capacité est `MAISON_PALIERS[].storage` (5/10/18/28/40)
   plus 2 par palier avec to3 — c'est ce que calcule `capaciteMaison()`
   (maison.js) et ce qu'applique `coffre_capacite()` côté serveur. Un barème
   fantôme qui contredit le vrai est pire qu'un barème dupliqué : le prochain
   qui s'y fie introduit une divergence en croyant lire la règle. */

/* ---------- Boutique mobile ---------- */
function aptBoutiquePartout(){ return _apt("no1"); }
function aptBoutiqueSurcout(prix){ return Math.round(prix * 1.1); }                                               // +10 % hors zone

/* ===========================================================
   LOT 2 — Structures & atelier.
   =========================================================== */

/* ---------- Structures (terrain) ---------- */
/* ⚠ v1.35 — trois effets n'existent plus QUE côté serveur (BACKEND_PLAN §51-52),
   car c'est lui qui les applique : réserve de mine (pr1 ×1,5, terrain_batir ; ro1 ×1,3 jusqu'à la v2.55, K189 : ro1
   rend maintenant la RÉPARATION moins chère, integrite.js / reparer_structure), recyclage (ro3 50 %, terrain_demolir), croissance (pr2
   ×1,25, terrain_arroser et terrain_drones). v3.47 (v335, K357) : les TIRAGES (mine, récolte, tonte, drones)
   sont faits par le serveur (_mine_tirer, _recolte_tirer, _tonte_tirer : mêmes formules) ; les fonctions
   ci-dessous ne servent plus qu'à l'affichage (prix, étiquettes). */
function aptCoutStructure(prix){ return Math.round(prix * (_apt("ro2") ? 0.75 : 1)); }                             // Chantier −25 %
function aptStructureLot(n){ return Math.round(n * (_apt("ro4") ? 1.5 : 1)); }                                     // Surrégime +50 % (mine, bio-dôme, enclos)
// v3.47 (v335, K357) : aptBiodomeRecolte (Verger, boisson) et aptTonteBonus (Cultures vivaces, boisson) sont retirées —
//   la récolte et la tonte sont tirées par le serveur (_recolte_tirer, _tonte_tirer : mêmes formules).

/* ---------- Atelier (fabrication) ---------- */
/* v2.88 (v290) — Récup d'atelier (ar1, 20 % : 1 unité du plus gros lot rendue) et Production en série (ar2,
   10 % : 2 objets) sont tirées par le SERVEUR (`atelier_fabriquer`) : aptFabSkip / aptFabSerie retirées. */
// v3.47 : aptFabPoints (0 depuis la v2.04, K117 : l'Apprentissage remplacé par l'Entretien) est retirée ; les points de
//   formation sont comptés par le serveur (_fab_points, produit par outils/o_fabpoints.js).
function aptFabMaitre(){ return _apt("ar4"); }           // Maître-artisan : −1 matière première sur le plus gros lot
