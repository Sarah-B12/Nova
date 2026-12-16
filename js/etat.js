/* ===========================================================
   ETAT — État du joueur : création, helpers purs, sauvegarde et chargement (localStorage).
   =========================================================== */
function nouvelEtat(){
  return {
    inscrit:false, nom:"", faction:null, pos:null, metier:null, creeLe:Date.now(), enPause:false, pauseLe:0, factionLe:0, factionChangeBloque:true, email:"", apparenceLe:0, avatar:null, bienvenueVue:false, protocoleActif:true,
    energie:100, energieMaj:Date.now(), reposLe:0, regenMaj:0,
    /* ⚠ `credits` appartient au SERVEUR (colonne protégée, jamais poussée).
       Ce défaut n'est qu'un point de départ local : il était à 1000, si bien
       qu'un nouveau joueur voyait 1 000 ₡ juste après l'inscription puis 0 au
       rechargement, quand chargerDepuisServeur() écrasait la valeur. Le vrai
       montant de départ est le DEFAULT de la colonne profils.credits. */
    credits:0, niveau:1, xp:0, xpTotal:0, niveauCredite:1, pointsCompetence:0, retours:0,   // v0.94 : xp/niveau DÉRIVÉS de profils.xp ; niveauCredite = points déjà donnés
    competences:{ force:10, agilite:10, intelligence:10 },   // égales au départ : aucune voie de Cercle favorisée
    recitDuels:true,   // v3.84 (K385) : la fenêtre du récit des duels (Paramètres) ; false = la ligne du journal seule
    equipement:{ tete:null, torse:null, jambes:null, arme:null, arme2:null, drone:null, implant:null }, equipementDate:{},
    vaisseau:null, vaisseauDate:null, vaisseauAge:{}, vaisseauPv:{}, navetteFin:0, carburant:0, gravier:null, permisVaisseau:false, soute:{}, souteDate:{}, prisonJusqua:0, prisonFaction:null, respecOffert:false,   // v0.94 : la 1re réattribution d'aptitudes est offerte
    /* v0.86 — secteur : "silene" | "ecart" (voir orbite.js). ⚠ Valeur PAR
       DÉFAUT uniquement : ne JAMAIS la répéter dans hydraterEtat, qui
       écraserait alors le secteur relu du serveur — le joueur redescendait sur
       Silène à chaque rechargement, carburant déjà dépensé. */
    secteur:"silene", posEspace:null,
    /* ⚠ Défauts alignés sur ceux des COLONNES profils.o2/sante/moral (100 chacune).
       Ils valaient 90/100/80 : un nouveau joueur voyait 90 % d'O₂ et 80 % de moral
       à l'inscription, avant que chargerJaugesServeur() ne rétablisse les vrais 100.
       Les jauges appartiennent au serveur (jauges_lire / agir) — voir CLES_SERVEUR. */
    jauges:{ o2:100, sante:100, moral:100 },
    sac:{}, sacDate:{}, sacOrdre:[], coffre:{}, coffreDate:{}, maison:{ palier:0, plot:null, chantier:null }, terrain:{ parcelles: Array(N_PLOTS).fill(null) },
    description:"", mur:[], murOuvertA:"amis", journal:[], amis:[], bloques:[], msgRecus:[], msgEnvoyes:[], msgSemes:false, annonces:[],
    formation:null, pas:{}, pasFini:false, pasPlie:false,
    aptitudes:{ pa:0, pris:[] }, marches:{}, marchesSemes:false,
    quetes:{ done:[], active:null }
  };
}

/* ---------- Utilitaires ---------- */
function alea(a,b){ return Math.floor(Math.random()*(b-a+1))+a; }
function bonusCredits(){ return Math.floor(intelligenceEffective()/5); }
/* Chance de « doubler une trouvaille ». v2.51 (K179, option A) : REBRANCHÉE sur le minage, la récolte et la
   tonte (elle n'était plus lue que par l'ancienne action Explorer, retirée). Intelligence ÷ 2000 (10 % à 200)
   + Drone récupérateur équipé (+5 %), plafond 15 % (avant : ÷ 1000, +15 %, 40 %).
   ⚠ C'EST LE SERVEUR QUI TIRE (_chance_trouvaille, v269) : ce calcul ne sert qu'à l'affichage.
   Dupliqué : _chance_trouvaille (Intelligence de donnees + boissons + equip_bonus.intel, moral à 0 → ×0,30). */
const TROUVAILLE_MAX = 0.15;
function chanceDouble(){ return Math.min(TROUVAILLE_MAX, intelligenceEffective()/2000 + (typeof equipDouble==="function" ? equipDouble() : 0)/100); }
// Compétences effectives = compétence de base + bonus d'équipement (helpers définis dans equipement.js).
// Moral à 0 (ou moins) : très grosse pénalité (−70 %) sur Force/Agilité/Intelligence — sans « mort ».
function penaliteMoral(){ return (etat.jauges && etat.jauges.moral <= 0) ? 0.30 : 1; }
/* v0.79 — les boissons du bar ajoutent un bonus PLAT (+/-) aux compétences.
   `_bo` renvoie 0 si bar.js n'est pas chargé ou si aucune boisson n'est active.
   Plancher à 1 : une mauvaise pioche ne doit jamais tomber à zéro, ce qui
   bloquerait les mini-jeux et les combats. */
function _bo(cle, defaut){ return (typeof boissonMod==="function") ? boissonMod(cle, defaut) : (defaut!=null?defaut:0); }
/* v2.52b (K186) — `sansForge` : les combats de QUÊTE et les GARDIENS ne comptent pas le Cœur de forge (il vaut pour
   les patrouilles, les expéditions et la défense, K183 ; les gardiens sont calibrés sans les aptitudes, K177). */
function forceEffective(sansForge){ return Math.max(1, Math.round((etat.competences.force + (typeof equipForce==="function" ? equipForce() : 0) + (!sansForge && typeof aptForceForge==="function" ? aptForceForge() : 0) + _bo("force",0)) * penaliteMoral())); }   // v1.26 : + Cœur de forge
function agiliteEffective(){ return Math.max(1, Math.round((etat.competences.agilite + (typeof equipAgi==="function" ? equipAgi() : 0) + _bo("agilite",0)) * penaliteMoral())); }
function intelligenceEffective(){ return Math.max(1, Math.round((etat.competences.intelligence + (typeof equipInt==="function" ? equipInt() : 0) + _bo("intelligence",0)) * penaliteMoral())); }
// Coût O₂ : l'Agilité réduit jusqu'à −50 % à 200 ; Poumons d'acier −1 ; l'équipement lourd rajoute du coût.
function coutO2(base){ const c = base * (1 - Math.min(0.5, agiliteEffective()/400)) + (typeof equipO2==="function"?equipO2():0); return Math.max(1, Math.round(c - aptO2Bonus())); }
function echapper(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function ageJours(){ return Math.floor((Date.now() - etat.creeLe) / MS_JOUR); }
/* ---------- Sauvegarde ---------- */
/* ⚠ localStorage NE DOIT PAS conserver les données du serveur (stocks, lots,
   `_lotsSynchro`, reflets d'équipement) : au rechargement, `charger()` les
   restaurait telles quelles et `majUsure` croyait les lots synchronisés alors
   qu'aucune réponse serveur n'était encore arrivée — il pouvait donc demander
   au serveur de périmer des lots périmés... dans la copie locale seulement.
   La liste vit dans `serveur.js` (CLES_SERVEUR) : une seule source. */
function _etatLocalPersistable(){
  if(typeof _etatSansStocks === "function") return _etatSansStocks();
  return etat;   // repli : serveur.js absent (ne devrait jamais arriver)
}
function sauvegarder(){ try{ localStorage.setItem(CLE, JSON.stringify(_etatLocalPersistable())); }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "etat.js#1"); } if(typeof planifierSauveServeur==="function") planifierSauveServeur(); }
// Normalise un objet d'état (localStorage OU serveur) vers un état complet et cohérent.
function hydraterEtat(s){
  const base=nouvelEtat();
  const sac = {...(s.sac||{})};
  if(s.materiaux){ for(const k in s.materiaux){ if(s.materiaux[k]>0) sac[k]=(sac[k]||0)+s.materiaux[k]; } }
  /* ⚠ `sac` ne vient plus du localStorage : il arrive de sac_lire(). Tant qu'il est
     vide, on NE FILTRE PAS `sacOrdre` — sinon l'ordre choisi par le joueur au
     glisser-déposer serait effacé à chaque rechargement (le filtre le comparerait
     à un sac vide). Le tri est refait sur le vrai sac dans _appliquerEtatStocks(). */
  const sacConnu = Object.keys(sac).length > 0;
  let ordre = sacConnu ? (s.sacOrdre||[]).filter(id => (sac[id]||0)>0) : (s.sacOrdre||[]).slice();
  for(const id in sac){ if(sac[id]>0 && !ordre.includes(id)) ordre.push(id); }
  return { ...base, ...s,
    /* ⚠ Les sauvegardes existantes (localStorage ET `profils.donnees`) contiennent
       encore `_lotsSynchro:true` et une liste de lots figée : on les neutralise ici,
       sinon le correctif ne prendrait effet qu'après la première réécriture.
       Ces trois valeurs ne sont légitimes que si elles viennent de sac_lire(). */
    lots:[], _lotsSynchro:false, equipeServeur:{}, forceCombatServeur:undefined,
    faction:null,   // relue depuis profils.faction au chargement (bootstrap/navigation)
    /* ⚠ v0.92 — mêmes raisons que `faction` : colonnes serveur, donc aucune
       valeur locale ne doit survivre au rechargement. Les sauvegardes déjà
       écrites en contiennent : on les neutralise ici, sinon le correctif ne
       prendrait effet qu'après la première réécriture. */
    reputation:0, cercles:{}, roleAdmin:null,
    /* ⚠ v0.95 — même raison : la prison vient de mon_etat_prison(), les valeurs
       de travail de leur synchro (voir CLES_SERVEUR / CLES_TRANSITOIRES). Les
       sauvegardes déjà écrites en contiennent : on les neutralise ici. */
    prisonJusqua:0, prisonFaction:null,
    _jourReelMs:undefined, _pauseResteMin:undefined, _pauseResteMax:undefined, _pauseMinJ:undefined, _pauseMaxJ:undefined,
    _aRoleGouv:undefined, _jaugesEchec:undefined, _sacEchec:undefined,
    competences:{...base.competences,...(s.competences||{})},
    /* ⚠ On ne restaure PAS s.jauges : o2/sante/moral sont des colonnes serveur,
       lues par chargerJaugesServeur() au démarrage. Une copie persistée
       s'affichait à sa place le temps de la requête. */
    jauges:{...base.jauges},
    sac, sacOrdre:ordre, coffre:{...(s.coffre||{})},
    soute:{...(s.soute||{})}, souteDate:{...(s.souteDate||{})},
    maison:{ palier:0, plot:null, chantier:null, ...(s.maison&&typeof s.maison.palier==="number" ? s.maison : {}) }, mur:(s.mur||[]),
    aptitudes:{...base.aptitudes, ...(s.aptitudes||{})},
    /* ⚠ `quetes` est reconstruit champ par champ : tout champ non listé ici est
       PERDU au rechargement. `verrous` (v0.91) doit donc y figurer, sinon la
       pénalité d'échec s'effacerait à chaque F5 — l'exploit corrigé reviendrait
       par la fenêtre. */
    quetes:{ done:(s.quetes&&Array.isArray(s.quetes.done))?s.quetes.done:[], active:(s.quetes&&s.quetes.active)||null,
             verrous:(s.quetes&&s.quetes.verrous&&typeof s.quetes.verrous==="object")?s.quetes.verrous:{},
             /* ⚠ v1.17 — `paRecu` (v1.03) n'était PAS listé : perdu à chaque
                rechargement, puis reconstruit depuis `done` par queteEtat().
                Après une remise à zéro par le staff (quête retirée de `done`),
                la quête repayait donc ses PA. Absent = on laisse queteEtat()
                le reconstruire, comme avant. */
             ...((s.quetes && Array.isArray(s.quetes.paRecu)) ? { paRecu:s.quetes.paRecu } : {}),
             /* ⚠ v2.63 — DEUX CHAMPS OUBLIÉS, retrouvés le 09/11 (une testeuse : « le verrou s'est
                ouvert dans la même journée ») :
                · `finJour` (v1.93l) : la date de fin de chaque quête, qui fait attendre le
                  lendemain. Perdue au rechargement : après un F5, la quête suivante s'ouvrait
                  le jour même ;
                · `gardiens` (v1.93s) : la migration des gardiens ne doit jouer qu'UNE fois. Perdue
                  au rechargement, elle rejouait à chaque fois : un joueur arrivé au gardien de
                  Q11, Q16, Q19, Q27 ou Q30 le sautait en rechargeant la page. */
             ...((s.quetes && s.quetes.finJour && typeof s.quetes.finJour === "object") ? { finJour:s.quetes.finJour } : {}),
             ...((s.quetes && s.quetes.gardiens) ? { gardiens:true } : {}) },
    /* ⚠ v0.95 — `terrain` n'était reconstruit QU'AVEC `parcelles` : tout autre
       champ (futur) disparaissait au rechargement. On part de ce qui existe.
       `structures` est l'ancien nom de `parcelles` : normaliserParcelles() le lit
       encore en repli, on ne le recopie pas. */
    terrain:{ ...((s.terrain && typeof s.terrain==="object") ? s.terrain : {}), structures:undefined, parcelles: normaliserParcelles(s.terrain) },
    creeLe: s.creeLe || Date.now(),
    energie: (typeof s.energie==="number" ? s.energie : 100),
    energieMaj: s.energieMaj || Date.now() };
}
function charger(){
  try{ const brut=localStorage.getItem(CLE); if(brut) return hydraterEtat(JSON.parse(brut)); }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "etat.js#2"); }
  return nouvelEtat();
}

