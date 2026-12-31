/* ===========================================================
   ACTIONS — Actions du joueur : repos, exploration, achats, usage, amélioration.
   Le combat n'est plus une « chasse » : il se déclenche via les patrouilles du
   Protocole pendant les déplacements (voir patrouille.js). v3.48 (v337) : réglé par
   le serveur ; resoudreCombat() reste ici comme RÉFÉRENCE de ses formules.
   =========================================================== */
/* ---------- Actions ---------- */
async function reposer(){
  if(etat.enPause){ journal("Personnage en pause.","alerte"); return; }
  if(typeof enPrison==="function" && enPrison()){ journal("Tu es en prison — impossible d'agir jusqu'à ta libération.","alerte"); return; }
  const ville = (typeof villeActuelle==="function") ? villeActuelle() : null;
  const base  = (typeof surBase==="function") && surBase();     // v0.87 : l'auberge du Perchoir (Triptolème)
  if(!ville && !base){ journal("Repos possible seulement en ville, ou à l'auberge de la base.","alerte"); return; }
  if(memeJour(etat.reposLe)){ journal("Tu t'es déjà reposé aujourd'hui — la remise à zéro est à minuit.","alerte"); return; }
  /* v0.91 — logement à l'arrêt : on dort encore dans sa ville, mais pas chez
     soi. Le confort retombe à celui de l'auberge (plafond 70). */
  const chezSoi = (!!ville && ville===etat.faction && !(typeof maisonHS==="function" && maisonHS()));
  const cap = chezSoi?80:70;
  if(etat.jauges.sante>=cap && etat.jauges.moral>=cap){ journal(`Déjà en forme — le repos ne dépasse pas ${cap} (kit/ration pour aller plus haut).`,"alerte"); return; }
  /* v2.92 (v294, K266) — le SERVEUR calcule le repos (`repos()` : lieu, une fois par jour de jeu, chez soi ou non,
     plafond) ; les contrôles ci-dessus ne servent plus qu'à répondre sans appel. Avant : le jeu annonçait le gain. */
  const d = await soinServeur("repos", {});
  if(d && d.err === "deja") etat.reposLe = Date.now();
  if(!d || !d.ok) return;
  etat.reposLe = Date.now();
  const g2 = d.chez_soi ? 25 : 20;
  journal(d.chez_soi ? `Repos chez toi : +${g2} santé/moral (plafond ${d.cap}).` : `Repos à l'auberge : +${g2} santé/moral (plafond ${d.cap}).`,"gain");
  apresAction();
}
/* v2.92 (v294, K266) — appel d'un soin calculé par le serveur (repos, soin_consommer, regen_aptitudes) :
   applique les jauges, le sac et l'énergie renvoyés ; dit le refus. Renvoie la réponse (ou null si injoignable). */
const SOIN_REFUS = {
  lieu:   "Repos possible seulement en ville, ou à l'auberge de la base.",
  deja:   "Tu t'es déjà reposé aujourd'hui — la remise à zéro est à minuit.",
  pause:  "Personnage en pause.",
  prison: "Tu es en prison — impossible d'agir jusqu'à ta libération.",
  item:   "Cet objet ne soigne pas.",
  perime: "Cet objet était périmé : il est parti à la poubelle.",   // v3.48 (v337)
  air:    "Tu respires déjà ici : ton O₂ est au maximum. L'objet reste dans ton sac.",   // v4.07 (v364, K418) ; v4.10 : cité, Perchoir, Nid (à bord, c'est permis)
  plein:  "Tes jauges sont déjà au maximum. L'objet reste dans ton sac."
};
async function soinServeur(nom, args, muet){
  let d = null;
  try{
    const rep = await sb.rpc(nom, args || {});
    if(rep && rep.error) throw new Error(rep.error.message);
    d = rep && rep.data;
  }catch(e){ if(typeof _catchLog === "function") _catchLog(e, "actions.js#" + nom); if(!muet) journal("Le serveur n'a pas répondu — réessaie.","alerte"); return null; }
  if(!d) return null;
  if(d.etat && typeof _appliquerEtatStocks === "function") _appliquerEtatStocks(d.etat);
  if(typeof d.energie === "number"){ etat.energie = d.energie; etat.energieMaj = Date.now(); }
  if(d.jauges){ etat.jauges = etat.jauges || {};
    ["o2","sante","moral"].forEach(g => { if(typeof d.jauges[g] === "number") etat.jauges[g] = d.jauges[g]; }); }
  if(!d.ok && !muet){
    if(d.err === "mort"){ if(typeof ouvrirCouloirMort === "function") ouvrirCouloirMort(); }
    else if(d.err === "forme") journal(`Déjà en forme — le repos ne dépasse pas ${d.cap} (kit/ration pour aller plus haut).`,"alerte");
    else if(d.err === "manque"){ const it = (typeof item === "function") ? item(d.item) : null; journal(`Il te manque : ${it ? it.nom : (d.item || "un objet")}.`,"alerte"); }
    else if(d.err === "non_connecte"){ if(typeof alerteSessionPerdue === "function") alerteSessionPerdue(); }
    else journal(SOIN_REFUS[d.err] || `Action refusée par le serveur (${d.err || "réponse vide"}).`,"alerte");
  }
  if(typeof afficher === "function") afficher();
  return d;
}
/* ⚠ CODE MORT : l'action « Explorer » a été retirée du jeu (GDD §21) et aucun
   bouton ne l'appelle. Elle utilise encore l'ancien modèle (depenserEnergie,
   ajouterAuSac) et créerait des fantômes si on la rebranchait telle quelle. */
function explorer(){
  if(enZoneFaction()){ journal("Exploration impossible en zone de faction.","alerte"); return; }
  if(!depenserEnergie(aptEnergieExplore(ACTION_COUT.explorer)))return;
  gagnerXp(5);
  const d=Math.random();
  if(d<0.55){ const g=aptButinExplore(alea(10,25)+bonusCredits()); etat.credits+=g; journal(`Cache trouvée : +${g} ₡.`,"gain"); apresAction(); }
  else { const g=aptButinExplore(alea(4,10)+bonusCredits()); etat.credits+=g; const mid=tirerMatiere(); let v=alea(1,2); const dbl=Math.random()<chanceDouble(); if(dbl) v*=2; const pris=ajouterAuSac(mid,v); const nm=item(mid).nom; journal(`Ferraille récupérée : +${g} ₡${pris?`, +${pris} ${nm}`:""}${dbl&&pris>0?" (récup ×2)":""}.`+(pris<v?" (sac plein)":""),"gain"); apresAction(); }
}
/* ---------- Combat contre une patrouille — RÉFÉRENCE (v3.48, v337, K360) ----------
   ⚠ Le combat est réglé par le SERVEUR (patrouille_agir → _patrouille_combat), avec ces formules recopiées et
   comparées sur 600 cas (node outils/o_banc.js . patrsrv, qui exécute CETTE fonction, les tirages donnés). Elle ne
   touche plus à rien : elle rend l'issue. Changer un chiffre ici = changer aussi _patrouille_cfg / _patrouille_combat.
   opts.embuscade : la patrouille frappe la première → chance de victoire réduite, pas d'esquive, dégâts majorés. */
function resoudreCombat(opts){
  opts = opts || {};
  const F = forceEffective();
  // Dureté de la patrouille ; v1.31 : sur la carte des débris, dureté +20 (26-46) et 15 XP (debris.js).
  const _deb = (typeof debrisPatrouilleIci==="function" && debrisPatrouilleIci());
  const R = (typeof registreEffets==="function") ? registreEffets() : { durete:0, butin:1, xp:1 };   // v1.45 : Registre
  const cf = Math.max(0, alea(6,26) + (_deb ? DEBRIS_PATR_DURETE : 0) + R.durete - aptCombatFcReduc()
                         + (typeof patrouilleMefianceDurete==="function" ? patrouilleMefianceDurete() : 0));   // v1.83 : méfiance (au-delà de 5 par jour)
  /* v4.01 (v360, K412) : la base suit les TROIS compétences, la Force comptant double (patrChance, js/patrouille.js) ; la dureté joue autour
     de sa moyenne (16). Avant : 0,22 + 0,0042 × (Force − dureté). La Force seule réduit toujours les blessures. Plancher 5 %. */
  const bonusApt = (typeof aptCombatBonusVictoire==="function" ? aptCombatBonusVictoire() : 0)      // Instinct (tr1) + Combustion (ig3)
                 + (typeof aptCombatBonusProtocole==="function" ? aptCombatBonusProtocole() : 0);   // Fléau du Protocole (tr4)
  let pWin = Math.min(0.95, Math.max(0.05, patrChance("combat") + 0.0042*(16 - cf) + bonusApt));
  if(opts.embuscade) pWin = Math.max(0.01, pWin - 0.15);
  if(Math.random() < pWin){
    const xp = Math.round((_deb ? DEBRIS_PATR_XP : ((typeof XP_PATROUILLE==="number") ? XP_PATROUILLE : 10)) * R.xp);
    return { gagne:true, xp, force:F, durete:cf };
  }
  /* Santé perdue : ~16 à Force 0, ~5 à Force 200 (+ patrouille costaude) ; six défaites avant la mort pour un nouveau. */
  let ps = Math.max(3, Math.min(24, Math.round(16 - 0.055*F + cf*0.22)));
  if(opts.embuscade) ps = Math.round(ps*1.3);
  // Esquive (Agilité + jambières) : impossible en embuscade.
  const esq = opts.embuscade ? 0 : Math.min(0.6, agiliteEffective()/400 + (typeof equipEsquive==="function"?equipEsquive()/100:0));
  const esquive = Math.random() < esq; if(esquive) ps = Math.round(ps*0.35);
  // Armure (équipement) puis aptitudes (Métabolisme) ; plancher 3. v1.00 : la part absorbée par l'armure est dite.
  const psAvantArmure = ps;
  if(typeof equipDegatsMult==="function") ps = ps*equipDegatsMult();
  const absorbe = Math.max(0, Math.round(psAvantArmure) - Math.round(ps));
  ps = Math.max(3, aptCombatDegats(Math.round(ps)));
  const pm = Math.max(2, Math.round(ps*0.5));
  return { gagne:false, xp:3, sante:ps, moral:pm, esquive, absorbe, force:F, durete:cf };   // gagnerXp(3) : l'XP d'une défaite
}
/* acheter() supprimée (v0.58) : ancienne boutique mobile, jamais appelée. Voir boutique.js. */
async function utiliser(art){
  const id = (typeof art==="string") ? art : art.id;
  /* v1.93 — K62 : les vivres des réserves (énergie) passent par le serveur (reserves_manger). */
  if(typeof VIVRES_STATION!=="undefined" && VIVRES_STATION[id] && typeof mangerVivre==="function"){ await mangerVivre(id); return; }
  const eff = (typeof effetConso==="function") ? effetConso(id) : null;
  if(!eff || !etat.sac[id]) return;
  /* ⚠ Les jauges appartiennent au SERVEUR (colonnes o2/sante/moral) : retrait de l'objet et soin dans le
     MÊME appel, et les jauges affichées sont celles qu'il renvoie (sinon le gain s'affichait puis disparaissait). */
  /* v2.92 (v294, K266) — le SERVEUR applique le soin (`soin_consommer` : son catalogue, × 1,3 avec Autarcie) ;
     avant, le jeu l'annonçait à agir() et un client modifié pouvait s'en donner autant qu'il voulait. */
  const avant = Object.assign({}, etat.jauges);
  const res = await soinServeur("soin_consommer", { p_item:id });
  if(!res || !res.ok) return;
  const deltas = res.soin || {};
  if(typeof sauverSurServeur === "function"){ try{ sauverSurServeur(); }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "actions.js#soin"); } }

  // Gain RÉEL : le serveur plafonne à 100, annoncer le nominal serait mentir.
  const parts=[];
  for(const g in deltas){
    /* v4.07 (v364, K418) — le gain vient du SERVEUR (`gain`). Comparer à la jauge affichée, parfois en retard, créditait
       l'air de la cité à la Recharge (« +82 O₂ » pour une Recharge de 25, signalé par une joueuse). */
    const gagne = (res.gain && typeof res.gain[g] === "number") ? res.gain[g] : Math.round((etat.jauges[g] ?? 0) - (avant[g] ?? 0));
    parts.push(`+${gagne} ${labelJauge(g)}`);
  }
  const perdu = parts.every(p=>p.startsWith("+0"));
  journal(`${item(id)?item(id).nom:(art.nom||id)} : ${parts.join(", ")}${perdu?" — jauges déjà au maximum":""}.`, perdu?"alerte":"gain");
  apresAction();
}
function ameliorer(cle){ if(etat.pointsCompetence<=0)return; if(etat.competences[cle]>=CAP_COMP){journal("Compétence au maximum (200).","alerte");return;} etat.pointsCompetence--; etat.competences[cle]++; journal(`${COMPETENCES.find(c=>c.id===cle).nom} améliorée (${etat.competences[cle]}).`); afficher(); sauvegarder(); }
function apresAction(){ verifierVital(); afficher(); sauvegarder(); }
/* ⚠ L'évacuation d'urgence est REMPLACÉE par le couloir de la mort : le serveur
   pose profils.mort_le dès qu'une jauge atteint 0 (agir()), et la résurrection
   applique elle-même le retour à la faction et la perte de 30 %. Laisser cette
   version cliente en place produisait une DOUBLE sanction et remettait les
   jauges localement alors que le serveur considère le personnage mort. */
function verifierVital(){ return; }
