/* ===========================================================
   FORMATIONS — Le Centre : sous-onglets, formations et recettes, paliers de progression.
   =========================================================== */
// ============ LE CENTRE : sous-onglets + Formations ============
// Chaque recette = [seuil de points, nom de l'objet, matières nécessaires (texte)].
// Le seuil sert aussi de « nombre de points » : l'objet devient fabricable quand on l'atteint.
// Les intermédiaires entre parenthèses indiquent le métier qui les fabrique (interdépendance).
const FORMATIONS = {
  fabricant: {
    nom:"Fabricant d'armes",
    desc:"Forge les lingots à partir des minerais, puis armes, munitions et armures. Fournit les lingots à tous les autres métiers.",
    recettes:[
      [0,"Lingot de Cendrite","4 Cendrite"],
      [10,"Couteau de survie","2 Lingot de Cendrite"],
      [20,"Munitions cinétiques ×10","1 Lingot de Cendrite, 2 Voltane"],
      [30,"Pistolet cinétique","3 Lingot de Cendrite, 1 Composant simple, 1 Câblage"],
      [40,"Casque léger","2 Lingot de Cendrite, 1 Fil, 1 Biofibre"],
      [50,"Plastron léger","3 Lingot de Cendrite, 2 Cuir, 1 Fil, 1 Biofibre"],
      [60,"Jambières légères","2 Lingot de Cendrite, 1 Fil, 1 Biofibre"],
      [70,"Lame à plasma","1 Lingot de Cendrite, 1 Lingot de Silite, 1 Câblage, 1 Cristal de Nyx"],   // v2.85 (K258) : avant les munitions à plasma, + 1 Nyx
      [80,"Munitions à plasma ×10","1 Lingot de Silite, 3 Voltane"],   // v2.85 (K258) : 70 → 80
      [90,"Pistolet à plasma","1 Lingot de Cendrite, 1 Lingot de Silite, 1 Cellule d'énergie, 1 Cristal de Nyx"],   // v2.85 (K258) : + 1 Nyx
      [100,"Lingot de Givrite","3 Givrite"],
      [110,"Munitions à ions ×10","2 Lingot de Givrite, 1 Lingot de Silite"],
      [120,"Fusil à ions","4 Lingot de Givrite, 1 Composant avancé, 1 Cellule d'énergie, 2 Cristal de Nyx"],   // v2.85 (K258) : + 2 Nyx
      [130,"Tourelle de vaisseau","1 Fusil à ions, 3 Munitions à ions, 1 Servomoteur, 1 Cristal de Sélénite"],   // v2.85 (K258) : + 1 Sélénite
      [140,"Casque lourd","2 Lingot de Givrite, 1 Biofil renforcé, 1 Cristal de Sélénite"],
      [150,"Plastron lourd","3 Lingot de Givrite, 1 Combinaison pressurisée, 1 Panneau renforcé, 1 Cristal de Sélénite"],
      [160,"Jambières lourdes","2 Lingot de Givrite, 2 Biofil renforcé, 1 Cristal de Sélénite"],
      [170,"Lame à singularité","1 Cristal de Nyx, 1 Cristal de Sélénite, 1 Lingot de Givrite, 2 Panneau composite"],
      [180,"Canon à singularité","3 Cristal de Nyx, 2 Cristal de Sélénite, 2 Lingot de Givrite, 3 Panneau composite, 1 Biofil renforcé"]
    ]
  },
  ingenieur: {
    nom:"Ingénieur",
    desc:"Assemble panneaux, composants et machines. Fabrique l'Ordinateur de hacking et les drones. Ses pièces sont réclamées par tous les autres métiers.",
    recettes:[
      [0,"Lingot de Voltane","4 Voltane"],
      [10,"Composant simple","2 Lingot de Voltane"],
      [20,"Circuit imprimé","2 Composant simple"],
      [30,"Câblage","1 Lingot de Voltane, 1 Fil"],
      [40,"Panneau renforcé","2 Panneau de Sylve, 1 Lingot de Cendrite"],
      [50,"Servomoteur","2 Composant simple, 1 Cellule d'énergie"],
      [60,"Composant avancé","2 Circuit imprimé, 2 Lingot de Cendrite"],
      [70,"Panneau composite","2 Panneau renforcé, 1 Lingot de Voltane"],
      [80,"Noyau de calcul","2 Composant avancé, 1 Circuit imprimé, 1 Cristal de Nyx"],
      [90,"Ordinateur de hacking","1 Noyau de calcul, 1 Composant avancé, 1 Fil"],
      [100,"Supraconducteur","2 Lingot de Voltane, 1 Lingot de Givrite, 1 Composant avancé, 1 Biofil renforcé, 1 Cristal de Sélénite"],
      [110,"IA d'assistance","1 Noyau de calcul, 1 Cristal de Nyx, 1 Supraconducteur"],   // v2.81 (K253) : était 2 Noyau, 1 Nyx, 2 Sélénite, 1 Supraconducteur
      [120,"Drone de récolte","1 Servomoteur, 1 IA d'assistance, 1 Composant simple, 2 Biogel"],
      [130,"Drone d'élevage","1 Servomoteur, 1 IA d'assistance, 1 Composant avancé, 1 Kit de soin"],
      [140,"Drone récupérateur","1 Servomoteur, 1 IA d'assistance, 4 Composant avancé"],
      [150,"Drone de combat","1 Servomoteur, 1 IA d'assistance, 2 Composant avancé, 1 Pistolet à plasma"]
    ]
  },
  biotech: {
    nom:"Biotech",
    desc:"Raffine la Filaine en Fil, produit soins, biocarburant et implants biologiques. Nourrit l'industrie en Fil et en Biocarburant.",
    recettes:[
      [0,"Fil","3 Filaine"],
      [10,"Panneau de Sylve","3 Sylve"],
      [20,"Biogel","3 Nectine"],
      [30,"Ration chaude","2 Protéines, 3 Sporelle"],
      [40,"Recharge d'oxygène","5 Sylve, 1 Composant simple"],
      [50,"Kit de soin","2 Biogel, 1 Couteau de survie, 1 Fil"],
      [60,"Biocarburant","2 Biogel"],   // v3.98 (v357, K408) : était 4 Biogel
      [70,"Stimulant","2 Biogel, 1 Protéines"],
      [80,"Antidote","2 Biogel, 1 Sylve"],
      [90,"Boîte de soin","2 Kit de soin, 1 Ration chaude"],
      [100,"Tank à oxygène","2 Recharge d'oxygène, 2 Lingot de Silite"],
      [110,"Biofil renforcé","4 Fil, 1 Biofibre"],
      [120,"Combinaison pressurisée","1 Tank à oxygène, 1 Biofil renforcé, 1 Cellule d'énergie"],
      [130,"Biocarburant raffiné","2 Biocarburant, 1 Cellule d'énergie"],   // v2.83 (K255) : était 2 Biocarburant, 1 Composant avancé
      [140,"Implant de force","3 Biofil renforcé, 1 Cristal de Nyx, 1 Cristal de Sélénite, 1 Antidote"],   // v2.84 (K256) : 2 → 1 Sélénite
      [150,"Implant d'agilité","3 Biofil renforcé, 1 Cristal de Nyx, 1 Cristal de Sélénite, 1 Stimulant"],   // v2.84 (K256) : 2 → 1 Sélénite
      [160,"Implant maitre","3 Biofil renforcé, 3 Cristal de Nyx, 1 Cristal de Sélénite, 1 Antidote, 1 Stimulant"]   // v2.84 (K256) : 2 → 1 Sélénite
    ]
  },
  constructeur: {
    nom:"Constructeur de vaisseaux",
    desc:"Produit les Cellules d'énergie (utilisées par tous) puis coques, moteurs et châssis. C'est la voie qui mène jusqu'à l'espace.",
    recettes:[
      [0,"Lingot de Silite","3 Silite"],
      [10,"Plaque de coque","2 Lingot de Silite, 1 Panneau de Sylve"],
      [20,"Réservoir","2 Lingot de Silite, 1 Biocarburant"],
      [30,"Cellule d'énergie","2 Voltane, 1 Composant simple"],
      [40,"Propulseur d'appoint","2 Cellule d'énergie, 2 Lingot de Silite"],
      [50,"Cockpit léger","3 Plaque de coque, 1 Cellule d'énergie, 1 Circuit imprimé, 4 Cuir"],
      [60,"Moteur basique","2 Cellule d'énergie, 1 Câblage"],
      [70,"Navette légère","2 Plaque de coque, 1 Cockpit léger, 1 Moteur basique, 1 Propulseur d'appoint, 1 Réservoir"],
      [80,"Bloc de propulsion","2 Moteur basique, 1 Réservoir, 1 Composant avancé, 1 Lingot de Silite, 1 Cristal de Nyx"],   // v2.82 (K254) : + 1 Nyx
      [90,"Soute cargo","3 Plaque de coque, 1 Panneau renforcé"],
      [100,"Vaisseau Cargo","3 Plaque de coque, 1 Cockpit léger, 1 Bloc de propulsion, 1 Soute cargo, 1 Combinaison pressurisée"],   // v4.10 (v367, K422) : + la Combinaison   // v2.82 (K254) : sans le Moteur basique
      [110,"Coque blindée","3 Plaque de coque, 1 Panneau composite, 1 Cristal de Sélénite"],
      [120,"Cockpit blindé","1 Coque blindée, 1 Lingot de Givrite, 1 IA d'assistance, 4 Cuir"],   // v2.82 (K254) : sans la Sélénite ; v2.84 (K256) : 2 → 1 Coque blindée
      [130,"Moteur à distorsion","1 Moteur basique, 3 Lingot de Givrite, 1 Cristal de Nyx"],
      [140,"Vaisseau maitre","1 Cockpit blindé, 1 Moteur à distorsion, 1 Tourelle de vaisseau, 2 Cristal de Nyx"]   // v2.82 (K254) : était 1 Cockpit blindé, 3 Coque blindée, 1 Moteur à distorsion, 1 Tourelle, 3 Nyx, 1 Sélénite
    ]
  }
};
/* v2.03 (K116) — le rang de MAÎTRE était à 200 points pour tous, alors qu'aucune formation
   n'y monte (150 à 190 au plus) : personne ne pouvait l'être. Maître = avoir FINI sa
   formation, toutes ses recettes au plafond : 10 × nombre de recettes (Fabricant d'armes
   190, Ingénieur 160, Biotech 170, Constructeur 150). Sans la clé de la formation : 200. */
function maitriseDe(cle){ const fo = cle && FORMATIONS[cle]; return fo ? fo.recettes.length * CAP_RECETTE : 200; }
function palierDe(points, cle){
  if(points >= maitriseDe(cle)) return "Maître";
  return points >= 100 ? "Confirmé" : "Apprenti";
}

let centreVue = "formations";   // sous-onglet actif du Centre
let formationApercu = null;     // clé de la formation prévisualisée (avant de commencer)

function changerCentre(c){
  centreVue = c;
  document.querySelectorAll("#hub-centre .sous-lien").forEach(b => b.classList.toggle("actif", b.dataset.centre===c));
  majCentre();
}
function majCentre(){
  const el = document.querySelector("#centre-corps"); if(!el) return;
  const base = (typeof surBase==="function") && surBase();
  const chezSoi = base ? true                       // au Perchoir, on consulte SA faction
                       : ((typeof villeActuelle==="function") ? villeActuelle()===etat.faction : true);
  /* ⚠ `annonce` est masquée hors de sa faction : on ne lit pas les nouvelles
     des autres, même en visitant leur ville.
     ⚠ v0.87 — SUR LA BASE, le Centre est réduit à ce qui relève du citoyen :
     voir son gouvernement, voter, lire la transmission du Régent. Pas
     d'atelier ni de formations (institutions de faction), pas de bureaux ni
     d'expéditions (on ne commande pas depuis l'orbite), pas de prison ni de
     bar tant qu'il n'a pas été déplacé. */
  /* v1.88f — retour des testeurs : ne pas pouvoir ouvrir son Bureau au Perchoir était
     frustrant. Le serveur ne vérifie aucune présence pour le gouvernement : seul ce
     masque l'interdisait (« on ne commande pas depuis l'orbite », v0.87). Les BUREAUX
     y sont désormais ouverts aux membres du gouvernement ; le reste ne change pas. */
  const masque = base
    ? { formations:true, bureau:false, guerres:true, prison:true, bar:true, votes:false, annonce:false, gouvernement:false }
    : { formations:!chezSoi, votes:!chezSoi, guerres:!chezSoi, bureau:!chezSoi, annonce:!chezSoi };
  // ⚠ Bureau : la vérification des rôles est ASYNCHRONE. Sans le souvenir du
  // dernier résultat, l'onglet s'affichait puis disparaissait — un clignotement
  // à chaque changement d'onglet du Centre. On applique donc d'abord ce qu'on
  // sait déjà, et la requête ne fait plus que confirmer ou corriger.
  document.querySelectorAll("#hub-centre .sous-lien").forEach(b=>{
    const c = b.dataset.centre;
    let cache = masque[c];
    if(c === "bureau" && !cache) cache = (etat._aRoleGouv === false);   // undefined = on ne sait pas encore
    b.style.display = cache ? "none" : "";
  });
  if(!masque.bureau && typeof _chargerMesRolesGouv==="function"){   // v1.88f : au Perchoir aussi
    _chargerMesRolesGouv().then(roles=>{
      etat._aRoleGouv = roles.length > 0;
      const b=document.querySelector('#hub-centre [data-centre="bureau"]');
      if(b) b.style.display = etat._aRoleGouv ? "" : "none";
    });
  }
  if(!masque.annonce && typeof majPastillesCentre==="function") majPastillesCentre();
  if(masque[centreVue]) centreVue = "gouvernement";
  document.querySelectorAll("#hub-centre .sous-lien").forEach(b=>b.classList.toggle("actif", b.dataset.centre===centreVue));
  el.innerHTML = "";
  if(centreVue==="formations"){ el.appendChild(vueFormations()); return; }
  if(centreVue==="bar"){ if(typeof majBar==="function") majBar(el); return; }
  if(centreVue==="prison"){ if(typeof majPrison==="function") majPrison(el); return; }
  if(centreVue==="unions"){ if(typeof majUnions==="function") majUnions(el); return; }   // v1.36 : mariage
  if(centreVue==="gouvernement"){ if(typeof majGouvernement==="function") majGouvernement(el); return; }
  if(centreVue==="annonce"){ if(typeof majAnnonceFaction==="function") majAnnonceFaction(el); return; }
  if(centreVue==="votes"){ if(typeof majElections==="function") majElections(el); return; }
  if(centreVue==="bureau"){ if(typeof majBureau==="function") majBureau(el); return; }
  if(centreVue==="guerres"){ if(typeof majExpeditions==="function") majExpeditions(el); return; }
  const titres = { gouvernement:"Gouvernement", votes:"Votes", guerres:"Guerres de faction" };
  const notes = {
    gouvernement:"Régent, Architecte, Stratège et Ombre élus par la faction, avec leurs pouvoirs… à venir.",   // v1.04 : plus de Maréchal ni d'Intendant
    votes:"Lancer et trancher les décisions de la faction… à venir.",
    guerres:"Déclarer et mener les guerres entre factions, monter des coalitions contre le Protocole… à venir."
  };
  el.innerHTML = `<h3>${titres[centreVue]||"Le Centre"}</h3><p class="vide">${notes[centreVue]||""}</p>`;
}
function listeRecettes(fo, points){
  const box = document.createElement("div"); box.className="recette-liste";
  fo.recettes.forEach(([seuil, nom, ing])=>{
    const l = document.createElement("div"); l.className = "recette-ligne" + (points>=seuil ? " ok" : "");
    l.innerHTML = `<span class="recette-seuil">${seuil}</span><span class="recette-corps"><b class="recette-nom">${nom}</b>${_mentionNivFab(nom)}<span class="recette-ing">${ing}</span></span>`;
    box.appendChild(l);
  });
  return box;
}
function vueFormations(){
  const wrap = document.createElement("div");
  const f = etat.formation;
  if(f){
    // Formation en cours
    const fo = FORMATIONS[f.cle]; const dernier = fo.recettes[fo.recettes.length-1][0];
    wrap.innerHTML = `<h3>${fo.nom} <span class="qte">${palierDe(f.points, f.cle)}</span></h3>
      <div class="form-progress"><div class="form-progress-tete"><span><b class="or">${f.points}</b> pts</span><span>max ${dernier} pts</span></div>
        <div class="form-barre"><div class="form-remplissage" style="width:${Math.min(100, Math.round(f.points/dernier*100))}%"></div></div></div>
      <p class="vide" style="margin:8px 0 4px">Voici tous les objets de la formation, avec leur nombre de points et les matières nécessaires. Bâtis un <b>Atelier</b> sur ton terrain de récolte pour les fabriquer et gagner ces points.</p>`;
    wrap.appendChild(listeRecettes(fo, f.points));
    const act = document.createElement("div"); act.className="actions"; act.style.marginTop="12px";
    const b = document.createElement("button"); b.className="mini danger"; b.textContent="Abandonner la formation";
    b.addEventListener("click", abandonnerFormation); act.appendChild(b); wrap.appendChild(act);
    return wrap;
  }
  if(formationApercu){
    // Aperçu d'une formation avant de la commencer
    const fo = FORMATIONS[formationApercu];
    const tete = document.createElement("div");
    const retour = document.createElement("button"); retour.className="mini"; retour.textContent="← Retour";
    retour.addEventListener("click", ()=>{ formationApercu=null; majCentre(); });
    tete.appendChild(retour);
    wrap.appendChild(tete);
    const h = document.createElement("div");
    h.innerHTML = `<h3 style="margin-top:10px">${fo.nom}</h3><p class="vide" style="margin:0 0 6px">${fo.desc}</p>`;
    wrap.appendChild(h);
    /* ⚠ Le bouton était ajouté APRÈS listeRecettes(), donc sous plusieurs
       dizaines de lignes d'arbre : les joueurs ne le trouvaient pas. Il est
       maintenant juste sous la description, avant la liste. */
    const act = document.createElement("div"); act.className="actions"; act.style.margin="4px 0 14px";
    const b = document.createElement("button"); b.className="action";
    b.innerHTML = `<span>Commencer cette formation</span><span class="cout">${fo.recettes.length} recettes</span>`;
    b.addEventListener("click", ()=>commencerFormation(formationApercu)); act.appendChild(b); wrap.appendChild(act);
    wrap.appendChild(listeRecettes(fo, 0));
    return wrap;
  }
  // Choix parmi les 4 formations
  const intro = document.createElement("div");
  intro.innerHTML = `<h3>Choisir une formation</h3><p class="vide" style="margin:0 0 12px">Apprends un métier de fabrication. Clique une formation pour voir son arbre complet, puis commence-la.</p>`;
  wrap.appendChild(intro);
  for(const cle in FORMATIONS){
    const fo = FORMATIONS[cle]; const dernier = fo.recettes[fo.recettes.length-1][0];
    const c = document.createElement("button"); c.className="formation-carte";
    c.innerHTML = `<div class="formation-nom">${fo.nom}</div><div class="formation-desc">${fo.desc}</div><div class="formation-meta">${fo.recettes.length} recettes · de 0 à ${dernier} pts</div>`;
    c.addEventListener("click", ()=>{ formationApercu=cle; majCentre(); });
    wrap.appendChild(c);
  }
  return wrap;
}
/* v3.47 (v335, K356, anti-triche) — LA FORMATION EST AU SERVEUR (table `formations`). Avant : un objet de la
   sauvegarde que le jeu écrivait, et que l'atelier lisait (une ligne dans la console ouvrait toutes les
   recettes). Le serveur la commence, l'oublie, et compte les points à chaque fabrication ; etat.formation
   n'en est que le reflet (CLES_SERVEUR), relu par chargerFormation(). */
const FORMATION_REFUS = {
  formation: "Cette formation n'existe pas.",
  deja:      "Une formation est déjà en cours : abandonne-la d'abord.",
  aucune:    "Aucune formation en cours.",
  pause:     "Tu es en pause : rien ne se fait d'ici ton retour."
};
function _adopterFormation(f){
  etat.formation = (f && typeof f === "object" && FORMATIONS[f.cle])
    ? { cle: f.cle, points: f.points|0, fait: (f.fait && typeof f.fait === "object") ? f.fait : {}, debutLe: f.debutLe || null }
    : null;
  if(typeof majMetierAffiche === "function") majMetierAffiche();   // v3.66 : la fiche suit tout de suite
}
async function chargerFormation(){
  if(typeof SERVEUR_DISPO === "undefined" || !SERVEUR_DISPO || !etat || !etat.inscrit) return;
  try{
    const { data, error } = await sb.rpc("formation_lire");
    if(error){ console.warn("[formation] lecture :", error.message); return; }
    if(data && data.ok){ _adopterFormation(data.formation); if(typeof majCentre === "function") majCentre(); }
  }catch(e){ if(typeof _catchLog === "function") _catchLog(e, "formations.js#charger"); }
}
let _formationEnCours = false;
async function commencerFormation(cle){
  const fo = FORMATIONS[cle]; if(!fo || _formationEnCours) return;
  _formationEnCours = true;
  let res = null;
  try{ res = await terrainRpc("formation_commencer", { p_cle: cle }, { refus: FORMATION_REFUS }); }
  finally { _formationEnCours = false; }
  if(!res) return;
  _adopterFormation(res.formation);
  formationApercu = null;
  journal(`Formation commencée : ${fo.nom}.`,"gain");
  apresAction(); majCentre();
}
async function abandonnerFormation(){
  if(!etat.formation || _formationEnCours) return;
  if(!await confirmerJoli("Abandonner la formation", "Abandonner ta formation ? Tu oublieras TOUT ce que tu as fait depuis son début (points remis à zéro). Tu pourras ensuite en choisir une autre depuis le début.", "Abandonner", true)) return;
  _formationEnCours = true;
  let res = null;
  try{ res = await terrainRpc("formation_abandonner", {}, { refus: FORMATION_REFUS }); }
  finally { _formationEnCours = false; }
  if(!res){ chargerFormation(); return; }   // « aucune » : la page se range à ce que sait le serveur
  _adopterFormation(null); formationApercu = null;
  journal("Formation abandonnée — progression oubliée.","alerte");
  apresAction(); majCentre();
}

/* ===========================================================
   ATELIER — Fabrication des objets de la formation.
   Les recettes des FORMATIONS produisent des « intermédiaires »
   (Lingots, Panneaux, Composants, Fil, Cellules d'énergie…) qui
   deviennent de vrais objets du sac : empilables, stockables dans
   la maison, et réutilisables comme ingrédients de recettes plus
   avancées. On enregistre donc chaque sortie de recette comme item.
   =========================================================== */

const CAP_RECETTE = 10;   // points max qu'une même recette peut rapporter (= 1 palier ; on progresse en variant)

/* ⚠ v0.72 — LE COFFRE COMPTE À L'ATELIER. Il fallait remonter soi-même chaque
   ingrédient du coffre au sac avant de fabriquer : pénible, et incompréhensible
   quand on est chez soi, à deux pas de son propre rangement. Le coffre est
   donc pris en compte — mais SEULEMENT dans sa ville de faction, là où se
   trouve le logement (un coffre ne suit pas son propriétaire).
   La fabrication elle-même n'a pas changé : ranger() remonte d'abord ce qui
   manque, puis agir() consomme depuis le sac, en tout-ou-rien. */
function coffreAccessible(){
  return (typeof villeActuelle==="function") ? (villeActuelle() === etat.faction) : false;
}
// Quantité utilisable d'un ingrédient : sac, plus coffre si l'on est chez soi.
function dispoFab(id){
  if(!id) return 0;
  return (etat.sac[id]||0) + (coffreAccessible() ? (etat.coffre[id]||0) : 0);
}
/* Remonte au sac ce qui manque, pris dans le coffre. Rend false si le compte
   n'y est pas (ou si le sac est trop plein pour accueillir les ingrédients). */
async function _remonterDuCoffre(ings, qtes){
  if(!coffreAccessible()) return true;
  for(let i=0;i<ings.length;i++){
    const id=ings[i].id; if(!id) continue;
    const besoin = qtes[i] - (etat.sac[id]||0);
    if(besoin <= 0) continue;
    const auCoffre = etat.coffre[id]||0;
    if(auCoffre < besoin) return false;                       // vérifié avant, filet de sécurité
    if(!await rangerServeur(id, besoin, "sac", "coffre")){
      journal(`Impossible de sortir ${besoin}× ${item(id).nom} du coffre (sac trop plein ?).`,"alerte");
      return false;
    }
    journal(`${besoin}× ${item(id).nom} sorti(s) du coffre.`);
  }
  return true;
}

/* ===========================================================
   v2.02 — LES POINTS DE FORMATION D'UN OBJET (révision de l'autrice, 29/10).
   Avant : des MOTS du nom (« couteau », « cargo », « vaisseau »… → 3 points) ; le
   Couteau de survie valait le Vaisseau maître, et le Cockpit blindé (1 point) faisait
   un mur de 10 fabrications. Désormais : selon le COÛT d'une fabrication, calculé
   depuis les recettes elles-mêmes (_coutFab) — les matières premières, intermédiaires
   décomposés, chaque cristal (Nyx, Sélénite) comptant pour 25 :
        coût < 20 → 1 pt · < 60 → 2 · < 150 → 3 · < 500 → 4 · ≥ 500 → 5 (rare)
   Le plafond de 10 points par recette ne change pas (2 fabrications au moins).
   Une recette ajoutée ou modifiée se recalcule seule. Exceptions voulues par
   l'autrice : PTS_FAB_FORCES (prioritaire sur le calcul).
   =========================================================== */
const PTS_FAB_SEUILS = [[20,1],[60,2],[150,3],[500,4]];   // au-delà : 5
const PTS_FAB_CRISTAL = 25;
const PTS_FAB_FORCES = {                                  // nom normalisé → points (décision du 29/10)
  "biocarburant raffine":2, "ordinateur de hacking":3, "ia d'assistance":3,
  "drone recuperateur":4, "drone de combat":4,
  "cockpit blinde":5      // v2.81 (K253) : la nouvelle IA le fait passer à 419 (→ 4) ; gardé à 5, la formation du Constructeur ne change pas
};
let _coutFabMemo = null;
function _coutFab(nom){
  if(!_coutFabMemo){
    _coutFabMemo = {}; const R = {};
    for(const f of Object.values(FORMATIONS)) for(const [, n, ing] of f.recettes){
      const m = String(n).match(/×\s*(\d+)/); R[normNom(n)] = { ing, lot: m ? +m[1] : 1 }; }
    const calc = (n, pile) => {
      const k = normNom(n); if(_coutFabMemo[k] != null) return _coutFabMemo[k];
      const r = R[k];
      if(!r || pile.has(k)) return /cristal de (nyx|selenite)/.test(k) ? PTS_FAB_CRISTAL : 1;   // matière première
      pile.add(k);
      let c = 0;
      for(const part of String(r.ing).split(",")){
        const m = part.trim().match(/^(\d+)\s+(.*)$/); if(!m) continue;
        const sous = normNom(m[2]), lot = (R[sous] && R[sous].lot) || 1;
        c += +m[1] * calc(m[2], pile) / lot;
      }
      pile.delete(k);
      return (_coutFabMemo[k] = c);
    };
    for(const k of Object.keys(R)) calc(k, new Set());
  }
  const k = normNom(nom);
  return _coutFabMemo[k] != null ? _coutFabMemo[k] : 1;
}
function ptsFab(nom){
  const k = normNom(nom);
  if(PTS_FAB_FORCES[k] != null) return PTS_FAB_FORCES[k];
  const c = _coutFab(nom);
  for(const [s, p] of PTS_FAB_SEUILS) if(c < s) return p;
  return 5;
}

/* ===========================================================
   v2.49 (K173) — L'XP D'ATELIER : seulement les GROS objets.
   Demande de l'autrice : de l'XP en fabriquant, mais sur les gros objets (vaisseaux,
   armures lourdes, drones, implants…), pour donner une raison d'en fabriquer et de les
   vendre. « Gros » = utilisable dès le niveau 20 ou plus (NIVEAUX_OBJETS, systeme.js :
   fusil à ions, armures lourdes, armes à singularité, drones, implants, cargo, maître).
   XP = 15 par Cristal de Sélénite + 8 par Cristal de Nyx contenus dans l'objet (recettes
   décomposées, comme _coutFab), 15 au moins (fusil à ions et cargo n'en ont pas).
   ⚠ Pas de plafond par recette, contrairement aux points de formation : c'est la rareté
     des cristaux qui limite (une aiguille de Sélénite tous les 4 jours par joueur).
   ⚠ Production en série : le second objet rapporte aussi son XP.
   ⚠ Barème CLIENT SEUL, comme toute l'XP d'action (gagnerXp → xp_gagner) : rien à
     dupliquer au serveur. Simulation : outils/o_sim_xp.js (lit ces constantes).
   =========================================================== */
const XP_ATELIER_NIV = 20, XP_ATELIER_SEL = 15, XP_ATELIER_NYX = 8, XP_ATELIER_MIN = 15;
const XP_ATELIER_NIV_AVANT = { fab_lame_a_plasma:10, fab_ordinateur_de_hacking:10, fab_pistolet_a_plasma:15 };   // v3.92
let _cristauxMemo = null;
function _cristauxFab(nom){
  if(!_cristauxMemo){
    _cristauxMemo = {}; const R = {};
    for(const f of Object.values(FORMATIONS)) for(const [, n, ing] of f.recettes){
      const m = String(n).match(/×\s*(\d+)/); R[normNom(n)] = { ing, lot: m ? +m[1] : 1 }; }
    const calc = (n, pile) => {
      const k = normNom(n);
      if(k === "cristal de nyx") return { sel:0, nyx:1 };
      if(k === "cristal de selenite") return { sel:1, nyx:0 };
      if(_cristauxMemo[k]) return _cristauxMemo[k];
      const r = R[k]; if(!r || pile.has(k)) return { sel:0, nyx:0 };   // matière première
      pile.add(k);
      const a = { sel:0, nyx:0 };
      for(const part of String(r.ing).split(",")){
        const m = part.trim().match(/^(\d+)\s+(.*)$/); if(!m) continue;
        const lot = (R[normNom(m[2])] && R[normNom(m[2])].lot) || 1, b = calc(m[2], pile);
        a.sel += +m[1] * b.sel / lot; a.nyx += +m[1] * b.nyx / lot;
      }
      pile.delete(k);
      return (_cristauxMemo[k] = a);
    };
    for(const k of Object.keys(R)) calc(k, new Set());
  }
  return _cristauxMemo[normNom(nom)] || { sel:0, nyx:0 };
}
function xpAtelier(nom){
  const p = PROD_PAR_NOM[normNom(nom)]; if(!p) return 0;
  /* v3.92 (K400) : l'XP d'atelier garde la règle d'AVANT le relèvement des niveaux (le serveur la tient dans
     _fab_recettes) : la lame à plasma, l'ordinateur et le pistolet à plasma, passés au-dessus de 20, n'en donnent pas. */
  const niv = XP_ATELIER_NIV_AVANT[p.id] != null ? XP_ATELIER_NIV_AVANT[p.id] : ((typeof niveauRequis === "function") ? niveauRequis(p.id) : 0);
  if(niv < XP_ATELIER_NIV) return 0;
  const c = _cristauxFab(nom);
  return Math.max(XP_ATELIER_MIN, Math.round(XP_ATELIER_SEL * c.sel + XP_ATELIER_NYX * c.nyx));
}

const PROD_PAR_NOM = {};  // clé normalisée -> { id, nom, cle, seuil }
const RAW_PAR_NOM  = {};  // clé normalisée -> id d'une matière première
const ALIAS        = {};  // clé normalisée d'une référence générique -> id concret

// Normalise un nom pour la comparaison : enlève une annotation entre parenthèses
// « (Biotech) », « (raffiné) », « (châssis) », les accents, la casse et les espaces.
function normNom(s){
  return String(s)
    .replace(/\([^)]*\)/g, "")
    .replace(/\s*[×x]\s*\d+/g, "")            // enlève « ×10 » etc. (batch) pour aligner les références
    .replace(/[\u2019\u2018]/g, "'")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/\s+/g, " ").trim();
}
/* v1.33 — « Utilisable dès le niveau N » sous le nom d'une recette. */
function _mentionNivFab(nom){
  if(typeof mentionNiveauHtml !== "function") return "";
  const mn = mentionNiveauHtml(slugFab(nom)); return mn ? ` ${mn}` : "";
}
function slugFab(nom){
  const base = "fab_" + normNom(nom).replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  return base || "fab_item";
}
function iconeFabrique(nom){
  const n = normNom(nom); const has = (...ws) => ws.some(w => n.includes(w));
  let c = "#9fb0c4", d = `<circle cx="12" cy="12" r="7"/><path d="M12 8v8M8 12h8"/>`;
  if(has("lingot")){ c="#d9a066"; d=`<path d="M6 11h12l1 4H5z"/><path d="M4 15h16l-2 4H6z"/>`; }
  else if(has("cellule","batterie","reacteur","generateur","propulseur","propulsion","moteur","bloc de","noyau de vaisseau","noyau quantique","supraconducteur")){ c="#ffc061"; d=`<rect x="8" y="3" width="8" height="18" rx="2"/><path d="M12 7v4h2l-2 5"/>`; }
  else if(has("fusil","pistolet","carabine","canon","lame","couteau","lance-flammes","munitions","tourelle")){ c="#ff7a7a"; d=`<path d="M3 9h13l4 2-2 3h-4l-2-2H3z"/><path d="M9 14l-2 4"/>`; }
  else if(has("panneau","coque","plaque","plastron","casque","jambieres","gantelet","armure","bouclier","exosquelette","cockpit","chassis","navette","fregate","cargo","train","soute","reservoir")){ c="#9fb4cc"; d=`<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>`; }
  else if(has("kit","soin","serum","biogel","antidote","stimulant","ration","recharge","nano","organe","symbiote","booster","culture","tank","combinaison","implant","biocarburant","spore")){ c="#7fe0a0"; d=`<rect x="6" y="4" width="12" height="16" rx="3"/><path d="M12 9v6M9 12h6"/>`; }
  else if(has("fil","biofibre")){ c="#cbe06f"; d=`<path d="M5 7c5-3 9 3 14 0M5 12c5-3 9 3 14 0M5 17c5-3 9 3 14 0"/>`; }
  else if(has("composant","circuit","cablage","noyau","servomoteur","bras","terminal","ia ","matrice","module","drone")){ c="#6fe0ff"; d=`<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>`; }
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
}

// Matières premières (minerais / organiques / animales / plantes) connues par leur nom.
[...MATIERES, ...PLANTES].forEach(m => { RAW_PAR_NOM[normNom(m.nom)] = m.id; });

// Enregistre chaque sortie de recette comme objet du jeu (une seule fois).
(function construireProduits(){
  const vus = {};
  for(const cle in FORMATIONS){
    FORMATIONS[cle].recettes.forEach(([seuil, nom]) => {
      const k = normNom(nom);
      if(PROD_PAR_NOM[k]) return;
      // Sortie = matière première déjà existante (ex. Protéines) → on la réutilise, pas de nouvel objet.
      if(RAW_PAR_NOM[k]){ PROD_PAR_NOM[k] = { id: RAW_PAR_NOM[k], nom, cle, seuil, brut:true }; return; }
      let id = slugFab(nom); while(vus[id]) id += "_"; vus[id] = 1;
      PROD_PAR_NOM[k] = { id, nom, cle, seuil };
      TOUS_ITEMS.push({ id, nom, type:"fabrique", cat:"fabrique" });
      SVG[id] = iconeFabrique(nom);
    });
  }
})();

// Références génériques du GDD qui ne portent pas le nom exact du produit.
if(PROD_PAR_NOM["panneau de sylve"]) ALIAS["panneau"]   = PROD_PAR_NOM["panneau de sylve"].id;
if(PROD_PAR_NOM["composant simple"]) ALIAS["composant"] = PROD_PAR_NOM["composant simple"].id;

// Renvoie l'id d'objet correspondant à un nom d'ingrédient, ou null si introuvable
// (typiquement un intermédiaire d'un autre métier pas encore modélisé/disponible).
function resoudreItem(nomBrut){
  const k = normNom(nomBrut);
  if(ALIAS[k])        return ALIAS[k];
  if(RAW_PAR_NOM[k])  return RAW_PAR_NOM[k];
  if(PROD_PAR_NOM[k]) return PROD_PAR_NOM[k].id;
  return null;
}
// « 4 Cendrite, 1 Fil (Biotech) » -> [{qte:4,id:"cendrite",...}, {qte:1,id:"fab_fil_raffine",...}]
function parseIngredients(txt){
  return String(txt).split(",").map(tok => {
    tok = tok.trim();
    const m = tok.match(/^(\d+)\s+(.*)$/);
    const qte = m ? parseInt(m[1], 10) : 1;
    const nomI = (m ? m[2] : tok).trim();
    return { qte, id: resoudreItem(nomI), nom: nomI, txt: tok };
  });
}

/* ---------- Fabrication ---------- */
/* v2.88 (v290) — refus propres à `atelier_fabriquer` (les autres : TERRAIN_REFUS, terrain-serveur.js). */
let _fabEnCours = false;
const FAB_REFUS = {
  pas_atelier: "Il faut fabriquer dans ton atelier.",
  formation:   "Aucune formation en cours : choisis-en une au Centre → Formations.",
  recette:     "Cette recette n'existe pas dans ta formation.",
  verrouillee: "Recette encore verrouillée.",
  perime:      "Un ingrédient était périmé : il a été jeté. Il en manque maintenant.",   // v3.47 (v335)
  pause:       "Tu es en pause : rien ne se fabrique d'ici ton retour.",
  permis:      "Assemblage de vaisseau verrouillé : permis de vaisseau requis."
};
/* Maître-artisan : −1 sur la plus grosse matière première (min 1). Partagé par fabriquer et _fabMax (v3.91). */
function _fabQtes(ings){
  const qtes = ings.map(g => g.qte);
  if(aptFabMaitre()){
    let bi = -1;
    ings.forEach((g,i)=>{ if(g.id && item(g.id).type==="matiere" && qtes[i]>1 && (bi<0 || qtes[i]>qtes[bi])) bi=i; });
    if(bi>=0) qtes[bi] -= 1;
  }
  return qtes;
}
/* v3.91 (K399) — FABRIQUER PLUSIEURS FOIS D'UN COUP (demande d'un joueur, choix B de l'autrice : − / + et « Fabriquer ×3 »).
   Le plafond est ce que permettent les matières (sac + coffre si on y a accès, Maître-artisan compris) : 9 Cendrite →
   2 lingots (4 chacun). Règle de l'autrice : « quand on demande à en faire 3, le jeu en fait 3, c'est tout » — pas de
   compteur ni d'« Arrêter » ; si le sac ne peut pas tout recevoir, rien n'est fabriqué et le journal le dit (calcul fait
   AVANT, objet par objet : ce qui sort du coffre, ce qui est consommé, ce qui sort de l'atelier). Le jeu enchaîne ensuite
   les fabrications une par une (chacune contrôlée par le serveur, comme avant) et écrit UNE ligne au journal. */
function _fabMax(ings){
  if(ings.some(g => g.id === null)) return 0;
  const q = _fabQtes(ings);
  return Math.max(0, Math.min(...ings.map((g,i) => Math.floor(dispoFab(g.id) / Math.max(1, q[i])))));
}
function _fabQteSortie(nom){ const m = String(nom).match(/[×x]\s*(\d+)/); return m ? parseInt(m[1], 10) : 1; }
/* Le sac peut-il recevoir n fabrications ? (places = unités ; la Production en série, tirée par le serveur, n'est pas
   comptée : s'il manque alors la place, le serveur refuse cet objet-là et le journal le dit.) */
function _fabPlaceOk(ings, n, nom){
  const q = _fabQtes(ings), sac = {}, cof = {}; let libre = placesLibres();
  ings.forEach(g => { sac[g.id] = etat.sac[g.id] || 0; cof[g.id] = coffreAccessible() ? (etat.coffre[g.id] || 0) : 0; });
  const sortie = _fabQteSortie(nom);
  for(let k = 0; k < n; k++){
    for(let i = 0; i < ings.length; i++){
      const id = ings[i].id, manque = q[i] - sac[id];
      if(manque > 0){ if(cof[id] < manque) return false; cof[id] -= manque; sac[id] += manque; libre -= manque; if(libre < 0) return false; }
    }
    ings.forEach((g, i) => { sac[g.id] -= q[i]; libre += q[i]; });
    libre -= sortie; if(libre < 0) return false;
  }
  return true;
}
const _fabQte = {};          // quantité choisie par recette (seuil → n), gardée d'un redessin à l'autre
let _fabSerie = false;       // une série est en cours (les boutons de l'atelier sont grisés)
async function fabriquerSerie(seuil, n){
  if(_fabSerie || _fabEnCours) return;
  const f = etat.formation; if(!f) return;
  const rec = FORMATIONS[f.cle].recettes.find(r => r[0] === seuil); if(!rec) return;
  const [, nom, ingTxt] = rec, ings = parseIngredients(ingTxt);
  n = Math.max(1, n|0);
  if(n > _fabMax(ings)){ journal(`Pas assez de matières pour ${n}× ${nom}.`, "alerte"); return; }
  if(!_fabPlaceOk(ings, n, nom)){ journal(`Pas assez de place dans ton sac pour fabriquer ${n}× ${nom} : rien n'a été fabriqué.`, "alerte"); return; }
  _fabSerie = true;
  const _defil = _noterDefilement(document.querySelector(".atelier-liste"));
  if(typeof majStruct === "function") majStruct();
  const tot = { n:0, serie:0, points:0, xp:0, recup:{} };
  try{
    for(let k = 0; k < n; k++){
      const r = await fabriquer(seuil, true);
      if(!r) break;
      tot.n++; if(r.serie) tot.serie++; tot.points += r.points; tot.xp += r.xp;
      if(r.recup) tot.recup[r.recup] = (tot.recup[r.recup] || 0) + 1;
    }
  } finally {
    _fabSerie = false; _fabQte[seuil] = 1;
  }
  if(tot.n){
    const rec = Object.entries(tot.recup).map(([id, c]) => `+${c} ${item(id) ? item(id).nom : id}`).join(", ");
    journal(`Fabriqué : ${tot.n}× ${nom}${tot.serie ? ` (+${tot.serie} en série)` : ""}.` + (rec ? ` Récup : ${rec}.` : "")
      + (tot.points > 0 ? ` +${tot.points} pt${tot.points > 1 ? "s" : ""} de formation.` : " (recette épuisée, +0 pt)")
      + (tot.xp > 0 ? ` +${tot.xp} XP.` : "") + (tot.n < n ? ` (${n - tot.n} non fabriqué${n - tot.n > 1 ? "s" : ""} : voir ci-dessus)` : ""), "gain");
  }
  apresAction(); if(typeof majStruct === "function") majStruct();
  _rendreDefilement(_defil);
}
async function fabriquer(seuil, enSerie){
  if(typeof enPrison==="function" && enPrison()){ journal("Tu es en prison — impossible d'agir jusqu'à ta libération.","alerte"); return; }
  const f = etat.formation; if(!f) return;
  f.fait = f.fait || {};
  const fo = FORMATIONS[f.cle];
  const rec = fo.recettes.find(r => r[0] === seuil); if(!rec) return;
  const [, nom, ingTxt] = rec;
  if(f.points < seuil){ journal("Recette encore verrouillée.", "alerte"); return; }
  const ings = parseIngredients(ingTxt);
  if(ings.some(g => g.id === null)){ journal("Cette recette exige un intermédiaire d'un autre métier, pas encore disponible.", "alerte"); return; }

  const qtes = _fabQtes(ings);   // Maître-artisan : −1 sur la plus grosse matière première (min 1)
  for(let i=0;i<ings.length;i++){
    if(dispoFab(ings[i].id) < qtes[i]){
      journal(`Il manque ${qtes[i] - dispoFab(ings[i].id)}× ${item(ings[i].id).nom}${coffreAccessible()?" (sac + coffre)":""}.`, "alerte"); return;
    }
  }
  // Ce qui dort dans le coffre remonte au sac avant la fabrication.
  if(!await _remonterDuCoffre(ings, qtes)) return;

  const pid = PROD_PAR_NOM[normNom(nom)].id;
  if(typeof estVaisseau==="function" && estVaisseau(pid) && !etat.permisVaisseau){ journal("Assemblage de vaisseau verrouillé : permis de vaisseau requis (il s'obtient avec la quête « L'appareil de réserve »).","alerte"); return; }
  /* v2.88 (v290, K261, anti-triche) — LE SERVEUR FABRIQUE : `atelier_fabriquer(p_plot, p_seuil)` lit la
     recette dans SA copie (`_fab_recettes`, produite par outils/o_recettes.js), vérifie l'atelier (à toi,
     en état, sur Silène), le seuil (points de formation lus dans `donnees` jusqu'au morceau 8 de
     l'anti-triche, K261), le permis ; applique Maître-artisan, tire lui-même la Production en série (10 %)
     et la Récup d'atelier (20 %), consomme et range d'un seul geste (tout ou rien), et crédite l'XP
     d'atelier en base. Avant : agir() avec les ingrédients ET l'objet annoncés par le jeu — un client
     modifié recevait n'importe quel objet. Les contrôles ci-dessus ne servent plus qu'à répondre vite.
     v3.47 (v335, K356) : les points de formation sont comptés par le serveur (table `formations`, _fab_points
     produit par outils/o_fabpoints.js) ; il renvoie la formation à jour, que la page adopte. */
  if(_fabEnCours) return;
  _fabEnCours = true;
  let res = null;
  try{
    res = await terrainRpc("atelier_fabriquer", { p_plot: structSel, p_seuil: seuil }, { refus: FAB_REFUS });
  } finally { _fabEnCours = false; }
  if(!res) return;
  const bonus2 = !!res.serie;
  const rendu = res.recup ? (item(res.recup) ? item(res.recup).nom : res.recup) : null;

  const gagne = res.points|0;                       // v3.47 (v335, K356) : comptés par le serveur
  if(res.formation !== undefined) _adopterFormation(res.formation);
  const xpA = res.xp|0;   // v2.49 (K173) : les gros objets rapportent de l'XP — v2.88 : créditée par le serveur
  if(!enSerie) journal(`Fabriqué : ${nom}${bonus2?" ×2 (série)":""}.` + (rendu?` Récup : +1 ${rendu}.`:"") + (gagne > 0 ? ` +${gagne} pt${gagne>1?"s":""} de formation.` : " (recette épuisée, +0 pt)") + (xpA > 0 ? ` +${xpA} XP.` : ""), "gain");
  if(typeof res.xp_total === "number" && typeof adopterXpTotal === "function") adopterXpTotal(res.xp_total);   // après la ligne : un « Niveau N atteint » vient ensuite
  /* v1.86 — retour de l'autrice : la liste remontait tout en haut après chaque
     fabrication (on enchaîne vingt lingots de Givrite tout en bas). On note le
     défilement des conteneurs AVANT le redessin et on le rend APRÈS. */
  if(enSerie) return { serie:bonus2, recup:res.recup || null, points:gagne, xp:xpA };   // v3.91 : la série écrit une seule ligne
  const _defil = _noterDefilement(document.querySelector(".atelier-liste"));
  apresAction(); majStruct();
  _rendreDefilement(_defil);
  return true;
}
function _noterDefilement(el){
  const l = [{ el:null, top:(typeof window!=="undefined" ? window.scrollY : 0) }];
  for(let e = el && el.parentElement; e; e = e.parentElement) if(e.scrollTop > 0) l.push({ el:e, top:e.scrollTop });
  return l;
}
function _rendreDefilement(l){
  const f = () => l.forEach(x => { if(!x.el){ if(typeof window!=="undefined" && window.scrollTo) window.scrollTo(0, x.top); } else if(x.el.isConnected) x.el.scrollTop = x.top; });
  f(); if(typeof requestAnimationFrame==="function") requestAnimationFrame(f);
}

/* ---------- Interface de l'atelier (rendue dans la modale de structure) ---------- */
function renderAtelier(corps){
  corps.innerHTML = "";
  const f = etat.formation;
  if(!f){
    corps.innerHTML = `<p class="vide" style="margin:0">Aucune formation en cours. Va au <b>Centre → Formations</b> pour en choisir une, puis reviens fabriquer ici.</p>`;
    return;
  }
  f.fait = f.fait || {};
  const fo = FORMATIONS[f.cle];
  const dernier = fo.recettes[fo.recettes.length - 1][0];

  const tete = document.createElement("div");
  tete.innerHTML =
    `<p style="margin:0 0 4px"><b>${fo.nom}</b> <span class="qte">${palierDe(f.points, f.cle)}</span></p>
     <div class="form-progress"><div class="form-progress-tete"><span><b class="or">${f.points}</b> pts</span><span>max ${dernier}</span></div>
       <div class="form-barre"><div class="form-remplissage" style="width:${Math.min(100, Math.round(f.points / dernier * 100))}%"></div></div></div>
     <p class="vide" style="margin:6px 0 10px">Fabriquer range l'objet dans ton sac et rapporte des points de formation, selon ce que coûte l'objet : de 1 pt (un lingot) à 5 pts (les pièces les plus lourdes). Chaque recette est plafonnée à ${CAP_RECETTE} pts — on progresse en variant. Les gros objets (utilisables dès le niveau ${XP_ATELIER_NIV}) rapportent aussi de l'XP à chaque fabrication, selon les cristaux qu'ils contiennent.</p>`;
  corps.appendChild(tete);

  const liste = document.createElement("div"); liste.className = "recette-liste atelier-liste";
  let prochaine = null;
  fo.recettes.forEach(([seuil, nom, ingTxt]) => {
    if(f.points < seuil){ if(prochaine === null) prochaine = [seuil, nom]; return; }   // masque les verrouillées
    const ings = parseIngredients(ingTxt);
    const inconnu = ings.some(g => g.id === null);
    const manque  = ings.some(g => g.id === null || dispoFab(g.id) < g.qte);
    const epuise  = (f.fait[seuil]||0) >= CAP_RECETTE;

    const ingHtml = ings.map(g => {
      const nomAff = g.id ? item(g.id).nom : g.nom;
      const auSac  = g.id ? (etat.sac[g.id]||0) : 0;
      const auCof  = (g.id && coffreAccessible()) ? (etat.coffre[g.id]||0) : 0;
      const poss   = auSac + auCof;
      const ok     = g.id && poss >= g.qte;
      // « (2 +3 🏠) » : 2 dans le sac, 3 de plus dans le coffre.
      const detail = g.id ? (auCof>0 ? `${auSac} +${auCof} 🏠` : String(auSac)) : "?";
      return `<span class="ing-tag ${ok ? "ok" : "ko"}">${nomAff} ×${g.qte} <small>(${detail})</small></span>`;
    }).join(" ");

    const l = document.createElement("div"); l.className = "recette-ligne ok";
    l.innerHTML =
      `<span class="recette-seuil">${seuil}</span>
       <span class="recette-corps"><b class="recette-nom">${nom}</b>${_mentionNivFab(nom)} <small class="recette-gain">+${ptsFab(nom)} pt${ptsFab(nom)>1?"s":""}${xpAtelier(nom) > 0 ? ` · +${xpAtelier(nom)} XP` : ""}</small><span class="recette-ing">${ingHtml}</span>
       ${inconnu ? '<span class="recette-note">intermédiaire d\'un autre métier requis</span>' : (epuise ? '<span class="recette-note">recette épuisée (+0 pt)</span>' : "")}</span>`;
    /* v3.91 (K399) : − n + et « Fabriquer ×n » (n ≤ ce que permettent les matières) ; pendant une série, tous les
       boutons de l'atelier sont grisés (pas de compteur : choix de l'autrice). */
    const zone = document.createElement("span"); zone.className = "fab-qte";
    const b = document.createElement("button"); b.className = "mini";
    const serie = _fabSerie;
    {
      const max = manque ? 0 : _fabMax(ings);
      const n = Math.max(1, Math.min(_fabQte[seuil] || 1, max || 1));
      _fabQte[seuil] = n;
      b.textContent = n > 1 ? `Fabriquer ×${n}` : "Fabriquer";
      b.disabled = manque || serie;
      if(max > 1){
        const pas = document.createElement("span"); pas.className = "fab-pas";
        pas.innerHTML = `<button type="button" class="fab-moins" aria-label="Un de moins"${n <= 1 || serie ? " disabled" : ""}>−</button><span class="fab-n">${n}</span><button type="button" class="fab-plus" aria-label="Un de plus"${n >= max || serie ? " disabled" : ""}>+</button>`;
        const maj = d => { _fabQte[seuil] = Math.max(1, Math.min(max, (_fabQte[seuil] || 1) + d)); const v = _fabQte[seuil];
          pas.querySelector(".fab-n").textContent = v; pas.querySelector(".fab-moins").disabled = v <= 1; pas.querySelector(".fab-plus").disabled = v >= max;
          b.textContent = v > 1 ? `Fabriquer ×${v}` : "Fabriquer"; };
        pas.querySelector(".fab-moins").addEventListener("click", () => maj(-1));
        pas.querySelector(".fab-plus").addEventListener("click", () => maj(+1));
        pas.title = `${max} au plus avec tes matières`;
        zone.appendChild(pas);
      }
      b.addEventListener("click", () => { const k = _fabQte[seuil] || 1; if(k > 1) fabriquerSerie(seuil, k); else fabriquer(seuil); });
    }
    zone.appendChild(b);
    l.appendChild(zone);
    liste.appendChild(l);
  });
  if(liste.children.length === 0) liste.innerHTML = `<p class="vide">Aucune recette débloquée pour l'instant.</p>`;
  corps.appendChild(liste);

  if(prochaine){
    const [s, nm] = prochaine;
    const p = document.createElement("p"); p.className = "vide"; p.style.marginTop = "10px";
    p.innerHTML = `Prochaine recette : <b>${nm}</b> — encore <b class="or">${s - f.points}</b> pt(s) de formation.`;
    corps.appendChild(p);
  }
}
