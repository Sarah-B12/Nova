/* ===========================================================
   TERRAIN CÔTÉ SERVEUR — v1.35 (brique 7 du chantier, BACKEND_PLAN §50-55)

   Le terrain (parcelles, cases, drones) et la maison (palier, chantier)
   vivent dans les tables `terrains`, `terrain_parcelles`, `terrain_cases`.
   Le client ne les écrit plus : chaque action appelle SA RPC, qui renvoie
   l'état à jour (`terrain`), et le client l'adopte tel quel.

   ⚠ `terrain` et `maison` sont dans CLES_SERVEUR (serveur.js) : jamais
     persistés, ni dans `donnees` ni dans localStorage. Ils se relisent ici
     (`chargerTerrain`, appelée par `chargerIntegrite` au démarrage, au retour
     sur l'onglet et à l'ouverture du terrain).
   ⚠ L'ABANDON (plante 2 j, animal 3 j), l'USURE des drones et le décalage de
     pause sont appliqués par le serveur ; ses messages arrivent par les
     événements (syncEffetsCombat).
   ⚠ v3.47 (v335, K357) — les TIRAGES (lot de mine et chaque minerai, Sélénite de la
     Veine de cristal, récolte, tonte, travail des drones) sont faits par le SERVEUR,
     qui annonce ce qui est entré (`ajoutes`). Avant : calculés ici, et le serveur ne
     bornait que leur nombre (6 Givrite et un Cristal à chaque coup de pioche).
   ⚠ v3.47 (K358) — en pause, aucun geste de terrain ; les drones ne travaillent
     pas et ne s'usent pas.
   =========================================================== */

let _terrainSynchro = false;   // vrai dès la première lecture serveur (garde des drones)

function appliquerTerrainServeur(t){
  if(!t || typeof t !== "object" || typeof etat === "undefined" || !etat) return;
  if(Array.isArray(t.parcelles)) etat.terrain = { parcelles: normaliserParcelles(t) };
  if(t.maison && typeof t.maison === "object"){
    etat.maison = { palier: t.maison.palier || 0, plot: (t.maison.plot == null ? null : t.maison.plot),
                    chantier: (t.maison.chantier && typeof t.maison.chantier === "object")
                      ? { cible: t.maison.chantier.cible, depose: t.maison.chantier.depose || {}, travail: t.maison.chantier.travail || 0 }
                      : null };
  }
  if(t.integrite && typeof _appliquerIntegrite === "function") _appliquerIntegrite(t.integrite);
  _terrainSynchro = true;
}

async function chargerTerrain(){
  if(typeof SERVEUR_DISPO === "undefined" || !SERVEUR_DISPO || !etat || !etat.inscrit) return;
  try{
    const { data, error } = await sb.rpc("terrain_lire");
    if(error){ console.warn("[terrain] lecture :", error.message); return; }
    if(data && data.ok) appliquerTerrainServeur(data);
  }catch(e){ if(typeof _catchLog === "function") _catchLog(e, "terrain-serveur.js#charger"); }
  /* v3.66 — attendues : le démarrage (bootstrap, via chargerIntegrite) attend chargerTerrain avant son afficher().
     Lancées sans attendre, elles arrivaient parfois après, et la fiche affichait « Aucun (en formation) ». */
  await Promise.all([
    (typeof chargerFormation === "function") ? chargerFormation() : null,   // v3.47 (v335, K356) : la formation, au serveur
    (typeof chargerMunitions === "function") ? chargerMunitions() : null    // v3.49 (v338, K363 A) : le chargeur entamé, au serveur
  ]);
}

/* Messages des refus propres au terrain. Les refus d'`agir` (énergie, prison,
   manque, sac plein, mort, session) sont traités comme dans agirServeur(). */
const TERRAIN_REFUS = {
  acces:        "Ce terrain n'est pas le tien.",
  loin:         "Ton terrain est sur Silène : rentre chez toi pour t'en occuper.",
  chez_soi:     "Ton terrain est dans ta ville : rejoins-la sur la carte pour t'en occuper.",   // v3.05 (v307, K275) : le serveur le vérifie aussi
  occupee:      "Cette place est déjà occupée.",
  hs:           "Structure à l'arrêt : répare-la (ou démolis-la) avant de t'en servir.",
  epuisee:      "Mine épuisée — démolis-la puis reconstruis-en une.",
  mur:          "Déjà mûr — récolte-le.",
  pas_mur:      "Pas encore mûr.",
  adulte:       "Déjà adulte.",
  jeune:        "Trop jeune — nourris-le encore.",
  drones:       "Retire d'abord les drones du hangar avant de le démolir.",
  pas_de_maison:"Tu n'as pas de logement.",
  pas_de_chantier:"Aucun chantier en cours.",
  chantier:     "Un chantier est déjà en cours.",
  max:          "Palier maximum atteint.",
  hors_recette: "Cette matière n'entre pas dans la recette.",
  assez:        "Déjà assez de cette matière.",
  travaux_faits:"Les travaux sont faits — il ne manque plus que des matières.",
  deposer:      "Dépose d'abord des matières à travailler.",
  coffre:       "Vide d'abord ton rangement avant de démolir.",
  deja:         "Déjà fait aujourd'hui — la remise à zéro est à minuit.",
  marie:        "La maison commune ne se démolit pas pendant le mariage.",          // v1.36
  emmenagement: "Quelqu'un doit emménager dans ta maison : elle ne se démolit pas d'ici là.",   // v2.60 (v274)
  maison:       "Le logement se démolit depuis le sous-onglet Maison.",
  pause:        "Tu es en pause : ton terrain t'attend, rien ne s'y fait d'ici ton retour.",            // v3.47 (v335, K358)
  perime:       "Ce que tu voulais utiliser était périmé : c'est parti à la poubelle. Il en manque maintenant.",   // v3.47 (v335)
  coffre_loin:  "Ton coffre est chez toi : rejoins ta ville sur la carte pour t'en servir.",              // v3.47 (v335)
  /* v3.47 — refus qu'une page à jour ne provoque pas (l'écran était en retard sur le serveur) : avant,
     « Action refusée par le serveur (code) ». */
  vide:         "Il n'y a rien ici : l'écran n'était pas à jour.",
  parcelle:     "Cette parcelle ne convient pas : l'écran n'était pas à jour.",
  parcelle_vide:"Il n'y a rien à réparer ici.",
  pas_mine:     "Ce n'est pas une mine.",
  plante:       "Cette plante n'existe pas.",
  animal:       "Cet animal n'existe pas.",
  type:         "Ce drone n'existe pas.",
  type_inconnu: "Cette structure n'existe pas.",
  occupe:       "Cet emplacement du hangar est déjà occupé.",
  cible:        "Ce drone ne peut pas servir cette parcelle."
};

function _terrainRefus(data, propres){
  const err = data && data.err;
  // v3.47 (v335) : des lots périmés viennent de quitter le sac (ou le coffre) : on relit les stocks.
  if(err === "perime" && typeof chargerStocksServeur === "function") chargerStocksServeur().then(()=>{ if(typeof afficher === "function") afficher(); });
  if(err === "energie")        journal("Pas assez d'énergie. Attends (+10 %/h) ou monte de niveau.","alerte");
  else if(err === "prison")    journal("Tu es en prison — impossible d'agir jusqu'à ta libération.","alerte");
  else if(err === "sac_plein"){
    // v3.47 (v335) : le serveur tire la récolte et la tonte ; il dit combien de places il fallait.
    if(typeof data.requis === "number" && data.requis > 1)
      journal(`Sac trop plein : il faut ${data.requis} places (tu en as ${Math.max(0, data.disponible|0)}).`,"alerte");
    else journal("Sac plein — fais de la place d'abord.","alerte");
  }
  else if(err === "manque"){
    const it = (typeof item === "function") ? item(data.item) : null;
    journal(`Il te manque : ${it ? it.nom : (data.item || "un objet")}.`,"alerte");
  }
  else if(err === "credits")   journal(`Il faut ${data.prix} ₡.`,"alerte");
  else if(err === "niveau")    journal(`Niveau ${data.requis} requis.`,"alerte");
  else if(err === "mort"){ if(typeof ouvrirCouloirMort === "function") ouvrirCouloirMort(); }
  else if(err === "non_connecte"){ if(typeof alerteSessionPerdue === "function") alerteSessionPerdue(); else journal("Session expirée — recharge la page.","alerte"); }
  else if((propres && propres[err]) || TERRAIN_REFUS[err]) journal((propres && propres[err]) || TERRAIN_REFUS[err],"alerte");
  else { journal(`Action refusée par le serveur (${err || "réponse vide"}).`,"alerte"); console.warn("[terrain] refus :", data); }
}

/* Appel d'une RPC de terrain. `o.solde` : la RPC touche aux crédits (passe par
   la file des crédits, rpcAvecSolde). `o.refus` : messages propres à l'action.
   Renvoie la réponse (ok) ou null. */
async function terrainRpc(nom, args, o){
  o = o || {};
  if(typeof sb === "undefined"){ journal("Serveur indisponible.","alerte"); return null; }
  try{
    const appel = () => (o.solde && typeof rpcAvecSolde === "function") ? rpcAvecSolde(nom, args) : sb.rpc(nom, args || {});
    let { data, error } = await appel();
    // Session perdue : les RPC de terrain refusent AVANT tout effet, on rejoue une fois.
    if(!error && data && data.err === "non_connecte" && typeof reprendreSession === "function" && await reprendreSession()){
      ({ data, error } = await appel());
    }
    if(error){ journal("Le serveur n'a pas répondu — réessaie.","alerte"); console.warn("[terrain]", nom, error.message); return null; }
    if(!data || !data.ok){ _terrainRefus(data, o.refus); return null; }
    if(data.etat && typeof _appliquerEtatStocks === "function") _appliquerEtatStocks(data.etat);
    if(typeof data.energie === "number"){ etat.energie = data.energie; etat.energieMaj = Date.now(); }
    if(data.jauges){ etat.jauges = etat.jauges || {};
      etat.jauges.o2 = data.jauges.o2; etat.jauges.sante = data.jauges.sante; etat.jauges.moral = data.jauges.moral; }
    if(typeof data.solde === "number" && !o.solde && typeof appliquerSoldeServeur === "function") appliquerSoldeServeur(data.solde);
    if(data.terrain) appliquerTerrainServeur(data.terrain);
    return data;
  }catch(e){ journal("Connexion au serveur perdue — réessaie.","alerte"); return null; }
}
