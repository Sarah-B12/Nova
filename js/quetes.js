/* ===========================================================
   QUETES — Moteur + onglet « Quêtes » + marqueurs + mini-jeux.
   Un onglet (entre La Boutique et Voler/Hacker). Une quête active, ordre imposé.
   Bannière de Sorn seulement en faction ; sur le terrain : scène locale + radio.
   L'épreuve n'est jouable que SUR le lieu (surSiteQuete). Après réussite : écran
   de transition (defi.reussite) + Continuer.

   Types de défi (defi.type) — un module = _html<Type> + _wire<Type> :
     enigme (illimité) · choix · livraison · paiement · attente · piratage · glyphes
     ordre · cadenas · sequence · memoire · combat (contrôle de niveau)
   MINI-JEUX RATABLES (DEFIS_UNTRY) : UN essai par jour. Sur échec (validation ratée),
   l'étape se verrouille jusqu'au prochain minuit parisien. L'énigme reste illimitée ;
   livraison/paiement/attente ne sont pas « ratables » (on complète ou pas).
   =========================================================== */

/* ---------- État & accès ---------- */
function queteEtat(){ if(!etat.quetes || typeof etat.quetes!=="object") etat.quetes={ done:[], active:null };
  if(!Array.isArray(etat.quetes.done)) etat.quetes.done=[];
  /* v1.03 — REPRISE DES PARTIES EXISTANTES : sans cette ligne, un joueur d'avant
     la v1.03 n'a pas de `paRecu`, et une quête remise à zéro lui repaierait ses
     PA. Les quêtes déjà faites ont forcément touché les leurs. */
  if(!Array.isArray(etat.quetes.paRecu)) etat.quetes.paRecu = etat.quetes.done.slice();
  _migrerGardiens(etat.quetes);
  _reprendreFinQuete(etat.quetes);
  return etat.quetes; }
/* v3.57 — UNE QUÊTE NE RESTE JAMAIS « AU-DELÀ DE SA DERNIÈRE ÉTAPE ». Jusqu'à la v3.56, « Terminer la quête »
   enregistrait d'abord l'étape suivante (qui n'existe pas), puis demandait le paiement au serveur. Une page
   coupée entre les deux (téléphone mis en veille) laissait une quête payée au serveur mais ouverte dans la
   partie, à une étape introuvable : le panneau des quêtes plantait, vide, et le joueur était bloqué
   (Q30 d'un testeur, 05/12 : calculateur jamais réparé). On le remet sur sa dernière étape, résolue : le
   bouton « Terminer la quête » revient, le serveur répond « déjà payée », et le jeu pose ce qui manquait
   (drapeaux, PA, quête faite). */
function _reprendreFinQuete(qe){
  const a = qe && qe.active; if(!a) return;
  const q = queteData(a.id); if(!q || !Array.isArray(q.etapes) || !q.etapes.length) return;
  if((a.etape|0) >= q.etapes.length){ a.etape = q.etapes.length - 1; a._resolu = true; a._sur = true; }
}
/* v1.93s — LES GARDIENS (K70) : une étape de combat INSÉRÉE dans Q11, Q16, Q19, Q27, Q30.
   Un joueur déjà arrivé à l'étape d'insertion ou au-delà ne doit pas reculer d'un cran :
   on avance son numéro d'étape d'un rang, UNE fois (`gardiens`). Il saute ainsi le gardien
   de la quête en cours, qu'il trouvait déjà derrière lui. Indices = position du gardien. */
const GARDIENS_INSERES = { q11:3, q16:2, q19:2, q27:1, q30:1 };
function _migrerGardiens(qe){
  if(!qe || qe.gardiens) return;
  const a = qe.active;
  if(a && GARDIENS_INSERES[a.id] != null && (a.etape|0) >= GARDIENS_INSERES[a.id]) a.etape = (a.etape|0) + 1;
  qe.gardiens = true;
}
/* v1.03 — LES PA NE SE TOUCHENT QU'UNE FOIS. Le staff peut rendre une quête
   rejouable (admin_reset_quete) ; sa récompense repart, mais pas les points
   d'aptitude, qui achètent des aptitudes définitives. `paRecu` liste les quêtes
   qui ont déjà payé leurs PA. ⚠ admin_reset_quete NE LA TOUCHE JAMAIS — c'est
   ce qui rend le garde-fou solide même après une remise à zéro serveur.
   (Les points de Cercle sont protégés à part, par `cercles_gains` côté base.) */
function _paDejaRecu(id){ const q=queteEtat(); return Array.isArray(q.paRecu) && q.paRecu.includes(id); }
function _marquerPaRecu(id){ const q=queteEtat(); if(!Array.isArray(q.paRecu)) q.paRecu=[]; if(!q.paRecu.includes(id)) q.paRecu.push(id); }
function queteData(id){ return (typeof QUETES!=="undefined") ? QUETES.find(q=>q.id===id) : null; }
function queteActive(){ const q=queteEtat(); return q.active || null; }
function etapeActive(){ const a=queteActive(); if(!a) return null; const q=queteData(a.id); return q ? q.etapes[a.etape] : null; }
function queteProchaine(){ if(typeof QUETES==="undefined") return null; return QUETES.find(q=>!queteEtat().done.includes(q.id)) || null; }
/* ⚠ Normalisation des réponses. Elle ne gérait ni les apostrophes ni la
   ponctuation : « l’embarquement » (apostrophe typographique, insérée
   automatiquement par iOS et par la correction automatique) était REFUSÉ alors
   que « l'embarquement » passait. Idem pour un point final. Un joueur pouvait
   avoir la bonne réponse et se croire à côté de la plaque. */
function _qnorm(s){
  return String(s||"")
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g,"")   // accents
    .replace(/[\u2018\u2019\u02bc\u00b4`]/g,"'")       // apostrophes typographiques -> droite
    .replace(/[.,;:!?…]+$/,"")                          // ponctuation finale
    .replace(/\s+/g," ")
    .trim();
}
function _par(txt){ if(!txt) return ""; const arr=Array.isArray(txt)?txt:[txt]; return arr.map(t=>`<p class="quete-dial">${t}</p>`).join(""); }
/* v1.00 — VARIANTES SELON UN DRAPEAU. `arrivee`, `image` et `defi.reussite`
   peuvent être une valeur simple (comme avant) OU :
     { selon:"q3Souche", defaut:"relevee", valeurs:{ tranchee:…, relevee:…, pillee:… } }
   Le drapeau est lu dans `etat` (posé par `flags` d'une option de choix).
   Drapeau absent ou inconnu → la valeur `defaut`. Q15 étape 1 (LORE : la souche). */
function _varie(v){
  if(!v || typeof v!=="object" || Array.isArray(v) || !v.selon || !v.valeurs) return v;
  /* v1.34g : `selon` accepte un chemin pointé (« bete.espece » : Q15 étape 7). */
  let k = (typeof etat!=="undefined" && etat) ? etat : undefined;
  for(const part of String(v.selon).split(".")){ k = (k!=null && typeof k==="object") ? k[part] : undefined; }
  return (k!=null && Object.prototype.hasOwnProperty.call(v.valeurs, k)) ? v.valeurs[k] : v.valeurs[v.defaut];
}
/* v1.93j — Une bannière qui VARIE (selon la bête…) garde l'image commune en repli :
   si l'image de la variante n'existe pas encore, on affiche `valeurs[defaut]` au lieu
   de rien. Q15 ét. 7, Q16 ét. 1, Q21 ét. 4 (images « X_<bête>.png »). */
function _imgQueteHTML(v){
  /* v1.93s — `{ src, repli }` : une bannière pas encore dessinée (les gardiens) garde
     l'image d'une étape voisine en repli. */
  if(v && typeof v === "object" && v.src) return `<img class="quete-img" src="${v.src}" alt=""${v.repli ? ` data-repli="${v.repli}"` : ""} onerror="if(this.dataset.repli&&this.getAttribute('src')!==this.dataset.repli){this.src=this.dataset.repli}else{this.remove()}">`;
  const src = _varie(v); if(!src) return "";
  const rep = (v && typeof v === "object" && v.valeurs && v.valeurs[v.defaut] !== src) ? v.valeurs[v.defaut] : "";
  return `<img class="quete-img" src="${src}" alt=""${rep ? ` data-repli="${rep}"` : ""} onerror="if(this.dataset.repli&&this.getAttribute('src')!==this.dataset.repli){this.src=this.dataset.repli}else{this.remove()}">`;
}
/* ===========================================================
   v0.97 — CIBLES MULTI-CARTES. Une cible (ou un leurre) peut viser :
     · Silène (défaut) ........ { x, y, r }            (= { carte:"silene", … })
     · l'orbite, par un lieu .. { lieu:"epave" }       (coordonnées et rayon du lieu)
     · l'orbite, par un point . { carte:"espace", x, y, r }
     · 📌 une sous-carte ...... { carte:"braise"|"suaire", x, y, r } — n'existent
       pas encore : _carteJoueur() ne les renvoie jamais, donc une telle cible
       est inatteignable tant que la sous-carte n'est pas construite.
   Q1→Q5 n'ont aucun champ `carte` : elles restent sur Silène, sans changement.
   =========================================================== */
function _cibleResolue(c){
  if(!c) return null;
  // v0.98/v0.99 — un lieu d'une surface : { carte:"braise"|"suaire", lieu:"…" } (braise.js).
  if(c.lieu && typeof SURFACES!=="undefined" && SURFACES[c.carte]){   // v1.85 : + Ancolie
    const l = (typeof surfaceLieu==="function") ? surfaceLieu(c.carte, c.lieu) : null; if(!l) return null;
    return { carte:c.carte, x:l.x, y:l.y, r:c.r||l.r, lieu:c.lieu };
  }
  if(c.lieu){
    const l = (typeof espaceLieu==="function") ? espaceLieu(c.lieu) : null; if(!l) return null;
    /* v1.96 — un lieu de Cérès (`e2_*`) est sur la carte "ceres", pas "espace". */
    const k = (typeof secteurDuLieu==="function" && secteurDuLieu(l) === "ceres") ? "ceres" : "espace";
    return { carte:k, x:l.x, y:l.y, r:c.r || ((typeof espaceRayon==="function") ? espaceRayon(l) : 80), lieu:c.lieu };
  }
  return { carte:c.carte||"silene", x:c.x, y:c.y, r:c.r||70 };
}
function _carteJoueur(){
  if(typeof SURFACES!=="undefined" && SURFACES[etat.secteur]) return etat.secteur;   // v0.98 : sous-cartes (v1.85 : + Ancolie)
  if(etat.secteur === "ceres") return "ceres";   // v1.96 : sinon Cérès passait pour Silène (une cible au sol s'y validait)
  return (typeof enEcart==="function" && enEcart()) ? "espace" : "silene";
}
function _posJoueur(carte){
  if(carte==="espace" || carte==="ceres") return (typeof posEspace==="function") ? posEspace() : null;   // v1.96
  if(typeof SURFACES!=="undefined" && SURFACES[carte]) return (typeof posSurface==="function") ? posSurface() : null;
  return etat.pos || null;
}
function _dansCible(c){
  if(typeof _fugueuseAbsente === "function" && _fugueuseAbsente(c)) return false;   // v2.38 (K162)
  const r=_cibleResolue(c); if(!r || r.carte!==_carteJoueur()) return false;
  const p=_posJoueur(r.carte); if(!p) return false;
  return Math.hypot(p.x-r.x, p.y-r.y) <= r.r;
}
function carteEtapeActive(){ const e=etapeActive(); const r=e && _cibleResolue(e.cible); return r ? r.carte : null; }
function surSiteQuete(){ const e=etapeActive(); if(!e || !e.cible) return false; return _dansCible(e.cible); }
function _enFaction(){ return (typeof villeActuelle==="function") && villeActuelle()===etat.faction; }
function _jourMs(){ return (typeof JOUR_MS!=="undefined")?JOUR_MS:86400000; }
/* Un verrou de quête peut durer des heures : « 400 min » ne parle à personne.
   On passe en h/min au-delà de l'heure, en min/s en dessous. */
function _fmtDuree(ms){
  ms = Math.max(0, ms);
  const s = Math.ceil(ms/1000);
  if(s < 60) return s + " s";
  const m = Math.floor(s/60);
  if(m < 60) return m + " min " + (s%60) + " s";
  const h = Math.floor(m/60);
  if(h < 24) return h + " h " + String(m%60).padStart(2,"0");
  return Math.floor(h/24) + " j " + (h%24) + " h";
}

// Mini-jeux ratables : un essai par jour.
const DEFIS_UNTRY = new Set(["piratage","glyphes","ordre","cadenas","sequence","memoire","combat","triangulation","calques","loup",   // v2.76 (K241) : « traversee » retirée — rejouable tout de suite
  "ronde","crevasse","tir","goupilles","reaction","brouillage","message"]);   // v1.98 : + message (Q31)   // v1.93 : + brouillage (Q29)   // v1.87 : les épreuves de quetes-jeux.js qui se ratent (le verrou de 8 h s'affiche)
/* ⚠ Le verrou ne dure plus 24 h glissantes mais jusqu'au PROCHAIN MINUIT
   PARISIEN (voir jourDeJeu / prochainResetJeu dans terrain.js). Un échec à
   23 h ne bloque donc plus toute la journée du lendemain. Repli sur l'ancien
   calcul si terrain.js n'est pas chargé, ou en mode test accéléré. */
/* ⚠ v0.91 — EXPLOIT CORRIGÉ. Le verrou vivait dans `active._echecLe`, or
   `abandonnerQuete()` remet `active` à null : abandonner puis ré-accepter la
   quête effaçait la pénalité. Il vit désormais dans `quetes.verrous`, hors de
   la quête active, indexé par « quête:étape » — l'abandon n'y touche pas.
   Les clés périmées sont nettoyées à la lecture pour ne pas gonfler `donnees`. */
function _verrous(){ const q=queteEtat(); if(!q.verrous || typeof q.verrous!=="object") q.verrous={}; return q.verrous; }
function _cleVerrou(a){ return a ? `${a.id}:${a.etape}` : null; }
/* ⚠ v0.92 — DÉLAI FIXE DE 8 HEURES, et plus « jusqu'au prochain minuit ».
   La v0.91 était passée au minuit parisien pour éviter qu'un échec à 23 h
   bloque tout le lendemain. Le cas SYMÉTRIQUE n'avait pas été vu : un échec à
   00:16 coûtait alors 23 h 44. C'est arrivé à une testeuse, sur un défi de
   séquence qu'elle avait sans doute raté à cause du gel du Simon (piège n°20) —
   punie près d'un jour pour un bug.
   Une même faute doit coûter la même chose quelle que soit l'heure. 8 h reste
   fidèle à l'intention (une tentative, puis on attend), sans jamais devenir
   absurde ni disparaître.
   ⚠ Exprimé en FRACTION de `_jourMs()` et non en 8×3600000 : `JOUR_MS` est le
   seul interrupteur pour tester vite, un délai en dur le contournerait — c'est
   exactement le piège n°16 (deux échelles de temps pour une même échéance). */
const VERROU_DEFI_H = 5;   // v2.78 (K244) : était 8 h
function _verrouDefiMs(){ return Math.round(_jourMs() * VERROU_DEFI_H / 24); }

function _purgerVerrous(){
  const v=_verrous(); const d=_verrouDefiMs();
  const perime = t => (Date.now() - t) >= d;
  for(const k in v){ if(!v[k] || perime(v[k])) delete v[k]; }
}
function queteVerrou(){ const a=queteActive(); const e=etapeActive();
  if(!a || !e || !e.defi || !DEFIS_UNTRY.has(e.defi.type)) return 0;
  _purgerVerrous();
  // `a._echecLe` reste lu en secours : parties commencées avant la v0.91.
  const t = _verrous()[_cleVerrou(a)] || a._echecLe || 0;
  if(!t) return 0;
  const r = _verrouDefiMs() - (Date.now() - t);
  return r > 0 ? r : 0; }

let _queteTimer = null; let _queteTO = [];   // animation/compte à rebours + timeouts
function _clearQ(){ if(_queteTimer){ clearInterval(_queteTimer); _queteTimer=null; } _queteTO.forEach(clearTimeout); _queteTO=[]; }

/* ⚠ v0.92 — `_clearQ()` n'est appelée QU'À UN ENDROIT : la première ligne de
   `majQueteHub()`. Autrement dit, chaque redessin de l'onglet Quêtes annulait
   les minuteurs du Simon EN COURS. Or une séquence de 5 dure
   500 + 620 × 5 ≈ 3,6 s, et `chargerStocksServeur()` redessine toutes les 60 s :
   une partie sur quatre se figeait sur « Regarde… », pavés morts (`jouable`
   restait à `false`), et le joueur concluait que le mécanisme s'était
   verrouillé. Il n'y avait pourtant aucun verrou — `echouerDefi()` n'est
   appelée que depuis un clic sur un mauvais pavé.
   On suspend donc le redessin tant qu'une séquence est en cours.
   ⚠ La borne de 60 s est une soupape : si le drapeau fuyait (onglet quitté en
   pleine partie), le panneau se débloque tout seul au lieu de rester gelé. */
let _seqAnim = 0;
function _seqEnCours(){ return _seqAnim > 0 && (Date.now() - _seqAnim) < 60000; }
function _seqFin(){ _seqAnim = 0; }

/* ---------- Progression ---------- */
/* v1.93l — UNE QUÊTE QUI SE PREND LE LENDEMAIN : disponible à partir du jour de jeu
   (minuit, heure de Paris) qui SUIT celui où la quête d'avant a été terminée
   (etat.quetes.finJour, posé par terminerQuete). Une quête finie avant cette version
   n'a pas de date : rien n'est bloqué.
   v1.93q — demande de l'autrice (« que les gens ne fassent pas tout d'une traite ») :
   la règle vaut pour TOUTES les quêtes à partir de Q6 (Q1 → Q5 restent libres : on
   découvre le jeu). `lendemain:false` l'enlève à une quête ; `lendemain:{ apres, texte }`
   change la quête d'avant ou la réplique. Les textes ont été relus : aucun enchaînement
   ne demande « tout de suite » (beaucoup disent déjà « demain »). */
const QUETE_LENDEMAIN_DES = "q6";
const LENDEMAIN_VOIX = {
  "Vieux Sorn":"Sorn ne lève pas le nez de son établi. « Demain, gamin. Mes genoux ont besoin d'une nuit, et ma tête aussi. »",
  "Galm":"Galm ne sort pas de sous son carter. « Demain. Aujourd'hui, je découpe. »",
  "Adaya":"« Demain, petit. Les plantes, ça se presse pas. Les vieilles non plus. »",
  "Asulf":"« Demain. Aujourd'hui, j'ai… des trucs. Réglementaires. Très importants. » Un bruit d'emballage de barre protéinée.",
  "42-U1F":"« Demain. Aujourd'hui, j'ai… des trucs. Réglementaires. » Un bruit d'emballage de barre protéinée.",
  /* v2.33 — au Nid, on ne se comprend pas (lot 1) : un geste, pas une réplique. Q32 a le sien (personne ne vient). */
  "Aruns et Dagon":"Sous les toiles, presque tout le monde dort encore. Dagon, assis au bord d'une passerelle, te voit arriver ; il pose la joue sur ses mains jointes et ronfle, très fort, sans te quitter des yeux, jusqu'à ce que tu comprennes : demain. Tu aurais pu y penser tout seul."
};
function _queteLendemain(q){
  if(!q || q.lendemain === false) return null;
  const i = QUETES.indexOf(q); if(i <= 0) return null;
  if(q.lendemain && typeof q.lendemain === "object") return { apres:q.lendemain.apres || QUETES[i-1].id, texte:q.lendemain.texte };
  if(i < QUETES.findIndex(x => x.id === QUETE_LENDEMAIN_DES)) return null;
  return { apres:QUETES[i-1].id, texte:null };
}
/* v2.91 (K265) — dispense de quêtes d'un compte dev (console → Mon perso) : ni ordre ni lendemain. */
async function queteDispenseCharger(){
  if(typeof estDev !== "function" || !estDev() || typeof sb === "undefined" || !sb){ etat.queteDispense = false; return; }
  try{ const { data } = await sb.rpc("quetes_dispense_etat"); etat.queteDispense = !!(data && data.ok && data.actif); }
  catch(e){ etat.queteDispense = false; }
}
function queteAttendLendemain(q){
  if(etat.queteDispense && typeof estDev === "function" && estDev()) return false;   // v2.91 (K265)
  const L = _queteLendemain(q); if(!L || typeof jourDeJeu !== "function") return false;
  const f = queteEtat().finJour && queteEtat().finJour[L.apres];
  return !!f && f >= jourDeJeu();
}
function texteLendemain(q){
  const L = _queteLendemain(q);
  return (L && L.texte) || LENDEMAIN_VOIX[q.donneur] || "Reviens demain : la suite ne commence pas aujourd'hui.";
}
/* v3.43 — demande de l'autrice (27/11) : à l'acceptation de la première quête (Q1), une fenêtre lui demande de ne pas
   partager les réponses. Une seule fois par personnage (`etat._avisQuetes`, sauvegardé) ; jamais en contrôle (K136),
   pour ne pas la retirer au joueur. */
const AVIS_QUETES_TITRE = "Un mot de la développeuse";
const AVIS_QUETES_TEXTE = "Je sais qu'on a très envie de partager ce qu'on a trouvé. Pourtant, je te le demande, s'il te plaît : ne partage pas les réponses des quêtes.\n\nLes quêtes sont faites pour chercher, se tromper, recommencer… et savourer le moment où tout s'éclaire enfin. Ce serait dommage d'en priver les autres joueurs.\n\nCe n'est pas une règle de la charte, seulement une demande de ma part.\n\nMerci infiniment de jouer le jeu.";
function _avisQuetesMontrer(id){
  if(id !== "q1" || etat._avisQuetes) return;
  if(typeof NOVA_CONTROLE !== "undefined" && NOVA_CONTROLE) return;
  if(typeof confirmerJoli !== "function") return;
  etat._avisQuetes = Date.now();
  confirmerJoli(AVIS_QUETES_TITRE, AVIS_QUETES_TEXTE, "C'est promis", false, true);
}
function accepterQuete(id){
  if(queteActive()){ journal("Termine ta quête en cours d'abord.","alerte"); return; }
  const q=queteData(id); if(!q || queteEtat().done.includes(id)) return;
  if(queteAttendLendemain(q)){ journal("Cette quête ne commence que demain (jour de jeu suivant).","alerte"); return; }   // v1.93l
  queteEtat().active={ id, etape:0, _sur:false, _resolu:false, _echecLe:0, _attenteLe:0, _memVue:false };
  journal(`Quête acceptée : ${q.nom}. Onglet Quêtes → suis l'objectif.`,"gain");
  _avisQuetesMontrer(id);   // v3.43 : le mot de la développeuse, à la première quête
  /* v1.17 — part TOUT DE SUITE au serveur, comme une étape franchie : avec la
     minuterie de 2,5 s, un changement d'appli dans l'intervalle pouvait la perdre. */
  sauvegarder(); if(typeof sauverMaintenant==="function") sauverMaintenant(); rafraichirQuetes();
}
async function abandonnerQuete(){
  if(!queteActive()) return;
  // v0.91 : le message ne promet plus une remise à zéro complète — les verrous restent.
  if(!await confirmerJoli("Abandonner la quête", `Abandonner la quête en cours ? Tu pourras la reprendre depuis le début, mais un échec récent reste bloqué ${VERROU_DEFI_H} h.`, "Abandonner", true)) return;
  // v1.17 : trace, pour distinguer dans `diag_sync` un abandon voulu d'une quête perdue.
  if(typeof _diagSync==="function") _diagSync("quete_abandonnee", { id:queteActive().id, etape:queteActive().etape }, true);
  queteEtat().active=null; journal("Quête abandonnée.","alerte");
  sauvegarder(); if(typeof sauverMaintenant==="function") sauverMaintenant(); rafraichirQuetes();
}
let _queteFinEnCours = false;   // v3.57 : un seul paiement de fin à la fois (double clic, rafraîchissement)
async function avancerQuete(){
  const a=queteActive(); if(!a) return; const q=queteData(a.id);
  /* v3.57 — LA DERNIÈRE ÉTAPE : LE SERVEUR PAIE D'ABORD, la partie n'enregistre la fin qu'ensuite. Avant, on
     sauvegardait « étape suivante » (hors de la quête) avant la réponse : voir _reprendreFinQuete. Si le paiement
     est refusé, ou si la page est coupée, on reste sur la dernière étape, résolue, avec son bouton. */
  if(a.etape >= q.etapes.length - 1){
    if(_queteFinEnCours) return;
    _queteFinEnCours = true;
    try{
      a.etape = q.etapes.length - 1; a._resolu = true; a._sur = true;
      if(await terminerQuete() === false) sauvegarder();
    } finally { _queteFinEnCours = false; }
    rafraichirQuetes();
    return;
  }
  a.etape++; a._sur=false; a._resolu=false; a._echecLe=0; a._attenteLe=0; a._memVue=false; a._memDebut=0; a._cadSecret=null; a._cadEssais=0; a._cadHist=[]; a._trav=null;
  a._chasse=null; a._affut=null; a._calq=null; a._loup=null; a._bete=null; a._beteCercle=null;   // v1.00
  /* v1.02 — l'état des mini-jeux générés était remis à zéro à l'ÉCHEC mais pas en
     passant à l'étape suivante : une 2ᵉ triangulation / tuyauterie / labyrinthe dans
     la même quête aurait repris la source ou la grille de la précédente. */
  a._tuy=null; a._tri=null; a._lab=null;
  if(typeof sauverMaintenant==="function") sauverMaintenant();   // v0.65 : une étape franchie ne doit pas tenir à 2,5 s de minuterie
  /* (v0.97 → v3.56 : la fin de quête se jouait ici, APRÈS la sauvegarde de l'étape « suivante » ; v3.57 : plus haut.) */
  { const e=etapeActive(); journal("Étape suivante"+(e&&e.indice?` : « ${e.indice} »`:"")+".","gain"); sauvegarder(); }
  rafraichirQuetes();

  /* ⚠ On vient de remettre a._sur à false, or queteArrivee() n'est appelée que
     depuis voyager() — donc seulement APRÈS un déplacement. Si l'étape suivante
     est au même endroit que la précédente (Q4 2→3 et 3→4, Q5 3→4 : moins de
     80 u d'écart, soit le rayon de la cible), le joueur se retrouvait devant un
     panneau lui demandant d'aller là où il se tient déjà, et devait s'éloigner
     puis revenir pour débloquer. On réévalue donc la présence tout de suite.
     Le garde-fou évite une récursion si deux étapes SANS défi se suivaient au
     même point : queteArrivee() rappellerait avancerQuete() en boucle. */
  if(!_avanceEnChaine){
    _avanceEnChaine = true;
    try{ queteArrivee(); } finally { _avanceEnChaine = false; }
  }
}
let _avanceEnChaine = false;
/* v2.91 (v293, K264, anti-triche) — LE SERVEUR PAIE LA RÉCOMPENSE : `quete_terminer(p_quete)` verse objets
   (tout ou rien), crédits (× Négociant, × boisson) et XP, UNE fois par quête, dans l'ordre, et pas plus d'une
   par jour de jeu dès Q6 (la règle du lendemain, gardée aussi au serveur) ; un compte dev peut s'en dispenser
   (K265, console → Mon perso). Barèmes copiés au serveur : outils/o_quetessrv.js. Les PA et les drapeaux
   restent donnés ici jusqu'au morceau 8 (K261). Avant : objets par agir(), crédits ajoutés ici puis poussés
   par crediter(), XP par gagnerXp — un client modifié touchait toutes les quêtes d'un coup. */
const QUETE_REFUS = {
  ordre:     "La quête d'avant n'est pas enregistrée au serveur. Recharge la page, puis valide à nouveau la dernière étape.",
  lendemain: "Cette quête ne peut s'achever qu'à partir de demain (jour de jeu). Reviens demain valider la dernière étape.",
  prison:    "Tu es en prison — impossible de recevoir ta récompense avant ta libération. Valide à nouveau la dernière étape ensuite.",
  paiement:  "L'étape payante de cette quête n'est pas enregistrée au serveur. Demande au staff de remettre la quête à zéro.",   // v2.95 (v297)
  quete:     "Quête inconnue du serveur.",
  // v3.33 (v329, K328) : le serveur vérifie aussi la pause, les combats, l'affût et la bête.
  pause:     "Tu es en pause : ta récompense t'attend. Valide à nouveau la dernière étape à ton retour.",
  combat:    "Un combat de cette quête n'est pas enregistré au serveur. Demande au staff de remettre la quête à zéro.",
  affut:     "Il manque des jours d'affût à cette quête au serveur. Demande au staff de remettre la quête à zéro.",
  bete:      "La bête de cette quête n'est pas enregistrée au serveur. Demande au staff de remettre la quête à zéro."
};
/* v3.33 (v329, K327, K328) — les refus communs aux gestes de quête (combat, saut, paiement, affût, bête, rendre).
   « tot » : la quête d'avant s'est achevée aujourd'hui pour le serveur (horloge de l'appareil en avance). */
const QUETE_REFUS_GESTE = {
  pause:      "Tu es en pause : les quêtes attendent ton retour.",
  prison:     "Tu es en prison : impossible avant ta libération.",
  tot:        "Pour le serveur, la quête d'avant s'est achevée aujourd'hui : reviens après minuit (heure de Paris).",
  hors_quete: "Ta progression n'est pas encore enregistrée. Réessaie dans un instant."
};
function _queteRefusGeste(err){
  if(err === "mort"){ if(typeof ouvrirCouloirMort === "function") ouvrirCouloirMort(); return true; }
  if(err === "non_connecte"){ if(typeof alerteSessionPerdue === "function") alerteSessionPerdue(); return true; }
  const t = QUETE_REFUS_GESTE[err]; if(!t) return false;
  journal(t, "alerte"); return true;
}
async function queteTerminerServeur(id, q){
  let d = null;
  try{
    const rep = await rpcAvecSolde("quete_terminer", { p_quete:id }, "solde");
    if(rep && rep.error) throw new Error(rep.error.message);
    d = rep && rep.data;
  }catch(e){ if(typeof _catchLog === "function") _catchLog(e, "quetes.js#terminer"); d = null; }
  if(d && d.ok) return d;
  const err = d && d.err;
  if(err === "mort"){ if(typeof ouvrirCouloirMort === "function") ouvrirCouloirMort(); return null; }
  if(err === "non_connecte"){ if(typeof alerteSessionPerdue === "function") alerteSessionPerdue(); return null; }
  if(err === "sac_plein"){
    const r = (q && q.recompense) || {};
    const noms = Object.keys(r.objets || {}).map(k => { const x = (typeof item === "function") ? item(k) : null; return x ? x.nom : k; }).join(", ");
    journal(`Fais de la place dans ton sac pour recevoir : ${noms || "ta récompense"}. Puis valide à nouveau la dernière étape.`, "alerte");
    return null;
  }
  journal(QUETE_REFUS[err] || "Le serveur n'a pas répondu : valide à nouveau la dernière étape dans un instant.", "alerte");
  return null;
}
async function terminerQuete(){
  const a=queteActive(); if(!a) return; const q=queteData(a.id); const r=q.recompense||{};
  const s = await queteTerminerServeur(a.id, q);
  if(!s) return false;
  const neuf = !s.deja;
  if(s.etat && typeof _appliquerEtatStocks === "function") _appliquerEtatStocks(s.etat);
  const gainQ = neuf ? (s.credits|0) : 0;
  const xpQ = neuf ? (s.xp|0) : 0;
  /* v0.91 — la Navette de réserve démarre son compte à rebours À LA REMISE,
     pas à l'équipement : vingt jours (K279), qu'on s'en serve ou non. */
  if(neuf && r.objets && r.objets[typeof NAVETTE_CADEAU!=="undefined" ? NAVETTE_CADEAU : "navette_reserve"]
     && typeof navetteCadeauPosee==="function") navetteCadeauPosee();
  const paDonne = (r.pa && !_paDejaRecu(a.id)) ? r.pa : 0;   // v1.03 : jamais deux fois
  if(paDonne && typeof gagnerPA==="function"){ gagnerPA(paDonne); _marquerPaRecu(a.id); }
  if(typeof s.xp_total === "number" && typeof adopterXpTotal === "function") adopterXpTotal(s.xp_total);   // l'XP vient du serveur
  if(r.flags) for(const k in r.flags){ etat[k]=r.flags[k]; }
  queteEtat().done.push(a.id); queteEtat().active=null;
  if(typeof jourDeJeu==="function"){ const qe=queteEtat(); if(!qe.finJour || typeof qe.finJour!=="object") qe.finJour={}; qe.finJour[a.id]=jourDeJeu(); }   // v1.93l : pour `lendemain`
  if(typeof sauverMaintenant==="function") sauverMaintenant();   // v0.65 : une quête terminée part TOUT DE SUITE au serveur
  const parts=[]; if(gainQ) parts.push(`+${gainQ} ₡`); if(xpQ) parts.push(`+${xpQ} XP`); if(paDonne) parts.push(`+${paDonne} PA`);
  if(neuf && r.objets) for(const id in r.objets){ const it=(typeof item==="function")?item(id):null; parts.push(`+${r.objets[id]} ${it?it.nom:id}`); }
  if(r.flags && r.flags.permisVaisseau) parts.push("🚀 Permis de vaisseau obtenu !");
  if(!neuf) parts.push("(récompense déjà touchée)");
  journal(`Quête « ${q.nom} » accomplie ! ${parts.join(", ")}`.trim(),"gain");
  /* v3.57 — `fin` : ce que la récompense change dans le monde (Q30 : le calculateur), dit SEULEMENT une fois la
     quête payée. Avant, ce texte était dans la réussite de la dernière étape, lue avant la réponse du serveur. */
  if(q.fin) journal(q.fin, "gain");
  sauvegarder();
  return true;
}

/* ---------- Réussite / échec partagés ---------- */
function reussirDefi(){ const a=queteActive(); if(!a) return; a._resolu=true; a._echecLe=0; a._attenteLe=0;
  delete _verrous()[_cleVerrou(a)];
  sauvegarder(); rafraichirQuetes(); }
function echouerDefi(msg){ const a=queteActive(); if(!a) return;
  a._echecLe=Date.now();
  _verrous()[_cleVerrou(a)] = Date.now();   // v0.91 : le verrou survit à l'abandon
  a._memVue=false; a._memDebut=0; a._cadSecret=null; a._cadEssais=0; a._cadHist=[]; a._trav=null; a._tuy=null; a._tri=null; a._lab=null;
  a._calq=null; a._loup=null;   // v1.00 : une partie ratée repart de zéro
  a._qj=null;                   // v1.85 : épreuves de quetes-jeux.js
  journal(msg||"Échec — reviens tenter à nouveau plus tard.","alerte"); sauvegarder(); rafraichirQuetes(); }

/* ---------- Modules de défi : rendu ---------- */
function _defiHTML(d){
  if(!d) return "";
  switch(d.type){
    case "choix":     return _htmlChoix(d);
    case "combat":    return _htmlCombat(d);
    case "enigme":    return _htmlEnigme(d);
    case "livraison": return _htmlLivraison(d);
    case "paiement":  return _htmlPaiement(d);
    case "attente":   return _htmlAttente(d);
    case "piratage":  return _htmlPiratage(d);
    case "glyphes":   return _htmlGlyphes(d);
    case "ordre":     return _htmlOrdre(d);
    case "cadenas":   return _htmlCadenas(d);
    case "sequence":  return _htmlSequence(d);
    case "memoire":   return _htmlMemoire(d);
    case "traversee": return _htmlTraversee(d);
    case "tuyauterie": return _htmlTuyauterie(d);
    case "triangulation": return _htmlTriangulation(d);
    case "labyrinthe": return _htmlLabyrinthe(d);
    case "scene":     return _htmlScene(d);
    case "chasse":    return _htmlChasse(d);
    case "affut":     return _htmlAffut(d);
    case "calques":   return _htmlCalques(d);
    case "loup":      return _htmlLoup(d);
    default:
      /* v1.85 — épreuves de quetes-jeux.js (ronde, nœud, crevasse, impossible, saut). */
      /* v1.87c — enveloppées dans [data-qj-zone] : un clic ne redessine QUE l'épreuve
         (_qjRedessiner), pas tout l'onglet (bannière, image : la page sautait). */
      if(typeof QUETES_JEUX!=="undefined" && QUETES_JEUX[d.type]) return `<div data-qj-zone>${QUETES_JEUX[d.type].html(d)}</div>`;
      return `<p class="vide">Épreuve « ${d.type} » (à venir).</p>`;
  }
}
function _defiWire(z, d){
  if(!d || !z) return;
  switch(d.type){
    case "choix":     _wireChoix(z,d); break;
    case "combat":    _wireCombat(z,d); break;
    case "enigme":    _wireEnigme(z,d); break;
    case "livraison": _wireLivraison(z,d); break;
    case "paiement":  _wirePaiement(z,d); break;
    case "attente":   _wireAttente(z,d); break;
    case "piratage":  _wirePiratage(z,d); break;
    case "glyphes":   _wireGlyphes(z,d); break;
    case "ordre":     _wireOrdre(z,d); break;
    case "cadenas":   _wireCadenas(z,d); break;
    case "sequence":  _wireSequence(z,d); break;
    case "memoire":   _wireMemoire(z,d); break;
    case "traversee": _wireTraversee(z,d); break;
    case "tuyauterie": _wireTuyauterie(z,d); break;
    case "triangulation": _wireTriangulation(z,d); break;
    case "labyrinthe": _wireLabyrinthe(z,d); break;
    case "scene":     _wireScene(z,d); break;
    case "chasse":    _wireChasse(z,d); break;
    case "affut":     _wireAffut(z,d); break;
    case "calques":   _wireCalques(z,d); break;
    case "loup":      _wireLoup(z,d); break;
    default: if(typeof QUETES_JEUX!=="undefined" && QUETES_JEUX[d.type]) QUETES_JEUX[d.type].wire(z,d);
  }
}

/* v1.00 — SCÈNE : une étape SANS épreuve dont on doit pouvoir LIRE l'arrivée.
   ⚠ Une étape sans `defi` est franchie d'office par queteArrivee() : son texte
   ne s'affichait jamais. `scene` montre l'arrivée puis un bouton. Pas ratable,
   pas d'écran de réussite (on passe directement à l'étape suivante — ou on
   termine la quête si c'est la dernière). `bouton` facultatif. */
function _htmlScene(d){
  return `<div class="quete-rep"><button class="mini" id="q-scene">${d.bouton||"Continuer →"}</button></div>`;
}
function _wireScene(z, d){
  const b=z.querySelector("#q-scene"); if(!b) return;
  b.addEventListener("click", async ()=>{
    if(b.disabled) return; b.disabled=true;   // ⚠ double clic = étape sautée
    /* v1.00b — `rendre:"bouture"` : l'objet lié est rendu (Q15, à Adaya). Seul
       le serveur peut le retirer (bouture_rendre ; le trigger des objets liés
       refuse tout le reste). La sauvegarde part AVANT : la RPC vérifie l'étape. */
    /* v2.40 (K165) — `rendre:"transat"` : le transat du Nid rendu à Asulf (Q40, RPC transat_rendre, v260). */
    const RENDRE = { bouture:{ rpc:"bouture_rendre", msg:"Tu as rendu la bouture à Adaya." },
                     transat:{ rpc:"transat_rendre", msg:"Tu as rendu le transat à Asulf." } }[d.rendre];
    if(RENDRE){
      try{ if(typeof sauverSurServeur==="function") await sauverSurServeur(); }catch(e){ if(typeof _catchLog==="function") _catchLog(e,"quetes.js#rendre"); }
      let data=null, error=null;
      try{ ({ data, error } = await sb.rpc(RENDRE.rpc)); }catch(e){ error=e; }
      if(error || !data || !data.ok){
        if(!_queteRefusGeste(data && data.err)) journal("Le serveur ne répond pas. Réessaie dans un instant.","alerte");   // v3.33
        b.disabled=false; return;
      }
      if(typeof chargerStocksServeur==="function") await chargerStocksServeur();
      journal(RENDRE.msg,"gain");
    }
    avancerQuete();
  });
}

/* ---------- v1.00 — CHASSE « chaud / froid » (Q15, non ratable) ----------
   Aucun bouton en route : après CHAQUE déplacement (queteArrivee → _chasseSignal),
   la bouture dit si l'on s'est rapproché (plus chaud) ou éloigné (plus froid) de
   la cible, et un palier donne la chaleur absolue. La cible n'a pas de repère
   (étape `cache:true`). Sur place : un bouton, et c'est gagné. Le prix est le
   trajet lui-même (O₂, énergie, patrouilles) — R4. */
const CHASSE_PALIERS = [ [1100,"glacial"], [800,"froid"], [500,"frais"], [300,"tiède"], [150,"chaud"], [0,"brûlant"] ];
const CHASSE_ZONE_MORTE = 10;   // u : en dessous, « même rythme »
function _chassePalier(d){ for(let i=0;i<CHASSE_PALIERS.length;i++) if(d>=CHASSE_PALIERS[i][0]) return i; return CHASSE_PALIERS.length-1; }
function _chasseDist(){
  const e=etapeActive(); const c=_cibleResolue(e && e.cible); if(!c || c.carte!==_carteJoueur()) return null;
  const p=_posJoueur(c.carte); return p ? Math.hypot(p.x-c.x, p.y-c.y) : null;
}
function _chasseSignal(){
  const a=queteActive(), e=etapeActive(); if(!a || a._resolu || !e || !e.defi || e.defi.type!=="chasse") return;
  const d=_chasseDist(); if(d==null) return;
  const prev = a._chasse ? a._chasse.d : null;
  const sens = prev==null ? null : (d < prev-CHASSE_ZONE_MORTE ? "chaud" : d > prev+CHASSE_ZONE_MORTE ? "froid" : "egal");
  a._chasse = { d:Math.round(d), sens };
  const mot = CHASSE_PALIERS[_chassePalier(d)][1];
  const msg = sens==="chaud" ? "Dans ton sac, la bouture bat plus vite. Plus chaud"
            : sens==="froid" ? "Dans ton sac, la bouture ralentit. Plus froid"
            : sens==="egal"  ? "La bouture bat au même rythme"
            :                  "La bouture s'est mise à battre";
  journal(`${msg} — ${mot}.`, sens==="chaud" ? "gain" : "", "voyage");
  sauvegarder(); rafraichirQuetes();
}
/* Panneau de route (hors cible) : la bouture qui bat + une jauge à 6 paliers
   (jamais la distance exacte : ce serait une triangulation). */
/* v1.33d — Remplissage de la jauge chaud/froid (bouture de Q15 ET débris).
   ⚠ La jauge n'est PLEINE que SUR le point. Avant, « brûlant » (< 150 u)
   remplissait 100 % alors qu'on n'y est qu'à 80 u : le joueur se croyait
   arrivé et cherchait à l'aveugle (retour testeur, Q15). Brûlant = 85 %. */
const JAUGE_CHALEUR_MAX = 85;   // % au dernier palier, tant qu'on n'est pas sur le point
function jaugeChaleur(palier, surPoint){
  if(surPoint) return 100;
  const n = CHASSE_PALIERS.length, i = Math.max(0, Math.min(n-1, palier|0));
  return Math.round((i+1) / n * JAUGE_CHALEUR_MAX);
}
function _chasseRouteHtml(){
  const a=queteActive(); const c=a && a._chasse; const d = c ? c.d : _chasseDist();
  if(d==null) return `<p class="vide">Ici, la bouture ne te dit rien. Retourne sur Silène.</p>`;
  const i=_chassePalier(d), n=CHASSE_PALIERS.length;
  const periode=(0.35 + (n-1-i)*0.5).toFixed(2);   // brûlant 0,35 s … glacial 2,85 s
  const sens = !c||!c.sens ? "" : c.sens==="chaud" ? " · ↑ plus chaud" : c.sens==="froid" ? " · ↓ plus froid" : " · = pareil";
  const img = (typeof imgBouture==="function") ? imgBouture() : "";
  return `<div class="quete-chasse"><span class="q-bouture-bat" style="animation-duration:${periode}s"><img src="${img}" alt="" onerror="this.remove()"></span>
    <div style="flex:1"><div class="q-thermo"><i style="width:${jaugeChaleur(i, false)}%"></i></div>
    <p style="margin:6px 0 0"><b>${CHASSE_PALIERS[i][1]}</b>${sens}</p></div></div>`;
}
function _htmlChasse(d){
  return `<div class="quete-etape">${_par(d.texte)}<div class="quete-rep"><button class="mini" id="q-chasse">${d.bouton||"Chercher ici"}</button></div></div>`;
}
function _wireChasse(z, d){
  const b=z.querySelector("#q-chasse"); if(!b) return;
  b.addEventListener("click", ()=>{ if(b.disabled) return; b.disabled=true; reussirDefi(); });
}

/* ---------- v1.00 — AFFÛT (Q15, non ratable) ----------
   Revenir sur place N jours de jeu DIFFÉRENTS (minuit, heure de Paris). Un par
   jour ; manquer un jour ne fait rien perdre. `nuits` : une phrase par jour tenu.
   ⚠ v1.02 — LES JOURS SONT DATÉS PAR LE SERVEUR (table `quete_affut`, RPC
   `affut_etat` / `affut_tenir`, v102_credits_affut.sql). Avant, le compteur et
   la date vivaient dans `donnees` et suivaient l'horloge de l'appareil : changer
   l'heure du téléphone validait les 5 jours en une minute.
   `a._affut = { n, dernier:"AAAA-MM-JJ" }` n'est plus qu'un REFLET du serveur,
   relu une fois par étape et par session (`_affutLu`).
   ⚠ Le mode test accéléré (JOUR_MS) ne s'applique plus ici : jour_jeu() serveur. */
let _affutLu = null;
function _affutDeja(f){ return !!(f && f.dernier) && (typeof jourDeJeu==="function") && f.dernier === jourDeJeu(); }
function _affutLire(a){
  const cle=_cleVerrou(a); if(_affutLu===cle || typeof sb==="undefined" || !sb) return;
  _affutLu=cle;
  (async ()=>{
    let data=null; try{ ({ data } = await sb.rpc("affut_etat", { p_quete:a.id })); }catch(e){ if(typeof _catchLog==="function") _catchLog(e,"quetes.js#affut"); }
    if(!data || !data.ok){ _affutLu=null; return; }
    const b=queteActive(); if(!b || _cleVerrou(b)!==cle) return;
    b._affut={ n:data.n|0, dernier:data.dernier||null };
    { const e=etapeActive(); const N=(e && e.defi && e.defi.jours) || 5; if(!b._resolu && b._affut.n >= N){ reussirDefi(); return; } }   // v3.58 : voir _wireAffut
    sauvegarder(); rafraichirQuetes();
  })();
}
function _htmlAffut(d){
  const a=queteActive(); const f=(a && a._affut) || { n:0, dernier:null }; const N=d.jours||5; const deja=_affutDeja(f);
  return `<div class="quete-etape">${_par(d.texte)}
    <p class="quete-indice">Jours d'affût : <b>${f.n}</b>. ${deja ? "Tu as tenu l'affût aujourd'hui : reviens un autre jour (après minuit, heure de Paris)." : "Un jour d'affût par jour. Tu peux partir et revenir : manquer un jour ne te fait rien perdre."}</p>
    <div class="quete-rep"><button class="mini" id="q-affut" ${deja?"disabled":""}>${d.bouton||"Tenir l'affût aujourd'hui"}</button></div></div>`;
}
function _wireAffut(z, d){
  { const a=queteActive(); if(a) _affutLire(a); }
  const b=z.querySelector("#q-affut"); if(!b) return;
  b.addEventListener("click", async ()=>{
    if(b.disabled) return; b.disabled=true;
    const a=queteActive(); if(!a) return; const N=d.jours||5;
    // La RPC vérifie l'étape dans `donnees` : on sauve d'abord (comme bete_adopter).
    try{ if(typeof sauverSurServeur==="function") await sauverSurServeur(); }catch(e){ if(typeof _catchLog==="function") _catchLog(e,"quetes.js#affut"); }
    let data=null, error=null;
    try{ ({ data, error } = await sb.rpc("affut_tenir", { p_quete:a.id })); }catch(e){ error=e; }
    if(error || !data || !data.ok){
      if(!_queteRefusGeste(data && data.err)) journal("Le serveur ne répond pas. Réessaie dans un instant.","alerte");   // v3.33
      b.disabled=false; return;
    }
    a._affut={ n:data.n|0, dernier:data.dernier||null };
    /* v3.58 (K376) — le dernier jour tenu au serveur mais dont la réponse s'est perdue : au rappel, « déjà tenu aujourd'hui »,
       et l'étape ne se validait pas avant le lendemain. Le compte du serveur suffit. */
    if(a._affut.n >= N){ reussirDefi(); return; }
    if(data.deja){ journal("Tu as déjà tenu l'affût aujourd'hui. Reviens après minuit (heure de Paris).","alerte"); sauvegarder(); rafraichirQuetes(); return; }
    const ph = Array.isArray(d.nuits) ? d.nuits[a._affut.n-1] : null;
    if(ph) journal(ph, "", "voyage");
    if(a._affut.n >= N){ reussirDefi(); return; }
    journal(`Affût : ${a._affut.n} jour${a._affut.n > 1 ? "s" : ""} tenu${a._affut.n > 1 ? "s" : ""}. Reviens un autre jour.`, "gain");   // v1.76 : sans le total (la surprise)
    sauvegarder(); rafraichirQuetes();
  });
}

/* ---------- v1.00 — CALQUES (Q15, ratable) ----------
   La révélation de Q15 : la silène TRANSMET. Trois bandes de pulsations :
     A — l'appel relevé au quai (référence, fixe, propre) ;
     B — la lueur de la silène (mobile) ;
     C — les marques des bêtes : la vague RENVOYÉE, donc À L'ENVERS (mobile, ⇄).
   Le motif est la CADENCE DU PÉRIMÈTRE (hauteurs = CADENCE_PERIMETRE + 1).
   Gagné si B et C (retournée) portent le motif exactement sous celui de A.
   Difficulté (cadrage) : bruit ; faux alignements à 3-4 sur 5 ; C à l'envers ;
   précision à la case, sans aimantation ; 3 vérifications ; l'échec ne dit
   PAS combien de pulsations coïncident. Unicité de la solution vérifiée à la
   génération. Puzzle tiré une fois, gardé dans `a._calq` (effacé à l'échec). */
const CALQ_N = 40, CALQ_ESSAIS = 3;
function _calqMotif(){ return CADENCE_PERIMETRE.map(v=>v+1); }
function _calqCorrespond(bande, o, pA, M){   // la bande, décalée de o colonnes, porte-t-elle M sous pA ?
  for(let j=0;j<M.length;j++){ const i=pA+j-o; if(i<0 || i>=bande.length || bande[i]!==M[j]) return false; }
  return true;
}
function _calqSolutions(bande, pA, M){ const s=[]; for(let o=-CALQ_N;o<=CALQ_N;o++) if(_calqCorrespond(bande,o,pA,M)) s.push(o); return s; }
/* v1.87e — `inverse` : la bande C arrive-t-elle À L'ENVERS (bouton ⇄) ? Oui en Q15,
   où l'histoire le justifie (les bêtes renvoient la vague). Non ailleurs
   (`d.inverse:false`). v1.87f : Q18 et Q25 retournent aussi, chacune avec un indice
   dans son texte d'arrivée (la route lue par son dernier point ; les réponses qui
   reviennent en écho). La consigne dit seulement que ⇄ retourne : au joueur de
   deviner s'il le faut. Aucune quête n'utilise `inverse:false` pour l'instant. Une partie
   commencée avant v1.87e garde son retournement (`invActif` absent = vrai). */
function _calqGenerer(inverse){
  if(inverse === undefined) inverse = true;
  const M=_calqMotif(), L=M.length, N=CALQ_N, pA=17, rnd=n=>Math.floor(Math.random()*n);
  const bruit=(dens)=>Array.from({length:N},()=>Math.random()<dens ? 1+rnd(4) : 0);
  const poser=(arr,pos,mot)=>{ for(let j=0;j<mot.length;j++) arr[pos+j]=mot[j]; };
  const abime=(k)=>{ const m=M.slice(); const idx=new Set(); while(idx.size<k) idx.add(rnd(L)); idx.forEach(i=>{ m[i] = m[i]===4 ? 0 : (Math.random()<.5 ? 0 : m[i]+1); }); return m; };  // 0 = pulsation manquante
  const placer=(arr, mots)=>{ // positions sans chevauchement (écart ≥ 1)
    const libres=[]; for(let p=1;p<=N-L-1;p++) libres.push(p);
    const pris=[]; for(const mot of mots){ let ok=false;
      for(let essai=0; essai<60 && !ok; essai++){ const p=libres[rnd(libres.length)]; if(pris.every(q=>Math.abs(q-p)>L)){ pris.push(p); poser(arr,p,mot); ok=true; } }
      if(!ok) return null; }
    return pris; };
  for(let tour=0; tour<500; tour++){
    const B=bruit(.33), Cv=bruit(.33);   // Cv = C dans le BON sens (après ⇄)
    const pb=placer(B, [M, abime(1), abime(1), abime(2)]); if(!pb) continue;
    // Tentation : dans C affichée non retournée, un faux motif à l'endroit (4 sur 5).
    const pc=placer(Cv, [M, abime(1), abime(2), abime(1).slice().reverse()]); if(!pc) continue;
    const C0=Cv.slice().reverse();       // ce que le joueur voit au départ
    const sB=_calqSolutions(B,pA,M), sCv=_calqSolutions(Cv,pA,M), sC0=_calqSolutions(C0,pA,M);
    if(sB.length!==1 || sCv.length!==1 || (inverse && sC0.length!==0)) continue;
    return { A:(()=>{ const a=Array(N).fill(0); poser(a,pA,M); return a; })(), B, C:(inverse ? C0 : Cv), pA,
             oB:0, oC:0, inv:false, invActif:inverse, essais:0, solB:sB[0], solC:sCv[0] };
  }
  return null;
}
function _calqEtat(d){ const a=queteActive(); if(!a) return null; if(!a._calq){ a._calq=_calqGenerer(!(d && d.inverse===false)); sauvegarder(); } return a._calq; }
function _calqInvActif(c){ return c.invActif !== false; }
function _calqBandeVue(c, quoi){   // tableau de N valeurs tel qu'affiché (décalage, retournement)
  const src = quoi==="A" ? c.A : quoi==="B" ? c.B : (c.inv ? c.C.slice().reverse() : c.C);
  const o = quoi==="A" ? 0 : quoi==="B" ? c.oB : c.oC;
  return Array.from({length:CALQ_N},(_,col)=>{ const i=col-o; return (i>=0 && i<src.length) ? src[i] : null; });
}
function _calqLigneHtml(c, quoi){
  return _calqBandeVue(c,quoi).map(v=>`<span class="qc-c${v===null?" qc-hors":""}"><i style="height:${v?v*25:0}%"></i></span>`).join("");
}
function _htmlCalques(d){
  const c=_calqEtat(d); if(!c) return `<p class="vide">Le signal est trop brouillé. Reviens plus tard.</p>`;
  const reste=CALQ_ESSAIS-c.essais;
  const ligne=(quoi, nom, mobile)=>`<div class="qc-bloc"><div class="qc-tete"><span>${nom}</span>${mobile?`<span class="qc-cmd">
      ${(quoi==="C" && _calqInvActif(c))?`<button class="mini" data-qc-inv title="Retourner la bande">⇄</button>`:""}<button class="mini" data-qc="${quoi}" data-d="-1">◀</button><button class="mini" data-qc="${quoi}" data-d="1">▶</button></span>`:""}</div>
    <div class="qc-ligne qc-${quoi}" data-qc-ligne="${quoi}">${_calqLigneHtml(c,quoi)}</div></div>`;
  return `<div class="quete-etape">${_par(d.texte)}
    <p class="quete-indice">Fais glisser les deux bandes du bas (au doigt, ou ◀ ▶ case par case) jusqu'à ce que les trois signaux dessinent le même motif, l'un sous l'autre (d'une bande à l'autre, les barres n'ont pas tout à fait la même hauteur).${_calqInvActif(c) ? ` Le bouton ⇄ retourne la dernière bande.` : ""} <b>Touche la bande du haut pour poser un repère vertical</b> (encore une fois pour l'enlever) ; à la souris, une colonne suit aussi le pointeur. ${CALQ_ESSAIS} vérifications au plus — après, tu dois attendre ${VERROU_DEFI_H} h.</p>
    <div class="qc-zone"><div class="qc-regle">${Array.from({length:CALQ_N},(_,i)=>`<span>${(i+1)%5===0?i+1:""}</span>`).join("")}</div>${ligne("A",(d.noms||[])[0]||"Appel du quai",false)}${ligne("B",(d.noms||[])[1]||"Lueur de la silène",true)}${ligne("C",(d.noms||[])[2]||"Marques des bêtes",true)}</div>
    <div class="quete-rep" style="margin-top:10px"><button class="mini" id="q-calq-ok">Superposer (${reste} restante${reste>1?"s":""})</button></div></div>`;
}
function _wireCalques(z, d){
  const c=_calqEtat(d); if(!c) return;
  /* v1.36n — retour testeur (Q15 ét. 4) : sans repère vertical, on se décalait
     d'une case sur la bande du bas (il a collé une règle sur l'écran). Une
     graduation tous les 5 au-dessus des bandes, des séparations plus marquées
     tous les 5, une colonne qui suit la souris, et un REPÈRE posé en touchant
     la bande du haut (au doigt comme à la souris) — sur les trois bandes. */
  let guide=null, repere=null;
  const marquer=()=>{
    z.querySelectorAll(".qc-ligne, .qc-regle").forEach(l=>[...l.children].forEach((cell,i)=>{
      cell.classList.toggle("qc-guide", i===guide); cell.classList.toggle("qc-repere", i===repere); }));
  };
  const colonne=(ev)=>{ const a=z.querySelector('[data-qc-ligne="A"]'); if(!a) return null; const r=a.getBoundingClientRect();
    if(!r.width) return null; const i=Math.floor((ev.clientX-r.left)/(r.width/CALQ_N)); return (i>=0 && i<CALQ_N) ? i : null; };
  const zone=z.querySelector(".qc-zone");
  if(zone){
    zone.addEventListener("pointermove", ev=>{ if(ev.pointerType!=="mouse") return; const i=colonne(ev); if(i!==guide){ guide=i; marquer(); } });
    zone.addEventListener("pointerleave", ()=>{ if(guide!==null){ guide=null; marquer(); } });
  }
  const bandeA=z.querySelector('[data-qc-ligne="A"]');
  if(bandeA) bandeA.addEventListener("click", ev=>{ const i=colonne(ev); if(i===null) return; repere=(repere===i)?null:i; marquer(); });
  const redessiner=(quoi)=>{ const el=z.querySelector(`[data-qc-ligne="${quoi}"]`); if(el) el.innerHTML=_calqLigneHtml(c,quoi); marquer(); };
  const borne=o=>Math.max(-CALQ_N+5, Math.min(CALQ_N-5, o));
  const decaler=(quoi, delta)=>{ if(quoi==="B") c.oB=borne(c.oB+delta); else c.oC=borne(c.oC+delta); redessiner(quoi); };
  z.querySelectorAll("[data-qc]").forEach(b=>b.addEventListener("click", ()=>{ decaler(b.dataset.qc, parseInt(b.dataset.d,10)); sauvegarder(); }));
  const inv=z.querySelector("[data-qc-inv]"); if(inv) inv.addEventListener("click", ()=>{ c.inv=!c.inv; redessiner("C"); sauvegarder(); });
  // Glisser au doigt : une case par largeur de case, sans aimantation.
  ["B","C"].forEach(quoi=>{
    const el=z.querySelector(`[data-qc-ligne="${quoi}"]`); if(!el) return; let x0=null, o0=0;
    el.addEventListener("pointerdown", ev=>{ x0=ev.clientX; o0=(quoi==="B"?c.oB:c.oC); if(el.setPointerCapture) try{ el.setPointerCapture(ev.pointerId); }catch(_){} });
    el.addEventListener("pointermove", ev=>{ if(x0===null) return; const w=(el.getBoundingClientRect().width||CALQ_N*8)/CALQ_N;
      const o=borne(o0+Math.round((ev.clientX-x0)/w)); if(quoi==="B"){ if(o!==c.oB){ c.oB=o; redessiner("B"); } } else if(o!==c.oC){ c.oC=o; redessiner("C"); } });
    const fin=()=>{ if(x0!==null){ x0=null; sauvegarder(); } };
    el.addEventListener("pointerup", fin); el.addEventListener("pointercancel", fin);
  });
  const ok=z.querySelector("#q-calq-ok");
  ok.addEventListener("click", ()=>{
    if(ok.disabled) return; ok.disabled=true;
    const M=_calqMotif();
    const bonB=_calqCorrespond(c.B, c.oB, c.pA, M);
    const bonC=_calqInvActif(c) ? (c.inv && _calqCorrespond(c.C.slice().reverse(), c.oC, c.pA, M)) : _calqCorrespond(c.C, c.oC, c.pA, M);
    if(bonB && bonC){ journal("Les trois signaux n'en font plus qu'un.","gain"); reussirDefi(); return; }
    c.essais++; sauvegarder();
    if(c.essais>=CALQ_ESSAIS){ echouerDefi(d.echec || `Ça ne coïncide pas. Le signal se brouille, la vague est passée. Nouvelle tentative dans ${VERROU_DEFI_H} h.`); return; }   // v2.34 : d.echec (Q34)
    journal(`Ça ne coïncide pas. (${CALQ_ESSAIS-c.essais} vérification${CALQ_ESSAIS-c.essais>1?"s":""} restante${CALQ_ESSAIS-c.essais>1?"s":""})`,"alerte");
    rafraichirQuetes();
  });
}

/* ---------- v1.00 — PAS DE LOUP (Q15, ratable) ----------
   Casse-tête au tour par tour, AUCUN réflexe. Grille (d.niveau) : massifs de
   silène (obstacles, ils cachent), cinq bêtes au regard cyclique. Un coup =
   une case (N/E/S/O) ou attendre ; puis la vague passe : les regards tournent.
   Si, la vague retombée, tu es dans un regard, elles fuient → échec. Les
   regards de la PROCHAINE vague sont affichés : c'est de la prévoyance, pas du
   hasard. Toucher une case vue demande confirmation (pas d'échec par erreur de
   doigt). Niveau choisi par recherche : plus court chemin 24 coups dont 3
   attentes (outil hors projet, vérifié par BFS dans le test). */
const LOUP_DIR = { N:[0,-1], E:[1,0], S:[0,1], O:[-1,0] };
function _loupVus(nv, t){
  const s=new Set(), obs=new Set(nv.obs);
  for(const b of nv.betes){ const dd=LOUP_DIR[b.cyc[t % b.cyc.length]]; let x=b.x+dd[0], y=b.y+dd[1];
    while(x>=0 && y>=0 && x<nv.w && y<nv.h && !obs.has(x+","+y) && !nv.betes.some(o=>o.x===x && o.y===y)){ s.add(x+","+y); x+=dd[0]; y+=dd[1]; } }
  return s;
}
function _loupBloque(nv, x, y){ return x<0 || y<0 || x>=nv.w || y>=nv.h || nv.obs.includes(x+","+y) || nv.betes.some(b=>b.x===x && b.y===y); }
function _loupEtat(nv){ const a=queteActive(); if(!a) return null; if(!a._loup){ a._loup={ x:nv.dep.x, y:nv.dep.y, t:0, coups:0 }; sauvegarder(); } return a._loup; }
function _htmlLoup(d){
  const nv=d.niveau, L=_loupEtat(nv); if(!nv || !L) return "";
  const prochain=_loupVus(nv, L.t+1), fleche={N:"▲",E:"▶",S:"▼",O:"◀"};
  let g="";
  for(let y=0;y<nv.h;y++) for(let x=0;x<nv.w;x++){
    const k=x+","+y, bete=nv.betes.find(b=>b.x===x && b.y===y);
    const moi=(L.x===x && L.y===y), cib=(nv.cib.x===x && nv.cib.y===y);
    const voisin=(Math.abs(L.x-x)+Math.abs(L.y-y)===1) && !_loupBloque(nv,x,y);
    /* v1.36o — décision de l'autrice (choix B) : on ne montre PLUS les cases
       vues (orangées) ; seules les flèches disent où chaque bête regardera à la
       prochaine vague. Au joueur de suivre le regard jusqu'au premier massif.
       `prochain` reste calculé (échec à l'arrivée), il n'est plus affiché. */
    const cls=["ql-c", nv.obs.includes(k)?"ql-obs":"", bete?"ql-bete":"", cib?"ql-cib":"", moi?"ql-moi":"", voisin?"ql-pas":""].join(" ");
    const txt = bete ? `✦<small>${fleche[bete.cyc[(L.t+1)%bete.cyc.length]]}</small>` : moi ? "●" : cib ? "◎" : "";
    g+=`<button class="${cls}" data-ql="${x},${y}" ${voisin?"":"tabindex=-1"}>${txt}</button>`;
  }
  return `<div class="quete-etape">${_par(d.texte)}
    <p class="quete-indice">Touche une case voisine pour avancer, ou attends. Après chaque coup, la vague passe et les regards tournent. ✦ : une bête. <b>Sa flèche montre où elle regardera à la prochaine vague, celle qui suit ton coup</b> : son regard file en ligne droite jusqu'au premier massif de silène (ou jusqu'à une autre bête). Atteins le ◎ sans être vu. Vague n° ${L.t+1}.</p>
    <div class="ql-grille" style="grid-template-columns:repeat(${nv.w},1fr)">${g}</div>
    <div class="quete-rep" style="margin-top:10px"><button class="mini" id="q-loup-att">Attendre une vague</button></div></div>`;
}
function _wireLoup(z, d){
  const nv=d.niveau, L=_loupEtat(nv); if(!nv || !L) return;
  let occupe=false;
  const jouer=async (nx, ny)=>{
    if(occupe) return; occupe=true;
    const vus=_loupVus(nv, L.t+1);
    /* v1.36o — plus d'avertissement « tu seras vu » : il révélait les cases
       vues que l'on ne montre plus (choix B). */
    L.x=nx; L.y=ny; L.t++; L.coups++; sauvegarder();
    if(vus.has(nx+","+ny)){ echouerDefi(`La vague retombe, et cinq regards se posent sur toi. Un froissement, et il n'y a plus rien. Elles reviendront — toi aussi, dans ${VERROU_DEFI_H} h.`); return; }
    if(nx===nv.cib.x && ny===nv.cib.y){ journal("Tu es au milieu d'elles. Aucune ne bouge.","gain"); reussirDefi(); return; }
    rafraichirQuetes();
  };
  z.querySelectorAll(".ql-pas").forEach(b=>b.addEventListener("click", ()=>{ const [x,y]=b.dataset.ql.split(",").map(Number); jouer(x,y); }));
  const att=z.querySelector("#q-loup-att"); if(att) att.addEventListener("click", ()=>jouer(L.x, L.y));
}

/* énigme (illimité)
   Pas de bouton « Indice » permanent : on cherche d'abord. Mais après
   ENIG_SEUIL mauvaises réponses, l'indice apparaît de lui-même — un joueur
   qui a la bonne idée sans trouver le mot exact ne doit pas rester coincé.
   ⚠ Le compteur est volontairement NON persistant : il repart à zéro si on
   quitte l'onglet, ce qui laisse une seconde chance à qui revient reposé.
   ⚠ `d.indice` est l'indice de l'ÉNIGME. À ne pas confondre avec `e.indice`,
   l'indice d'OBJECTIF (~ligne 532), qui dit où aller sur la carte. */
const ENIG_SEUIL = 3;
let _enigEchecs = 0;
function _htmlEnigme(d){
  _enigEchecs = 0;
  /* v2.45 — `d.glyphes` : des mots en glyphes de l'ancien, affichés sous le texte (Q45 : le motif). */
  const gly = (d.glyphes && typeof glyphesMot === "function")
    ? `<p class="q-enig-gly" style="text-align:center;margin:10px 0;font-size:1.6em">${d.glyphes.map(glyphesMot).join(" ")}</p>` : "";
  return `<div class="quete-etape">${_par(d.texte)}${gly}
    <p class="quete-indice">${d.question}</p>
    <div class="quete-rep"><input id="q-enig-champ" placeholder="Ta réponse…" autocomplete="off"><button class="mini" id="q-enig-btn">Valider</button></div>
    ${d.indice?`<p class="vide" id="q-enig-txt" hidden style="margin:8px 0 0">💡 ${d.indice}</p>`:""}
  </div>`;
}
function _wireEnigme(z,d){
  const b=z.querySelector("#q-enig-btn"), c=z.querySelector("#q-enig-champ");
  const go=()=>{
    /* v1.87 — `d.motsCles` : une réponse en phrase passe si un de ces mots y figure
       (début de mot, accents ignorés : « radi » prend radié, radiée, radiation). */
    const _rep=_qnorm(c.value), _mc=(d.motsCles||[]).some(m=>(" "+_rep).includes(" "+_qnorm(m)));
    if(_mc || (d.reponses||d.reponse||[]).map(_qnorm).includes(_rep)){
      journal("Bonne réponse !","gain"); reussirDefi(); return;
    }
    _enigEchecs++;
    const tx = z.querySelector("#q-enig-txt");
    if(d.indice && tx && tx.hidden && _enigEchecs >= ENIG_SEUIL){
      tx.hidden = false;
      journal("Mauvaise réponse. Un indice vient d'apparaître sous la question.","alerte");
    } else {
      journal("Mauvaise réponse. Réessaie.","alerte");
    }
  };
  if(b&&c){ b.addEventListener("click",go); c.addEventListener("keydown",e=>{ if(e.key==="Enter") go(); }); }
}

/* livraison (non ratable) */
function _htmlLivraison(d){
  const objs=d.objets||{};
  const lignes=Object.keys(objs).map(id=>{ const need=objs[id], have=etat.sac[id]||0, ok=have>=need;
    return `<div class="q-liv-ligne"><span class="picker-ic">${iconeItem(id)}</span><span class="picker-nom">${item(id)?item(id).nom:id}</span><span class="qte" style="color:${ok?'#8bd450':'#ff5257'}">${have}/${need}</span></div>`; }).join("");
  const ok=Object.keys(objs).every(id=>(etat.sac[id]||0)>=objs[id]);
  return `<div class="quete-etape">${_par(d.texte)}<p class="quete-indice">À livrer :</p>${lignes}
    <div class="quete-rep"><button class="mini" id="q-liv-btn" ${ok?"":"disabled"}>Livrer</button></div></div>`;
}
function _wireLivraison(z,d){
  const b=z.querySelector("#q-liv-btn"); if(!b) return;
  b.addEventListener("click", async ()=>{ const objs=d.objets||{};
    if(b.disabled) return; b.disabled=true;     // ⚠ double clic = livraison payée deux fois
    if(!Object.keys(objs).every(id=>(etat.sac[id]||0)>=objs[id])){ journal("Il te manque des objets.","alerte"); b.disabled=false; return; }
    // Un seul appel : tous les objets vérifiés côté serveur avant qu'un seul ne parte.
    if(!await agirServeur({ retirer:objs, motif:"quete_livraison" })){ b.disabled=false; return; }
    journal("Livraison effectuée.","gain"); reussirDefi(); });
}

/* paiement (non ratable) */
function _htmlPaiement(d){ const cout=d.cout||0, ok=etat.credits>=cout;
  return `<div class="quete-etape">${_par(d.texte)}
    <div class="quete-rep"><button class="mini" id="q-pay-btn" ${ok?"":"disabled"}>Payer ${cout} ₡</button></div>
    ${ok?"":`<p class="vide">Crédits insuffisants (${etat.credits}/${cout}).</p>`}</div>`;
}
function _wirePaiement(z,d){ const b=z.querySelector("#q-pay-btn"); if(!b) return;
  /* v2.95 (v297, K268) — le SERVEUR prend les crédits (`quete_paiement`, une fois par quête jouée) ; quete_terminer
     refuse de payer la quête tant que cette étape n'est pas payée. Avant : crédits retirés ici, poussés par crediter(). */
  b.addEventListener("click", async ()=>{ if(b.disabled) return; b.disabled=true; const cout=d.cout||0;
    if(etat.credits<cout){ b.disabled=false; journal("Crédits insuffisants.","alerte"); return; }
    const a = queteActive(); if(!a){ b.disabled=false; return; }
    let r = null;
    try{ const rep = await rpcAvecSolde("quete_paiement", { p_cle: a.id + ":" + a.etape }, "solde"); if(rep && rep.error) throw new Error(rep.error.message); r = rep && rep.data; }
    catch(e){ if(typeof _catchLog === "function") _catchLog(e, "quetes.js#paiement"); }
    if(!r || !r.ok){
      b.disabled=false;
      const err = r && r.err;
      if(err === "credits") journal(`Crédits insuffisants (le serveur compte ${r.solde} ₡ pour ${r.cout} ₡).`,"alerte");
      else if(_queteRefusGeste(err)){ /* v3.33 : mort, pause, prison, tot… dits */ }
      else journal(err ? `Paiement refusé par le serveur (${err}).` : "Le serveur n'a pas répondu — réessaie.","alerte");
      return;
    }
    journal(r.deja ? "Déjà payé." : `Payé ${r.cout|0} ₡.`,"gain"); reussirDefi(); }); }

/* choix (embranchement de Cercle) : options avec coût + deltas de réputation de Cercle. Définitif. */
function _coutQ_ok(cout){ if(!cout) return true;
  for(const k in cout){ const q=cout[k];
    if(k==="credits"){ if((etat.credits||0)<q) return false; }
    else if(k==="energie"){ if((etat.energie||0)<q) return false; }
    else if(k==="sante"){ if(((etat.jauges&&etat.jauges.sante)||0)<q) return false; }
    else { if((etat.sac[k]||0)<q) return false; }
  } return true;
}
async function _payerCoutQ(cout){ if(!cout) return true;
  const objets = {}; let energie = 0; const jauges = {};
  for(const k in cout){ const q=cout[k];
    if(k==="credits") continue;                        // débités APRÈS le serveur, plus bas
    else if(k==="energie") energie += (typeof aptEndurance==="function" ? aptEndurance : (x=>x))(q);   // débitée par le serveur — v1.33h : Endurance
    else if(k==="sante") jauges.sante = (jauges.sante||0) - q;      // appliquée par le serveur
    else objets[k] = (objets[k]||0) + q;                 // objets : retirés côté serveur
  }
  if(energie > 0 || Object.keys(objets).length || Object.keys(jauges).length){
    if(!await agirServeur({ cout:energie, retirer:objets, jauges, motif:"quete_choix" })) return false;
  }
  /* ⚠ v2.95 (v297) — aucune option de choix ne coûte de crédits aujourd'hui (outils/o_persosrv.js : optionsCredits = 0).
     Si on en ajoute une, la faire payer par le serveur (quete_paiement, avec sa clé dans _quete_couts), pas ici. */
  if(cout.credits) etat.credits -= cout.credits;
  return true;
}
function _coutTexteQ(cout){ if(!cout) return ""; const p=[];
  for(const k in cout){ const q=cout[k];
    if(k==="credits") p.push(`${q} ₡`);
    else if(k==="energie") p.push(`${(typeof aptEndurance==="function" ? aptEndurance : (x=>x))(q)}% énergie`);   // v1.33h : Endurance
    else if(k==="sante") p.push(`${q} santé`);
    else p.push(`${q}× ${(typeof item==="function"&&item(k))?item(k).nom:k}`);
  } return p.join(", ");
}
function _cerclesTexteQ(cercles){ if(!cercles) return ""; const p=[];
  for(const k in cercles){ const c=(typeof CERCLES!=="undefined")?CERCLES.find(x=>x.id===k):null; const v=cercles[k]; p.push(`${v>0?"+":""}${v} ${c?c.nom:k}`); }
  return p.length ? p.join(", ") : "";   // v1.16 : plus de flèche (retour testeur)
}
/* ⚠ v1.01 — FAILLE FERMÉE : cercles_ajouter acceptait n'importe quel montant.
   Chaque gain est désormais rattaché à l'ÉTAPE de quête en cours (« q7:4 »),
   payée une seule fois, plafonnée à +10 (v101_sonde_cercles.sql). La clé est
   lue AVANT reussirDefi() : c'est l'étape où le gain a été mérité. */
function _cleCercle(){ const a=queteActive(); return a ? `${a.id}:${a.etape}` : null; }
async function _appliquerCerclesQ(cercles){ if(!cercles) return;
  const cle=_cleCercle(); if(!cle) return;
  if(!etat.cercles) etat.cercles={};
  const avant = { ...etat.cercles };   // v1.01 : refus serveur → on revient en arrière
  for(const k in cercles){ etat.cercles[k]=Math.max(0,Math.min(100,(etat.cercles[k]||0)+cercles[k])); }
  // ⚠ profils.cercles est une COLONNE PROTÉGÉE : l'écriture directe est refusée
  // par le trigger de sécurité (et l'erreur était avalée ici, donc les gains de
  // Cercle échouaient en silence). On passe par la RPC dédiée.
  /* v1.02 — ÉCHEC RÉSEAU : le gain n'est plus perdu. Avant, l'erreur laissait la
     hausse affichée en local sans que le serveur l'ait reçue, et l'étape passait :
     le gain disparaissait au rechargement. On le garde dans `etat.cerclesAttente`
     (persisté dans `donnees`) et cerclesRejouer() le renvoie à la connexion.
     Sans risque de doublon : le serveur ne paie une clé d'étape qu'une fois. */
  const r = await _envoyerCercles(cle, cercles);
  if(r === "ok") return true;
  if(r === "deja"){ etat.cercles = avant; return false; }   // v1.16 : étape déjà payée, on ne ment pas
  if(r === "refuse"){ etat.cercles = avant; return false; }
  if(!etat.cerclesAttente || typeof etat.cerclesAttente!=="object") etat.cerclesAttente={};
  etat.cerclesAttente[cle] = cercles; sauvegarder();
  return true;   // hors ligne : le gain partira plus tard, on l'annonce
}
/* "ok" (payé, ou déjà payé) · "refuse" (le serveur dit non : inutile d'insister) · "echec" (réseau). */
async function _envoyerCercles(cle, cercles){
  if(typeof sb === "undefined" || !sb) return "echec";
  let data=null, error=null;
  try{ ({ data, error } = await sb.rpc("cercles_ajouter", { p_deltas: cercles, p_cle: cle })); }catch(e){ error=e; }
  if(error || !data) return "echec";
  /* v1.16 — ÉTAPE DÉJÀ PAYÉE. En abandonnant puis reprenant une quête, on
     repassait par le même choix : le serveur refusait de payer deux fois (clé
     `cercles_gains`) mais le client annonçait quand même le gain. Le joueur
     lisait « +5 Les Veilleurs » sans rien recevoir. On le distingue maintenant,
     et l'appelant se tait. ⚠ La règle « une étape ne paie qu'une fois » est
     VOULUE : c'est ce qui empêche de farmer un Cercle en boucle. */
  if(data.ok && data.deja){ if(data.cercles) etat.cercles = data.cercles; return "deja"; }
  if(data.ok){ if(data.cercles) etat.cercles = data.cercles; return "ok"; }
  /* v3.33 (v329, K327) — « tot » : pour le serveur, la quête d'avant s'est achevée aujourd'hui (horloge de l'appareil en
     avance, autour de minuit). Le gain n'est pas refusé : il attend, comme hors ligne, et repart à la connexion. */
  if(data.err === "tot") return "echec";
  console.warn("[cercles] refusé :", data.err); return "refuse";
}
/* ---------- v1.79 — LE GAIN DE CHAQUE CHOIX (H86, v195) ----------
   En plus du Cercle : crédits, XP, objets ou +1 compétence, selon le choix —
   jamais annoncé avant (v0.66). Le serveur (quete_choix_gain) fait foi et ne
   paie qu'une fois par quête ; la compétence, qui vit dans `donnees`, est
   appliquée ici. Sac plein, prison ou réseau : le gain attend
   (`etat.choixAttente`) et choixRejouer() le redemande à la connexion. */
function _texteGainChoix(g){
  const p = [];
  for(const [id, n] of Object.entries(g.items || {})) p.push(`${n}× ${(typeof item==="function" && item(id) && item(id).nom) || id}`);
  if(g.credits) p.push(`+${g.credits} ₡`);
  if(g.xp) p.push(`+${g.xp} XP`);
  if(g.comp){ const c = (typeof COMPETENCES!=="undefined") && COMPETENCES.find(x => x.id === g.comp); p.push(`+1 ${c ? c.nom : g.comp}`); }
  return p.join(", ");
}
async function _gainChoixQ(quete, idx){
  if(typeof sb === "undefined" || !sb) return;
  if(typeof sauverMaintenant === "function") await sauverMaintenant();   // le serveur relit donnees.quetes
  let data = null;
  try{ ({ data } = await sb.rpc("quete_choix_gain", { p_quete:quete, p_option:idx })); }catch(e){ data = null; }
  if(data && data.ok){
    if(etat.choixAttente && etat.choixAttente[quete] != null){ delete etat.choixAttente[quete]; }
    if(data.deja){
      /* v3.58 (v341, K376) — « déjà payé » rend maintenant ce qui avait été payé : si c'était une compétence que la page n'a
         jamais ajoutée (réponse perdue en route), on la rattrape. */
      if(data.gains && data.gains.comp) _compRattraper([{ quete, comp:data.gains.comp }], data.pts);
      sauvegarder(); return;
    }
    const g = data.gains || {};
    if(data.etat && typeof _appliquerEtatStocks === "function") _appliquerEtatStocks(data.etat);
    /* v3.79 : appliquerSoldeServeur, pas « etat.credits = … » : sinon le prochain envoi (pousserCredits, chaque minute) renvoyait au
         serveur l'écart comme un nouveau gain ou une nouvelle dépense (crediter : gain refusé et journalisé « crediter_refuse »,
         dépense débitée UNE SECONDE FOIS). */
    if(typeof data.credits === "number") appliquerSoldeServeur(data.credits);
    if(typeof data.xp === "number" && typeof adopterXpTotal === "function") adopterXpTotal(data.xp);
    if(g.comp) _compChoixAppliquer(quete, g.comp);   // v3.58 : + la marque « appliquée » (voir _compRattraper)
    journal(`Ce choix te rapporte aussi : ${_texteGainChoix(g)}.`, "gain", "quete");
    sauvegarder(); if(typeof afficher === "function") afficher();
    return;
  }
  if(data && (data.err === "choix" || data.err === "hors_quete")) return;   // pas de gain prévu (Q15…) ou quête non atteinte
  if(!etat.choixAttente || typeof etat.choixAttente !== "object") etat.choixAttente = {};
  if(etat.choixAttente[quete] == null){
    etat.choixAttente[quete] = idx;
    journal(data && data.err === "sac_plein" ? "Ton sac est plein : la récompense de ton choix t'attend. Fais de la place, elle arrivera à ta prochaine connexion."
                                             : "La récompense de ton choix t'attend : elle arrivera à ta prochaine connexion.", "alerte", "quete");
  }
  sauvegarder();
}
async function choixRejouer(){
  const att = etat.choixAttente; if(!att || typeof att !== "object") { await choixRetro(); return; }
  for(const q of Object.keys(att)) await _gainChoixQ(q, att[q]);
  await choixRetro();
}
/* v1.79b — LES CHOIX DÉJÀ FAITS (H87, v196) : le serveur retrouve chaque choix
   passé dans `cercles_gains` et paie ce qui ne l'a jamais été. Une fois tout
   payé, il ne renvoie plus rien : l'appel ne coûte qu'une requête par connexion. */
async function choixRetro(){
  if(typeof sb === "undefined" || !sb) return;
  let data = null;
  try{ ({ data } = await sb.rpc("quete_choix_retro")); }catch(e){ return; }
  if(!data || !data.ok) return;
  const payes = data.payes || [];
  if(payes.length){
    if(data.etat && typeof _appliquerEtatStocks === "function") _appliquerEtatStocks(data.etat);
    /* v3.79 : appliquerSoldeServeur, pas « etat.credits = … » : sinon le prochain envoi (pousserCredits, chaque minute) renvoyait au
         serveur l'écart comme un nouveau gain ou une nouvelle dépense (crediter : gain refusé et journalisé « crediter_refuse »,
         dépense débitée UNE SECONDE FOIS). */
    if(typeof data.credits === "number") appliquerSoldeServeur(data.credits);
    if(typeof data.xp === "number" && typeof adopterXpTotal === "function") adopterXpTotal(data.xp);
    for(const p of payes){
      const g = p.gains || {};
      if(g.comp) _compChoixAppliquer(p.quete, g.comp);
    }
    journal(`Tes choix passés te rapportent : ${payes.map(p => _texteGainChoix(p.gains || {})).join(" ; ")}.`, "gain", "quete");
    sauvegarder(); if(typeof afficher === "function") afficher();
  }
  if(data.attente) journal("Ton sac est plein : une partie des gains de tes choix passés t'attend (à ta prochaine connexion).", "alerte", "quete");
  if(Array.isArray(data.comps) && data.comps.length) _compRattraper(data.comps, data.pts);   // v3.58 (v341, K376)
}
/* v3.58 (v341, K376) — LA COMPÉTENCE D'UN CHOIX DE QUÊTE NE SE PERD PLUS. Le serveur paie le choix (quete_choix_gain) mais
   le +1 de compétence vit dans `donnees` : c'est la page qui l'ajoute, à la réponse. Une réponse perdue (téléphone en
   veille) et le serveur répondait ensuite « déjà payé », sans rien dire de plus : le point était perdu sans un mot.
   `compChoix` note les quêtes dont la compétence a été ajoutée. Pour une quête payée au serveur et pas notée, on ne
   rajoute le point QUE si le serveur le confirme : même niveau compté des deux côtés, et moins de points sur la fiche que
   ce qu'il autorise (`pts.max`, la limite de _perso_controler). Sinon, c'est qu'il avait été ajouté avant cette version :
   on note seulement. Niveau différent (page pas encore à jour) : on ne touche à rien, on réessaiera. */
function _compChoixMarques(){ if(!Array.isArray(etat.compChoix)) etat.compChoix = []; return etat.compChoix; }
function _compChoixAppliquer(quete, comp){
  const m = _compChoixMarques(); if(m.includes(quete)) return false;
  if(!etat.competences) etat.competences = {};
  const cap = (typeof CAP_COMP !== "undefined") ? CAP_COMP : 200;
  if((etat.competences[comp] || 0) < cap) etat.competences[comp] = (etat.competences[comp] || 0) + 1;
  else etat.pointsCompetence = (etat.pointsCompetence || 0) + 1;   // compétence au plafond : un point à placer
  m.push(quete); return true;
}
function _compPointsFiche(){
  const c = etat.competences || {};
  return ["force","agilite","intelligence"].reduce((t, k) => t + ((c[k] || 10) - 10), 0) + (etat.pointsCompetence || 0);
}
function _compRattraper(comps, pts){
  const m = _compChoixMarques(); let rendus = [];
  for(const x of (comps || [])){
    if(!x || !x.quete || !x.comp || m.includes(x.quete)) continue;
    const memeNiveau = pts && typeof pts.max === "number" && pts.niveau === etat.niveauCredite;
    if(!memeNiveau) continue;                                   // on réessaiera à la prochaine connexion
    if(_compPointsFiche() < pts.max){ _compChoixAppliquer(x.quete, x.comp); rendus.push(x); }
    else m.push(x.quete);                                       // déjà ajoutée avant la v3.58 : on note
  }
  if(rendus.length){
    const nom = id => { const c = (typeof COMPETENCES !== "undefined") && COMPETENCES.find(y => y.id === id); return c ? c.nom : id; };
    journal(`Un choix de quête te devait un point de compétence, perdu en route : ${rendus.map(x => "+1 " + nom(x.comp)).join(", ")}. C'est réparé.`, "gain", "quete");
    if(typeof afficher === "function") afficher();
  }
  sauvegarder();
}
/* À la connexion (bootstrap) : renvoie les gains restés en attente. */
async function cerclesRejouer(){
  const f=etat.cerclesAttente; if(!f || typeof f!=="object") return;
  for(const cle of Object.keys(f)){
    const r = await _envoyerCercles(cle, f[cle]);
    if(r === "echec") return;          // toujours hors ligne : on réessaiera à la prochaine connexion
    delete f[cle];
  }
  if(!Object.keys(f).length) delete etat.cerclesAttente;
  sauvegarder(); if(typeof afficher==="function") afficher();
}
function _htmlChoix(d){
  { const a=queteActive(); if(a && a._bete && _choixBete(d)) return _htmlNommer(d, d.options[a._bete.i]); }   // v1.00 : Q15
  const opts=(d.options||[]).map((o,i)=>{
    /* ⚠ v0.66 — le gain de Cercle (« +5 Assembleurs ») n'est PLUS annoncé :
       le joueur choisissait le camp le plus rentable au lieu de choisir ce
       qu'il pensait juste. La conséquence se découvre après coup, dans le
       journal. (_cerclesTexteQ sert encore ailleurs.) */
    const ok=_coutQ_ok(o.cout); const ct=_coutTexteQ(o.cout);
    const bi = (o.bete && typeof beteInfo==="function") ? beteInfo(o.bete) : null;   // v1.00 : l'image de la bête
    return `<div style="border:1px solid var(--line);border-radius:8px;padding:8px 10px">
      ${bi ? `<img src="${bi.img}" alt="" onerror="this.remove()" style="width:110px;height:110px;object-fit:contain;display:block;margin:0 auto 6px">` : ""}
      <button class="mini" data-choix="${i}" ${ok?"":"disabled"}>${o.texte}</button>
      <div class="quete-indice" style="margin-top:4px">${ct?`Coût : <b>${ct}</b>. `:""}${ok?"":'<span style="color:#ff5257">— ressources manquantes</span>'}</div>
    </div>`;
  }).join("");
  return `<div class="quete-etape">${_par(d.texte)}<div style="display:flex;flex-direction:column;gap:10px;margin-top:8px">${opts}</div></div>`;
}
function _wireChoix(z,d){
  { const a=queteActive(); if(a && a._bete && _choixBete(d)){ _wireNommer(z, d, d.options[a._bete.i]); return; } }   // v1.00
  z.querySelectorAll("[data-choix]").forEach(b=>b.addEventListener("click", async ()=>{
    const o=(d.options||[])[parseInt(b.dataset.choix,10)]; if(!o) return;
    // ⚠ Double clic = coût payé et Cercle crédité deux fois : on gèle TOUS les choix.
    const tous=[...z.querySelectorAll("[data-choix]")]; if(tous.some(x=>x.dataset.pris)) return;
    tous.forEach(x=>{ x.dataset.pris="1"; x.disabled=true; });
    const liberer=()=>tous.forEach(x=>{ delete x.dataset.pris; x.disabled=false; });
    /* v1.00 — Q15 : choisir une bête ne scelle rien encore. On passe au nom ;
       l'adoption (serveur), puis le Cercle, viennent APRÈS le nom. */
    if(o.bete){ const a=queteActive(); if(!a) return; a._bete={ i:parseInt(b.dataset.choix,10) }; sauvegarder(); rafraichirQuetes(); return; }
    if(!_coutQ_ok(o.cout)){ journal("Ressources insuffisantes pour ce choix.","alerte"); liberer(); return; }
    if(!await _payerCoutQ(o.cout)){ liberer(); return; }
    const paye = await _appliquerCerclesQ(o.cercles);
    const ef=_cerclesTexteQ(o.cercles);   // annoncé seulement une fois le choix fait, et seulement s'il a lieu
    if(ef && paye) journal(`Ton choix te rapproche de : ${ef}.`,"gain","quete");   // v1.13 : onglet Quêtes
    // Drapeaux posés par l'option choisie (ex. cap:"stations") — relisibles plus tard.
    if(o.flags) for(const k in o.flags){ etat[k]=o.flags[k]; }
    journal(o.journal || "Ton choix est scellé.","gain");
    { const a=queteActive(); if(a) _gainChoixQ(a.id, parseInt(b.dataset.choix,10)); }   // v1.79 (H86) : le gain du choix, découvert après coup
    if(typeof afficher==="function") afficher();
    reussirDefi();
  }));
}


/* ---------- v1.00 — NOMMER LA BÊTE (Q15, étape 6) ----------
   Après le choix : un nom, POUR LA VIE (règle : BETE_NOM_RE, data.js ; même
   règle serveur). Ordre, pour ne jamais créditer deux fois le Cercle :
   1. sauvegarde serveur (bete_adopter vérifie qu'on est à l'étape 6 de Q15) ;
   2. adoption (serveur, une seule par joueur) ;
   3. Cercle (+10), puis `_beteCercle` sauvegardé ;  4. étape réussie.
   Si le serveur répond « déjà adoptée » (rechargement au mauvais moment), on
   reprend sa réponse comme vérité et on ne recrédite pas un Cercle déjà versé. */
function _choixBete(d){ return !!(d && Array.isArray(d.options) && d.options.some(o=>o.bete)); }
function _htmlNommer(d, o){
  const bi = (o && typeof beteInfo==="function") ? beteInfo(o.bete) : null; if(!bi) return "";
  return `<div class="quete-etape">
    <img src="${bi.img}" alt="" onerror="this.remove()" style="width:150px;height:150px;object-fit:contain;display:block;margin:0 auto 8px">
    <p class="quete-dial">${d.nommer || "Elle reste près de toi. Il lui faut un nom."}</p>
    <p class="quete-indice">⚠ Ce nom est <b>pour la vie</b> : tu ne pourras jamais le changer. 2 à 20 lettres ; espaces, tirets et apostrophes seulement entre deux lettres.</p>
    <div class="quete-rep" style="gap:8px;flex-wrap:wrap"><input id="q-bete-nom" maxlength="20" autocomplete="off" placeholder="Son nom" style="min-height:40px;flex:1;min-width:160px">
      <button class="mini" id="q-bete-ok" disabled>Donner ce nom</button></div>
    <p id="q-bete-msg" class="itip-gris" style="margin-top:6px"></p>
    <button class="mini" id="q-bete-retour" style="margin-top:6px">← Revenir au choix</button></div>`;
}
function _wireNommer(z, d, o){
  const c=z.querySelector("#q-bete-nom"), ok=z.querySelector("#q-bete-ok"), msg=z.querySelector("#q-bete-msg"), ret=z.querySelector("#q-bete-retour");
  if(!c || !ok) return;
  const verifier=()=>{ const v=beteNomValide(c.value); ok.disabled=!v; msg.textContent = (c.value.trim() && !v) ? "Ce nom n'est pas accepté." : ""; };
  c.addEventListener("input", verifier);
  if(ret) ret.addEventListener("click", ()=>{ const a=queteActive(); if(!a || a._beteCercle) return; a._bete=null; sauvegarder(); rafraichirQuetes(); });
  ok.addEventListener("click", async ()=>{
    if(ok.disabled) return; const nom=beteNomNormal(c.value); if(!beteNomValide(nom)) return;
    if(!await confirmerJoli("Le nom est définitif", `« ${nom} ». C'est pour la vie : tu ne pourras jamais le changer. Sûr ?`, "Confirmer")) return;
    ok.disabled=true; c.disabled=true; if(ret) ret.disabled=true;
    const a=queteActive(); if(!a) return;
    const reprendre=(t)=>{ msg.textContent=t; ok.disabled=false; c.disabled=false; if(ret) ret.disabled=false; };
    try{ if(typeof sauverSurServeur==="function") await sauverSurServeur(); }catch(e){ if(typeof _catchLog==="function") _catchLog(e,"quetes.js#nommer"); }
    let data=null, error=null;
    try{ ({ data, error } = await sb.rpc("bete_adopter", { p_espece:o.bete, p_nom:nom })); }catch(e){ error=e; }
    if(error || !data){ reprendre("Le serveur ne répond pas. Réessaie dans un instant."); return; }
    let opt=o;
    if(!data.ok){
      if(data.err==="deja"){ opt = d.options.find(x=>x.bete===data.espece) || o; }
      else if(QUETE_REFUS_GESTE[data.err]){ reprendre(QUETE_REFUS_GESTE[data.err]); return; }   // v3.33 : hors_quete, tot, pause, prison
      else if(data.err==="mort"){ _queteRefusGeste("mort"); reprendre(""); return; }
      else if(data.err==="nom_invalide"){ reprendre("Ce nom n'est pas accepté."); return; }
      else { reprendre("Refusé ("+data.err+")."); return; }
    }
    etat.bete = { espece:data.espece, nom:data.nom };
    if(!a._beteCercle){
      const _payeBete = await _appliquerCerclesQ(opt.cercles);
      a._beteCercle=true; sauvegarder();
      const ef=_cerclesTexteQ(opt.cercles); if(ef && _payeBete) journal(`Ton choix te rapproche de : ${ef}.`,"gain","quete");   // v1.13
    }
    journal(opt.journal || `${data.nom} te suit désormais.`, "gain");
    reussirDefi();
  });
}

/* ---------- combat (ratable : un essai par jour) ----------
   Contrôle de niveau. v3.97 (v356, K407) : on compare le TOTAL des trois compétences (équipement, boisson et moral compris)
   à d.puissance — à niveau égal, tout le monde a le même total, quelle que soit la répartition des points. Avant : la
   meilleure des trois (un joueur équilibré restait bloqué à Q11 jusqu'au niveau 26, et les armes poussaient à la Force).
     ≥ puissance                 → victoire nette
     ≥ puissance − COMBAT_MARGE  → victoire arrachée, coût en santé proportionnel à l'écart (5 à 17)
     en dessous                  → échec, l'étape se verrouille (VERROU_DEFI_H)
   La plus haute compétence choisit le Cercle qui gagne des points (inchangé). */
const COMBAT_MARGE = 15;   // cinq niveaux ; ⚠ même valeur au serveur (quete_combat)
const COMBAT_CERCLES = { force:"racines", agilite:"langues", intelligence:"assembleurs" };
/* v1.14 — ÉGALITÉ DE COMPÉTENCES : à qui va la réputation ?
   Avant, `best` retombait sur la Force dès qu'il y avait égalité — donc sur les
   Racines, qui étaient discrètement avantagées chez les joueurs équilibrés.
   Règle voulue (23/09) : parmi les compétences À ÉGALITÉ, on crédite le Cercle
   où l'on a DÉJÀ le plus de réputation ; si ces Cercles sont eux aussi à
   égalité, tirage au sort. Les fortes deviennent plus fortes, sans que le hasard
   décide à la place du joueur. */
function _cercleCombat(st, cerclesMap){
  const m = cerclesMap || COMBAT_CERCLES;
  const max = Math.max(st.force, st.agilite, st.intelligence);
  const exaequo = ["force","agilite","intelligence"].filter(k => st[k] === max);
  const cercles = [...new Set(exaequo.map(k => m[k]).filter(Boolean))];
  if(!cercles.length) return null;
  if(cercles.length === 1) return cercles[0];
  const rep = c => (etat.cercles && etat.cercles[c]) || 0;
  const mieux = Math.max(...cercles.map(rep));
  const tetes = cercles.filter(c => rep(c) === mieux);
  return tetes[Math.floor(Math.random() * tetes.length)];   // égalité de réputation : au hasard
}
function _combatStats(){
  const f = (typeof forceEffective==="function") ? forceEffective(true) : (etat.competences.force||0);   // v2.52b (K186) : sans le Cœur de forge
  const a = (typeof agiliteEffective==="function") ? agiliteEffective() : (etat.competences.agilite||0);
  const i = (typeof intelligenceEffective==="function") ? intelligenceEffective() : (etat.competences.intelligence||0);
  const best = (f>=a && f>=i) ? "force" : (a>=i ? "agilite" : "intelligence");
  return { force:f, agilite:a, intelligence:i, best, val:Math.max(f,a,i), total:f+a+i };
}
/* Le verdict, une seule règle pour l'écran de proposition et pour l'étape : net | rude | presque (moins de 2 niveaux) | dur */
function _verdictCombat(d){
  const p = d.puissance || 30, seuil = p - COMBAT_MARGE, t = _combatStats().total;
  return t >= p ? "net" : t >= seuil ? "rude" : t >= seuil - 6 ? "presque" : "dur";
}
/* v1.36aa — décision de l'autrice (03/10) : sur l'écran de PROPOSITION d'une
   quête qui comporte un combat (Q4 et Q10 aujourd'hui), un avertissement
   si le joueur n'est pas de taille — même calcul et mêmes seuils que l'étape
   (_verdictCombat). Rien ne bloque : « à tes risques et périls ». On retient
   le combat le plus dur. */
function _avertCombatQuete(q){
  const combats = (q && q.etapes || []).map(e => e && e.defi).filter(d => d && d.type === "combat");
  if(!combats.length) return "";
  const d = combats.reduce((a, b) => ((b.puissance||30) > (a.puissance||30) ? b : a));
  /* v1.90 — retour de l'autrice : « trop d'info ». Un mot et un verdict (v3.97 : plus de
     chiffres non plus à l'étape du combat). */
  const v = { net:{ mot:"facile", cls:"" }, rude:{ mot:"faisable", cls:"" } }[_verdictCombat(d)] || { mot:"difficile", cls:" dur" };
  return `<div class="quete-avert${v.cls}">⚠ Attention : cette quête comporte un combat. Pour toi, il s'annonce <b>${v.mot}</b>.</div>`;
}
/* v3.97 (K407) — NI CHIFFRE NI NOM DE COMPÉTENCE (l'autrice : « les joueurs vont être poussés à mettre tous leurs points en
   force »). Le verdict reste SÛR, sans hasard : c'est un seuil (v1.19 : « 66 % » se lisait comme une chance de gagner). */
const COMBAT_VERDICTS = {
  net:    { teinte:"#8bd450", texte:"Tu as nettement le dessus." },
  rude:   { teinte:"#ff8a3d", texte:"Tu peux l'emporter, mais tu y laisseras de la santé." },
  presque:{ teinte:"#ff5257", texte:"Il te domine encore, mais il s'en faut de peu. Si tu l'affrontes maintenant, tu perdras." },
  dur:    { teinte:"#ff5257", texte:"Il est encore trop fort pour toi : si tu l'affrontes maintenant, tu perdras." }
};
function _htmlCombat(d){
  const cas = _verdictCombat(d), v = COMBAT_VERDICTS[cas];
  return `<div class="quete-etape">${_par(d.texte)}
    <p class="quete-indice"><b>${d.nom||"Adversaire"}</b></p>
    <p class="vide" style="margin:6px 0"><span style="color:${v.teinte}">${v.texte}</span></p>
    ${cas === "net" ? "" : `<p class="itip-gris" style="margin:0 0 6px">Toutes tes compétences comptent autant. Ton équipement, une boisson ou quelques niveaux de plus peuvent faire la différence.</p>`}
    <div class="quete-rep"><button class="mini" id="q-cbt-btn">Engager le combat</button></div>
  </div>`;
}
function _wireCombat(z,d){
  const b=z.querySelector("#q-cbt-btn"); if(!b) return;
  b.addEventListener("click", async ()=>{
    if(b.disabled) return; b.disabled=true;     // ⚠ double clic = deux combats, Cercle crédité deux fois
    /* v3.33 (v329, K328) — L'ISSUE EST DÉCIDÉE PAR LE SERVEUR (quete_combat) : même total (_quete_atout = _combatStats :
       compétence + équipement porté + boisson, × moral, les trois additionnées, v356), mêmes seuils, même santé perdue ; il note la victoire, et
       quete_terminer l'exige. Le serveur lit les munitions, puis tire la balle (v3.49, K363 A). */
    const a=queteActive(); if(!a){ b.disabled=false; return; }
    let r=null;
    try{ const rep = await sb.rpc("quete_combat", { p_quete:a.id, p_etape:a.etape|0 }); r = rep && rep.data; }
    catch(e){ if(typeof _catchLog==="function") _catchLog(e, "quetes.js#combat"); r=null; }
    if(!r || !r.ok){
      b.disabled=false;
      if(!_queteRefusGeste(r && r.err)) journal(r && r.err ? `Combat refusé par le serveur (${r.err}).` : "Le serveur ne répond pas. Réessaie dans un instant.","alerte");
      return;
    }
    if(r.jauges){ etat.jauges = etat.jauges || {}; etat.jauges.o2 = r.jauges.o2; etat.jauges.sante = r.jauges.sante; etat.jauges.moral = r.jauges.moral; }
    if(r.etat && typeof _appliquerEtatStocks === "function") _appliquerEtatStocks(r.etat);
    if(typeof appliquerMunitions==="function") appliquerMunitions(r.munitions);   // v3.49 (K363 A) : la balle est tirée par le serveur
    if(r.mort){ if(typeof afficher==="function") afficher(); if(typeof ouvrirCouloirMort==="function") ouvrirCouloirMort(); return; }
    const st = r.atout || _combatStats(); const perte = r.perte|0;
    if(r.issue === "echec"){
      if(typeof afficher==="function") afficher();
      echouerDefi(`${d.nom||"L'adversaire"} te domine (−${perte} santé). Entraîne-toi — le mécanisme se rouvre dans ${VERROU_DEFI_H} h.`);
      return;
    }
    /* ⚠ v1.13 — LE GAIN DU COMBAT EST MAINTENANT ANNONCÉ. Il l'était pour les
       choix, pas ici : un testeur a vu son blason bouger sans comprendre
       pourquoi (+2 Langues après Q4). Le Cercle dépend de la compétence qui a
       emporté le combat — Force → Racines, Agilité → Langues, Intelligence →
       Assembleurs — donc on le dit, sinon c'est illisible. */
    const cercle=_cercleCombat(st, d.cercles);   // v1.14 : départage en cas d'égalité
    if(cercle && typeof _appliquerCerclesQ==="function"){
      const gain = d.gain||2;
      const payeC = await _appliquerCerclesQ({ [cercle]: gain });
      const ef = payeC ? _cerclesTexteQ({ [cercle]: gain }) : "";
      const _libCompet = { racines:"la Force", langues:"l'Agilité", assembleurs:"l'Intelligence" };
      const par = _libCompet[cercle] || "ta meilleure compétence";
      if(ef) journal(`Emporté par ${par} : ${ef}.`,"gain","quete");
    }
    if(typeof gagnerXp==="function") gagnerXp(d.xp||8);
    journal(perte>0 ? `Victoire arrachée (−${perte} santé).` : "Victoire nette.", perte>0?"alerte":"gain");
    if(typeof afficher==="function") afficher();
    reussirDefi();
  });
}

/* attente (non ratable ; survit au rechargement via a._attenteLe) */
function _htmlAttente(d){
  const a=queteActive(); const t0=a._attenteLe||0; const dur=d.duree||30000;
  const reste=t0?Math.max(0,dur-(Date.now()-t0)):dur; const pret=t0&&reste<=0;
  return `<div class="quete-etape">${_par(d.texte)}
    ${!t0 ? `<div class="quete-rep"><button class="mini" id="q-att-start">Lancer</button></div>`
          : (pret ? `<div class="quete-rep"><button class="mini" id="q-att-fin">Récupérer le résultat</button></div>`
                  : `<p class="quete-indice">Scan en cours… <b id="q-att-reste">${_fmtDuree(reste)}</b> restant.</p>`)}</div>`;
}
function _wireAttente(z,d){
  const a=queteActive(); const dur=d.duree||30000;
  const bs=z.querySelector("#q-att-start"); if(bs) bs.addEventListener("click",()=>{ a._attenteLe=Date.now(); sauvegarder(); rafraichirQuetes(); });
  const bf=z.querySelector("#q-att-fin"); if(bf) bf.addEventListener("click",()=>{ journal("Scan terminé.","gain","quete"); /* v1.51 : allait dans « Minage » */ reussirDefi(); });
  const r=z.querySelector("#q-att-reste");
  if(r){ if(_queteTimer) clearInterval(_queteTimer);
    _queteTimer=setInterval(()=>{ const reste=Math.max(0,dur-(Date.now()-a._attenteLe)); r.textContent=_fmtDuree(reste);
      if(reste<=0){ clearInterval(_queteTimer); _queteTimer=null; rafraichirQuetes(); } },1000); }
}

/* piratage (ratable : barre + zone verte, manches qui rétrécissent) */
/* ⚠ v0.74 — PIRATAGE REJOUABLE ET LISIBLE. Trois défauts se cumulaient :
   · le curseur balayait la piste en 1 400 ms (71 %/s) ; à la 3ᵉ manche la zone
     ne faisait plus que 18 %, soit une fenêtre de 252 ms. Or entre le moment
     où l'œil voit le curseur dans le vert et celui où le clic est traité, il
     s'écoule 150 à 250 ms : le curseur avait déjà parcouru 10 à 18 %. Il
     fallait donc ANTICIPER, ce que rien n'indiquait — d'où l'impression
     d'avoir cliqué au bon endroit et d'échouer quand même ;
   · la moindre erreur bloquait l'étape pour la JOURNÉE entière ;
   · aucun retour ne distinguait « raté de peu » de « complètement à côté ».
   Correctifs : vitesse 2 200 ms, une erreur tolérée, et l'écart est annoncé. */
const PIR_VIES = 2;   // nombre de tentatives avant le verrou journalier
function _htmlPiratage(d){
  return `<div class="quete-etape">${_par(d.texte)}
    <p class="quete-indice">Clique STOP quand le curseur est dans la zone verte — ${d.manches||3} manches d'affilée. Il te faut un peu d'avance : le curseur continue pendant que tu cliques.</p>
    <div class="q-pir-piste"><div class="q-pir-zone" id="q-pir-zone"></div><div class="q-pir-curseur" id="q-pir-curseur"></div></div>
    <div class="quete-rep"><span id="q-pir-manche" class="itip-gris"></span><button class="mini" id="q-pir-stop">STOP</button></div>
    <p class="vide" id="q-pir-msg" style="margin:6px 0 0"></p></div>`;
}
function _wirePiratage(z,d){
  const manches=d.manches||3, vitesse=d.vitesse||2200;
  const zone=z.querySelector("#q-pir-zone"), cur=z.querySelector("#q-pir-curseur"),
        lbl=z.querySelector("#q-pir-manche"), msg=z.querySelector("#q-pir-msg");
  let round=0, pos=0, dir=1, gp=0, gw=0, vies=PIR_VIES;
  function setup(){
    gw=Math.max(12, 34-round*7); gp=Math.random()*(100-gw);
    zone.style.left=gp+"%"; zone.style.width=gw+"%";
    lbl.textContent=`Manche ${round+1}/${manches}${vies<PIR_VIES?" · dernière chance":""}`;
  }
  setup();
  const stepPx=100/(vitesse/20);
  if(_queteTimer) clearInterval(_queteTimer);
  _queteTimer=setInterval(()=>{ pos+=dir*stepPx; if(pos>=100){pos=100;dir=-1;} if(pos<=0){pos=0;dir=1;} cur.style.left=pos+"%"; },20);
  z.querySelector("#q-pir-stop").addEventListener("click",()=>{
    if(!_queteTimer) return;                       // épreuve déjà terminée
    if(pos>=gp && pos<=gp+gw){
      round++;
      if(round>=manches){ clearInterval(_queteTimer); _queteTimer=null; journal(d.fini || "Sécurité contournée !","gain"); reussirDefi(); return; }   // v2.36 : d.fini (Q36)
      msg.textContent="Verrou ouvert. Suivant.";
      setup(); return;
    }
    // Manqué : on dit de combien, et dans quel sens.
    const ecart = (pos < gp) ? (gp - pos) : (pos - gp - gw);
    const sens  = (pos < gp) ? "trop tôt" : "trop tard";
    vies--;
    if(vies > 0){
      round = 0;                                   // on reprend la séquence du début
      msg.textContent = `Manqué de ${Math.round(ecart)} % — ${sens}. Il te reste une tentative : reprends depuis la première manche.`;
      journal(`Piratage manqué de peu (${sens}) — une tentative restante.`,"alerte");
      setup(); return;
    }
    clearInterval(_queteTimer); _queteTimer=null;
    echouerDefi(d.echec || `Raté de ${Math.round(ecart)} % (${sens}) — l'alarme se déclenche. Nouvelle tentative dans ${VERROU_DEFI_H} h.`);   // v2.36 : d.echec (Q36)
  });
}

/* glyphes (ratable : associer chaque glyphe à son sens via un picto — façon Chants of Sennaar) */
function _htmlGlyphes(d){
  const paires=d.paires||[]; const mots=[...paires.map(p=>p.sens), ...(d.distracteurs||[])];
  for(let i=mots.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [mots[i],mots[j]]=[mots[j],mots[i]]; }
  const opts = `<option value="">— ?</option>` + mots.map(m=>`<option value="${m}">${m}</option>`).join("");
  const cartes = paires.map((p,i)=>`<div class="q-gly-carte">
      ${p.pictimg?`<img class="q-gly-pic" src="${p.pictimg}" alt="" onerror="this.remove()">`:`<span class="q-gly-pic">${p.picto||"❔"}</span>`}
      <span class="q-gly-sym">${(p.sons && typeof glyphesMot==="function") ? glyphesMot(p.sons) : (p.glyimg?`<img src="${p.glyimg}" alt="">`:(p.glyphe||"?"))}</span>
      <select class="q-gly-sel" data-i="${i}">${opts}</select>
    </div>`).join("");
  return `<div class="quete-etape">${_par(d.texte)}${d.consigne?`<p class="quete-indice">${d.consigne}</p>`:""}
    <div class="q-gly-grille">${cartes}</div>
    <div class="quete-rep"><button class="mini" id="q-gly-valider">Valider</button></div></div>`;
}
function _wireGlyphes(z,d){
  const paires=d.paires||[]; const b=z.querySelector("#q-gly-valider"); if(!b) return;
  b.addEventListener("click",()=>{
    const sels=[...z.querySelectorAll(".q-gly-sel")];
    if(sels.some(s=>!s.value)){ journal("Associe chaque glyphe avant de valider.","alerte"); return; }
    const ok=sels.every(s=> _qnorm(s.value)===_qnorm(paires[parseInt(s.dataset.i,10)].sens));
    if(ok){ journal("Glyphes déchiffrés !","gain"); reussirDefi(); }
    else echouerDefi(d.echec || `Traduction erronée — les glyphes se brouillent. Nouvelle tentative dans ${VERROU_DEFI_H} h.`);   // v2.32 : d.echec (Q32)
  });
}

/* ordre (ratable : remettre dans le bon ordre) */
function _htmlOrdre(d){
  const els=d.elements||[]; const idx=els.map((_,i)=>i);
  for(let i=idx.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [idx[i],idx[j]]=[idx[j],idx[i]]; }
  /* v1.29 — un élément peut être { sons:[…], texte } : les sons s'affichent en
     glyphes de l'ancien (glyphes.js) devant le texte. Sinon : une chaîne. */
  const _el = e => (e && typeof e==="object") ? `${(e.sons && typeof glyphesMot==="function") ? glyphesMot(e.sons)+" " : ""}${e.texte||""}` : e;
  const pool=idx.map(i=>`<button class="q-ordre-el mini" data-i="${i}">${_el(els[i])}</button>`).join("");
  return `<div class="quete-etape">${_par(d.texte)}${d.consigne?`<p class="quete-indice">${d.consigne}</p>`:""}
    <div class="q-ordre-pool">${pool}</div><div class="q-ordre-rep"></div>
    <div class="quete-rep"><button class="mini" id="q-ordre-valider" disabled>Valider</button><button class="mini" id="q-ordre-reset">Recommencer</button></div></div>`;
}
function _wireOrdre(z,d){
  const n=(d.elements||[]).length; let picks=[];
  const rep=z.querySelector(".q-ordre-rep"), val=z.querySelector("#q-ordre-valider");
  z.querySelectorAll(".q-ordre-el").forEach(b=>b.addEventListener("click",()=>{ if(b.disabled) return;
    picks.push(parseInt(b.dataset.i,10)); b.disabled=true;
    const chip=document.createElement("span"); chip.className="q-ordre-chip"; chip.innerHTML=picks.length+". "+b.innerHTML; rep.appendChild(chip);   // v1.29 : garde les glyphes (contenu = données du jeu, pas du joueur)
    if(picks.length===n) val.disabled=false; }));
  z.querySelector("#q-ordre-reset").addEventListener("click",()=>{ picks=[]; rep.innerHTML=""; val.disabled=true; z.querySelectorAll(".q-ordre-el").forEach(b=>b.disabled=false); });
  val.addEventListener("click",()=>{ if(picks.every((v,i)=>v===i)){ journal("Séquence correcte !","gain"); reussirDefi(); } else echouerDefi(d.echec || `Mauvaise séquence — le nœud se verrouille. Nouvelle tentative dans ${VERROU_DEFI_H} h.`); });   // v1.87d : d.echec
}

/* cadenas (ratable : Mastermind — code de symboles, N essais dans la journée) */
function _htmlCadenas(d){
  const L=d.longueur||4, syms=d.symboles||["●","■","▲","◆","★","⬢"], maxE=d.essais||8;
  const opts=syms.map(s=>`<option value="${s}">${s}</option>`).join("");
  /* v3.72 — case pas encore choisie : VIDE (« ? » se prenait pour un symbole du code, retour d'un joueur, 11/12). */
  const slots=Array.from({length:L},(_,i)=>`<select class="q-cad-slot" data-i="${i}" aria-label="Symbole ${i+1}"><option value="">&nbsp;</option>${opts}</select>`).join("");
  return `<div class="quete-etape">${_par(d.texte)}
    <p class="quete-indice">Trouve le code de ${L} symboles. ${maxE} essais — après, le sas se bloque ${VERROU_DEFI_H} h.<br>Après chaque essai : ✔ bien placé · ~ présent dans le code, mais pas à cette place.</p>
    <div class="q-cad-slots">${slots}</div>
    <div class="quete-rep"><button class="mini" id="q-cad-go">Tester</button><span class="itip-gris" id="q-cad-cpt"></span></div>
    <div class="q-cad-hist" id="q-cad-hist"></div></div>`;
}
function _wireCadenas(z,d){
  const L=d.longueur||4, syms=d.symboles||["●","■","▲","◆","★","⬢"], maxE=d.essais||8;
  const a=queteActive(); if(!a) return;
  /* ⚠ v0.58 — le code secret et le compteur étaient recréés à CHAQUE rendu :
     changer d'onglet ou recharger donnait un nouveau code et 8 essais neufs
     (verrou journalier contournable), et un rafraîchissement accidentel
     effaçait la progression. Tout vit désormais dans la quête active. */
  /* v1.93m — `distincts` (Q27 : 3) : le code contient au moins autant de pictogrammes
     DIFFÉRENTS (retour de l'autrice : un code « ▲ ▲ ▲ ▲ » se trouve en un essai). Un code
     déjà tiré qui ne respecte pas la règle (ou dont un pictogramme n'existe plus) est retiré. */
  const _cadOk = (c) => Array.isArray(c) && c.length===L && c.every(x=>syms.includes(x)) && (!d.distincts || new Set(c).size >= Math.min(d.distincts, syms.length, L));
  if(!_cadOk(a._cadSecret)){
    do { a._cadSecret = Array.from({length:L},()=>syms[Math.floor(Math.random()*syms.length)]); } while(!_cadOk(a._cadSecret));
    a._cadEssais = 0; a._cadHist = []; sauvegarder();
  }
  const secret=a._cadSecret; if(!Array.isArray(a._cadHist)) a._cadHist=[];
  const cpt=z.querySelector("#q-cad-cpt"), hist=z.querySelector("#q-cad-hist");
  const ligneHist=(h)=>{ const l=document.createElement("div"); l.className="q-cad-ligne";
    l.innerHTML=`<span class="q-cad-code">${h.g.join(" ")}</span><span class="itip-gris">✔ ${h.bien} bien placé${h.bien>1?"s":""} · ~ ${h.pres} présent${h.pres>1?"s":""} mais mal placé${h.pres>1?"s":""}</span>`; hist.prepend(l); };   // v3.62 : « présent » seul prêtait à confusion
  a._cadHist.forEach(ligneHist);
  /* v1.86 — « Essai 7/7 » laissait croire qu'on ne pouvait plus jouer : on
     affiche ce qui RESTE, et le dernier essai est annoncé comme tel. */
  const maj=()=>{ const r=maxE-(a._cadEssais||0);
    cpt.textContent = r<=1 ? "Dernier essai !" : `Encore ${r} essais`; }; maj();
  z.querySelector("#q-cad-go").addEventListener("click",()=>{
    const g=[...z.querySelectorAll(".q-cad-slot")].map(s=>s.value);
    if(g.some(v=>!v)){ journal("Choisis un symbole pour chaque case.","alerte"); return; }
    let bien=0; const sc=secret.slice(), gc=g.slice();
    for(let i=0;i<L;i++){ if(gc[i]===sc[i]){ bien++; sc[i]=null; gc[i]=null; } }
    let pres=0; for(let i=0;i<L;i++){ if(gc[i]){ const j=sc.indexOf(gc[i]); if(j>=0){ pres++; sc[j]=null; } } }
    const h={ g, bien, pres }; a._cadHist.push(h); ligneHist(h);
    if(bien===L){ journal(d.fini || "Code trouvé !","gain"); reussirDefi(); return; }   // v2.38 : d.fini
    a._cadEssais=(a._cadEssais||0)+1; sauvegarder();
    if(a._cadEssais>=maxE){ echouerDefi(d.echec || `Trop d'essais — le sas se bloque. Nouvelle tentative dans ${VERROU_DEFI_H} h.`); return; } maj();   // v2.38 : d.echec (Q38)
  });
}

/* ===========================================================
   TRAVERSÉE (v0.97 ; v2.76, K241 : REJOUABLE tout de suite) — une croûte de lave refroidie, en grille.
   ⚠ v2.76 (l'autrice : « c'est un peu miser sur la chance ») : plus de verrou de 8 h. La dernière
   plaque perdue, on repart du bord sur une NOUVELLE grille, aussitôt.
   On part d'une case sûre en bas ; on sonde une case VOISINE (8 directions)
   d'une case déjà franchie. Une case sûre affiche le nombre de cases brûlantes
   qui la touchent (démineur simplifié). Une case brûlante coûte une plaque de
   protection ; plus de plaque = échec (verrou du jour, comme les autres).
   But : atteindre la ligne du HAUT.
   TACTILE : grandes cases (≥ 40 px), pas de clic droit ni d'appui long — un
   bouton bascule entre « Sonder » et « Marquer » (drapeau sur une case suspecte).
   L'état vit dans la quête active (a._trav) : recharger ne rebat pas la grille.
   Paramètres : d.colonnes (6), d.lignes (7), d.lave (nombre de cases, 10),
   d.plaques (3). Une grille est TOUJOURS traversable : génération vérifiée.
   =========================================================== */
function _travVoisins(i, C, L){
  const x=i%C, y=Math.floor(i/C), v=[];
  for(let dy=-1; dy<=1; dy++) for(let dx=-1; dx<=1; dx++){
    if(!dx && !dy) continue; const nx=x+dx, ny=y+dy;
    if(nx>=0 && nx<C && ny>=0 && ny<L) v.push(ny*C+nx);
  }
  return v;
}
function _travGenerer(C, L, nLave, rnd){
  rnd = rnd || Math.random;
  const depart = (L-1)*C + Math.floor(C/2);
  const interdits = new Set([depart, ..._travVoisins(depart, C, L)]);
  /* v1.54 — retour de l'autrice : « parfois il suffit d'aller tout droit ».
     On exige désormais (1) au moins 2 cases brûlantes dans la colonne de départ,
     (2) un chemin sûr le plus court qui fasse au moins 2 pas de côté. À défaut
     après 3 000 essais, on garde le dernier tracé simplement faisable. */
  let secours = null;
  for(let essai=0; essai<3000; essai++){
    const lave = new Array(C*L).fill(false);
    const libres = [...Array(C*L).keys()].filter(i=>!interdits.has(i));
    for(let k=0; k<nLave && libres.length; k++){ const j=Math.floor(rnd()*libres.length); lave[libres.splice(j,1)[0]] = true; }
    // Chemin sûr du départ jusqu'à la ligne du haut ? (avec sa longueur)
    const dist = new Map([[depart, 0]]), file=[depart]; let d=-1;
    while(file.length){ const c=file.shift(); if(c < C){ d=dist.get(c); break; }
      for(const n of _travVoisins(c,C,L)) if(!lave[n] && !dist.has(n)){ dist.set(n, dist.get(c)+1); file.push(n); } }
    if(d < 0) continue;
    secours = { lave, depart };
    let colonne = 0; for(let r=0; r<L-1; r++) if(lave[r*C + (depart % C)]) colonne++;
    if(colonne >= 2 && d >= (L-1) + 2) return { lave, depart };
  }
  if(secours) return secours;
  return { lave:new Array(C*L).fill(false), depart };   // filet : jamais atteint en pratique
}
function _travCompte(i, lave, C, L){ return _travVoisins(i,C,L).filter(n=>lave[n]).length; }

/* v1.87g — PAS DE PUNITION POUR UN PARI FORCÉ. Retour de l'autrice (Q19 ét. 2) : « pas
   tout le temps faisable ». Mesuré (outils, joueur parfaitement logique, 3 plaques) :
   Q8 85 %, Q11 69 %, Q12 74 %, Q19 48 %, Q22 63 % de réussite, et presque jamais sans
   devoir parier — la grille avait toujours un chemin, mais le trouver demandait de la
   chance. Garantir des grilles « sans pari » obligeait à baisser fort la densité et à
   générer pendant plusieurs secondes. Choix retenu : au moment de sonder, le jeu
   regarde si UNE case accessible était déductible comme sûre (chiffres seuls, lave
   déjà vue comprise). Si aucune ne l'était, le joueur était obligé de parier : tomber
   sur une case brûlante ne coûte pas de plaque. Seules les erreurs évitables coûtent.
   Recherche bornée (TRAV_NOEUDS) : au-delà, on considère le pari comme forcé
   (indulgent). Renvoie vrai s'il existait une case sûre jouable. */
const TRAV_NOEUDS = 20000;
function _travCaseSureExiste(C, L, lave, vus){
  const N=C*L, V=[]; for(let i=0;i<N;i++) V.push(_travVoisins(i,C,L));
  const vu=new Uint8Array(N); vus.forEach(i=>vu[i]=1);
  const fIdx=new Map(), front=[], cons=[];
  for(let s=0;s<N;s++){
    if(!vu[s] || lave[s]) continue;
    let k=_travCompte(s,lave,C,L); const u=[];
    for(const n of V[s]){ if(vu[n]){ if(lave[n]) k--; } else { if(!fIdx.has(n)){ fIdx.set(n,front.length); front.push(n); } u.push(fIdx.get(n)); } }
    if(u.length) cons.push({u,k});
  }
  const F=front.length, deVar=Array.from({length:F},()=>[]); cons.forEach((c,ci)=>c.u.forEach(v=>deVar[v].push(ci)));
  const val=new Int8Array(F).fill(-1), somme=new Int16Array(cons.length), libre=new Int16Array(cons.length); cons.forEach((c,ci)=>libre[ci]=c.u.length);
  const poser=(v,x)=>{ val[v]=x; for(const ci of deVar[v]){ libre[ci]--; somme[ci]+=x; } };
  const oter=v=>{ const x=val[v]; val[v]=-1; for(const ci of deVar[v]){ libre[ci]++; somme[ci]-=x; } };
  const viable=v=>deVar[v].every(ci=>somme[ci]<=cons[ci].k && somme[ci]+libre[ci]>=cons[ci].k);
  let noeuds=0, trop=false;
  const cherche=j=>{ if(++noeuds>TRAV_NOEUDS){ trop=true; return true; }
    while(j<F && val[j]!==-1) j++; if(j===F) return true;
    for(const x of [0,1]){ poser(j,x); if(viable(j) && cherche(j+1)){ oter(j); return true; } oter(j); } return false; };
  for(let v=0; v<F; v++){
    // une case de la frontière est sûre si la supposer brûlante ne laisse aucune configuration possible
    poser(v,1); const possible = viable(v) && cherche(0); oter(v);
    if(trop) return false;              // trop long : on ne punit pas
    if(!possible) return true;
  }
  return false;
}
function _htmlTraversee(d){
  const C=d.colonnes||6, P=d.plaques||3;
  return `<div class="quete-etape">${_par(d.texte)}
    <p class="quete-indice">${d.consigne || `Atteins le bord du haut. Un chiffre = le nombre de cases brûlantes qui touchent cette case. ${P} plaques de protection — si tu les perds toutes, tu repars du bord, sur une croûte qui a bougé. Quand rien ne permet de savoir où poser le pied, tu peux tenter ta chance sans perdre de plaque ; mais une erreur que les chiffres permettaient d'éviter en coûte une.`}</p>
    <div class="quete-rep" style="gap:8px;flex-wrap:wrap">
      <button class="mini" id="q-trav-mode">Mode : 👣 Sonder</button>
      <span class="itip-gris" id="q-trav-pl"></span>
    </div>
    <div id="q-trav-grille" style="display:grid;grid-template-columns:repeat(${C},1fr);gap:4px;max-width:420px;margin:10px auto 0;touch-action:manipulation"></div>
  </div>`;
}
function _wireTraversee(z, d){
  const C=d.colonnes||6, L=d.lignes||7, P=d.plaques||3, N=d.lave||10;
  const a=queteActive(); if(!a) return;
  if(!a._trav || !Array.isArray(a._trav.lave) || a._trav.lave.length!==C*L){
    const g=_travGenerer(C, L, N);
    a._trav = { lave:g.lave, vus:[g.depart], marques:[], plaques:P };
    sauvegarder();
  }
  const t=a._trav, grille=z.querySelector("#q-trav-grille"), btnMode=z.querySelector("#q-trav-mode"), pl=z.querySelector("#q-trav-pl");
  let marquer=false;
  btnMode.addEventListener("click", ()=>{ marquer=!marquer; btnMode.textContent = marquer ? "Mode : 🚩 Marquer" : "Mode : 👣 Sonder"; });
  const accessible = i => !t.vus.includes(i) && _travVoisins(i,C,L).some(n=>t.vus.includes(n) && !t.lave[n]);
  const dessiner = ()=>{
    pl.textContent = "🛡 ".repeat(Math.max(0,t.plaques)).trim() + ` (${t.plaques})`;
    grille.innerHTML = [...Array(C*L).keys()].map(i=>{
      const vu=t.vus.includes(i), lave=t.lave[i], marque=t.marques.includes(i), acc=accessible(i), haut=i<C;
      let fond="#1b1411", txt="", bord="#3a2a22";
      if(vu && lave){ fond="#c2410c"; txt=d.icone || "🔥"; }   // v1.87g : d.icone (débris, ponts creux, courants)
      else if(vu){ const n=_travCompte(i,t.lave,C,L); fond="#3b3a36"; txt = n ? String(n) : "·"; bord="#6b6457"; }
      else if(marque){ txt="🚩"; }
      else if(acc){ bord="#f59e0b"; }
      if(haut && !vu) bord = acc ? "#f59e0b" : "#7c5a2a";
      return `<button data-i="${i}" style="aspect-ratio:1;min-height:40px;border-radius:6px;border:2px solid ${bord};background:${fond};color:#f5e9d3;font-size:18px;font-weight:700;padding:0;cursor:pointer" ${vu?"disabled":""}>${txt}</button>`;
    }).join("");
  };
  grille.addEventListener("click", e=>{
    const b=e.target.closest("[data-i]"); if(!b) return; const i=+b.dataset.i;
    if(t.vus.includes(i)) return;
    if(marquer){ const k=t.marques.indexOf(i); if(k>=0) t.marques.splice(k,1); else t.marques.push(i); sauvegarder(); dessiner(); return; }
    if(t.marques.includes(i)){ journal("Case marquée — repasse en mode Sonder et enlève le drapeau d'abord.","alerte"); return; }
    if(!accessible(i)){ journal("Trop loin : avance de proche en proche, depuis une case déjà franchie.","alerte"); return; }
    const evitable = t.lave[i] ? _travCaseSureExiste(C, L, t.lave, t.vus) : true;   // v1.87g : calculé AVANT de révéler
    t.vus.push(i);
    if(t.lave[i] && !evitable){
      // v1.87g : aucun moyen de savoir — le pari était forcé, la plaque tient.
      sauvegarder(); dessiner();
      journal(d.pariForce || "La croûte cède — mais rien ne permettait de le savoir : tu t'y attendais, et tu te rattrapes à temps. Ta plaque tient.","alerte");
      return;
    }
    if(t.lave[i]){
      t.plaques--; sauvegarder();
      if(t.plaques<=0){
        /* v2.76 (K241) : pas de verrou — une nouvelle grille, tout de suite. */
        const g2=_travGenerer(C, L, N);
        Object.assign(t, { lave:g2.lave, vus:[g2.depart], marques:[], plaques:P });
        sauvegarder(); dessiner();
        journal(d.echec || "La croûte cède sous toi, et ta dernière plaque avec. Tu repars du bord : la croûte a bougé.","alerte");
        return;
      }
      journal(d.brulant || "La croûte cède — une plaque de protection fond sous tes bottes.","alerte");   // v1.87g : d.brulant
    } else if(i < C){ sauvegarder(); journal(d.fini || "Tu atteins l'autre bord !","gain"); reussirDefi(); return; }   // v2.34 : d.fini
    sauvegarder(); dessiner();
  });
  dessiner();
}

/* ===========================================================
   TUYAUTERIE (v0.97, NON ratable) — mener le liquide de refroidissement de
   l'entrée (bord gauche) à la machine (bord droit). On TAPE un tronçon pour le
   faire pivoter d'un quart de tour. Les tronçons irrigués s'allument : on voit
   jusqu'où le liquide arrive. Pas de limite de coups : c'est une réflexion, pas
   une épreuve de chance — donc pas dans DEFIS_UNTRY.
   Connexions en masque de bits : N=1, E=2, S=4, O=8. Pivot horaire :
   m' = ((m<<1) | (m>>3)) & 15. Un chemin solution est toujours généré d'abord.
   Paramètres : d.colonnes (5), d.lignes (5). État : a._tuy.
   =========================================================== */
const _TUY_DIR = [ {b:1,dx:0,dy:-1,op:4}, {b:2,dx:1,dy:0,op:8}, {b:4,dx:0,dy:1,op:1}, {b:8,dx:-1,dy:0,op:2} ];
function _tuyPivot(m){ return ((m<<1)|(m>>3)) & 15; }
function _tuyGenerer(C, L, rnd){
  rnd = rnd || Math.random;
  const sr=Math.floor(rnd()*L), kr=Math.floor(rnd()*L);
  // chemin auto-évitant de (0,sr) à (C-1,kr), par parcours en profondeur mélangé
  const vu=new Set(), chemin=[];
  const dfs=(x,y)=>{ const i=y*C+x; vu.add(i); chemin.push(i);
    if(x===C-1 && y===kr) return true;
    const dirs=_TUY_DIR.slice().sort(()=>rnd()-0.5);
    for(const d of dirs){ const nx=x+d.dx, ny=y+d.dy, n=ny*C+nx;
      if(nx>=0&&nx<C&&ny>=0&&ny<L&&!vu.has(n) && dfs(nx,ny)) return true; }
    chemin.pop(); return false; };
  dfs(0, sr);
  const masques=new Array(C*L).fill(0);
  for(let k=0;k<chemin.length;k++){
    const i=chemin[k], x=i%C, y=Math.floor(i/C);
    const lien=(j)=>{ const jx=j%C, jy=Math.floor(j/C); return _TUY_DIR.find(d=>d.dx===jx-x && d.dy===jy-y).b; };
    let m = 0;
    m |= (k===0) ? 8 : lien(chemin[k-1]);                       // entrée par la gauche
    m |= (k===chemin.length-1) ? 2 : lien(chemin[k+1]);         // sortie par la droite
    masques[i]=m;
  }
  const formes=[5,3,7,10,6];                                    // droit, coude, T…
  for(let i=0;i<C*L;i++) if(!masques[i]) masques[i]=formes[Math.floor(rnd()*formes.length)];
  // on brouille les rotations (au moins un tronçon du chemin désaligné)
  for(let i=0;i<C*L;i++){ const r=Math.floor(rnd()*4); for(let k=0;k<r;k++) masques[i]=_tuyPivot(masques[i]); }
  // v1.19 : on tourne le premier tronçon jusqu'à ce que le circuit soit coupé (un seul quart de tour ne suffisait pas toujours).
  for(let k=0; k<3 && _tuyIrrigues(masques,C,L,sr,kr).gagne; k++){ const i=chemin[0]; masques[i]=_tuyPivot(masques[i]); }
  return { masques, sr, kr };
}
function _tuyIrrigues(m, C, L, sr, kr){
  const dep=sr*C; const eau=new Set(); let gagne=false;
  if(!(m[dep]&8)) return { eau, gagne };
  const f=[dep]; eau.add(dep);
  while(f.length){ const i=f.shift(), x=i%C, y=Math.floor(i/C);
    if(x===C-1 && (m[i]&2) && (kr==null || y===kr)) gagne=true;
    for(const d of _TUY_DIR){ if(!(m[i]&d.b)) continue; const nx=x+d.dx, ny=y+d.dy;
      if(nx<0||nx>=C||ny<0||ny>=L) continue; const n=ny*C+nx;
      if((m[n]&d.op) && !eau.has(n)){ eau.add(n); f.push(n); } } }
  return { eau, gagne };
}
function _tuySvg(m, irrigue){
  const col = irrigue ? "#fb923c" : "#6b6457", seg=[];
  if(m&1) seg.push("M50 50 L50 0"); if(m&2) seg.push("M50 50 L100 50"); if(m&4) seg.push("M50 50 L50 100"); if(m&8) seg.push("M50 50 L0 50");
  return `<svg viewBox="0 0 100 100" width="100%" height="100%" style="display:block;pointer-events:none"><path d="${seg.join(" ")}" stroke="${col}" stroke-width="22" stroke-linecap="round" fill="none"/><circle cx="50" cy="50" r="12" fill="${col}"/></svg>`;
}
function _htmlTuyauterie(d){
  const C=d.colonnes||5;
  return `<div class="quete-etape">${_par(d.texte)}
    <p class="quete-indice">Tape un tronçon pour le faire pivoter. Mène le liquide de l'entrée ▶ (à gauche) jusqu'à la machine ◀ (à droite), puis <b>ouvre la vanne</b>.</p>
    <div id="q-tuy" style="display:grid;grid-template-columns:22px repeat(${C},1fr) 22px;gap:3px;max-width:420px;margin:10px auto 0;touch-action:manipulation;align-items:center"></div>
    <div class="quete-rep" style="margin-top:10px"><button class="mini" id="q-tuy-vanne">🔧 Ouvrir la vanne</button></div>
  </div>`;
}
function _wireTuyauterie(z, d){
  const C=d.colonnes||5, L=d.lignes||5;
  const a=queteActive(); if(!a) return;
  if(!a._tuy || !Array.isArray(a._tuy.masques) || a._tuy.masques.length!==C*L){ a._tuy=_tuyGenerer(C,L); sauvegarder(); }
  const t=a._tuy, g=z.querySelector("#q-tuy");
  const dessiner=()=>{
    const r=_tuyIrrigues(t.masques,C,L,t.sr,t.kr); let h="";
    for(let y=0;y<L;y++){
      h += `<span style="text-align:center;color:#fb923c;font-size:18px">${y===t.sr?"▶":""}</span>`;
      for(let x=0;x<C;x++){ const i=y*C+x;
        h += `<button data-i="${i}" style="aspect-ratio:1;min-height:40px;padding:4px;border-radius:6px;border:1px solid #3a2a22;background:#1b1411;cursor:pointer">${_tuySvg(t.masques[i], r.eau.has(i))}</button>`; }
      h += `<span style="text-align:center;color:${r.gagne&&y===t.kr?"#fb923c":"#8b8378"};font-size:18px">${y===t.kr?"◀":""}</span>`;
    }
    g.innerHTML=h; return r.gagne;
  };
  /* ⚠ v1.19 — LA VANNE (retour testeur, Q8 étape 4). Le circuit se validait
     TOUT SEUL dès que le liquide touchait la machine : le joueur, qui finissait
     d'arranger ses tronçons, se voyait couper au milieu du geste. C'est lui qui
     décide maintenant quand c'est fini. Non ratable : une vanne ouverte trop tôt
     ne coûte rien. */
  g.addEventListener("click", e=>{
    const b=e.target.closest("[data-i]"); if(!b) return; const i=+b.dataset.i;
    t.masques[i]=_tuyPivot(t.masques[i]); sauvegarder();
    dessiner();
  });
  const v=z.querySelector("#q-tuy-vanne");
  if(v) v.addEventListener("click", ()=>{
    if(_tuyIrrigues(t.masques,C,L,t.sr,t.kr).gagne){ journal("Tu ouvres la vanne : le liquide circule jusqu'à la machine !","gain"); reussirDefi(); }
    else journal("Tu ouvres la vanne… le liquide s'arrête en route. Le circuit n'arrive pas encore à la machine ◀.","alerte");
  });
  dessiner();
}

/* ===========================================================
   TRIANGULATION (v0.98, ratable) — elle se joue SUR LA CARTE. Une source est
   cachée dans la zone de l'étape. Le joueur se déplace (ça coûte), appuie sur
   « Relever le signal » : la force (0-100) baisse avec la distance. Chaque relevé
   s'affiche sur la carte, avec sa valeur. Quand il pense tenir l'endroit, il
   « Fouille ici » : réussi à moins de d.precision (70 u). d.fouilles (3)
   fouilles ratées = échec (verrou du jour). Il faut d.minReleves (3) relevés
   avant la première fouille.
   ⚠ La zone de l'étape doit être LARGE (cible r ≈ 300) : on s'y promène.
   ⚠ Force = 100 − distance/5 : un point de moins ≈ 5 u plus loin. Linéaire
     exprès — un joueur qui réfléchit peut vraiment trianguler.
   État : a._tri = { src:{x,y}, releves:[{x,y,f}], ratees }.
   =========================================================== */
function _triForce(p, src){ return Math.max(0, 100 - Math.round(Math.hypot(p.x-src.x, p.y-src.y)/5)); }
/* ⚠ v1.19 — LA SOURCE NE TOMBE JAMAIS SOUS UNE IMAGE CLIQUABLE (retour testeur,
   Q10 étape 1). En orbite, chaque image de lieu (le Gravier fait 203 px) est un
   bouton : cliquer dessus ramène au CENTRE du lieu au lieu de déplacer au point
   visé. Une source tirée sous l'image était donc inatteignable — il fallait
   sortir de la zone pour pouvoir relever. On écarte ces disques (+30 u de marge). */
function _triObstacles(carte){
  const LX = (carte === "ceres" && typeof ESPACE2_LIEUX !== "undefined") ? ESPACE2_LIEUX   // v1.96
           : (carte === "espace" && typeof ESPACE_LIEUX !== "undefined") ? ESPACE_LIEUX : null;
  if(!LX) return [];
  return LX.filter(l => l && typeof l.x==="number" && l.t).map(l => ({ x:l.x, y:l.y, r:l.t/2 + 30 }));
}
function _triLibre(p, obs){ return !obs.some(o => Math.hypot(p.x-o.x, p.y-o.y) < o.r); }
function _triTirer(c){
  const obs = _triObstacles(c.carte);
  for(let k=0; k<200; k++){
    const etendue = k < 100 ? 0.6 : 0.9;          // si la zone est très encombrée, on élargit
    const ang=Math.random()*Math.PI*2, rr=Math.sqrt(Math.random())*c.r*etendue;
    const p={ x:Math.round(c.x+Math.cos(ang)*rr), y:Math.round(c.y+Math.sin(ang)*rr) };
    if(_triLibre(p, obs)) return p;
  }
  return { x:Math.round(c.x), y:Math.round(c.y) };   // filet (ne devrait jamais servir)
}
function _triEtat(d){
  const a=queteActive(); if(!a) return null; const e=etapeActive(); if(!e) return null;
  const c=_cibleResolue(e.cible); if(!c) return null;
  // Partie en cours avec une source mal placée : on la retire tant qu'aucun relevé n'a été fait.
  if(a._tri && a._tri.src && !(a._tri.releves||[]).length && !_triLibre(a._tri.src, _triObstacles(c.carte))) a._tri = null;
  if(!a._tri || !a._tri.src){
    /* v1.87 — `d.source` : une source FIXE (Q23 : l'automate est au lac gelé, là où
       sera le gisement de Sélénite). Sinon, tirée au hasard dans la zone. */
    a._tri = { src:(d && d.source) ? { x:d.source.x, y:d.source.y } : _triTirer(c), releves:[], ratees:0 };
    sauvegarder();
  }
  return a._tri;
}
function _htmlTriangulation(d){
  const F=d.fouilles||3, M=d.minReleves||3;
  // v1.54 — le seuil SÛR, dit au joueur : une fouille réussit à moins de d.precision u.
  // Avec _triForce (100 − distance÷5, arrondi), un signal de 87 garantit moins de 70 u
  // (86 peut tomber d'un côté ou de l'autre) : seuil = 101 − precision÷5.
  const SEUIL = 101 - Math.floor((d.precision||70)/5);
  return `<div class="quete-etape">${_par(d.texte)}
    <p class="quete-indice">Cette épreuve se joue <b>en te déplaçant sur la carte</b>, sans changer d'étape :</p>
    <ol class="quete-indice" style="margin:4px 0 6px 18px;padding:0">
      <li>Relève le signal là où tu es.</li>
      <li>Déplace-toi sur la carte (un autre point de la zone), puis relève encore. Recommence : au moins ${M} relevés, en ${M} endroits différents.</li>
      <li>Plus le chiffre est fort, plus tu es près. Va là où il serait le plus fort, et fouille.</li>
      <li><b>Une fouille ne réussit que si le signal, là où tu fouilles, atteint au moins ${SEUIL}.</b> En dessous, relève encore et rapproche-toi.</li>
    </ol>
    <p class="itip-gris" style="margin:0 0 6px">${F} fouilles ratées — après, tu dois attendre ${VERROU_DEFI_H} h.</p>
    <div class="quete-rep" style="gap:8px;flex-wrap:wrap">
      <button class="mini" id="q-tri-rel">📡 Relever le signal ici</button>
      <button class="mini" id="q-tri-fou">⛏ Fouiller ici</button>
    </div>
    <div id="q-tri-liste" class="itip-gris" style="margin-top:8px"></div>
  </div>`;
}
function _wireTriangulation(z, d){
  const F=d.fouilles||3, M=d.minReleves||3, PREC=d.precision||70;
  const t=_triEtat(d); if(!t) return;
  const e=etapeActive(), carte=(_cibleResolue(e.cible)||{}).carte||"silene";
  const liste=z.querySelector("#q-tri-liste");
  /* v1.15c — EFFACER UN RELEVÉ (demande d'un testeur) : au bout de huit ou dix
     pastilles, la carte devient illisible et on ne distingue plus les fortes
     des faibles. On ne perd que de l'information — le déplacement, lui, est
     déjà payé — donc rien à protéger côté serveur. */
  const dessiner=()=>{
    liste.innerHTML = t.releves.length
      ? t.releves.map((r,i)=>`<div style="display:flex; align-items:center; gap:8px; margin:2px 0">`
          + `<span style="flex:1 1 auto">Relevé ${i+1} : <b>${r.f}</b> <span style="opacity:.7">(${r.x}, ${r.y})</span></span>`
          + `<button class="mini q-tri-eff" data-tri-eff="${i}" title="Effacer ce relevé">✕ Effacer</button></div>`).join("")
        + `<div style="margin-top:4px">Fouilles ratées : ${t.ratees}/${F}</div>`
      : "Aucun relevé pour l'instant.";
    liste.querySelectorAll("[data-tri-eff]").forEach(b=>b.addEventListener("click", async (ev)=>{
      const i = Number(b.dataset.triEff);
      const r = t.releves[i]; if(!r) return;
      /* ⚠ Au doigt, on confirme : le bouton est à 40 px d'une ligne de texte, et
         un relevé effacé par erreur coûte un déplacement (énergie + O₂) pour le
         refaire. À la souris, pas de fenêtre — le geste est précis. */
      const auDoigt = (ev && ev.pointerType === "touch")
        || (!ev.pointerType && window.matchMedia && window.matchMedia("(pointer:coarse)").matches);
      if(auDoigt && !await confirmerJoli("Effacer le relevé", `Effacer le relevé ${i+1} (force ${r.f}) ?`, "Effacer", true)) return;
      t.releves.splice(i, 1); sauvegarder();
      journal(`Relevé effacé (force ${r.f}). Tu peux relever à nouveau ici.`, "", "quete");
      dessiner();
    }));
    if(typeof majCarteBraise==="function" && (typeof SURFACES!=="undefined" && SURFACES[carte])) majCarteBraise();
    if(typeof majOrbite==="function" && (carte==="espace" || carte==="ceres")) majOrbite();
  };
  z.querySelector("#q-tri-rel").addEventListener("click", ()=>{
    const p=_posJoueur(carte); if(!p) return;
    if(t.releves.some(r=>Math.hypot(r.x-p.x, r.y-p.y) < 30)){ journal("Tu as déjà relevé le signal ici : déplace-toi d'abord sur la carte (un autre point de la zone).","alerte"); return; }
    const f=_triForce(p, t.src); t.releves.push({ x:Math.round(p.x), y:Math.round(p.y), f }); sauvegarder();
    const n=t.releves.length;
    // v1.19 : on dit quoi faire ensuite (retour testeur, Q8 étape 3).
    journal(`Signal relevé : force ${f}.` + (n < M
      ? ` Relevé ${n}/${M} — déplace-toi sur la carte, puis relève à nouveau.`
      : ` Va là où il semble le plus fort, puis fouille.`), f>=80?"gain":"");
    dessiner();
  });
  z.querySelector("#q-tri-fou").addEventListener("click", ()=>{
    if(t.releves.length < M){ journal(`Relève d'abord le signal en ${M} endroits différents (${t.releves.length}/${M}) : déplace-toi sur la carte entre deux relevés.`,"alerte"); return; }
    const p=_posJoueur(carte); if(!p) return;
    if(Math.hypot(p.x-t.src.x, p.y-t.src.y) <= PREC){ journal(d.trouve || "Sous la croûte, ta pioche sonne sur du métal.","gain"); reussirDefi(); return; }   // v1.87 : d.trouve
    t.ratees++; sauvegarder();
    if(t.ratees >= F){ echouerDefi(d.echec || `Rien, encore rien — et ton temps d'air file. Tu remballes : nouvelle tentative dans ${VERROU_DEFI_H} h.`); return; }   // v1.87 : d.echec
    journal(`Rien ici. Encore ${F-t.ratees} fouille(s) avant de devoir renoncer pour aujourd'hui.`,"alerte");
    dessiner();
  });
  dessiner();
}
/* Relevés dessinés sur la carte (appelé par marqueursQueteCarteHtml). */
function _triRelevesHtml(carte){
  const a=queteActive(), e=etapeActive();
  if(!a || !e || !e.defi || e.defi.type!=="triangulation" || !a._tri || a._resolu) return "";
  const c=_cibleResolue(e.cible); if(!c || c.carte!==carte) return "";
  return a._tri.releves.map(r=>`<g style="pointer-events:none"><circle cx="${r.x}" cy="${r.y}" r="18" fill="#0a1730" stroke="#34d399" stroke-width="4"/><text x="${r.x}" y="${r.y-28}" text-anchor="middle" style="fill:#34d399;font-weight:700" font-size="36">${r.f}</text></g>`).join("");
}

/* ===========================================================
   LABYRINTHE (v0.98, NON ratable) — le Champ d'aiguilles, dans le brouillard.
   Un labyrinthe parfait (un seul chemin entre deux cases) ; on part en bas à
   gauche, la sortie est en haut à droite. On ne voit que les cases DÉJÀ vues :
   celles où l'on est passé et leurs voisines immédiates. On TAPE une case
   voisine ouverte pour y aller (on peut revenir sur ses pas). Pas de limite :
   c'est de l'orientation, pas de la chance.
   Murs en masque de bits (ouvertures) : N=1, E=2, S=4, O=8 (_TUY_DIR).
   Paramètres : d.colonnes (6), d.lignes (7). État : a._lab.
   =========================================================== */
/* v1.54 — retour de l'autrice : « quasiment aucun embranchement, et la sortie
   est dite dans l'explication ». Deux changements :
   · l'arbre grandit depuis une case PRISE AU HASARD parmi les cases ouvertes
     (et non plus toujours la dernière) : beaucoup plus de bifurcations et
     d'impasses courtes, au lieu de longs couloirs sans choix ;
   · la sortie n'est plus fixée en haut à droite : c'est, sur la moitié haute,
     la case la PLUS ÉLOIGNÉE du départ en chemin réel. */
function _labGenerer(C, L, rnd){
  rnd = rnd || Math.random;
  const depart=(L-1)*C, ouv=new Array(C*L).fill(0), vu=new Set([depart]), actifs=[depart];
  while(actifs.length){
    const k = rnd() < 0.75 ? Math.floor(rnd()*actifs.length) : actifs.length-1;   // surtout au hasard
    const i=actifs[k], x=i%C, y=Math.floor(i/C);
    const libres=_TUY_DIR.filter(d=>{ const nx=x+d.dx, ny=y+d.dy; return nx>=0&&nx<C&&ny>=0&&ny<L && !vu.has(ny*C+nx); });
    if(!libres.length){ actifs.splice(k,1); continue; }
    const d=libres[Math.floor(rnd()*libres.length)], n=(y+d.dy)*C+(x+d.dx);
    ouv[i]|=d.b; ouv[n]|=d.op; vu.add(n); actifs.push(n);
  }
  // Sortie : la case de la moitié haute la plus éloignée du départ (en pas).
  const dist=new Map([[depart,0]]), file=[depart];
  while(file.length){ const c=file.shift(), x=c%C, y=Math.floor(c/C);
    for(const d of _TUY_DIR) if(ouv[c]&d.b){ const n=(y+d.dy)*C+(x+d.dx); if(!dist.has(n)){ dist.set(n, dist.get(c)+1); file.push(n); } } }
  let sortie=C-1, best=-1;
  for(const [c,v] of dist) if(Math.floor(c/C) < Math.ceil(L/2) && v > best){ best=v; sortie=c; }
  return { ouv, pos:depart, sortie, vus:[depart] };
}
function _htmlLabyrinthe(d){
  const C=d.colonnes||6;
  return `<div class="quete-etape">${_par(d.texte)}
    <p class="quete-indice">Tape une case voisine, sans mur entre les deux, pour avancer. Tu ne vois que ce que tu as déjà approché. ${d.consigne || "Quelque part dans le champ, une sortie ◆ : à toi de la trouver."}</p>
    <div id="q-lab" style="display:grid;grid-template-columns:repeat(${C},1fr);gap:0;max-width:420px;margin:10px auto 0;touch-action:manipulation;border:3px solid #6b6457"></div>
  </div>`;
}
function _wireLabyrinthe(z, d){
  const C=d.colonnes||6, L=d.lignes||7;
  const a=queteActive(); if(!a) return;
  if(!a._lab || !Array.isArray(a._lab.ouv) || a._lab.ouv.length!==C*L){ a._lab=_labGenerer(C,L); sauvegarder(); }
  const t=a._lab, g=z.querySelector("#q-lab");
  const voisinsOuverts = i => { const x=i%C, y=Math.floor(i/C);
    return _TUY_DIR.filter(dd=>t.ouv[i]&dd.b).map(dd=>(y+dd.dy)*C+(x+dd.dx)); };
  const dessiner=()=>{
    const visibles=new Set(t.vus); t.vus.forEach(i=>voisinsOuverts(i).forEach(n=>visibles.add(n)));
    const proches=new Set(voisinsOuverts(t.pos));
    g.innerHTML=[...Array(C*L).keys()].map(i=>{
      const vis=visibles.has(i), m=t.ouv[i], ici=(i===t.pos), sortie=(i===t.sortie);
      const mur=(b)=> vis ? ((m&b)?"1px solid #2a211c":"4px solid #a8a29e") : "1px solid #120d0a";
      const fond = !vis ? "#0c0907" : (ici ? "#7c2d12" : (t.vus.includes(i) ? "#2b2420" : "#1b1411"));
      const txt = ici ? "🧑‍🚀" : (sortie && vis ? "◆" : (vis && !t.vus.includes(i) ? "·" : ""));
      return `<button data-i="${i}" style="aspect-ratio:1;min-height:40px;padding:0;background:${fond};color:#fbbf24;font-size:18px;border-top:${mur(1)};border-right:${mur(2)};border-bottom:${mur(4)};border-left:${mur(8)};cursor:${proches.has(i)?"pointer":"default"}">${txt}</button>`;
    }).join("");
  };
  g.addEventListener("click", e=>{
    const b=e.target.closest("[data-i]"); if(!b) return; const i=+b.dataset.i;
    if(!voisinsOuverts(t.pos).includes(i)){ if(i!==t.pos) journal(d.bloque || "Une aiguille te barre le passage — ou c'est trop loin. Avance case par case.","alerte"); return; }   // v1.87 : d.bloque
    t.pos=i; if(!t.vus.includes(i)) t.vus.push(i); sauvegarder();
    if(i===t.sortie){ dessiner(); journal(d.fini || "Les aiguilles s'écartent : tu es sorti du champ.","gain"); reussirDefi(); return; }   // v1.87 : d.fini
    dessiner();
  });
  dessiner();
}

/* sequence (ratable : Simon — répéter la suite qui s'allonge) */
function _htmlSequence(d){
  const syms=d.symboles||["◤","◥","◣","◢"], L=d.longueur||5;
  const pads=syms.map((s,i)=>`<button class="q-seq-pad" data-i="${i}">${s}</button>`).join("");
  return `<div class="quete-etape">${_par(d.texte)}
    <p class="quete-indice">Mémorise puis répète la séquence (jusqu'à ${L}). Une erreur et la console se verrouille ${VERROU_DEFI_H} h.</p>
    <div class="q-seq-etat" id="q-seq-etat">Prêt ?</div>
    <div class="q-seq-pads">${pads}</div>
    <div class="quete-rep"><button class="mini" id="q-seq-go">Commencer</button></div></div>`;
}
function _wireSequence(z,d){
  const n=(d.symboles||["◤","◥","◣","◢"]).length, L=d.longueur||5;
  const pads=[...z.querySelectorAll(".q-seq-pad")], etat=z.querySelector("#q-seq-etat");
  let seq=[], pos=0, jouable=false;
  /* v1.36c — retour testeur (Q5 étape 3) : « à la 2e vague, la première
     clignote deux fois ». Le dernier clic du joueur allume sa touche 380 ms ;
     la démonstration suivante repartait 500 ms plus tard, et la cadence
     commence par la même touche (0, 2, 1, 3, 2) : 120 ms d'extinction
     seulement, on voyait un double clignotement. Désormais : une vraie pause
     entre deux vagues (PAUSE_VAGUE), toutes les touches éteintes avant la
     démonstration, et une touche rallumée pendant qu'elle brille repart de
     zéro (son extinction précédente est annulée). */
  const PAUSE_VAGUE = 1300, _off = new Map();
  /* v1.36e — tempo réglable par étape : d.allume (durée d'allumage, 380 ms) et
     d.pas (intervalle entre deux touches de la démonstration, 620 ms). Q7 :
     même motif qu'en Q3/Q5, joué plus vite. Le retour du clic du joueur garde
     la durée normale. */
  const ALLUME = d.allume || 380, PAS = d.pas || 620;
  function flash(i, duree){ const p=pads[i]; if(!p) return; clearTimeout(_off.get(i)); p.classList.add("actif");
    const t=setTimeout(()=>p.classList.remove("actif"),duree||380); _off.set(i,t); _queteTO.push(t); }
  function eteindre(){ pads.forEach((p,i)=>{ clearTimeout(_off.get(i)); p.classList.remove("actif"); }); }
  function jouerSeq(){ jouable=false; eteindre(); etat.textContent="Regarde…"; let k=0;
    (function next(){ if(k>=seq.length){ jouable=true; etat.textContent="À toi !"; return; } flash(seq[k], ALLUME); k++; const t=setTimeout(next,PAS); _queteTO.push(t); })(); }
  function tour(pause){ _seqAnim = Date.now();   // v0.92 : la partie est en cours, le panneau ne doit plus se redessiner
    seq.push(Array.isArray(d.cadence) ? d.cadence[seq.length % d.cadence.length] : Math.floor(Math.random()*n)); /* cadence fixe si fournie (Q3/Q5) */ pos=0; const t=setTimeout(jouerSeq,pause||500); _queteTO.push(t); }
  pads.forEach((p,i)=>p.addEventListener("click",()=>{
    if(!jouable) return; flash(i);
    _seqAnim = Date.now();   // chaque clic repousse la soupape des 60 s
    /* ⚠ `_seqFin()` AVANT `echouerDefi()` et `reussirDefi()` : toutes deux
       appellent `rafraichirQuetes()`, donc `majQueteHub()`. Le drapeau encore
       levé, le panneau refuserait de se redessiner et le joueur resterait
       devant l'écran du défi qu'il vient de terminer. */
    if(i!==seq[pos]){ jouable=false; _seqFin(); echouerDefi(d.echec || `Séquence ratée — la console se verrouille. Nouvelle tentative dans ${VERROU_DEFI_H} h.`); return; }   // v1.93 : d.echec (Q26 : pas de console, une radio)
    pos++;
    if(pos>=seq.length){ if(seq.length>=L){ jouable=false; _seqFin(); journal("Séquence maîtrisée !","gain"); reussirDefi(); } else { jouable=false; etat.textContent="Bien ! Regarde la suite…"; tour(PAUSE_VAGUE); } }
  }));
  z.querySelector("#q-seq-go").addEventListener("click",function(){ this.disabled=true; seq=[]; tour(); });
}

/* memoire (ratable : on montre une info quelques secondes, puis une question) */
/* ⚠ v1.19 — LE CHRONO PART QUAND LE JOUEUR LE DÉCIDE (retour testeur, Q13).
   Il partait à l'affichage du panneau : le temps de lire le récit, l'info était
   déjà à moitié effacée. Un bouton « Afficher » lance l'affichage ; l'heure de
   départ est sauvée (`a._memDebut`), donc recharger la page ne redonne PAS un
   second regard, et un redessin du panneau ne remet pas le compteur à zéro. */
function _memReste(d){
  const a=queteActive(); if(!a || !a._memDebut) return null;
  return Math.max(0, (d.duree||6000) - (Date.now() - a._memDebut));
}
function _htmlMemoire(d){
  const a=queteActive();
  if(!a._memVue && a._memDebut && _memReste(d) <= 0){ a._memVue=true; sauvegarder(); }
  if(!a._memVue){
    if(!a._memDebut){
      return `<div class="quete-etape">${_par(d.texte)}
        <p class="quete-indice">L'information ne restera que <b>${Math.ceil((d.duree||6000)/1000)} secondes</b>, et tu ne la reverras pas. Prends le temps de lire ce qui précède, puis affiche-la quand tu es prêt.</p>
        <div class="quete-rep"><button class="mini" id="q-mem-go">👁 Afficher</button></div></div>`;
    }
    const info=Array.isArray(d.info)?d.info.map(x=>`<div>${x}</div>`).join(""):(d.info||"");
    return `<div class="quete-etape">${_par(d.texte)}
      <p class="quete-indice">Mémorise bien — l'info va disparaître, et <b>le moindre clic la cache</b>.</p>
      <div class="q-mem-info">${info}</div>
      <div class="quete-rep"><span class="itip-gris">Disparition dans <b id="q-mem-cpt">${Math.ceil(_memReste(d)/1000)}</b> s</span></div></div>`;
  }
  return `<div class="quete-etape">${_par(d.texte)}
    <p class="quete-indice">${d.question}</p>
    <div class="quete-rep"><input id="q-mem-champ" placeholder="Ta réponse…" autocomplete="off"><button class="mini" id="q-mem-btn">Valider</button></div></div>`;
}
function _wireMemoire(z,d){
  const a=queteActive();
  if(!a._memVue){
    const go=z.querySelector("#q-mem-go");
    if(go){ go.addEventListener("click", ()=>{ a._memDebut=Date.now(); sauvegarder(); majQueteHub(); }); return; }
    const cpt=z.querySelector("#q-mem-cpt");
    if(_queteTimer) clearInterval(_queteTimer);
    /* v1.56 — demande de l'autrice : l'info ne se recopie pas. Pendant l'affichage,
       le texte n'est pas sélectionnable, et le MOINDRE clic, toucher, touche de
       clavier, clic droit ou copie le cache aussitôt : il faut alors répondre. */
    z.querySelectorAll(".quete-etape").forEach(el => { el.style.userSelect = "none"; el.style.webkitUserSelect = "none"; });
    let fini = false;
    const cacher = (ev) => {
      if(fini) return; fini = true;
      if(ev && ev.type === "copy") ev.preventDefault();
      ["pointerdown","keydown","contextmenu","copy","selectstart"].forEach(t => document.removeEventListener(t, cacher, true));
      if(_queteTimer){ clearInterval(_queteTimer); _queteTimer=null; }
      a._memVue=true; sauvegarder(); majQueteHub();
    };
    setTimeout(() => { if(!fini) ["pointerdown","keydown","contextmenu","copy","selectstart"].forEach(t => document.addEventListener(t, cacher, true)); }, 300);
    _queteTimer=setInterval(()=>{ const r=_memReste(d);
      if(cpt) cpt.textContent=Math.ceil(r/1000);
      if(r<=0) cacher(); }, 250);
    return;
  }
  const b=z.querySelector("#q-mem-btn"), c=z.querySelector("#q-mem-champ");
  /* v1.87 — `d.compacte` : un code se compare sans espaces, tirets ni barres (« 12-7 B » = « 127b »). */
  const _n = v => d.compacte ? _qnorm(v).replace(/[^a-z0-9]/g,"") : _qnorm(v);
  const go=()=>{ if((d.reponses||d.reponse||[]).map(_n).includes(_n(c.value))){ journal(d.fini || "Bonne mémoire !","gain"); reussirDefi(); } else echouerDefi(d.echec || `Raté — mauvaise mémorisation. Nouvelle tentative dans ${VERROU_DEFI_H} h.`); };
  if(b&&c){ b.addEventListener("click",go); c.addEventListener("keydown",e=>{ if(e.key==="Enter") go(); }); }
}

/* v1.00 — `cache:true` sur une étape : AUCUN repère ★ (ni cible ni leurre) sur
   aucune carte. Q15 étape 2 : la cachette des bêtes se trouve à la bouture. */
function _ptsQuete(e){ return (!e || e.cache) ? [] : [e.cible, ...(e.leurres||[])].filter(c => !_fugueuseAbsente(c)); }   // v2.38 : pas de ★ sur la Fugueuse absente
/* v2.38 (K162) — une cible sur la Fugueuse, un autre jour que le dimanche : elle n'est pas là.
   v2.40 — aussi toute cible marquée `dimanche:true` (Q40 : la fête du passage, au Nid). */
function _fugueuseAbsente(c){ return !!(c && (c.lieu === "e2_comete" || c.dimanche) && typeof fugueuseLa === "function" && !fugueuseLa()); }

/* ---------- Déplacements (entrée/sortie de zone) ---------- */
function queteArrivee(){
  const a=queteActive(); if(!a || a._resolu) return; const e=etapeActive(); if(!e || !e.cible) return;
  const sur=_dansCible(e.cible);   // v0.97 : Silène OU orbite
  if(sur && !a._sur){ a._sur=true;   // v3.62 : plus de ligne « Ouvre l'onglet Quêtes. » au journal (à chaque arrivée : trop souvent, l'autrice)
    if(!e.defi){ avancerQuete(); return; } sauvegarder(); rafraichirQuetes();
  } else if(!sur){
    if(a._sur){ a._sur=false; sauvegarder(); rafraichirQuetes(); }
    _chasseSignal();   // v1.00 : chaud/froid après chaque déplacement (Q15)
    for(const l of (e.leurres||[])){ if(_dansCible(l)){ journal("Rien ici — fausse piste. Relis l'indice (onglet Quêtes).","alerte"); break; } }
  }
}

/* v0.61 — Repère ★ sous un clic. Le cercle fait 80 u de rayon, soit une
   douzaine de pixels sur un téléphone : un doigt le rate facilement, et le
   joueur croyait que « les zones ne marchent pas ». Un clic dans le cercle ou
   à moins de 50 u de son bord mène au CENTRE du repère. */
/* ⚠ v0.92 — UNE ÉTOILE NE VOLE PLUS LES CLICS D'UNE VILLE.
   Le rayon de capture d'un repère vaut `p.r + 50`, soit 120 px par défaut, et
   une ville fait 100 px. Une étoile posée à moins de ~220 px du centre d'une
   ville avalait donc les clics faits EN PLEIN MILIEU de cette ville : voyager()
   déplaçait le joueur au centre de l'étoile, hors des murs. Résultat côté
   joueur : énergie débitée, « zone sauvage », et aucune explication.
   Deux testeurs l'ont signalé le même jour, sur Ignis et sur la Toundra.

   RÈGLE : un clic tombé DANS une ville va à cette ville, point. Le repère ne
   reprend la main que si le joueur clique hors de toute ville.
   ⚠ Sauf si le repère est lui-même dans CETTE ville : la capture est alors
   sans effet de bord, et l'interdire pourrait rendre une étape injouable si
   une cible de quête se trouve à l'intérieur d'une cité. */
function _villeSous(x, y){
  if(typeof VILLES === "undefined") return null;
  for(const fid in VILLES){ const v=VILLES[fid]; if(Math.hypot(x-v.x, y-v.y) <= v.r) return v; }
  return null;
}
function repereQueteSous(x, y){
  const a=queteActive(); const e=etapeActive(); if(!a || a._resolu || !e || !e.cible) return null;
  const ville = _villeSous(x, y);
  let best=null, bd=Infinity;
  for(const p0 of _ptsQuete(e)){
    const p=_cibleResolue(p0); if(!p || p.carte!=="silene") continue;   // v0.97 : carte de Silène seulement
    if(ville && Math.hypot(p.x-ville.x, p.y-ville.y) > ville.r) continue;   // l'étoile est dehors : elle ne prend pas ce clic
    const d=Math.hypot(x-p.x, y-p.y);
    if(d <= (p.r||70)+50 && d < bd){ bd=d; best=p; }
  }
  return best;
}

/* ---------- Marqueurs de carte ---------- */
function majMarqueursQuete(){
  const svg=document.querySelector("#carte"); if(!svg) return;
  let g=svg.querySelector("#quete-marqueurs");
  if(!g){ g=document.createElementNS("http://www.w3.org/2000/svg","g"); g.id="quete-marqueurs"; svg.appendChild(g); }
  const e=etapeActive(); const a=queteActive();
  if(!e || !e.cible || (a && a._resolu)){ g.innerHTML=""; return; }
  const pts=_ptsQuete(e).map(_cibleResolue).filter(p=>p && p.carte==="silene");   // v0.97
  g.innerHTML=pts.map(p=>`<g class="lieu"><circle cx="${p.x}" cy="${p.y}" r="${p.r||70}" fill="#5aa8e6" fill-opacity="0.10" stroke="#5aa8e6" stroke-opacity="0.75" stroke-dasharray="6 8"/><text x="${p.x}" y="${p.y+14}" text-anchor="middle" style="fill:#5aa8e6" font-size="40">★</text></g>`).join("");
}

/* v0.97 — Repères ★ de la carte d'ORBITE : même dessin que sur Silène, en HTML
   SVG renvoyé à majOrbite() (orbite.js), qui l'insère avant le marqueur du joueur.
   ⚠ pointer-events:none — un clic sur un lieu doit continuer d'ouvrir sa fiche. */
function marqueursQueteEspaceHtml(){
  const e=etapeActive(); const a=queteActive();
  if(!e || !e.cible || (a && a._resolu)) return "";
  const ici = (etat.secteur === "ceres") ? "ceres" : "espace";   // v1.96 : les repères de la carte affichée
  const pts=_ptsQuete(e).map(_cibleResolue).filter(p=>p && p.carte===ici);
  return pts.map(p=>`<g style="pointer-events:none"><circle cx="${p.x}" cy="${p.y}" r="${p.r}" fill="#5aa8e6" fill-opacity="0.10" stroke="#5aa8e6" stroke-opacity="0.75" stroke-width="3" stroke-dasharray="10 12"/><text x="${p.x}" y="${p.y-p.r-10}" text-anchor="middle" style="fill:#5aa8e6" font-size="48">★</text></g>`).join("")
       + _triRelevesHtml(ici);   // v0.98 : relevés de triangulation en orbite (Q10)
}

/* v0.98 — Repères ★ d'une SOUS-CARTE (La Braise…) : même dessin, pointer-events:none. */
function marqueursQueteCarteHtml(carte){
  const e=etapeActive(); const a=queteActive();
  if(!e || !e.cible || (a && a._resolu)) return "";
  const pts=_ptsQuete(e).map(_cibleResolue).filter(p=>p && p.carte===carte);
  return pts.map(p=>`<g style="pointer-events:none"><circle cx="${p.x}" cy="${p.y}" r="${p.r}" fill="#5aa8e6" fill-opacity="0.10" stroke="#5aa8e6" stroke-opacity="0.75" stroke-width="3" stroke-dasharray="6 8"/><text x="${p.x}" y="${p.y+14}" text-anchor="middle" style="fill:#5aa8e6" font-size="40">★</text></g>`).join("")
       + _triRelevesHtml(carte);   // v0.98 : relevés de triangulation
}
/* Clic près d'un repère d'une sous-carte : on va à son centre (comme repereQueteSous sur Silène). */
/* ⚠ v1.15 — L'AIMANTATION NE DOIT PAS ANNULER LES DÉPLACEMENTS DANS LA ZONE.
   Elle ramenait le clic au centre du repère dès qu'on cliquait à moins de
   `cible.r + 50`. Or `r` délimite la ZONE OÙ L'ÉTAPE EST VALIDE, pas une marge
   de visée : aux Solfatares (Q8 étape 3) elle vaut **300**, si bien que tout
   clic dans le cratère renvoyait au même point — et la triangulation, qui
   exige des relevés en PLUSIEURS endroits, devenait impossible (signalé par un
   testeur le 24/09).
   L'aimantation sert à ne pas rater un repère qu'on vise : 60 unités suffisent.
   Au-delà, on va exactement où l'on a cliqué. */
const REPERE_AIMANT = 60;
/* ⚠ v1.15b — L'AIMANT NE JOUE QUE POUR ARRIVER, JAMAIS UNE FOIS SUR PLACE.
   Réduire sa portée à 60 ne suffisait pas : un relevé de triangulation doit
   être à 30 unités du précédent, donc un aimant de 60 les avale encore. Le
   testeur tournait entre trois points près du centre, l'aimant reprenant la
   main dès qu'il approchait (photo du 24/09).
   Règle : si le joueur est DÉJÀ dans la zone de l'étape, plus aucune
   aimantation — il s'y déplace au pixel. L'aimant sert à ne pas rater le
   repère quand on vient de loin ; sur place, il ne sert plus qu'à gêner.
   Vaut pour la triangulation, la chasse et l'affût. */
function repereQueteSousCarte(carte, x, y){
  const a=queteActive(); const e=etapeActive(); if(!a || a._resolu || !e || !e.cible) return null;
  if(typeof _dansCible==="function" && _dansCible(e.cible)) return null;
  let best=null, bd=Infinity;
  for(const p0 of _ptsQuete(e)){
    const p=_cibleResolue(p0); if(!p || p.carte!==carte) continue;
    const d=Math.hypot(x-p.x, y-p.y);
    const marge=Math.min(p.r, REPERE_AIMANT);   // jamais plus que le rayon lui-même
    if(d <= marge && d < bd){ bd=d; best=p; }
  }
  return best;
}

/* v0.97 — OÙ SE PREND UNE QUÊTE. Par défaut au comptoir de sa cité de faction ;
   `lieuPrise:"carcasse"` : chez Galm, à La Carcasse (Q6→). */
/* v1.88c — les textes des quêtes, pour ranger leurs lignes de journal dans « Quêtes »
   (journal(), systeme.js). Construit une fois : toutes les chaînes d'au moins 20
   caractères des données de quête (réussites, échecs, choix, répliques…), plus les
   messages génériques du moteur. */
let _qTextes = null;
const Q_TEXTES_MOTEUR = /nouvelle tentative (dans \d+ ?h|plus tard)|^repérage juste|^bonne réponse|^bonne mémoire|^ton choix est scellé|reviens tenter à nouveau|^ça ne rentre pas là|^ce n'est pas l'ordre/i;
function _texteDeQuete(t){
  if(!t) return false;
  if(Q_TEXTES_MOTEUR.test(t)) return true;
  if(!_qTextes){
    _qTextes = new Set();
    const net = x => (typeof sansEmoji === "function" ? sansEmoji(x) : x).trim();
    const tour = (o) => { if(typeof o === "string"){ if(o.length >= 20) _qTextes.add(net(o)); return; }
      if(Array.isArray(o)) o.forEach(tour); else if(o && typeof o === "object") Object.values(o).forEach(tour); };
    if(typeof QUETES !== "undefined") tour(QUETES);
  }
  return _qTextes.has(String(t).trim());
}

function _priseIci(q){
  if(q && q.lieuPrise==="carcasse") return (typeof surCarcasse==="function") && surCarcasse();
  /* v1.87 — `lieuPrise:"station"` : à la station d'Ancolie (Q21 →), donneur 42-U1F.
     On se pose à la station (v1.87j) : on prend la quête en descendant du vaisseau. */
  if(q && q.lieuPrise==="station") return (typeof aLaStation==="function") && aLaStation();
  /* v1.98 — `lieuPrise:"toundra"` : chez Asulf, à La Toundra (K90), quelle que soit
     sa faction. Il s'y est installé à la fin de Q30 (K59). */
  if(q && q.lieuPrise==="toundra") return aLaToundra();
  /* v2.32 — `lieuPrise:"nid"` : au Nid, à Cérès (Q32 →), donneurs Aruns et Dagon (K150). */
  if(q && q.lieuPrise==="nid") return (typeof surNid==="function") && surNid();
  return _enFaction();
}
function aLaToundra(){ return (typeof villeActuelle==="function") && villeActuelle()==="toundra"; }

/* ---------- Onglet « Quêtes » ---------- */
/* v1.61 — deux sous-onglets : « Quête principale » (l'écran d'avant, INCHANGÉ,
   dessiné dans #hub-quete-corps) et « Missions » (missions.js). H18 : hors des
   endroits habituels, l'onglet n'est là que pour une affaire de mission : on
   ouvre alors directement « Missions ». */
let _queteSous = null;   // "principale" | "missions" — choix du joueur pendant la session
/* v2.12 — LE RAFRAÎCHISSEMENT NE REDESSINE PLUS L'ONGLET EN PLEINE PARTIE.
   Retour de l'autrice : « on fait un truc et ça s'efface ». Chaque redessin général du jeu
   (après n'importe quelle action, et chaque minute depuis la veille v2.09) redessinait TOUT
   l'onglet Quêtes, et un mini-jeu en cours repartait de zéro (seul le Simon était protégé).
   Désormais, un simple RAFRAÎCHISSEMENT (`majQueteHub(true)`, venu de majHub ou de la relecture
   des missions) ne redessine pas : (1) si le joueur a touché l'onglet dans les 90 dernières
   secondes — il est en train de jouer ; (2) si rien de ce que l'onglet montre n'a changé
   (`_queteSignature`). Les redessins DEMANDÉS (après une action de quête ou de mission,
   `majQueteHub()` sans argument) passent toujours. */
let _queteTouche = 0, _queteSig = null;
if(typeof document !== "undefined"){
  const _queteMarquer = e => { const t = e.target; if(t && t.closest && t.closest("#hub-quete")) _queteTouche = Date.now(); };
  ["pointerdown","keydown","input"].forEach(ev => document.addEventListener(ev, _queteMarquer, true));
}
function _queteSignature(){
  try{
    const qp = queteProchaine();
    return JSON.stringify([_queteSous || null, queteActive() || null, qp ? qp.id : null, queteVerrou() > 0,
      _priseIci(qp), surSiteQuete(), (typeof surCarcasse === "function") && surCarcasse(), _enFaction(),
      queteAttendLendemain(qp), etat.secteur || null, (typeof villeActuelle === "function") ? villeActuelle() : null,
      (typeof _missions !== "undefined") ? _missions : null, _queteLieuxSig()]);
  }catch(e){ return "?" + Date.now(); }    // en cas de doute, on redessine
}
/* v3.23 — les lieux de mission où l'on se trouve (missions.js). Arriver sur l'un d'eux, ou le
   quitter, redessine l'onglet Missions même s'il a été touché dans les 90 secondes : la partie
   d'un mini-jeu se joue sur place, on ne la quitte pas en restant au même endroit. */
let _queteLieux = null;
function _queteLieuxSig(){ return (typeof missionsLieux === "function") ? missionsLieux() : ""; }
/* v3.23 — revenir sur l'onglet Quêtes (un clic sur l'onglet) relit les missions : avant, il
   montrait la dernière lecture, vieille de deux minutes au plus, et il fallait recharger la page
   pour voir une étape franchie entre-temps. Redessin seulement si quelque chose a changé, et si
   le joueur n'a pas commencé à jouer pendant la lecture. */
function queteMissionsRelire(){
  const hub = document.querySelector("#hub-quete");
  if(!hub || typeof missionsCharger !== "function" || !hub.querySelector('[data-qsous="missions"].actif')) return;
  const t0 = Date.now();
  missionsCharger().then(() => {
    if(hub.hidden || !hub.querySelector('[data-qsous="missions"].actif') || _queteTouche >= t0) return;
    if(_queteSignature() !== _queteSig) majQueteHub();
  });
}
function majQueteHub(rafraichir){
  const hub=document.querySelector("#hub-quete"); if(!hub) return;
  /* ⚠ v0.92 — NE PAS REDESSINER PENDANT UN SIMON : le redessin appelle
     `_clearQ()`, qui tuerait les minuteurs de la partie en cours, et
     reconstruirait le DOM en perdant la séquence mémorisée. Voir `_seqEnCours`. */
  if(_seqEnCours()) return;
  if(rafraichir && hub.querySelector("#hub-quete-corps")){
    const bouge = _queteLieuxSig() !== _queteLieux && !!hub.querySelector('[data-qsous="missions"].actif');   // v3.23
    if(!bouge && Date.now() - _queteTouche < 90000) return;  // le joueur est en train de jouer
    if(_queteSignature() === _queteSig) return;              // rien n'a changé
  }
  _queteSig = _queteSignature(); _queteLieux = _queteLieuxSig();
  _queteStyle();
  _clearQ();
  let z=hub.querySelector("#hub-quete-corps");
  if(!z){
    hub.innerHTML=`<div class="sous-menu" id="quete-sous"><button class="sous-lien" data-qsous="principale">Quête principale</button><button class="sous-lien" data-qsous="missions">Missions</button></div><div id="hub-quete-corps"></div>`;
    hub.querySelectorAll("[data-qsous]").forEach(b=>b.addEventListener("click",()=>{ _queteSous=b.dataset.qsous; majQueteHub(); if(_queteSous==="missions" && typeof missionsCharger==="function") missionsCharger().then(()=>{ if(_queteSous==="missions") majQueteHub(); }); }));
    z=hub.querySelector("#hub-quete-corps");
  }
  const _missOk = (typeof majMissions==="function");
  let vue = _queteSous;
  if(!vue){
    const aff = _missOk && (typeof missionsAffaireEnCours==="function") && missionsAffaireEnCours();
    vue = (aff && !queteActive() && !_priseIci(queteProchaine())) ? "missions" : "principale";
  }
  if(!_missOk) vue = "principale";
  hub.querySelectorAll("[data-qsous]").forEach(b=>{ b.classList.toggle("actif", b.dataset.qsous===vue); if(b.dataset.qsous==="missions") b.hidden=!_missOk; });
  if(vue==="missions"){ majMissions(z); return; }
  const enFac=_enFaction();
  // Donneur : lu sur la quête active (défaut = Vieux Sorn). L'image se déduit du
  // champ donneurImg, sinon d'un nom de fichier dérivé du donneur.
  /* ⚠ v0.67 — la bannière ne lisait QUE la quête active : avant d'accepter, on
     voyait encore le donneur de la quête précédente (Sorn au lieu d'Adaya), et
     il fallait recharger pour que ça change. On prend la quête active si elle
     existe, sinon celle qu'on est en train de PROPOSER. */
  const _qa0=queteActive(); const _qd0=_qa0 ? queteData(_qa0.id) : queteProchaine();
  const _dNom=(_qd0&&_qd0.donneur)||"Vieux Sorn";
  const _dImg=(_qd0&&_qd0.donneurImg)||("images/quetes/"+_dNom.toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"")+".png");
  /* Le lieu affiché est celui où l'on PREND la quête : le comptoir de sa
     propre cité. Un donneur peut ensuite emmener le joueur ailleurs, mais la
     bannière ne doit pas annoncer un lieu où le joueur n'est pas. */
  const _dLieu=(_qd0&&_qd0.donneurLieu)||"Comptoir";
  const _ici = _priseIci(_qd0);   // v0.97
  /* v1.36d — retour de l'autrice (Q6) : une quête prise à LA CARCASSE s'y joue
     aussi ; une fois acceptée, la bannière du donneur s'effaçait sous l'image
     de l'étape (deux bannières l'une sous l'autre). On la masque donc pendant
     une quête `lieuPrise:"carcasse"`, et elle revient quand la quête est
     finie. Les quêtes prises en ville (Sorn) gardent leur bannière : on doit
     se déplacer pour les étapes, il n'y a jamais les deux à la fois. */
  const _masquee = !!(_qa0 && _qd0 && (_qd0.lieuPrise === "carcasse" || _qd0.lieuPrise === "station" || _qd0.lieuPrise === "nid"));   // v1.87 : + station ; v2.32 : + le Nid (Q32 s'y joue)
  /* v1.98 — `donneurRepli` : l'image à montrer tant que la bannière n'est pas dessinée
     (Asulf à La Toundra, K90 : celle de la station). */
  const _dRepli=(_qd0&&_qd0.donneurRepli)||"";
  const banniere = (_ici && !_masquee) ? `<div class="quete-banniere"><img src="${_dImg}" alt=""${_dRepli?` data-repli="${_dRepli}"`:""} onerror="if(this.dataset.repli){this.src=this.dataset.repli;this.removeAttribute('data-repli');}else this.remove()"><span>${_dNom} — ${_dLieu}</span></div>` : "";
  const a=queteActive();

  if(!a){
    if(!_ici){
      const qp=queteProchaine();
      /* v1.00 — Q15 se reprend EN BAS, au comptoir de Sorn : à La Carcasse (où l'on
         est à la fin de Q14), Galm renvoie vers lui plutôt qu'un message générique. */
      const _galm = qp && !qp.lieuPrise && (typeof surCarcasse==="function") && surCarcasse();
      z.innerHTML = (qp && qp.lieuPrise==="carcasse")
        ? `<p class="vide">Personne n'a de travail pour toi ici. Là-haut, dans le secteur Triptolème, on dit qu'à <b>La Carcasse</b> une ferrailleuse cherche toujours des bras.</p>`
        : (qp && qp.lieuPrise==="nid")   /* v2.32 — la radio est muette (Q31) : pas d'appel ; v2.36 — après Q35, elle passe : Asulf */
        ? (etat.radioGorge
            ? `<p class="vide">Asulf, à la radio : « Ils te cherchent, au <b>Nid</b>. Enfin, je crois. J'ai compris "toi" et "viens". »</p>`
            : `<p class="vide">Ta radio ne rend toujours que du grésillement. De l'autre côté de la Gorge, sur la grande forme sombre, les lanternes du <b>Nid</b> vont et viennent.</p>`)
        : (qp && qp.lieuPrise==="toundra")   /* v1.98 */
        ? `<p class="vide">Ta radio grésille. « C'est moi. Asulf. Enfin, tu sais que c'est moi. » Un reniflement. « Je suis à <b>La Toundra</b>, au bout, là où les maisons s'arrêtent. Viens quand tu peux. Viens quand tu veux. Viens, quoi. J'ai trouvé un truc pour la Gorge. »</p>`
        : (qp && qp.lieuPrise==="station")   /* v1.87 */
        ? `<p class="vide">Ta radio grésille. « Je t'attends à <b>la station d'Ancolie</b>. Oui, celle-là. Il y en a d'autres, mais c'est la mienne. Prends le vaisseau, je vais pas venir te chercher. » Un temps. « Je peux pas venir te chercher. »</p>`
        : _galm
        ? `<p class="vide">Galm ne lève pas le nez de son établi. « J'ai plus rien pour toi. Le vieux t'attend en bas, à son comptoir. Il a dit que tu saurais pourquoi. »</p>`
        : `<p class="vide">Les quêtes se prennent au <b>comptoir de ta ville de faction</b>. Rejoins-la pour voir ce qu'on te réserve.</p>`;
      return;
    }
    const q=queteProchaine(); let html=banniere;
    if(q && queteAttendLendemain(q)) html+=`<h3 style="margin:2px 0">${q.nom}</h3><p class="vide" style="margin:0 0 8px">Donneur : <b>${q.donneur}</b></p>${_par(texteLendemain(q))}<p class="vide">⏳ Disponible <b>demain</b>, à partir de minuit (heure de Paris).</p>`;   // v1.93l
    else if(q) html+=`<h3 style="margin:2px 0">${q.nom}</h3><p class="vide" style="margin:0 0 8px">Donneur : <b>${q.donneur}</b></p>${_par(q.intro)}${_avertCombatQuete(q)}${q.avert?`<div class="quete-avert dur">${q.avert}</div>`:""}<button class="mini" id="quete-accepter" style="margin-top:10px">Accepter la quête</button>`;
    else html+=`<p class="vide">Toutes les quêtes disponibles sont accomplies. Le Vieux Sorn n'a rien de plus pour l'instant.</p>`;
    z.innerHTML=html;
    const acc=z.querySelector("#quete-accepter"); if(acc) acc.addEventListener("click",()=>{ const nx=queteProchaine(); if(nx) accepterQuete(nx.id); });
    return;
  }

  const q=queteData(a.id); const e=etapeActive(); const n=q.etapes.length;
  const entete=banniere+`<h3 style="margin:2px 0">${q.nom}</h3><p class="vide" style="margin:0 0 10px">${q.donneur} · étape ${a.etape+1}/${n}</p>`;

  if(a._resolu){
    let html=entete;
    html+=_imgQueteHTML(e.image);   // v1.93j : repli sur l'image commune
    html+=`<div class="quete-etape" style="border-left-color:var(--bleu)">${_par((e.defi&&_varie(e.defi.reussite))||["La voie s'ouvre."])}</div>`;
    const dernier=(a.etape>=q.etapes.length-1);
    html+=`<button class="mini" id="quete-continuer" style="margin-top:6px">${dernier?"Terminer la quête":"Continuer →"}</button>`;
    z.innerHTML=html;
    const bc=z.querySelector("#quete-continuer"); if(bc) bc.addEventListener("click",()=>{ if(bc.disabled) return; bc.disabled=true; avancerQuete(); });   // ⚠ double clic = étape sautée
    return;
  }

  if(surSiteQuete()){
    const verrou=queteVerrou();
    let html=entete+`<div class="quete-etape" style="border-left-color:var(--bleu)">`;
    html+=_imgQueteHTML(e.image);   // v1.93j : repli sur l'image commune
    html+=_par(_varie(e.arrivee))+`</div>`;
    if(verrou>0) html+=`<div class="quete-etape"><p class="quete-indice">🔒 Échec — le mécanisme s'est verrouillé.</p><p class="vide">Reviens tenter à nouveau dans <b id="q-verrou">${_fmtDuree(verrou)}</b> (délai de ${VERROU_DEFI_H} h).</p></div>`;
    else html+=_defiHTML(e.defi);
    html+=`<button class="mini danger" id="quete-abandon" style="margin-top:6px">Abandonner</button>`;
    z.innerHTML=html;
    if(verrou>0){ _queteTimer=setInterval(()=>{ const r=queteVerrou(); const el=z.querySelector("#q-verrou"); if(el) el.textContent=_fmtDuree(r); if(r<=0){ clearInterval(_queteTimer); _queteTimer=null; rafraichirQuetes(); } },1000); }
    else _defiWire(z, e.defi);
    const ab=z.querySelector("#quete-abandon"); if(ab) ab.addEventListener("click",abandonnerQuete);
    return;
  }

  let html=entete+`<div class="quete-etape"><p style="margin:0 0 2px"><b>Objectif :</b></p>
    <p class="quete-indice">« ${e.indice||"—"} »</p>
    <p class="vide" style="margin:0">${e.cache
      ? "Aucun repère sur la carte. Déplace-toi : après chaque trajet, la bouture te dit si tu t'es rapproché."
      : _objectifCarteTexte()}</p>
    ${(e.defi && e.defi.type==="chasse") ? _chasseRouteHtml() : ""}</div>`;
  html+=`<button class="mini danger" id="quete-abandon" style="margin-top:6px">Abandonner</button>`;
  z.innerHTML=html;
  const ab=z.querySelector("#quete-abandon"); if(ab) ab.addEventListener("click",abandonnerQuete);
}

/* v1.87 — l'objectif dit quelle carte ouvrir ; entre Silène et Ancolie, il dit d'abord
   qu'il faut faire le trajet (les repères d'une carte ne se voient pas de l'autre). */
function _objectifCarteTexte(){
  const c = carteEtapeActive(), ici = _carteJoueur();
  { const e = etapeActive(); if(e && _fugueuseAbsente(e.cible)) return e.cible.dimanche
      ? "La fête est dimanche, au passage de la Fugueuse (de minuit à minuit, heure de Paris)."   // v2.40 (Q40)
      : "Elle n'est pas là. Elle repasse dimanche (de minuit à minuit, heure de Paris)."; }   // v2.38 (K162)
  if(c==="silene" && ici==="ancolie") return "C'est sur Silène. Rejoins la station et pars (« Partir pour Silène »), puis ouvre la carte : des repères ★ y sont apparus.";
  if(c==="ancolie" && ici!=="ancolie") return "C'est en Ancolie. Depuis une ville de Silène ou le Perchoir, prends le vaisseau (« Partir pour Ancolie »), puis ouvre la carte : des repères ★ y sont apparus.";
  return (({espace:"Ouvre la carte de Triptolème", ceres:"Ouvre la carte de Cérès", braise:"Ouvre la carte de La Braise", suaire:"Ouvre la carte du Suaire", ancolie:"Ouvre la carte d'Ancolie"})[c] || "Ouvre la carte") + " : des repères ★ sont apparus (certains sont de fausses pistes). Rends-toi au bon endroit — l'épreuve n'apparaît que sur place.";
}

/* ---------- Style + rafraîchissement ---------- */
let _queteStyleMonte=false;
function _queteStyle(){
  if(_queteStyleMonte) return;
  const st=document.createElement("style");
  st.textContent=`
    .quete-banniere{ position:relative; width:100%; aspect-ratio:3/1; max-height:340px; border:1px solid var(--edge); border-radius:var(--r-s); overflow:hidden; margin-bottom:12px; background:linear-gradient(120deg, rgba(255,138,61,.18), rgba(90,168,230,.12)); }
    .quete-banniere img{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; display:block; }
    .quete-banniere span{ position:absolute; left:0; right:0; bottom:0; padding:16px 16px 10px; background:linear-gradient(transparent, rgba(4,10,26,.82)); font-family:"Space Mono",monospace; letter-spacing:.12em; text-transform:uppercase; color:var(--orange-hi); font-size:13px; }
    .quete-etape{ border:1px solid var(--line); border-left:2px solid var(--orange); border-radius:var(--r-s); padding:10px 12px; margin:6px 0; background:rgba(16,40,37,.35); }
    .quete-dial{ margin:7px 0; line-height:1.5; }
    .quete-chasse{ display:flex; align-items:center; gap:14px; margin-top:10px; }
    .q-bouture-bat{ display:block; flex:0 0 64px; width:64px; height:64px; border-radius:50%; background:radial-gradient(circle, rgba(232,240,200,.55) 0 18%, rgba(232,240,200,.12) 45%, transparent 70%); animation:qBat 1.5s ease-in-out infinite; }
    .q-bouture-bat img{ width:100%; height:100%; object-fit:contain; display:block; }
    @keyframes qBat{ 0%,100%{ transform:scale(1); filter:brightness(.75); } 50%{ transform:scale(1.13); filter:brightness(1.35) drop-shadow(0 0 10px rgba(232,240,200,.8)); } }
    .q-thermo{ height:10px; border-radius:5px; background:rgba(255,255,255,.08); overflow:hidden; }
    .qc-zone{ touch-action:pan-y; }
    .qc-bloc{ margin:8px 0; }
    .qc-tete{ display:flex; justify-content:space-between; align-items:center; font-size:12px; opacity:.85; margin-bottom:3px; }
    .qc-cmd button{ min-width:40px; min-height:40px; margin-left:4px; }
    .qc-ligne{ display:grid; grid-template-columns:repeat(${CALQ_N},1fr); height:46px; border:1px solid var(--line); border-radius:4px; background:rgba(0,0,0,.25); touch-action:none; cursor:grab; user-select:none; }
    .qc-c{ position:relative; border-right:1px solid rgba(255,255,255,.06); }
    /* v1.36n — repères verticaux (graduation, colonne suivie, repère posé) */
    .qc-c:nth-child(5n){ border-right-color:rgba(255,255,255,.18); }
    .qc-regle{ display:grid; grid-template-columns:repeat(${CALQ_N},1fr); height:14px; margin:0 1px 2px; font:10px/14px "Space Mono",monospace; color:var(--sourdine,#8b95a8); }
    .qc-regle span{ text-align:right; padding-right:1px; border-right:1px solid transparent; }
    .qc-regle span:nth-child(5n){ border-right-color:rgba(255,255,255,.25); }
    .qc-ligne[data-qc-ligne="A"]{ cursor:crosshair; }
    .qc-c.qc-guide, .qc-regle span.qc-guide{ background:rgba(255,176,96,.10); }
    .qc-c.qc-repere, .qc-regle span.qc-repere{ background:rgba(255,176,96,.16); box-shadow:inset 2px 0 #ffb060, inset -2px 0 #ffb060; }
    .qc-regle span.qc-repere{ color:#ffb060; }
    .qc-c i{ position:absolute; left:15%; right:15%; bottom:0; border-radius:2px 2px 0 0; }
    .qc-hors{ background:rgba(0,0,0,.35); }
    .qc-A .qc-c i{ background:#b9a0f0; }
    .qc-B .qc-c i{ background:#e8f0c8; opacity:.85; }
    .qc-C .qc-c i{ background:#5ad0e6; opacity:.6; }
    .ql-grille{ display:grid; gap:3px; max-width:420px; margin:8px auto 0; }
    .ql-c{ aspect-ratio:1; min-height:40px; border:1px solid var(--line); border-radius:4px; background:rgba(16,40,37,.45); color:var(--txt,#fff); font-size:16px; padding:0; position:relative; }
    .ql-c small{ position:absolute; right:3px; bottom:1px; font-size:10px; }
    .ql-obs{ background:rgba(232,240,200,.22); border-color:rgba(232,240,200,.4); }
    .ql-bete{ background:rgba(90,208,230,.2); color:#5ad0e6; }
    .ql-vu{ background:rgba(255,138,61,.28); }
    .ql-cib{ color:#e6c24f; }
    .ql-moi{ outline:2px solid #fff; color:#fff; }
    .ql-pas{ cursor:pointer; box-shadow:inset 0 0 0 2px rgba(90,168,230,.8); }
    .q-thermo i{ display:block; height:100%; background:linear-gradient(90deg,#5aa8e6,#e6c24f,#ff8a3d); }
    .quete-img{ width:100%; aspect-ratio:3/1; max-height:300px; object-fit:cover; border-radius:8px; margin:0 0 10px; display:block; }
    .quete-indice{ font-style:italic; color:var(--texte); margin:6px 0; }
    .quete-rep{ display:flex; gap:8px; margin-top:8px; flex-wrap:wrap; align-items:center; }
    .quete-rep input{ flex:1; min-width:160px; background:#0f1830; border:1px solid var(--line); border-radius:8px; color:var(--texte); padding:8px 10px; font-family:inherit; }
    .q-liv-ligne{ display:flex; align-items:center; gap:8px; margin:4px 0; }
    .q-pir-piste{ position:relative; height:24px; background:#0f1830; border:1px solid var(--line); border-radius:6px; overflow:hidden; margin:8px 0; }
    .q-pir-zone{ position:absolute; top:0; bottom:0; background:rgba(139,212,80,.35); border-left:1px solid #8bd450; border-right:1px solid #8bd450; }
    .q-pir-curseur{ position:absolute; top:0; bottom:0; width:3px; background:var(--orange-hi,#ffb060); left:0; }
    .q-gly-grille{ display:flex; flex-wrap:wrap; gap:10px; margin:8px 0; }
    .q-gly-carte{ display:flex; flex-direction:column; align-items:center; gap:5px; border:1px solid var(--line); border-radius:8px; padding:8px 10px; background:rgba(16,41,78,.4); min-width:92px; }
    /* ⚠ v0.73 — sans font-family explicite, iOS et Android substituent une
       police EMOJI COULEUR à certains symboles (⛨ ⛔ ⏱ ⚕ devenaient des
       pastilles rouges et bleues, hors du style du jeu). La pile ci-dessous
       impose des polices de SYMBOLES monochromes ; variation-selector-15
       (text) via font-variant-emoji finit le travail sur Safari récent. */
    .q-gly-pic, .q-cad-slot, .q-cad-code{
      font-family:"Segoe UI Symbol","Apple Symbols","Noto Sans Symbols 2",
                  "DejaVu Sans","Arial Unicode MS",sans-serif;
      font-variant-emoji:text; }
    .quete-avert{ border:1px solid rgba(255,138,61,.55); background:rgba(255,138,61,.08); border-radius:10px 4px 10px 4px; padding:8px 12px; margin:8px 0 10px; line-height:1.5; }
    .quete-avert.dur{ border-color:rgba(255,82,87,.65); background:rgba(255,82,87,.08); }
    .q-gly-pic{ font-size:26px; line-height:1; color:var(--texte); } .q-gly-pic img{ width:32px; height:32px; object-fit:contain; }
    .q-gly-sym{ font-size:30px; color:var(--bleu); line-height:1; } .q-gly-sym img{ width:36px; height:36px; object-fit:contain; }
    .q-gly-sel{ background:#0f1830; border:1px solid var(--line); border-radius:6px; color:var(--texte); padding:4px 6px; font-family:inherit; font-size:12px; max-width:110px; }
    .q-cad-slots,.q-seq-pads{ display:flex; gap:8px; flex-wrap:wrap; margin:8px 0; }
    .q-cad-slot{ background:#0f1830; border:1px solid var(--line); border-radius:6px; color:var(--bleu); font-size:18px; padding:4px 6px; min-width:3.2em; }   /* v3.72 : largeur gardée quand la case est vide */
    .q-cad-hist{ display:flex; flex-direction:column; gap:4px; margin-top:8px; }
    .q-cad-ligne{ display:flex; justify-content:space-between; gap:10px; font-size:13px; }
    .q-cad-code{ font-size:18px; letter-spacing:.15em; color:var(--bleu); }
    .q-seq-pad{ font-size:26px; width:56px; height:56px; background:rgba(16,41,78,.5); border:1px solid var(--line); border-radius:10px; color:var(--texte); cursor:pointer; }
    .q-seq-pad.actif{ background:var(--orange,#ff8a3d); color:#04101a; box-shadow:0 0 16px var(--orange,#ff8a3d); }
    .q-seq-etat{ margin:4px 0; font-family:"Space Mono",monospace; font-size:12px; color:var(--sourdine,#7f93a8); }
    .q-mem-info{ background:rgba(90,168,230,.12); border:1px solid var(--line); border-radius:8px; padding:10px 12px; margin:8px 0; font-family:"Space Mono",monospace; line-height:1.6; }
    .q-ordre-pool,.q-ordre-rep{ display:flex; flex-wrap:wrap; gap:6px; margin:6px 0; }
    .q-ordre-el:disabled{ opacity:.35; }
    .q-ordre-chip{ font-family:"Space Mono",monospace; font-size:12px; background:rgba(90,168,230,.15); border:1px solid var(--line); border-radius:6px; padding:3px 8px; }
  `;
  document.head.appendChild(st); _queteStyleMonte=true;
}
// Rafraîchit l'onglet Quêtes depuis afficher() SEULEMENT pour livraison/paiement
// (dépendent du sac/crédits ; pas de saisie ni d'animation à préserver).
function majQueteHubSiPertinent(){
  const a=queteActive(); if(!a || a._resolu) return;
  const e=etapeActive(); if(!e || !e.defi || !surSiteQuete()) return;
  if(e.defi.type==="livraison" || e.defi.type==="paiement") majQueteHub();
}
function rafraichirQuetes(){
  if(typeof majQueteHub==="function") majQueteHub();
  if(typeof afficher==="function") afficher();
}
