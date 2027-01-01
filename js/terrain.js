/* ===========================================================
   TERRAIN — Terrain : structures (mine, bio-dôme, enclos), parcelles, plantation, élevage et leur modale.
   =========================================================== */
// --- Terrain : structures de récolte qui produisent au fil du temps. ---
const STRUCTURES = {
  mine:    { nom:"Mine",     prix:150, desc:"minerais" },
  // ⚠ `desc` = ce que le bâtiment PRODUIT (affiché sous le nom, ligne ~277),
  //    pas son coût. À tenir aligné sur PLANTES et ANIMAUX dans data.js.
  biodome: { nom:"Bio-dôme", prix:200, desc:"Sylve, Sporelle, Nectine, Ferragave" },
  // v0.65 : on nomme les BÊTES qu'on y met (comme le bio-dôme nomme les plantes),
  // pas ce qu'elles produisent — c'est la bête qu'on achète et qu'on place.
  enclos:  { nom:"Enclos",   prix:250, desc:"Cuprin, Cuirasson, Toisard, Nourrin" },
  atelier: { nom:"Atelier",  prix:300, desc:"fabriquer les objets de ta formation" },
  hangar:  { nom:"Hangar à drones", prix:350, desc:"abrite les drones d'automatisation (à acheter en plus)" }
};
const MINE_MAX = 500;      // réserve d'une mine à sa construction
const MINE_LOT = 6;        // minerais extraits par action « Miner »
// ⚠ JOUR_MS = 1 « jour » de jeu pour arroser/nourrir/tondre (1×/jour).
//    PRODUCTION : 24 h. Doit rester ÉGAL à `config.jour_ms` côté serveur
//    (lu par apparence_etat / changer_apparence). Les deux se désynchronisent
//    sans lever d'erreur : le client afficherait un décompte faux pendant que
//    le serveur en applique un autre. Pour retester en accéléré, changer les
//    DEUX (ici et `update public.config set valeur='60000' where cle='jour_ms'`).
const JOUR_MS = 24*3600*1000;
/* ===========================================================
   PRÉSENCE — le terrain se travaille CHEZ SOI.
   Aucun contrôle de position n'existait : on pouvait bâtir, planter, arroser,
   nourrir, tondre, miner et récolter depuis n'importe où sur la carte, y
   compris devant la ville d'une faction rivale. Le commentaire de
   COUT_TERRAIN trahissait l'intention d'origine (« pas d'O₂ : on est dans un
   cercle ») : les actions de terrain ne coûtent pas d'oxygène PARCE QU'on est
   censé être chez soi.
   ⚠ villeActuelle() renvoie n'importe quelle ville de faction : il faut la
   comparer à etat.faction, sinon un joueur du Rouage cultiverait depuis Ignis.
   La CONSULTATION reste libre — on peut regarder son terrain de loin, pour
   planifier. Seules les actions sont refusées. */
function surMonTerrain(){
  if(typeof villeActuelle !== "function") return true;   // repli : ne jamais bloquer par accident
  return villeActuelle() === etat.faction;
}
function _nomMaFaction(){
  const f = (typeof FACTIONS!=="undefined") ? FACTIONS.find(x=>x.id===etat.faction) : null;
  return f ? ((typeof facNom==="function") ? facNom(f.id) : f.nom) : "ta faction";   // v3.51 : « rejoins le Rhizome »
}
/* v0.91 — une structure à 0 % d'intégrité ne produit plus rien. Elle n'est
   PAS détruite et son contenu est intact : seules les actions sont refusées.
   ⚠ « Démolir » reste possible — c'est le choix laissé au joueur quand son
   terrain est plein : réparer, ou raser pour rebâtir ailleurs. */
function _refusHS(i){
  if(typeof structureHS!=="function" || i==null || !structureHS(i)) return false;
  journal("Structure à l'arrêt : répare-la (ou démolis-la) avant de t'en servir.","alerte");
  return true;
}
function _refusTerrain(){
  if(surMonTerrain()) return false;
  journal(`Ton terrain est dans ta ville : rejoins ${_nomMaFaction()} sur la carte pour t'en occuper.`, "alerte");
  return true;
}

/* ===========================================================
   JOUR DE JEU — remise à zéro à MINUIT, heure de Paris.
   Avant : fenêtre glissante de 24 h. Chaque arrosage repoussait le suivant,
   donc l'heure d'action DÉRIVAIT un peu plus chaque jour — au bout d'une
   semaine on arrosait au milieu de la nuit. Un rendez-vous fixe supprime ça.
   ⚠ Heure d'été gérée : on ne calcule jamais en UTC + décalage fixe, on
   demande à Intl la date CIVILE à Paris. Les changements d'heure sont donc
   pris en compte automatiquement, sans bibliothèque.
   ⚠ Mode test : si JOUR_MS n'est plus 24 h (accélération), on repasse à la
   fenêtre glissante — sinon un « jour » de 60 s n'aurait plus aucun sens.
   =========================================================== */
const FUSEAU_JEU = "Europe/Paris";
const _fmtJourJeu = new Intl.DateTimeFormat("fr-CA", {
  timeZone: FUSEAU_JEU, year:"numeric", month:"2-digit", day:"2-digit"
});
function jourDeJeu(ts){ return _fmtJourJeu.format(new Date(ts == null ? Date.now() : ts)); }  // "2026-09-09"

function memeJour(ts){
  if(!ts) return false;
  if(typeof JOUR_MS !== "undefined" && JOUR_MS !== 86400000) return (Date.now()-ts) < JOUR_MS;  // test accéléré
  return jourDeJeu(ts) === jourDeJeu();
}

/* Décalage d'un fuseau, en minutes, pour un instant donné. Méthode sans
   dépendance : on reformate l'instant dans le fuseau, on relit les champs
   comme s'ils étaient UTC, et on mesure l'écart. */
function _decalageFuseau(d, tz){
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hour12:false, year:"numeric", month:"2-digit", day:"2-digit",
    hour:"2-digit", minute:"2-digit", second:"2-digit"
  }).formatToParts(d).map(x => [x.type, x.value]));
  const commeUTC = Date.UTC(+p.year, +p.month-1, +p.day, (+p.hour)%24, +p.minute, +p.second);
  return (commeUTC - Math.floor(d.getTime()/1000)*1000) / 60000;
}

/* Instant du prochain minuit parisien. Sert aux décomptes « reviens demain ». */
function prochainResetJeu(){
  const now = Date.now();
  if(typeof JOUR_MS !== "undefined" && JOUR_MS !== 86400000) return now + JOUR_MS;   // test accéléré
  const off = _decalageFuseau(new Date(now), FUSEAU_JEU);
  const local = new Date(now + off*60000);      // instant décalé : ses champs UTC = l'heure de Paris
  const depuisMinuit = local.getUTCHours()*3600000 + local.getUTCMinutes()*60000
                     + local.getUTCSeconds()*1000 + local.getUTCMilliseconds();
  let cible = now + (86400000 - depuisMinuit);
  const off2 = _decalageFuseau(new Date(cible), FUSEAU_JEU);
  return cible + (off - off2)*60000;            // rattrape un changement d'heure dans l'intervalle
}
const IMG = { mine:"images/mine.png", biodome:"images/biodome.png", enclos:"images/enclos.png", atelier:"images/atelier.png", hangar:"images/hangar.png" };
const N_PLOTS = 24;                                                 // parcelles (6 × 4), même terrain pour tous
const PLANT_MAX = 100;         // % de croissance pour récolter une plante
const COUT_TERRAIN = { planter:2, elever:2, arroser:2, recolter:3, nourrir:2, tondre:3, batir:5, miner:8 };  // énergie par action (pas d'O₂ : on est dans un cercle)
const TONTES_MAX = 7;          // au bout de 7 tontes l'animal prend sa retraite
const N_CASES = 4;             // emplacements dans un bio-dôme / enclos
let structSel = null, structCaseSel = null;   // structure ouverte en modale + case sélectionnée
let plotSel = null;

function normCases(c){ const a=Array(N_CASES).fill(null); if(Array.isArray(c)) for(let i=0;i<N_CASES;i++) a[i]=c[i]||null; return a; }
/* ⚠ v0.92 — DEUXIÈME LISTE BLANCHE DU PROJET, de la même famille que
   `hydraterEtat`. Chaque parcelle était reconstruite champ par champ ET par
   type : tout champ non listé ici disparaissait au rechargement, en silence.
   `{ ...s, … }` renverse la logique — on PART de ce qui existe et on ne
   normalise que ce qu'on connaît. Un futur champ de parcelle (date de pose,
   nom donné par le joueur, niveau d'atelier…) survit désormais tout seul.
   ⚠ `type` est réécrit en dernier : il fait autorité, le spread ne peut pas
   l'abîmer. Et les branches inconnues renvoient toujours `null` : une parcelle
   dont le type ne veut rien dire reste rejetée.
   ⚠ Les DEUX emplacements de drones restent explicites (voir drones.js, modèle
   `drones:[slot0, slot1]`) : la longueur du tableau est une règle de jeu, pas
   une donnée à recopier. Un hangar à trois places se déciderait ici. */
/* ⚠ v0.95 — « type connu » voulait dire « type qui a une branche ci-dessous ».
   Ajouter une structure à STRUCTURES sans y penser ici la faisait devenir
   `null` au premier rechargement : bâtiment EFFACÉ, sans erreur. Le registre
   est désormais STRUCTURES lui-même, plus le logement (bâti hors STRUCTURES,
   par étapes). Les branches ne servent plus qu'à normaliser.
   ⚠ Une nouvelle structure doit AUSSI avoir son image (IMG) et ses matières de
   réparation (REPARATION, integrite.js) — ET sa ligne dans le `case` de
   reparer_structure côté serveur. `outils/o_controle.js` vérifie les deux
   premières ; la troisième ne peut pas l'être d'ici. */
function typeParcelleConnu(type){ return type === "maison" || type === "mousse" || Object.prototype.hasOwnProperty.call(STRUCTURES, type); }   // v1.63 : la Mousse-amie n'est PAS une structure à bâtir

/* ===========================================================
   v1.63 — LA MOUSSE-AMIE (mission « La bouture capricieuse », H28-H31).
   Une parcelle `mousse` (serveur : terrain_poser_mousse, v185) : posée depuis
   le sac (2 % d'énergie), elle vit 10 jours (`extra.pose`, en ms) et donne
   +5 de croissance par arrosage aux bio-dômes VOISINS DIRECTS (grille 6 × 4),
   sans cumul. Le serveur fait foi ; ces fonctions ne servent qu'à l'affichage.
   =========================================================== */
const MOUSSE_JOURS = 10, MOUSSE_BONUS = 5, MOUSSE_IMG = "images/items/mousse_amie.png";
function mousseVivante(p){ return !!(p && p.type === "mousse" && p.pose && (Date.now() - p.pose) < MOUSSE_JOURS * 86400000); }
function mousseJoursRestants(p){ return p && p.pose ? Math.max(0, Math.ceil((p.pose + MOUSSE_JOURS * 86400000 - Date.now()) / 86400000)) : 0; }
function mousseVoisine(plot){
  const P = (etat.terrain && etat.terrain.parcelles) || [];
  const v = [plot - 6, plot + 6];
  if(plot % 6 !== 0) v.push(plot - 1);
  if(plot % 6 !== 5) v.push(plot + 1);
  return v.some(i => i >= 0 && i < N_PLOTS && mousseVivante(P[i]));
}
async function poserMousse(i){
  if(refusPrison("poser une Mousse-amie")) return;
  if(_refusTerrain()) return;
  if(etat.terrain.parcelles[i] || !(etat.sac.mousse_amie > 0)) return;
  const r = await terrainRpc("terrain_poser_mousse", { p_plot:i });
  if(!r) return;
  journal("Mousse-amie posée : elle aidera les bio-dômes voisins pendant 10 jours.", "gain", "agri");
  apresAction();
}
async function retirerMousse(i){
  if(refusPrison("retirer la Mousse-amie")) return;
  if(_refusTerrain()) return;
  const p = etat.terrain.parcelles[i]; if(!p || p.type !== "mousse") return;
  if(!await confirmerJoli("Retirer la Mousse-amie", "Retirer la Mousse-amie ? Elle sera perdue.", "Retirer", true)) return;
  const r = await terrainRpc("terrain_demolir", { p_plot:i }, { solde:true });
  if(!r) return;
  plotSel = null;
  journal("Mousse-amie retirée.", "alerte", "agri");
  apresAction();
}
function normaliserParcelles(t){
  const arr = Array(N_PLOTS).fill(null);
  const src = (t && Array.isArray(t.parcelles)) ? t.parcelles : (t && Array.isArray(t.structures)) ? t.structures : [];
  for(let i=0;i<N_PLOTS;i++){
    const s = src[i]; if(!s){ arr[i]=null; continue; }
    if(!typeParcelleConnu(s.type)){ arr[i]=null; continue; }
    // Normalisation propre à certains types ; les autres sont gardés tels quels.
    if(s.type==="mine")         arr[i]={ ...s, type:"mine", stock:(typeof s.stock==="number")?s.stock:MINE_MAX, max:(typeof s.max==="number")?s.max:MINE_MAX };
    else if(s.type==="biodome") arr[i]={ ...s, type:"biodome", cases:normCases(s.cases) };
    else if(s.type==="enclos")  arr[i]={ ...s, type:"enclos",  cases:normCases(s.cases) };
    else if(s.type==="hangar")  arr[i]={ ...s, type:"hangar", drones:[ (s.drones&&s.drones[0])||null, (s.drones&&s.drones[1])||null ] };
    else                        arr[i]={ ...s, type:s.type };
  }
  return arr;
}
/* v1.35 — terrain côté serveur : chaque action appelle SA RPC, qui débite,
   vérifie et renvoie le terrain à jour (terrain-serveur.js). Les contrôles
   ci-dessous ne servent qu'à répondre vite ; le serveur fait foi. */
async function batirParcelle(type){
  if(_refusTerrain()) return;
  if(plotSel==null || etat.terrain.parcelles[plotSel]) return;
  const s=STRUCTURES[type]; if(!s) return;
  const prix=aptCoutStructure(s.prix);
  if(etat.credits<prix){ journal(`Il faut ${prix} ₡.`,"alerte"); return; }
  const r=await terrainRpc("terrain_batir", { p_plot:plotSel, p_type:type }, { solde:true });
  if(!r) return;
  journal(`${s.nom} bâti (−${r.prix} ₡).`,"gain"); apresAction();
}
/* v4.07 (K419) — ce que la démolition fait perdre, dit dans la confirmation (signalé : bouton trop près du pouce au téléphone). */
function _pertesDemolition(p){
  const n = Array.isArray(p.cases) ? p.cases.filter(Boolean).length : 0, s = n > 1 ? "s" : "";
  if(p.type === "biodome" && n) return `${n} plante${s} encore dedans, perdue${s}.`;
  if(p.type === "enclos" && n)  return n > 1 ? `${n} animaux encore dedans, perdus.` : "1 animal encore dedans, perdu.";
  if(p.type === "mine" && (p.stock||0) > 0) return `${p.stock} minerais encore dans la mine, perdus.`;
  return "";
}
async function demolir(i){
  if(refusPrison("démolir")) return;
  if(_refusTerrain()) return;
  const p=etat.terrain.parcelles[i]; if(!p) return;
  if(p.type==="hangar" && Array.isArray(p.drones) && p.drones.some(d=>d)){ journal(TERRAIN_REFUS.drones,"alerte"); return; }
  if(!await confirmerJoli(`Démolir : ${STRUCTURES[p.type].nom}`, `Démolir ce bâtiment ? C'est définitif : pour en avoir un autre, il faudra le rebâtir (${STRUCTURES[p.type].prix} ₡).`, "Démolir", true, false, _pertesDemolition(p))) return;
  const r=await terrainRpc("terrain_demolir", { p_plot:i }, { solde:true });
  if(!r) return;
  plotSel=null; fermerStruct();
  if(r.rembourse>0) journal(`Structure démolie. Recyclage : +${r.rembourse} ₡.`,"gain");
  else journal("Structure démolie.","alerte");
  apresAction();
}

/* v2.51 (K179) — la trouvaille doublée : le SERVEUR tire (Intelligence, Drone récupérateur ; 15 % au plus)
   et renvoie ce qu'il a ajouté en plus dans `double` (hors réserve de la mine, jamais le cristal de la Veine ; sac
   plein : ce qui rentre). Le sac renvoyé (etat) le compte déjà : ici, on ne fait que l'annoncer. */
function _journalDouble(r){
  const d = (r && r.double) || {};
  const morceaux = Object.entries(d).filter(([, n]) => n > 0)
    .map(([id, n]) => `+${n} ${(typeof item === "function" && item(id) && item(id).nom) || id}`);
  if(morceaux.length) journal(`Trouvaille doublée ! ${morceaux.join(", ")}.`, "gain");
}

// --- MINE : réserve finie 500 → 0, puis à démolir ---
async function recolterMine(i){
  if(_refusTerrain()||_refusHS(i)) return;
  const p=etat.terrain.parcelles[i]; const stock=p.stock||0; const rmax=p.max||MINE_MAX;
  if(stock<=0){ journal("Mine épuisée — démolis-la puis reconstruis-en une.","alerte"); return; }
  if(placesLibres()<=0){ journal("Sac plein — fais de la place d'abord.","alerte"); return; }
  /* v3.47 (v335, K357, anti-triche) — LE SERVEUR TIRE : le lot (3 à 6, Surrégime, Fournaise, boisson), chaque
     minerai (Isolation, Œil du mineur) et la Sélénite de la Veine de cristal (_mine_tirer, copie de l'ancien
     tirage d'ici). Avant : la page choisissait les minerais et le Cristal, le serveur ne comptait que leur
     nombre. `p_gains` reste envoyé vide pour les fonctions de la v334 (retour). */
  const r=await terrainRpc("terrain_miner", { p_plot:i, p_gains:{} });
  if(!r) return;
  /* v3.69 — le compte rendu NOMME les minerais (avant : « Mine : +5 minerai(s) », il fallait ouvrir le sac), et le
     tout tient dans un encart de résultat, avec les icônes. */
  const aj = r.ajoutes || {};
  const noms = Object.entries(aj).filter(([k,n])=>k!==APT_VEINE_ITEM && n>0).map(([k,n])=>`+${n} ${item(k)?item(k).nom:k}`);
  if(typeof r.xp_total === "number") adopterXpTotal(r.xp_total);   // v2.93 (v295, K267) : +3 XP par le serveur (avant : gagnerXp(3))
  (typeof avecEncart==="function" ? avecEncart : (t,x,f)=>f())("Mine", { objets:aj }, ()=>{
    journal(`Mine : ${noms.length ? noms.join(", ") : "rien"}. Réserve : ${r.stock}/${r.max||rmax}.`+(r.sac_plein?" (sac plein)":""),"gain");
    if(aj[APT_VEINE_ITEM]) journal("Veine de cristal : +1 Cristal de Sélénite !","gain");
    _journalDouble(r);   // v2.51 (K179)
  });
  apresAction(); majStruct();
}

// --- BIO-DÔME : 4 cases · planter → arroser 1×/jour → récolter (5-9) ---
/* v3.86 — retour d'un joueur : avec le Verger, le bouton annonçait encore 5 à 9. La fourchette affichée suit
   _recolte_tirer (serveur, v335) : 5-9, 7-11 avec le Verger (cu2), puis × 1,5 Surrégime (ro4) arrondi (8-14, 11-17).
   La boisson « récolte » n'y est PAS : ses effets restent secrets (v3.49, K366) — elle s'ajoute au tirage sans s'afficher. */
function recolteFourchette(){
  const v = (typeof _apt === "function") && _apt("cu2");
  const lot = n => (typeof aptStructureLot === "function") ? aptStructureLot(n) : n;
  return [lot(v ? 7 : 5), lot(v ? 11 : 9)];
}
// Combien d'un objet possède-t-on (sac + coffre de la maison) ?
function nbStock(id){ return (etat.sac[id]||0) + ((etat.coffre && etat.coffre[id]) || 0); }
function possedeStock(id){ return nbStock(id) > 0; }
async function poserPlante(ci, plId){ if(_refusTerrain()||_refusHS(structSel)) return; const p=etat.terrain.parcelles[structSel]; if(!p||p.cases[ci]) return;
  const gr=graineDe(plId);
  if(!await assurerDansSac(gr,1)){ journal(`Il te faut une Graine de ${plante(plId).nom} (Boutique) dans ton sac, ta maison ou ta soute.`,"alerte"); return; }
  if(!await terrainRpc("terrain_planter", { p_plot:structSel, p_idx:ci, p_plante:plId })) return;
  journal(`${plante(plId).nom} planté.`,"gain"); apresAction(); majStruct(); }
async function arroserCase(ci){
  if(_refusTerrain()||_refusHS(structSel)) return;
  const p=etat.terrain.parcelles[structSel]; const c=p&&p.cases[ci]; if(!c) return;
  if(c.croissance>=PLANT_MAX){ journal("Déjà mûr — récolte-le.","alerte"); return; }
  if(memeJour(c.arrose)){ journal("Déjà arrosé aujourd'hui — la remise à zéro est à minuit.","alerte"); return; }
  const r=await terrainRpc("terrain_arroser", { p_plot:structSel, p_idx:ci },
    { refus:{ deja:"Déjà arrosé aujourd'hui — la remise à zéro est à minuit." } });
  if(!r) return;
  journal(`Arrosé — croissance ${r.croissance}%.`,"gain"); apresAction(); majStruct();
}
async function recolterCase(ci){
  if(_refusTerrain()||_refusHS(structSel)) return;
  const p=etat.terrain.parcelles[structSel]; const c=p&&p.cases[ci]; if(!c) return;
  if(c.croissance<PLANT_MAX){ journal("Pas encore mûr.","alerte"); return; }
  /* v3.47 (v335, K357) — le SERVEUR tire la récolte (5 à 9, Verger, Surrégime, boisson) et la range en tout ou
     rien : sac trop petit, il le dit (« il faut N places »), sans rien débiter. `p_nb` n'est plus lu. */
  if(placesLibres() < 1){ journal("Sac plein — fais de la place d'abord.","alerte"); return; }
  const nom=plante(c.plante).nom;
  const res=await terrainRpc("terrain_recolter", { p_plot:structSel, p_idx:ci, p_nb:1 });
  if(!res) return;
  const pr=(res.ajoutes||{})[c.plante]||0;
  if(typeof res.xp_total === "number") adopterXpTotal(res.xp_total);   // v2.93 (v295, K267) : +2 XP par le serveur (avant : gagnerXp(2))
  (typeof avecEncart==="function" ? avecEncart : (t,x,f)=>f())("Récolte", { objets:res.ajoutes || {} }, ()=>{ journal(`Récolte : +${pr} ${nom}.`,"gain"); _journalDouble(res); });   // v3.69 : encart
  apresAction(); majStruct();
}

/* v1.34h — ABANDON (plante 2 jours, animal 3 jours sans soin ; rien pendant
   la pause ; structure hors service ou servie par un drone en marche : son
   horloge est repoussée). ⚠ v1.35 : appliqué par le SERVEUR (`_terrain_abandon`,
   à chaque lecture et avant chaque action) ; les messages arrivent par les
   événements. Le client ne compte plus rien. */

// --- ENCLOS : 4 cases · élever → nourrir (plante du sac) → tondre 1×/jour ×7 → retraite ---
async function poserAnimal(ci, anId){ if(_refusTerrain()||_refusHS(structSel)) return; const p=etat.terrain.parcelles[structSel]; if(!p||p.cases[ci]) return;
  const bb=bebeDe(anId);
  if(!await assurerDansSac(bb,1)){ journal(`Il te faut un Petit ${animal(anId).nom} (Boutique) dans ton sac, ta maison ou ta soute.`,"alerte"); return; }
  if(!await terrainRpc("terrain_elever", { p_plot:structSel, p_idx:ci, p_animal:anId })) return;
  journal(`Jeune ${animal(anId).nom} placé.`,"gain"); apresAction(); majStruct(); }
async function nourrirCase(ci){
  if(_refusTerrain()||_refusHS(structSel)) return;
  const p=etat.terrain.parcelles[structSel]; const c=p&&p.cases[ci]; if(!c) return;
  const a=animal(c.animal);
  if(c.repas>=a.repasAdulte){ journal("Déjà adulte.","alerte"); return; }
  if(!await assurerDansSac("ferragave",1)){ journal("Il faut de la Ferragave (cultivée au bio-dôme) pour nourrir.","alerte"); return; }
  const r=await terrainRpc("terrain_nourrir", { p_plot:structSel, p_idx:ci });
  if(!r) return;
  journal(`Nourri (1 Ferragave) — ${r.repas}/${r.adulte||a.repasAdulte}.`,"gain"); apresAction(); majStruct();
}
/* v1.36l — « Retirer » ne vidait la case QUE côté client (oubli de la bascule
   v1.35 : elle revenait au rechargement). Désormais : terrain_retirer (v155).
   Rien n'est rendu, comme avant. */
async function retirerCase(ci, quoi){
  if(_refusTerrain()) return;
  const ok = await confirmerJoli(quoi==="animal" ? "Retirer l'animal" : "Retirer la plante",
    quoi==="animal" ? "Retirer cet animal de l'enclos ? Il ne te sera pas rendu." : "Arracher cette plante ? Elle ne te sera pas rendue.",
    "Retirer", true);
  if(!ok) return;
  if(!await terrainRpc("terrain_retirer", { p_plot:structSel, p_idx:ci })) return;
  structCaseSel=null; journal(quoi==="animal" ? "Animal retiré de l'enclos." : "Plante arrachée.", "alerte"); apresAction(); majStruct();
}
async function tondreCase(ci){
  if(_refusTerrain()||_refusHS(structSel)) return;
  const p=etat.terrain.parcelles[structSel]; const c=p&&p.cases[ci]; if(!c) return;
  const a=animal(c.animal);
  if(c.repas<a.repasAdulte){ journal("Trop jeune — nourris-le encore.","alerte"); return; }
  if(memeJour(c.tonte)){ journal("Déjà tondu aujourd'hui — la remise à zéro est à minuit.","alerte"); return; }
  /* v3.47 (v335, K357) — le SERVEUR tire la tonte (2 à 3, Cultures vivaces, Surrégime, boisson), en tout ou rien. */
  if(placesLibres() < 1){ journal("Sac plein — fais de la place d'abord.","alerte"); return; }
  const res=await terrainRpc("terrain_tondre", { p_plot:structSel, p_idx:ci, p_nb:1 },
    { refus:{ deja:"Déjà tondu aujourd'hui — la remise à zéro est à minuit." } });
  if(!res) return;
  const pr=(res.ajoutes||{})[a.produit]||0;
  let msg=`Tonte : +${pr} ${item(a.produit).nom} — ${res.tontes}/${TONTES_MAX}.`;
  if(res.retraite) msg+=` Le ${a.nom} a pris sa retraite.`;
  if(typeof res.xp_total === "number") adopterXpTotal(res.xp_total);   // v2.93 (v295, K267) : +2 XP par le serveur (avant : gagnerXp(2))
  journal(msg,"gain"); _journalDouble(res); apresAction(); majStruct();
}

// --- Modale d'une structure (mine / bio-dôme / enclos) ---
/* v1.11 — BARRE DE DÉFILEMENT QUI CLIGNOTE (retour testeur, sur « Miner »).
   La modale est en `position:fixed`, mais la PAGE derrière garde son
   défilement : chaque re-rendu (apresAction → afficher) la fait grandir puis
   rétrécir d'un cheveu, et la barre apparaît le temps d'une image. On gèle le
   défilement de la page tant qu'une modale de structure est ouverte, et on le
   rend en la fermant. */
function ouvrirStruct(i){ structSel=i; structCaseSel=null; document.documentElement.classList.add("modale-ouverte"); const m=document.querySelector("#modale-struct"); if(m) m.classList.add("ouverte"); majStruct(); }
function fermerStruct(){ document.documentElement.classList.remove("modale-ouverte"); const m=document.querySelector("#modale-struct"); if(m) m.classList.remove("ouverte"); structSel=null; structCaseSel=null; afficher(); }
/* v0.75 — « 12/50 » dans les fenêtres de la mine et de l'atelier : on voyait
   trop tard que le sac était plein. */
function texteSac(){
  const cap   = (typeof capaciteSac==="function") ? capaciteSac() : 50;
  const libre = (typeof placesLibres==="function") ? Math.max(0, placesLibres()) : cap;
  const uti   = cap - libre;
  // v0.91 : le compte de places libres est une soustraction de 2/50, on l'a retiré.
  //   « PLEIN » reste, parce que c'est un avertissement et pas une information.
  return `<span class="sac-jauge${libre<=0?" plein":(libre<=5?" bas":"")}">Sac : ${uti}/${cap}${libre<=0?" · PLEIN":""}</span>`;
}
/* v3.90 (K395) — tout est fait pour aujourd'hui dans un bio-dôme ou un enclos (idée d'un joueur) : au moins un
   emplacement occupé ; chaque plante arrosée aujourd'hui et pas encore mûre (mûre = une récolte attend) ; chaque animal
   adulte et tondu aujourd'hui (un jeune compte toujours comme « à faire », Ferragave ou pas : choix de l'autrice). Les
   emplacements vides ne comptent pas. Structure à l'arrêt : on ne dit rien. */
function structFaitAujourdhui(i){
  const p = etat.terrain && etat.terrain.parcelles[i];
  if(!p || (p.type!=="biodome" && p.type!=="enclos") || !Array.isArray(p.cases)) return false;
  if(typeof structureHS==="function" && structureHS(i)) return false;
  const occ = p.cases.filter(Boolean); if(!occ.length) return false;
  if(p.type==="biodome") return occ.every(c => c.croissance < PLANT_MAX && memeJour(c.arrose));
  return occ.every(c => c.repas >= animal(c.animal).repasAdulte && memeJour(c.tonte));
}
function majStruct(){
  const m=document.querySelector("#modale-struct"); if(!m) return;
  const p = structSel!=null ? etat.terrain.parcelles[structSel] : null;
  if(!p){ m.classList.remove("ouverte"); return; }
  const foT = (p.type==="atelier" && etat.formation) ? " — "+FORMATIONS[etat.formation.cle].nom : (p.type==="mine"?` — ${p.stock||0}/${p.max||MINE_MAX}`:"");
  document.querySelector("#struct-titre").textContent = STRUCTURES[p.type].nom + foT;
  // v0.75 : la place restante du sac, visible dès l'ouverture (mine, atelier, tout).
  const js=document.querySelector("#struct-sac");
  if(js){
    js.innerHTML = texteSac() + ((typeof noteIntegrite==="function") ? noteIntegrite(structSel) : "");
    /* v0.91 — le bouton vit dans l'EN-TÊTE et non dans le corps : chaque type
       de structure rend son corps à sa façon (la mine et l'atelier écrasent
       `innerHTML`), un bouton posé là serait effacé par le premier rendu. */
    const br = js.querySelector("#struct-reparer");
    if(br) br.addEventListener("click", ()=>reparerStructure(structSel));
  }
  const corps=document.querySelector("#struct-corps"); corps.innerHTML="";
  /* v0.91 — structure à l'arrêt : un seul écran, avant tout le reste. C'est le
     point de passage unique de TOUTES les fenêtres de structure (mine, atelier,
     hangar, bio-dôme, enclos) : rien d'utilisable ne peut passer à côté. */
  if(typeof structureHS==="function" && structureHS(structSel)){
    corps.appendChild(panneauArret(structSel));
    return;
  }
  if(p.type==="atelier"){ renderAtelier(corps); return; }
  if(p.type==="hangar"){ renderHangar(corps); return; }
  if(p.type==="mine"){
    const stock=p.stock||0;
    const row=document.createElement("div"); row.className="actions";
    const b=document.createElement("button"); b.className="mini"; b.innerHTML=`Miner <span class="cout">−${COUT_TERRAIN.miner} % én.</span>`; b.disabled=stock<=0||placesLibres()<=0; b.addEventListener("click",()=>recolterMine(structSel)); row.appendChild(b);
    corps.innerHTML=`<p class="vide" style="margin:0 0 10px">Réserve : <b class="or">${stock}</b>/${p.max||MINE_MAX} minerais. Chaque extraction sort jusqu'à ${aptStructureLot(MINE_LOT)} minerais, selon leur rareté.${stock<=0?' <span style="color:var(--coral)">Mine épuisée — à démolir.</span>':''}</p>`;
    corps.appendChild(row); return;
  }
  if(structFaitAujourdhui(structSel)){   // v3.90 (K395)
    const f=document.createElement("div"); f.className="struct-fait";
    f.innerHTML = `✓ Tout est fait pour aujourd'hui. <small>${p.type==="biodome" ? "L'arrosage revient à minuit." : "La tonte revient à minuit."}</small>`;
    corps.appendChild(f);
  }
  const grille=document.createElement("div"); grille.className="struct-grille";
  p.cases.forEach((c,ci)=>{
    const cell=document.createElement("div");
    cell.className="plot struct-case"+(c?" occupe":"")+(structCaseSel===ci?" sel":"");
    if(c){
      const id = p.type==="biodome" ? c.plante : c.animal;
      const nom = p.type==="biodome" ? plante(id).nom : animal(id).nom;
      let badge;
      if(p.type==="biodome") badge = c.croissance>=PLANT_MAX ? "mûr ✓" : `${c.croissance}%`;
      else { const a=animal(id); badge = c.repas<a.repasAdulte ? `jeune ${c.repas}/${a.repasAdulte}` : `${c.tontes}/${TONTES_MAX} tontes`; }
      let vis;
      if(p.type==="biodome"){ vis = c.croissance<PLANT_MAX ? imgPlanteJeune(id) : null; }
      else { const a2=animal(id); vis = imgAnimal(id, c.repas>=a2.repasAdulte); }   // enclos : bébé vs adulte
      const icon = vis ? `<img class="ic-img" src="${vis}" alt="">` : iconeItem(id);
      cell.innerHTML = `<div class="struct-ic">${icon}</div><span class="struct-nom">${nom}</span><span class="struct-badge">${badge}</span>`;
    } else cell.innerHTML = `<span class="vide-plot">+</span>`;
    cell.addEventListener("click", ()=>{ structCaseSel=ci; majStruct(); });
    grille.appendChild(cell);
  });
  corps.appendChild(grille);
  const act=document.createElement("div"); act.style.marginTop="12px"; corps.appendChild(act);
  renderStructActions(p, act);
}
function renderStructActions(p, el){
  el.innerHTML="";
  if(structCaseSel==null){ el.innerHTML=`<p class="vide">Clique un emplacement pour le gérer.</p>`; return; }
  const ci=structCaseSel; const c=p.cases[ci];
  const row=document.createElement("div"); row.className="actions";
  /* v1.11 — LE PRIX EN ÉNERGIE EST ÉCRIT SUR LE BOUTON (retour testeur : on
     payait sans savoir). `cout` = clé de COUT_TERRAIN ; rien d'affiché si
     l'action est gratuite ou si le bouton est un simple rappel (« Arrosé
     aujourd'hui »). */
  const btn=(label,fn,dis,cout)=>{ const b=document.createElement("button"); b.className="mini";
    const e = (cout && COUT_TERRAIN[cout]) ? COUT_TERRAIN[cout] : 0;
    b.innerHTML = (e && !dis) ? `${echapper(label)} <span class="cout">−${e} % én.</span>` : echapper(label);
    b.disabled=!!dis; b.addEventListener("click",fn); row.appendChild(b); };
  if(p.type==="biodome"){
    if(!c){
      const dispoP = PLANTES.filter(pl => possedeStock(graineDe(pl.id)));
      el.innerHTML=`<p style="margin:0 0 8px">Emplacement ${ci+1} — planter :</p>`;
      if(!dispoP.length){ el.innerHTML += `<p class="vide">Aucune graine dans ton sac ou ta maison. Achètes-en à la Boutique.</p>`; return; }
      const listeP=document.createElement("div"); listeP.className="choix-liste";
      dispoP.forEach(pl=>{ const n=nbStock(graineDe(pl.id)); const b=document.createElement("button"); b.className="achat"; b.innerHTML=`<span>${pl.nom} <small>(+${pl.croissance}% / jour · ${n} graine${n>1?"s":""})</small></span>`; b.addEventListener("click",()=>poserPlante(ci,pl.id)); listeP.appendChild(b); });
      el.appendChild(listeP); return;
    }
    el.innerHTML=`<p style="margin:0 0 8px"><b>${plante(c.plante).nom}</b> — croissance ${c.croissance}%</p>`;
    if(c.croissance>=PLANT_MAX){ const [rmn, rmx] = recolteFourchette(); btn(`Récolter (${rmn}-${rmx})`,()=>recolterCase(ci),false,"recolter"); }   // v3.86
    else btn(memeJour(c.arrose)?"Arrosé aujourd'hui":"Arroser (+"+(Math.round(plante(c.plante).croissance * (_apt("pr2") ? 1.25 : 1)) + (mousseVoisine(structSel) ? MOUSSE_BONUS : 0))+"%"+(mousseVoisine(structSel)?", Mousse-amie":"")+")",()=>arroserCase(ci), memeJour(c.arrose), "arroser");   // v1.63 · v3.47 : + Cultures vivaces (pr2), comme le serveur
    btn("Retirer",()=>retirerCase(ci, "plante"));
  } else {
    if(!c){
      const dispoA = ANIMAUX.filter(a => possedeStock(bebeDe(a.id)));
      el.innerHTML=`<p style="margin:0 0 8px">Emplacement ${ci+1} — élever :</p>`;
      if(!dispoA.length){ el.innerHTML += `<p class="vide">Aucun bébé animal dans ton sac ou ta maison. Achètes-en à la Boutique.</p>`; return; }
      const listeA=document.createElement("div"); listeA.className="choix-liste";
      dispoA.forEach(a=>{ const n=nbStock(bebeDe(a.id)); const b=document.createElement("button"); b.className="achat"; b.innerHTML=`<span>Petit ${a.nom} <small>(→ ${item(a.produit).nom} · ${n} dispo)</small></span>`; b.addEventListener("click",()=>poserAnimal(ci,a.id)); listeA.appendChild(b); });
      el.appendChild(listeA); return;
    }
    const a=animal(c.animal); const adulte=c.repas>=a.repasAdulte;
    el.innerHTML=`<p style="margin:0 0 8px"><b>${a.nom}</b> — ${adulte?`adulte · ${c.tontes}/${TONTES_MAX} tontes`:`jeune ${c.repas}/${a.repasAdulte} repas`}</p>`;
    if(!adulte) btn("Nourrir (1 Ferragave)",()=>nourrirCase(ci), (etat.sac["ferragave"]||0)<=0, "nourrir");
    else btn(memeJour(c.tonte)?"Tondu aujourd'hui":"Tondre",()=>tondreCase(ci), memeJour(c.tonte), "tondre");
    btn("Retirer",()=>retirerCase(ci, "animal"));
  }
  el.appendChild(row);
}

function majRecolte(){
  const g=document.querySelector("#terrain-grille"); if(!g) return;
  // Fond de terrain selon la faction (le CSS fait le reste, avec repli).
  if(etat.faction) g.dataset.faction = etat.faction; else delete g.dataset.faction;
  g.innerHTML="";
  // Astuce de départ : affichée AU-DESSUS de la grille, pas par-dessus l'image du terrain.
  const astuce = document.querySelector("#terrain-astuce");
  if(astuce) astuce.hidden = !etat.terrain.parcelles.every(p=>!p || p.type==="maison");
  etat.terrain.parcelles.forEach((p,i)=>{
    const cell=document.createElement("div");
    cell.className="plot"+(p?" occupe":"")+(p && p.type==="maison"?" plot-logement":"")+(plotSel===i?" sel":"");   // v1.76 : le logement plus grand
    if(p && p.type==="maison"){
      /* v1.11 — MÊME IMAGE DE CHANTIER QUE L'ÉCRAN LOGEMENT. `imgMaison(0)`
         vaut null tant que la Cabane n'est pas debout : la case affichait le
         glyphe ⌂ même si `images/maisons/chantier.png` existait. */
      const imgPal = (typeof imgMaison==="function") ? imgMaison(etat.maison.palier) : null;
      const chantier0 = !imgPal && !!etat.maison.chantier;   // v1.93i : le chantier de SA faction
      const img = imgPal || (chantier0 ? ((typeof cheminChantier==="function") ? cheminChantier(etat.faction) : "images/maisons/chantier.png") : null);
      const repli = chantier0 ? "images/maisons/chantier.png" : ((typeof cheminMaisonRepli==="function" && cheminMaisonRepli(etat.faction, etat.maison.palier)) || "");
      const lbl = etat.maison.chantier ? "Chantier" : "Logement";   // v3.62 : sans nom de logement
      // Le nom du palier est déjà lisible dans l'infobulle et dans la maison :
      // l'étiquette par-dessus l'image alourdissait le terrain pour rien.
      /* Si le fichier manque, on retombe sur le glyphe au lieu d'une image cassée. */
      if(img){ cell.innerHTML = `<img src="${img}" alt="${lbl}" title="${lbl}" data-repli="${repli}" onerror="_maisonRepli(this, i => { i.parentNode.classList.add('plot-maison'); i.parentNode.innerHTML='&lt;span class=&quot;maison-glyphe&quot;&gt;⌂&lt;/span&gt;&lt;span class=&quot;badge-plot&quot;&gt;${lbl}&lt;/span&gt;'; })">`; }   // v1.73 : image de faction, puis l'ancienne
      else { cell.classList.add("plot-maison"); cell.innerHTML = `<span class="maison-glyphe">⌂</span><span class="badge-plot">${lbl}</span>`; }
      cell.addEventListener("click", ()=>{ plotSel=i; majRecolte(); const sl=document.querySelector('.sous-lien[data-sous="maison"]'); if(sl) sl.click(); });
    } else {
      if(p && p.type==="mousse"){   // v1.63 : la Mousse-amie, avec ses jours restants
        /* v1.86 — le bandeau « Mousse 10 j » cachait l'image au téléphone : les jours
           restants passent dans l'infobulle et dans le panneau de la parcelle. */
        const jm = mousseJoursRestants(p);
        cell.title = `Mousse-amie — encore ${jm} jour${jm>1?"s":""}`;
        cell.innerHTML = `<img src="${MOUSSE_IMG}" alt="Mousse-amie" onerror="this.remove()">`;
      } else if(p && p.type==="hangar" && !IMG.hangar){
        cell.classList.add("plot-maison");
        const nb = p.drones.filter(Boolean).length;
        cell.innerHTML = `<span class="maison-glyphe">✦</span><span class="badge-plot">Hangar ${nb}/2</span>`;
      } else {
        cell.innerHTML = p ? `<img src="${IMG[p.type]}" alt="${STRUCTURES[p.type].nom}">` : `<span class="vide-plot">+</span>`;
      }
      cell.addEventListener("click", ()=>{ plotSel=i; majRecolte(); if(p && p.type!=="mousse") ouvrirStruct(i); });
    }
    // v0.91 : pastille d'intégrité (+ bulle au survol), seulement si abîmée.
    if(p && p.type!=="mousse" && typeof marqueIntegrite==="function") cell.insertAdjacentHTML("beforeend", marqueIntegrite(i));
    if(p && structFaitAujourdhui(i)){ cell.insertAdjacentHTML("beforeend", `<span class="fait-ok" title="Tout est fait pour aujourd'hui">✓</span>`); cell.title = cell.title || "Tout est fait pour aujourd'hui"; }   // v3.90 (K395)
    g.appendChild(cell);
  });
  const pa=document.querySelector("#plot-actions"); if(!pa) return; pa.innerHTML="";
  const p = plotSel!=null ? etat.terrain.parcelles[plotSel] : null;
  if(plotSel==null){ pa.innerHTML=`<p class="vide">Clique une case vide pour bâtir, ou une structure pour l'ouvrir.</p>`; return; }
  if(!p){
    const row=document.createElement("div"); row.className="actions";
    pa.innerHTML=`<p style="margin:0 0 8px">Parcelle ${plotSel+1} — construire :</p>`;
    if(etat.maison.plot==null){ const b=document.createElement("button"); b.className="achat"; b.innerHTML=`<span>Logement <small>(construction par étapes)</small></span><span class="cout">choisir l'emplacement</span>`; b.addEventListener("click",()=>placerMaison(plotSel)); row.appendChild(b); }
    for(const t in STRUCTURES){ const s=STRUCTURES[t]; const b=document.createElement("button"); b.className="achat"; b.innerHTML=`<span>${s.nom} <small>(${s.desc})</small></span><span class="cout">${s.prix} ₡</span>`; b.disabled=etat.credits<s.prix; b.addEventListener("click",()=>batirParcelle(t)); row.appendChild(b); }
    // v1.63 : une Mousse-amie dans le sac se pose sur une parcelle vide (H31).
    if((etat.sac.mousse_amie||0) > 0){ const b=document.createElement("button"); b.className="achat"; b.innerHTML=`<span>Mousse-amie <small>(aide les bio-dômes voisins, 10 jours)</small></span><span class="cout">2 % d'énergie</span>`; b.addEventListener("click",()=>poserMousse(plotSel)); row.appendChild(b); }
    pa.appendChild(row); return;
  }
  if(p.type==="mousse"){   // v1.63
    pa.innerHTML=`<p style="margin:0 0 8px"><b>Mousse-amie</b> — encore ${mousseJoursRestants(p)} jour${mousseJoursRestants(p)>1?"s":""}. Elle aide les bio-dômes voisins (+${MOUSSE_BONUS} de croissance par arrosage).</p>`;
    const row=document.createElement("div"); row.className="actions";
    const b=document.createElement("button"); b.className="achat"; b.innerHTML=`<span>Retirer <small>(elle sera perdue)</small></span>`; b.addEventListener("click",()=>retirerMousse(plotSel)); row.appendChild(b);
    pa.appendChild(row); return;
  }
  if(p.type==="maison"){ pa.innerHTML=`<p class="vide"><b>${etat.maison.chantier?"Chantier de logement":nomPalier(etat.maison.palier)}</b> — gère-le dans le sous-onglet <b>Maison</b>.</p>`; return; }
  pa.innerHTML=`<p class="vide"><b>${STRUCTURES[p.type].nom}</b> — clique la structure pour l'ouvrir.</p>`;
}

