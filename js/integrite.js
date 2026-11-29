/* ===========================================================
   INTÉGRITÉ DES STRUCTURES — briques 1 à 3 (v0.91)

   Chaque parcelle bâtie a une intégrité de 0 à 100 %. Le Protocole l'abîme
   quand il frappe une faction dont le joueur est ABSENT de Silène (brique 4).
   À 0 % la structure est à l'arrêt — jamais détruite, son contenu est conservé.

   ⚠ POURQUOI UNE TABLE SERVEUR, ET PAS `etat.terrain`.
   Le terrain vit dans `etat.terrain.parcelles`, donc dans `profils.donnees` —
   et `sauver_profil` réécrit `donnees` EN ENTIER (`_etatSansStocks`). Le cron
   écrirait l'intégrité pendant l'absence du joueur, et la première sauvegarde
   à son retour l'effacerait sans erreur. Même raison que `boisson_active`
   (BACKEND_PLAN §4sexdecies) : une donnée écrite par le serveur ne peut pas
   vivre dans `donnees`.

   ⚠ ET PAS DANS `etat` NON PLUS. `INTEGRITE` est une variable de module, pas
   une clé de l'état : rien à ajouter à CLES_SERVEUR, rien à hydrater, aucun
   risque de persistance locale. Elle est relue à chaque connexion.

   Absence de ligne = 100 %. On ne stocke que ce qui est abîmé.
   =========================================================== */

let INTEGRITE = {};        // { "3": 75, "7": 0 } — clé = index de parcelle

function integriteDe(plot){
  const v = INTEGRITE[String(plot)];
  return (typeof v === "number") ? v : 100;
}
/* Une structure à 0 % ne produit plus rien. */
function structureHS(plot){ return integriteDe(plot) <= 0; }
function maisonHS(){ return !!(etat && etat.maison && etat.maison.plot!=null && structureHS(etat.maison.plot)); }

function _appliquerIntegrite(m){
  INTEGRITE = (m && typeof m === "object" && !Array.isArray(m)) ? m : {};
}

/* v1.35 — l'intégrité arrive AVEC le terrain (terrain_lire renvoie parcelles,
   maison et intégrité en un appel) : `chargerIntegrite` garde son nom, ses
   appelants (démarrage, retour sur l'onglet) n'ont pas bougé.
   `integriteOublier` a disparu : le serveur efface les dégâts d'une parcelle
   quand il la libère ou la rebâtit (terrain_demolir, terrain_batir,
   maison_placer, maison_demolir). */
async function chargerIntegrite(){
  if(typeof chargerTerrain === "function") return chargerTerrain();
}

/* ===========================================================
   RÉPARATION — remet la structure à 100 % en UNE action.
   ⚠ Pas de réparation par paliers de 25 % : le joueur qui rentre d'orbite
   aurait cliqué quatre fois par structure pour rien. L'énergie est donc
   forfaitaire (5 %), et seules les MATIÈRES suivent l'ampleur des dégâts.
   ⚠ Cette table est DUPLIQUÉE côté serveur dans `reparer_structure()` —
   c'est lui qui débite. Les deux se modifient ensemble, comme `prix_brade`
   et `equip_bonus` (BACKEND_PLAN §4sexdecies).
   =========================================================== */
const REPARATION = {
  mine:    { cendrite:2 },
  biodome: { sylve:1,    biofibre:1 },
  enclos:  { biofibre:1, cuir:1 },
  atelier: { cendrite:1, voltane:1 },
  hangar:  { voltane:1,  silite:1 },
  maison:  { cendrite:1, sylve:1 }      // × palier du logement
};
const REPARATION_ENERGIE = 5;           // par réparation, quelle que soit l'ampleur
/* v2.55 (K189) — Réparateur (ro1, 1er nœud des Rouages) : matières × 0,7 arrondies au plus proche, au moins 1 de
   chaque ; énergie 5 → 4. Pas de décimales (K187). ⚠ DUPLIQUÉ : reparer_structure (v272). */
const REPARATEUR_MATIERES = 0.7, REPARATEUR_ENERGIE = 4;

function coutReparation(plot){
  const p = etat.terrain.parcelles[plot]; if(!p) return null;
  const base = REPARATION[p.type];       if(!base) return null;
  const manque = 100 - integriteDe(plot); if(manque <= 0) return null;
  const tranches = Math.ceil(manque/25);
  const mult = (p.type==="maison") ? Math.max(1, etat.maison.palier||1) : 1;
  const matieres = {};
  const ro1 = (typeof _apt === "function") && _apt("ro1");
  for(const k in base) matieres[k] = ro1 ? Math.max(1, Math.round(base[k]*tranches*mult*REPARATEUR_MATIERES)) : base[k]*tranches*mult;
  return { matieres, energie: ro1 ? REPARATEUR_ENERGIE : REPARATION_ENERGIE, manque };
}
function texteCoutReparation(plot){
  const c = coutReparation(plot); if(!c) return "";
  const l = Object.keys(c.matieres).map(k=>`${c.matieres[k]} ${item(k).nom}`).join(" + ");
  return `${l} · −${c.energie} % énergie`;
}
function _manqueReparation(plot){
  const c = coutReparation(plot); if(!c) return [];
  return Object.keys(c.matieres).filter(k => nbStock(k) < c.matieres[k])
               .map(k => `${c.matieres[k]-nbStock(k)} ${item(k).nom}`);
}

async function reparerStructure(plot){
  if(plot==null) return;
  if(typeof _refusTerrain==="function" && _refusTerrain()) return;
  const c = coutReparation(plot);
  if(!c){ journal("Cette structure est déjà intacte.","alerte"); return; }
  const manque = _manqueReparation(plot);
  if(manque.length){ journal(`Il te manque : ${manque.join(", ")}.`,"alerte"); return; }
  /* Les matières peuvent dormir dans le coffre : on les remonte au sac, comme
     le chantier de la maison le fait. `agir()` ne pioche que dans le sac. */
  for(const k in c.matieres){
    if(!await assurerDansSac(k, c.matieres[k])){
      journal(`Impossible de sortir ${c.matieres[k]}× ${item(k).nom} de ton rangement.`,"alerte");
      return;
    }
  }
  const { data, error } = await sb.rpc("reparer_structure", { p_plot: plot });
  if(error){ journal("Le serveur n'a pas répondu — réessaie.","alerte"); return; }
  if(!data || !data.ok){
    const err = data && data.err;
    if(err==="energie")      journal("Pas assez d'énergie pour réparer.","alerte");
    else if(err==="manque")  journal(`Il te manque : ${(data.item && typeof item==="function") ? item(data.item).nom : "une matière"}.`,"alerte");
    else if(err==="intacte") journal("Cette structure est déjà intacte.","alerte");
    else if(err==="chez_soi") journal("Ton terrain est dans ta ville : rejoins-la sur la carte pour t'en occuper.","alerte");   // v3.05 (v307, K275)
    else if(typeof _terrainRefus === "function") _terrainRefus(data);   // v3.47 (v335) : pause, périmé, prison, mort… (terrain-serveur.js)
    else journal(`Réparation refusée par le serveur (${err||"réponse vide"}).`,"alerte");
    return;
  }
  delete INTEGRITE[String(plot)];
  // Le serveur a débité : on adopte SON état de stocks et SON énergie.
  if(typeof _appliquerEtatStocks==="function" && data.etat) _appliquerEtatStocks(data.etat);
  if(typeof data.energie === "number"){ etat.energie = data.energie; etat.energieMaj = Date.now(); }
  const p = etat.terrain.parcelles[plot];
  const nom = (p && p.type==="maison") ? "Logement" : ((p && STRUCTURES[p.type]) ? STRUCTURES[p.type].nom : "Structure");
  journal(`${nom} réparé — intégrité 100 %.`,"gain");
  if(typeof majStruct==="function")  majStruct();
  if(typeof majMaison==="function")  majMaison();
  if(typeof majRecolte==="function") majRecolte();
  if(typeof apresAction==="function") apresAction();
}

/* ===========================================================
   AFFICHAGE
   =========================================================== */
/* Pastille d'intégrité sur la tuile du terrain, avec bulle au survol.
   ⚠ Pas de barre de vie : sur une tuile de 60 px elle était illisible, et une
   jauge pleine sur 24 parcelles aurait fait du bruit pour rien. Un point de
   couleur, et le détail seulement quand on le cherche. Sur mobile (pas de
   survol), l'information reste accessible en ouvrant la structure. */
function _niveauIntegrite(v){ return v >= 75 ? "n1" : (v >= 25 ? "n2" : "n3"); }
function _nomStructure(plot){
  const p = etat.terrain.parcelles[plot]; if(!p) return "Structure";
  if(p.type==="maison") return "Logement";
  return (typeof STRUCTURES!=="undefined" && STRUCTURES[p.type]) ? STRUCTURES[p.type].nom : "Structure";
}
function marqueIntegrite(plot){
  const v = integriteDe(plot);
  if(v >= 100) return "";
  const niv = _niveauIntegrite(v);
  const etatTxt = v <= 0
    ? "À l'arrêt — ne produit plus rien."
    : (v <= 25 ? "Très abîmée — un coup de plus et elle s'arrête." : "Abîmée — fonctionne encore.");
  const badge = v <= 0 ? `<span class="badge-hs">à l'arrêt</span>` : "";
  return `${badge}<span class="ip-sig ${niv}"><i></i><span class="ip-bulle">
      <b>${_nomStructure(plot)}</b><br>Intégrité <b>${v} %</b><br>
      <span class="ip-etat">${etatTxt}</span><br>
      Réparation : ${texteCoutReparation(plot)}</span></span>`;
}
/* En-tête de la fenêtre de structure : la mention, son infobulle, et le bouton.
   ⚠ Le bouton est ici pour TOUS les niveaux de dégâts, pas seulement à 0 % —
   sinon une structure à 75 % n'avait aucun moyen d'être réparée.
   L'infobulle réutilise le motif `.tip` des compétences (`tabindex` compris,
   pour qu'elle reste atteignable au toucher, où il n'y a pas de survol). */
function bulleReparation(plot){
  const v = integriteDe(plot);
  const c = coutReparation(plot); if(!c) return "";
  const manque = _manqueReparation(plot);
  const l = Object.keys(c.matieres).map(k => {
    const ko = nbStock(k) < c.matieres[k];
    return `<span style="color:${ko?"#ff5257":"inherit"}">${c.matieres[k]} ${item(k).nom}</span>`;
  }).join(" + ");
  const effet = v <= 0
    ? "Elle est <b>à l'arrêt</b> : plus aucune production, mais rien n'est perdu à l'intérieur."
    : "Elle fonctionne encore. Chaque attaque réussie du Protocole subie en étant hors de Silène lui retire 25 %.";
  return `<span class="tip" role="tooltip"><b>${_nomStructure(plot)} — ${v} %</b><br>${effet}
    <br><br><b>Réparer (remet à 100 %)</b><br>${l}<br>−${c.energie} % d'énergie
    ${manque.length ? `<br><span style="color:#ff5257">Il te manque ${manque.join(", ")}.</span>` : ""}
    <br><br><small>Les matières demandées suivent l'ampleur des dégâts ; l'énergie, non.</small></span>`;
}
function noteIntegrite(plot){
  const v = integriteDe(plot);
  if(v >= 100) return "";
  const manque = _manqueReparation(plot);
  /* ⚠ Un bouton `disabled` n'émet AUCUN événement de souris : ni `title`, ni
     `:hover`. Le joueur voyait un cercle barré sans savoir ce qui lui manquait.
     On enveloppe donc le bouton dans un porteur d'infobulle, qui reste vivant. */
  const bouton = `<button class="mini" id="struct-reparer" ${manque.length?"disabled":""}>Réparer</button>`;
  return `<span class="integrite-note ${_niveauIntegrite(v)}" tabindex="0">Intégrité ${v} %${bulleReparation(plot)}</span>`
       + `<span class="integrite-note bouton${manque.length?" n3":""}" tabindex="0">${bouton}${bulleReparation(plot)}</span>`;
}

function _phraseContenu(p){
  if(!p) return "rien n'a été emporté";
  if(p.type==="biodome") return "tes plantes sont toujours en terre";
  if(p.type==="enclos")  return "tes bêtes vont bien";
  if(p.type==="hangar")  return "tes drones sont toujours là";
  if(p.type==="mine")    return "la réserve est intacte";
  return "rien n'a été emporté";
}

/* Écran unique des structures à l'arrêt (mine, atelier, hangar, bio-dôme,
   enclos). Il remplace tout le contenu de la fenêtre : aucune action de
   production ne peut passer à côté. « Démolir » reste dans le pied de la
   modale — c'est le choix laissé au joueur si son terrain est plein. */
function panneauArret(plot){
  const p = etat.terrain.parcelles[plot];
  const box = document.createElement("div");
  const manque = _manqueReparation(plot);
  box.innerHTML = `<p class="vide" style="margin:0 0 10px">
      <b style="color:var(--coral,#ff5257)">Structure à l'arrêt.</b>
      Le Protocole l'a démontée pendant que tu étais hors de Silène. Elle ne produit plus rien,
      mais <b>rien n'est perdu</b> : ${_phraseContenu(p)}.
      <br><small>⚠ Ce qui est stocké continue de vieillir : laisser une structure à l'arrêt ne protège pas des péremptions.</small>
    </p>
    <p class="vide" style="margin:0 0 8px">Réparation : <b class="or">${texteCoutReparation(plot)}</b>${manque.length?` <span style="color:var(--coral,#ff5257)">— il te manque ${manque.join(", ")}</span>`:""}
      <br><small>Ou démolis-la (bouton ci-dessous) pour libérer la parcelle.</small></p>`;
  const row = document.createElement("div"); row.className = "actions";
  const b = document.createElement("button");
  b.className = "mini";
  b.textContent = manque.length ? `Réparer — il te manque ${manque.join(", ")}` : "Réparer";
  b.disabled = manque.length > 0;
  b.addEventListener("click", ()=>reparerStructure(plot));
  row.appendChild(b); box.appendChild(row);
  return box;
}

/* Bandeau du sous-onglet Maison (le logement n'a pas de fenêtre de structure). */
function blocArretMaison(){
  const plot = (etat && etat.maison) ? etat.maison.plot : null;
  if(plot==null) return "";
  const v = integriteDe(plot);
  if(v >= 100) return "";
  const manque = _manqueReparation(plot);
  const bouton = `<button class="mini" id="maison-reparer" style="margin-left:8px" ${manque.length?"disabled":""}>Réparer</button>`;
  if(v > 0){
    return `<p class="vide" style="margin:0 0 10px">Logement abîmé — <b>intégrité ${v} %</b>.
      Réparation : <b class="or">${texteCoutReparation(plot)}</b>${manque.length?` <span style="color:var(--coral,#ff5257)">— il te manque ${manque.join(", ")}</span>`:""}${bouton}</p>`;
  }
  return `<p class="vide" style="margin:0 0 12px">
      <b style="color:var(--coral,#ff5257)">Logement à l'arrêt.</b>
      Le Protocole l'a démonté pendant ton absence. Ton <b>rangement reste accessible</b> et son contenu est intact,
      mais tu ne peux plus y dormir (repos au confort de l'auberge) ni avancer de chantier.
      <br>Réparation : <b class="or">${texteCoutReparation(plot)}</b>${manque.length?` <span style="color:var(--coral,#ff5257)">— il te manque ${manque.join(", ")}</span>`:""}${bouton}</p>`;
}
function refusMaisonHS(){
  if(!maisonHS()) return false;
  journal("Logement à l'arrêt : répare-le avant de reprendre les travaux.","alerte");
  return true;
}

/* ===========================================================
   Outils de test (console dev)
   =========================================================== */
function _parcellesBaties(){
  const out = [];
  const arr = (etat && etat.terrain && etat.terrain.parcelles) || [];
  for(let i=0;i<arr.length;i++) if(arr[i]) out.push(i);
  return out;
}
async function devAbimerStructure(){
  const l = _parcellesBaties();
  if(!l.length){ journal("Aucune structure à abîmer.","alerte"); return; }
  const plot = l[Math.floor(Math.random()*l.length)];
  const { data, error } = await sb.rpc("admin_abimer", { p_plot: plot, p_points: 25 });
  if(error || !data || !data.ok){ journal("Échec : "+((data&&data.err)||(error&&error.message)||"?"),"alerte"); return; }
  INTEGRITE[String(plot)] = data.integrite;
  const p = etat.terrain.parcelles[plot];
  const nom = (p.type==="maison") ? "Logement" : (STRUCTURES[p.type] ? STRUCTURES[p.type].nom : p.type);
  journal(`[dev] ${nom} (parcelle ${plot+1}) : intégrité ${data.integrite} %.`,"alerte");
  if(typeof majRecolte==="function") majRecolte();
  if(typeof majMaison==="function")  majMaison();
  if(typeof majStruct==="function")  majStruct();
}
async function devReparerTout(){
  const { data, error } = await sb.rpc("admin_integrite_reset");
  if(error || !data || !data.ok){ journal("Échec : "+((data&&data.err)||(error&&error.message)||"?"),"alerte"); return; }
  INTEGRITE = {};
  journal("[dev] Toutes les structures sont remises à 100 %.","gain");
  if(typeof majRecolte==="function") majRecolte();
  if(typeof majMaison==="function")  majMaison();
  if(typeof majStruct==="function")  majStruct();
}
