/* ===========================================================
   SYSTEME — Systèmes de fond : énergie (régénération), journal d'événements, expérience et niveaux.
   =========================================================== */

/* v1.11 — INFOBULLES AU TOUCHER (retour testeur : « les fenêtres qui s'ouvrent
   au survol des noms de compétences ne s'affichent pas »).
   Ces bulles n'existaient qu'en `:hover`, doublé d'un `:focus` — or taper un
   <span> ne donne pas le focus de façon fiable sur iOS. Sur téléphone et sur
   tablette, l'information était donc INATTEIGNABLE.
   Un tap pose `tip-on` sur l'élément ; un tap ailleurs referme tout. Le survol
   continue de marcher à la souris, sans changement. */
const TIP_SEL = ".comp-nom, .comp-b, .integrite-note, .ip-sig, .reg-note";   // v1.45b : palier du Registre
function _fermerTips(sauf){
  document.querySelectorAll(".tip-on").forEach(el=>{ if(el!==sauf) el.classList.remove("tip-on"); });
}
document.addEventListener("click", ev=>{
  const cible = ev.target && ev.target.closest ? ev.target.closest(TIP_SEL) : null;
  if(!cible){ _fermerTips(null); return; }
  const ouvert = cible.classList.contains("tip-on");
  _fermerTips(cible);
  cible.classList.toggle("tip-on", !ouvert);
}, true);

/* ---------- Énergie ---------- */
// Coût en % par action (se déplacer en vaisseau coûtera peu ; miner beaucoup).
const ACTION_COUT = { miner:12, explorer:10, combattre:8, reposer:0 };
/* v1.10 — RACINES : +0,5 %/h (soit +1 % toutes les 2 h) quand on se trouve dans
   le cercle de SA PROPRE faction. ⚠ BARÈME DUPLIQUÉ de `energie_serveur`
   (BACKEND_PLAN §6) : le serveur fait foi, ceci n'est que l'affichage entre
   deux synchros. Le drapeau vient de la RPC `cercle_actif`, lue à la connexion
   (un membre du gouvernement à 50+ suffit, quel que soit son poste). */
let _racinesActif = false;
async function chargerRacines(){
  if(typeof sb==="undefined" || !sb || !etat.faction) return;
  try{ const { data } = await sb.rpc("cercle_actif",{ p_faction:etat.faction, p_cercle:"racines" });
    _racinesActif = (data|0) >= 50;
  }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "systeme.js#racines"); }
}
function regenRacines(){
  return (_racinesActif && typeof villeActuelle==="function" && villeActuelle()===etat.faction) ? 0.5 : 0;
}
// Régénération : +10 %/heure. Recalculée en continu, y compris hors ligne.
function regenEnergie(){
  const now = Date.now();
  const heures = (now - etat.energieMaj) / 3600000;
  if (heures > 0) { etat.energie = Math.min(100, etat.energie + heures * (10 + aptRegenEnergie() + regenRacines())); etat.energieMaj = now; }
}
// Dépense l'énergie d'une action ; refuse (et prévient) si insuffisant.
function depenserEnergie(cout){
  if(typeof enPrison==="function" && enPrison()){ journal("Tu es en prison — impossible d'agir jusqu'à ta libération.","alerte"); return false; }
  regenEnergie();
  if (etat.energie < cout) { journal("Pas assez d'énergie. Attends (+10 %/h) ou monte de niveau.", "alerte"); return false; }
  etat.energie -= cout; return true;
}
/* ---------- Journal (persistant, catégorisé, rétention 2 j) ---------- */
const JOURNAL_CATS = [
  {id:"tout",nom:"Tout"}, {id:"systeme",nom:"Système"}, {id:"quete",nom:"Quêtes"},
  {id:"minage",nom:"Minage"}, {id:"agri",nom:"Agri./élevage"}, {id:"combat",nom:"Combats"},
  {id:"vol",nom:"Vols/hacks"}, {id:"eco",nom:"Économie"}, {id:"social",nom:"Social"},
  {id:"couple",nom:"Couple"},          // v1.36e : mariage, actions, réserve, divorce (couple.js + événements serveur)
  // v1.11 : deux onglets de plus — l'atelier et la faction encombraient « Système ».
  {id:"formation",nom:"Formation"}, {id:"faction",nom:"Faction"},
  {id:"poste",nom:"La Poste"},         // v0.69 : séparé du social — colis, envois, retours, refus
  /* v0.91 — déplacements : marche sur Silène, vols dans Triptolème, décollages,
     rentrées, remorquages. Ils noyaient « Système », qui doit rester le journal
     des choses qu'on n'a pas demandées. */
  {id:"voyage",nom:"Voyage"}
];
const JOURNAL_MAX = 300;
const JOURNAL_RETENTION = 2*86400000;         // 2 jours réels (indépendant de JOUR_MS)
// Purge = 100 % côté client : le journal vit dans etat.journal, donc dans profils.donnees.
// Un cron serveur serait inutile (la prochaine sauvegarde du client réécrit tout le JSON).
let _journalFiltre = "tout";
let _journalVoir = 80;   // v1.88c : nombre de lignes affichées (« Plus ancien » en ajoute 80)
let _journalStyleMonte = false;
/* ⚠ L'ORDRE FAIT TOUT : la première règle qui accroche gagne. Trois pièges déjà
   payés — « message » et « envoi » se ressemblent (Poste avant Social) ;
   « Comm envoyée à tous les Régents » contient « envoyée » (Faction avant
   Poste) ; « Demande d'ami envoyée » aussi (Social testé avant Poste pour ce
   cas précis). v1.11 : ajout de « formation » et « faction ». */
function _categoriser(t){
  const s=(t||"").toLowerCase();
  /* v2.47 — les lignes des consoles ([DEV], [DEV→admin], [STAFF], [ADMIN]) vont dans Système, AVANT tout
     le reste : « changement de faction DÉBLOQUÉ » partait dans Faction (retour de l'autrice). */
  if(/^\s*\[(dev|staff|admin)/.test(s)) return "systeme";
  // v1.56 — les histoires d'enfant (« a fait l'étape 1 de l'histoire d'Eva ») et les
  // lettres vont dans Couple, AVANT la règle des quêtes (« étape ») ; sans « (Couple > Famille) ».
  if(/l'histoire d|petite histoire|une lettre d/.test(s)) return "couple";
  if(/quête|quete|vieux sorn|glyphe|relais|étape|défi/.test(s)) return "quete";
  /* v3.18 — les APTITUDES vont toutes dans Système (retour de l'autrice : « Aptitude acquise : Intrusion »
     partait dans Vols/hacks à cause du mot « intrusion », une autre aptitude ailleurs). Avant les vols, la
     faction, le combat… ; après les quêtes (une quête qui parle d'aptitude reste une quête). */
  if(/\baptitudes?\b|r[ée]attribution/.test(s)) return "systeme";
  /* v1.36e — le couple, AVANT la faction (« rester dans ta faction » après un
     divorce) et le social. Les lignes écrites par couple.js portent déjà la
     catégorie ; cette règle range celles qui viennent du serveur. */
  if(/cambriol|soute de ton vaisseau/.test(s)) return "vol";   // v3.24 (v320) : le cambriolage (« réserve du couple » ne doit pas l'envoyer dans Couple) · v3.28 (v324) : la soute
  if(/mariage|mari[ée]s?\b|divorc|complicit|r[ée]serve commune|conjoint|veuf|veuve|ton foyer|b[ée]b[ée]|dit oui|enfant|adopt|tout-petit|adolescence|quitt[ée] la maison|la famille|couple > famille|chambre de|l'appeler|pr[ée]nom|cachette|tra[îi]ne des pieds|ration maison|pris soin de vous|installation du terrain de|sur vos vaisseaux|l'histoire d|petite histoire/.test(s)) return "couple";   // v1.37-39 : enfants
  /* v2.16 — les podiums du mois (serveur, catégorie « gain ») : Arène et Fléau → Combats ; tables de
     jeu → Économie (comme les autres messages du bar). Avant les vols : le Fléau parle d'un « voleur ». */
  if(/classement/.test(s) && /\bplace\b/.test(s)) return /tables de jeu/.test(s) ? "eco" : "combat";
  if(/du fl[ée]au|[ée]clat de lentille/.test(s)) return "combat";   // v2.16 : les objets du podium du Fléau (pique, éclat, pupille)
  // v1.48 — retour autrice : « Ordinateur de hacking bradé » allait dans Vols/hacks.
  if(/\bbrad[ée]|\bvendu\b|\bachet[ée]\b/.test(s) && /₡/.test(t||"")) return "eco";   // v2.31 : « economie » n'était pas un onglet (la ligne n'apparaissait que dans « Tout »)
  /* v1.36f — la traque et ses suites vont dans « Vols/hacks », AVANT la
     faction (« −5 réputation de faction ») : plaintes, primes, chasseurs,
     captures, séjours en prison qui en découlent. */
  if(/chasseur de primes|t'a retrouv|te retrouver|sur ta t[êe]te|plainte|mis[e]? [àa] prix|tu es en prison|\bprime|fait les poches|faire les poches|\bpoches\b|pirat[ée] ton compte/.test(s)) return "vol";   // v1.93t : « a tenté de te faire les poches » (allait dans Combats)
  // v1.11 — l'atelier : « Fabriqué : … », « +1 pt de formation », les paliers.
  if(/fabriqu|formation|atelier|pt de formation|point de formation|palier|apprenti|recette apprise/.test(s)) return "formation";
  // v1.11 — la faction : expéditions, gouvernement, Cercles, caisse, élections.
  if(/exp[ée]dition|r[ée]gent|r[ée]gence|gouvernement|architecte|strat[èe]ge|\bombre\b|caisse|cercle|mercenaire|[ée]lection|scrutin|candidat|fragment|faction|coffre de la r[ée]serve|d[ée]fense de la faction/.test(s)) return "faction";
  // v1.11 — les demandes d'ami passaient dans La Poste à cause de « envoyée ».
  if(/demande d'ami|\bami\b|amis\b|bloqu[ée]|d[ée]bloqu/.test(s)) return "social";
  if(/vol[ée]|volé|hack|pirat|dérob|prison|démasqu|sonde|siphonn|intrusion|discrétion|cambafre/.test(s)) return "vol";
  if(/combat|patrouille|protocole|vaincu|défaite|assaut|attaqu|blessé|riposte|évacuation/.test(s)) return "combat";
  if(/\bmin[ée]|minage|minerai|filon|extra|foreuse|for[ée]|gisement|foraouse/.test(s)) return "minage";   // v1.51 : \b — « terminé » n'est pas du minage
  // v1.11 : + arrosage et pose d'une bête (« Jeune Toisard placé »).
  /* v2.16 — début de mot exigé : « clas-SEME-nt » rangeait les podiums dans Agri. (retour de
     l'autrice) ; « se res-SERRE », « re-TRAITE » / « TRAITé », « une pique PLANTée devant chez toi »
     faisaient de même. */
  if(/récolt|\bplant[ée]|\bsem[ée]|arros|bio-dôme|biodome|\bserres?\b|animal|élevage|elevage|nourri|enclos|troupeau|\btraite\b|tonte|fourrage|cuprin|cuirasson|toisard|nourrin/.test(s)) return "agri";
  if(/vendu|achet[ée]|achat|brad[ée]|march[ée]|commission|crédit|₡|revend|boutique|permis/.test(s)) return "eco";
  if(/poste|colis|envoi|envoy[ée]|exp[ée]diteur|destinataire|paquet|courrier|contre-remboursement/.test(s)) return "poste";
  if(/message|annonce|\bmur\b/.test(s)) return "social";
  return "systeme";
}
/* v0.75 — le journal reste en texte : les emojis (🏪 📮 ⚔️…) juraient avec le
   reste de l'interface. Ce filet attrape aussi ceux qui viennent du SERVEUR
   (événements hors ligne) sans qu'il faille repasser du SQL. */
const _RE_EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{1F1E6}-\u{1F1FF}]/gu;
function sansEmoji(t){ return String(t).replace(_RE_EMOJI, "").replace(/\s{2,}/g, " ").trim(); }
/* ⚠ v0.94b — `quand` (optionnel) : l'heure RÉELLE du fait, pour les évènements
   serveur. Sans lui, le client horodatait à la LECTURE : tout ce qui s'était
   accumulé depuis la dernière synchro portait la même seconde, et se rangeait
   au-dessus d'actions pourtant postérieures. Un testeur a ainsi lu une évasion
   AVANT l'emprisonnement qui l'avait causée. */
/* v2.21c (K138) — EN CONTRÔLE, le journal ne garde pour le joueur que ce que le SERVEUR lui envoie
   (vols subis, missions, colis, effets de combat : `_journalServeur`, posé par _evenementsAppliquer et
   _effetsAppliquer). Tout le reste — « Systèmes en ligne. », ce que l'admin fait en son nom — est
   marqué `ctrl` : visible dans l'onglet de contrôle, RETIRÉ de la sauvegarde (_etatSansStocks).
   Le joueur n'en voit rien (K137). */
let _journalServeur = 0;
function _journalCtrl(){ return typeof NOVA_CONTROLE !== "undefined" && NOVA_CONTROLE && !_journalServeur; }
function journal(t, type="", cat=null, quand=null){
  if(!etat.journal) etat.journal=[];
  const d = (typeof quand==="number" && isFinite(quand)) ? quand : Date.now();
  t = sansEmoji(t);
  const ctrl = _journalCtrl();
  /* ⚠ Entrées identiques qui se suivent : on incrémente un compteur au lieu
     d'empiler. Acheter dix graines produisait dix lignes rigoureusement
     semblables, qui noyaient le reste du journal. */
  const der = etat.journal[0];
  if(der && der.t === t && der.type === type && !!der.ctrl === ctrl){   // v2.21c : jamais fondre une ligne du contrôle dans une ligne du joueur
    der.n = (der.n || 1) + 1; der.d = Math.max(der.d||0, d);
    majJournal(); _bulleOuEncart(t, type); return;
  }
  /* Le journal est trié du plus récent au plus ancien. Une entrée datée du
     passé ne peut donc PAS être simplement empilée en tête : on la glisse à sa
     place. ⚠ Sans ça, corriger l'heure aurait affiché la bonne date au mauvais
     endroit — plus trompeur encore que le bug d'origine. */
  /* v1.88c — retour de l'autrice : des lignes de quête tombaient dans « Système » ou
     « Agri./élevage » (« Ta lampe baisse… », un choix qui parle de la serre, « Un
     courant te happe… »). Les 74 appels des quêtes ne donnent pas de catégorie ; plutôt
     que de les reprendre un à un, tout texte écrit dans une quête est reconnu
     (_texteDeQuete, quetes.js) et rangé dans « Quêtes ». */
  if(cat && !JOURNAL_CATS.some(c => c.id === cat)) cat = (cat === "traque") ? "vol" : (cat === "economie") ? "eco" : null;   // v2.31 : jamais d'onglet fantôme
  const e = { t, type, cat: cat || ((typeof _texteDeQuete==="function" && _texteDeQuete(t)) ? "quete" : _categoriser(t)), d };
  if(ctrl) e.ctrl = true;
  let i = 0; while(i < etat.journal.length && (etat.journal[i].d||0) > d) i++;
  etat.journal.splice(i, 0, e);
  _purgerJournal();
  majJournal();
  _bulleOuEncart(t, type);  // retour immédiat : le journal seul passe inaperçu (v3.69 : ou dans l'encart en cours)
}

/* ===========================================================
   BULLES — retour visuel passager sur chaque entrée de journal.
   Beaucoup d'actions (miner, se déplacer, manquer d'énergie) n'avaient AUCUN
   retour à l'écran : le joueur cliquait sans rien voir et ne découvrait
   l'effet qu'en ouvrant son sac ou en lisant le journal. Comme les 418 appels
   à journal() couvrent déjà tous les cas, on s'y accroche une seule fois
   plutôt que d'instrumenter chaque action.
   ⚠ Trois garde-fous : 3 bulles visibles au maximum (cliquer cinquante fois
   sur la carte ne doit pas empiler cinquante bulles), les répétitions
   immédiates incrémentent un compteur « ×N » au lieu de s'ajouter, et
   l'animation se désactive si le système demande moins de mouvement.
   =========================================================== */
const BULLE_MS = 5000, BULLE_MAX = 3;   // v3.69 : 5 s (3,6 s avant : « on n'a pas le temps de lire »)
let _bulleDer = "", _bulleDerEl = null, _bulleDerN = 1;

function _bulleStyle(){
  if(document.querySelector("#bulles-style")) return;
  const st=document.createElement("style"); st.id="bulles-style";
  st.textContent = `
    #bulles{ position:fixed; right:14px; bottom:14px; z-index:9000;
      display:flex; flex-direction:column; gap:7px; align-items:flex-end;
      pointer-events:none; max-width:min(360px, calc(100vw - 28px)); }
    .bulle{ background:rgba(14,22,42,.96); border:1px solid var(--line,#24344d);
      border-left:3px solid var(--sourdine,#8b95a8); border-radius:10px 4px 10px 4px;
      color:var(--texte,#dfe8f2); font-size:13px; line-height:1.4; padding:9px 12px;
      box-shadow:0 6px 22px rgba(0,0,0,.5); animation:bulle-in .18s ease-out;
      pointer-events:auto; cursor:pointer; }
    .bulle:hover{ border-color:var(--orange,#ff8a3d); }
    .bulle::after{ content:"×"; float:right; margin-left:10px; color:var(--sourdine,#8b95a8); font-weight:700; }
    /* v3.38 (K335) — la barre suit la couleur du journal : bleu = nouvelle, rouge = ce qui tourne mal (avant : vert et
       orange ; une nouvelle bleue avait la même barre qu'un message reçu, vert depuis la v3.37). */
    .bulle.gain{ border-left-color:#5aa8e6; }
    .bulle.alerte{ border-left-color:#ff5257; }
    .bulle.poste{ border-left-color:#ffb060; }
    .bulle.bataille{ border-left-color:#b48cff; }   /* v3.35 (K331) */
    .bulle.message{ border-left-color:#8bd450; }   /* v3.37 (K334) */
    .bulle.annonce{ border-left-color:#ffb060; }   /* v3.37 (K333) */
    .bulle .bn{ font-family:"Space Mono",monospace; font-size:11px; color:var(--sourdine,#8b95a8); margin-left:6px; }
    .bulle.part{ animation:bulle-out .45s ease-in forwards; }
    /* v3.69 — l'ENCART DE RÉSULTAT : plus grand, avec les icônes, et il reste jusqu'au clic. */
    .bulle.encart{ position:relative; padding:10px 30px 11px 12px; font-size:13px; }
    .bulle.encart::after{ position:absolute; top:8px; right:11px; float:none; margin:0; }
    .bulle.encart .enc-titre{ display:block; font-family:"Space Mono",monospace; font-size:11px; letter-spacing:.06em;
      text-transform:uppercase; color:var(--orange,#ff8a3d); margin-bottom:4px; }
    .bulle.encart.alerte .enc-titre{ color:#ff7a7e; }
    .bulle.encart .enc-txt{ display:block; margin:2px 0; }
    .bulle.encart .enc-puces{ display:flex; flex-wrap:wrap; gap:5px; margin-top:7px; }
    .bulle.encart .enc-puce{ display:inline-flex; align-items:center; gap:5px; background:#15213a; border:1px solid #24344d;
      border-radius:7px; padding:3px 7px 3px 4px; font-size:12.5px; white-space:nowrap; }
    .bulle.encart .enc-puce.moins{ border-color:#5a2a32; background:#2a1620; color:#ffb3b6; }
    .bulle.encart .enc-ic{ width:26px; height:26px; display:inline-grid; place-items:center; }
    .bulle.encart .enc-ic img, .bulle.encart .enc-ic svg{ width:26px; height:26px; object-fit:contain; }
    .bulle.encart .enc-ic:empty{ display:none; }
    @keyframes bulle-in{ from{ opacity:0; transform:translateY(8px); } to{ opacity:1; transform:none; } }
    @keyframes bulle-out{ to{ opacity:0; transform:translateY(-6px); } }
    @media (max-width:560px){ #bulles{ left:14px; align-items:stretch; } }
    @media (prefers-reduced-motion: reduce){
      .bulle{ animation:none; } .bulle.part{ animation:none; opacity:0; }
    }
  `;
  document.head.appendChild(st);
}

function _bulle(t, type){
  if(!t) return;
  if(typeof document === "undefined" || !document.body) return;
  _bulleStyle();
  let z = document.querySelector("#bulles");
  if(!z){ z = document.createElement("div"); z.id = "bulles"; document.body.appendChild(z); }

  // Répétition immédiate : on incrémente au lieu d'empiler.
  if(t === _bulleDer && _bulleDerEl && z.contains(_bulleDerEl)){
    _bulleDerN++;
    let n = _bulleDerEl.querySelector(".bn");
    if(!n){ n = document.createElement("span"); n.className = "bn"; _bulleDerEl.appendChild(n); }
    n.textContent = "×" + _bulleDerN;
    clearTimeout(_bulleDerEl._t);
    _bulleDerEl._t = setTimeout(()=>_bulleFermer(_bulleDerEl), BULLE_MS);
    return;
  }

  const b = document.createElement("div");
  b.className = "bulle " + (type || "");
  b.textContent = t;
  b.title = "Cliquer pour fermer";
  // v0.66 : un clic la fait disparaître (elle masquait parfois un bouton).
  b.addEventListener("click", ()=>_bulleFermer(b, true));
  z.appendChild(b);
  _bulleDer = t; _bulleDerEl = b; _bulleDerN = 1;

  _bulleLimiter(z);
  b._t = setTimeout(()=>_bulleFermer(b), BULLE_MS);
}
/* v3.69 — au plus BULLE_MAX bulles ordinaires ET au plus ENCART_MAX encarts : un encart n'est jamais poussé dehors
   par des bulles ordinaires (avant, après une patrouille, trois lignes poussaient la plus importante dehors). */
const ENCART_MAX = 2;
const ENCART_MS = 10000;   // v3.70 : l'encart part seul au bout de 10 s (v3.69 : il restait jusqu'au clic — « on est obligé de les fermer à la main »)
function _bulleLimiter(z){
  const ord = [...z.children].filter(x => !x.classList.contains("encart") && !x.classList.contains("part"));
  while(ord.length > BULLE_MAX) _bulleFermer(ord.shift(), true);
  const enc = [...z.children].filter(x => x.classList.contains("encart"));
  while(enc.length > ENCART_MAX) _bulleFermer(enc.shift(), true);
}

/* ===========================================================
   v3.69 — ENCART DE RÉSULTAT (demande de l'autrice, 10/12 : « savoir ce que l'on vient de miner, ce qu'a donné
   notre choix face à une patrouille »). Pour les moments importants : un titre, la ou les phrases du journal,
   et des pastilles avec les icônes de ce qu'on gagne ou perd. Il survit au changement d'écran et part seul au bout
   de 10 s (v3.70 ; v3.69 : jusqu'au clic) ; un clic le ferme tout de suite.
   avecEncart(titre, extra, fn) : les lignes que fn() écrit au journal (fn est SYNCHRONE) ne font pas de bulle
   ordinaire : elles sont réunies dans un seul encart. Le journal, lui, ne change pas.
   extra = { objets:{id:n}, credits:n, xp:n, moins:["−12 santé", …], type:"gain"|"alerte" } (tout facultatif ; sans
   type : rouge si une des lignes est une alerte).
   =========================================================== */
let _encartCapture = null;

/* ===========================================================
   v3.81 — LE TEMPS MINIMUM DES PARTIES (anti-triche du serveur). Plusieurs mini-jeux s'ouvrent au serveur, qui
   n'accepte ensuite une victoire qu'après un temps minimum (sonde 2 s, piratage/espionnage/Sélénite/missions 3 s,
   vol 4 s, traque 15 s). Gagner PLUS VITE (un premier tir au but sur la sonde, une grille vite résolue) faisait
   compter la victoire pour rien : « La sonde se disloque. Le duel n'a pas été enregistré : ni crédit ni XP. »
   (retour de l'autrice, 14/12). Désormais le jeu note l'heure d'ouverture et, si besoin, ATTEND le reste du
   temps avant d'annoncer une victoire au serveur.
   =========================================================== */
const _engagements = {};
function noterEngagement(cle){ _engagements[cle] = Date.now(); }
async function patienterMin(cle, ms){
  const t = _engagements[cle]; if(!t) return 0;
  const reste = ms - (Date.now() - t);
  if(reste > 0) await new Promise(r => setTimeout(r, reste));
  return Math.max(0, reste);
}
function _bulleOuEncart(t, type){
  if(_encartCapture){ _encartCapture.push({ t, type }); return; }
  _bulle(t, type);
}
function avecEncart(titre, extra, fn){
  const cap = [], avant = _encartCapture; _encartCapture = cap;
  try{ fn(); } finally { _encartCapture = avant; }
  if(cap.length) encartResultat(titre, cap, extra);
  return cap.length;
}
function _encEchap(x){ return String(x == null ? "" : x).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
function encartResultat(titre, lignes, extra){
  if(typeof document === "undefined" || !document.body) return null;
  _bulleStyle();
  let z = document.querySelector("#bulles");
  if(!z){ z = document.createElement("div"); z.id = "bulles"; document.body.appendChild(z); }
  lignes = (lignes || []).filter(l => l && l.t);
  extra = extra || {};
  const type = extra.type || (lignes.some(l => l.type === "alerte") ? "alerte" : ((lignes[0] && lignes[0].type) || "gain"));
  const puces = [];
  for(const id in (extra.objets || {})){
    const n = extra.objets[id] | 0; if(n <= 0) continue;
    const it = (typeof item === "function") ? item(id) : null;
    let ic = "";
    puces.push(`<span class="enc-puce"><span class="enc-ic">${ic}</span>+${n} ${_encEchap(it ? it.nom : id)}</span>`);
  }
  if((extra.credits | 0) > 0) puces.push(`<span class="enc-puce"><span class="enc-ic"></span>+${extra.credits | 0} ₡</span>`);
  if((extra.xp | 0) > 0) puces.push(`<span class="enc-puce"><span class="enc-ic"></span>+${extra.xp | 0} XP</span>`);
  for(const m of (extra.moins || [])) if(m) puces.push(`<span class="enc-puce moins"><span class="enc-ic"></span>${_encEchap(m)}</span>`);
  const b = document.createElement("div");
  b.className = "bulle encart tenace " + type;
  b.title = "Toucher pour fermer (il part seul au bout de quelques secondes)";
  b.innerHTML = `<span class="enc-titre">${_encEchap(titre)}</span>`
    + lignes.map(l => `<span class="enc-txt">${_encEchap(l.t)}</span>`).join("")
    + (puces.length ? `<div class="enc-puces">${puces.join("")}</div>` : "");
  b.addEventListener("click", () => _bulleFermer(b, true));
  // v3.70 : il part seul au bout de ENCART_MS ; le temps s'arrête tant que la souris est dessus (pour finir de lire).
  const _depart = () => { clearTimeout(b._t); b._t = setTimeout(() => _bulleFermer(b), ENCART_MS); };
  b.addEventListener("mouseenter", () => clearTimeout(b._t));
  b.addEventListener("mouseleave", _depart);
  z.appendChild(b);
  _bulleLimiter(z);
  _depart();
  return b;
}

/* v0.66 — les bulles suivaient le joueur d'un écran à l'autre et se
   superposaient aux boutons. On vide la pile à chaque changement de vue. */
function fermerToutesBulles(){
  const z=document.querySelector("#bulles"); if(!z) return;
  [...z.children].forEach(b=>{ if(!b.classList.contains("tenace")) _bulleFermer(b, true); });
}
/* v1.00 — BULLE TENACE : la dernière bulle survit au changement de vue et
   reste plus longtemps. Sert à la sonde : la rencontre se résout en plein vol,
   puis l'arrivée change de vue et effaçait le récit avant qu'on le lise. */
const BULLE_TENACE_MS = 9000;
function bulleTenace(){
  const b=_bulleDerEl; if(!b || !b.parentNode) return;
  b.classList.add("tenace"); clearTimeout(b._t); b._t=setTimeout(()=>_bulleFermer(b), BULLE_TENACE_MS);
}
function _bulleFermer(b, tout_de_suite){
  if(!b || !b.parentNode) return;
  clearTimeout(b._t);
  if(b === _bulleDerEl){ _bulleDerEl = null; _bulleDer = ""; }
  if(tout_de_suite){ b.remove(); return; }
  b.classList.add("part");
  setTimeout(()=>{ if(b.parentNode) b.remove(); }, 450);
}
function _purgerJournal(){
  /* v2.31 — deux catégories FANTÔMES (aucun onglet ne les montrait, seulement « Tout ») : « economie »
     (le tri des objets bradés, v1.48) et « traque » (les messages de traque.js). Les lignes déjà dans le
     journal retrouvent leur onglet. Toute catégorie inconnue tombe désormais dans « Système ». */
  for(const e of (etat.journal || [])){
    if(!e) continue;
    if(e.cat === "economie") e.cat = "eco";
    else if(e.cat === "traque") e.cat = "vol";
    else if(e.cat && !JOURNAL_CATS.some(c => c.id === e.cat)) e.cat = "systeme";
  }
  if(!etat.journal) return;
  const min=Date.now()-JOURNAL_RETENTION;
  etat.journal = etat.journal.filter(e=>e && e.d>=min);
  // v2.21c : en contrôle, pas de coupe au nombre — les lignes du contrôle (retirées à la sauvegarde) ne
  // doivent pas pousser dehors les anciennes lignes du joueur.
  if(etat.journal.length>JOURNAL_MAX && !(typeof NOVA_CONTROLE !== "undefined" && NOVA_CONTROLE)) etat.journal.length=JOURNAL_MAX;
}
function _catNom(id){ const c=JOURNAL_CATS.find(x=>x.id===id); return c?c.nom:id; }
/* v1.89c — les textes de quête portent parfois <i>…</i> ou <b>…</b> (un titre, une
   citation) : on les rend, et seulement eux ; tout autre balise reste du texte. */
function _echapJ(t){ return (t||"").replace(/</g,"&lt;").replace(/&lt;(\/?)(i|b)>/g, "<$1$2>"); }
function _journalStyle(){
  if(_journalStyleMonte) return; _journalStyleMonte=true;
  const st=document.createElement("style");
  st.textContent=`
    .journal-filtres{ display:flex; flex-wrap:wrap; gap:4px; margin-bottom:8px; }
    .jf-b{ font-size:11px; padding:2px 8px; border-radius:8px 3px 8px 3px; background:rgba(16,40,37,.7); color:var(--sourdine); border:1px solid var(--line); cursor:pointer; }
    .jf-b.actif{ color:var(--orange-hi,#ffb060); border-color:var(--orange,#ff8a3d); }
    #journal{ max-height:340px; overflow:auto; }
    .j-n{ font-family:"Space Mono",monospace; font-size:10px; font-weight:700; color:var(--orange-hi,#ffb060); }
    /* v0.94b : l'heure de chaque entrée. Discrète, largeur fixe pour que les
       lignes restent alignées, et invisible à la copie ? non : elle part avec
       le texte, c'est justement ce qu'on veut pour les rapports de bug. */
    .j-h{ font-family:"Space Mono",monospace; font-size:9px; color:var(--sourdine); margin-right:6px; opacity:.75; }
    .j-cat{ display:inline-block; font-size:9px; font-weight:700; padding:1px 5px; border-radius:5px; margin-right:6px; vertical-align:middle; text-transform:uppercase; letter-spacing:.4px; }
    .j-systeme{ background:#3a4a5a; color:#cdd8e6; } .j-quete{ background:#6b53d6; color:#fff; }
    .j-minage{ background:#8a6a3a; color:#ffe1b0; } .j-agri{ background:#3f7a42; color:#dfffcf; }
    .j-combat{ background:#9c3d3d; color:#ffd6d6; } .j-vol{ background:#7a3a7a; color:#ffd6ff; }
    .j-eco{ background:#2f6f6f; color:#d6ffff; } .j-social{ background:#3a5aa0; color:#d6e4ff; }
    .j-voyage{ background:#2f5a7a; color:#cfe8ff; }
    /* v1.16 — TROIS ÉTIQUETTES N'AVAIENT AUCUNE COULEUR : « La Poste » existait
       depuis la v0.69, « Formation » et « Faction » depuis la v1.11. Sans règle,
       elles s'affichaient nues, et on croyait à un défaut d'affichage. */
    .j-poste{ background:#7a4a2f; color:#ffd9bd; }
    .j-formation{ background:#4a5f2f; color:#e6ffc9; }
    .j-faction{ background:#6a4a8a; color:#ecd9ff; }
    .j-couple{ background:#8a3a5e; color:#ffd6e8; }   /* v1.36e */
    .msg.poste{ font-weight:700; color:var(--orange-hi,#ffb060); text-shadow:0 0 8px rgba(255,138,61,.55); }
    /* v3.37 (K333, K334) — « poste » servait à tout ce qui n'était ni combat ni économie. Désormais : « annonce » (jaune
       brillant) = un événement apparaît (débris, mission) ; « message » (vert, gras, sans brillance) = quelqu'un s'adresse
       à toi. « poste » reste pour les lignes déjà au journal. */
    .msg.annonce{ font-weight:700; color:var(--orange-hi,#ffb060); text-shadow:0 0 8px rgba(255,138,61,.55); }
    .msg.message{ font-weight:700; color:var(--vert,#8bd450); }
  `;
  document.head.appendChild(st);
}
/* v0.94b — L'HEURE DE CHAQUE ENTRÉE. Elle existait dans les données (`e.d`)
   mais n'était affichée nulle part : impossible de situer un évènement, et
   impossible pour un testeur de rapporter un enchaînement.
   Aujourd'hui → « 00:54 ». Un autre jour → « 19/09 00:54 », parce que le
   journal garde plusieurs jours et qu'une heure seule y serait trompeuse. */
function _heureJ(d){
  if(!d) return "";
  const t = new Date(d), n = new Date();
  const hh = String(t.getHours()).padStart(2,"0") + ":" + String(t.getMinutes()).padStart(2,"0");
  const memeJour = t.getDate()===n.getDate() && t.getMonth()===n.getMonth() && t.getFullYear()===n.getFullYear();
  return memeJour ? hh : `${String(t.getDate()).padStart(2,"0")}/${String(t.getMonth()+1).padStart(2,"0")} ${hh}`;
}
/* v1.00 — COPIER LE JOURNAL. L'affichage inversait l'ordre (column-reverse :
   le plus récent en bas) mais la copie suivait l'ordre du DOM : un testeur
   collait son journal à l'envers sur son mur. On recompose le texte ligne par ligne.
   v2.00 — retour de l'autrice : la copie emportait la ligne SOUS la sélection. Avec
   column-reverse, le navigateur fait correspondre mal l'écran et le DOM ; le journal
   est désormais écrit dans l'ordre de l'écran (le plus ancien en haut) et défile en
   bas tout seul. La copie ne garde que les lignes dont du texte est sélectionné. */
function _journalCopie(ev){
  const z=ev.currentTarget, sel=window.getSelection && window.getSelection(); if(!sel || sel.isCollapsed) return;
  /* v2.00 — retour de l'autrice : la copie emportait aussi la ligne SOUS la sélection.
     `containsNode(m, true)` compte une ligne que la sélection ne fait que toucher (son
     bord, à 0 caractère). On ne garde que les lignes dont une partie du TEXTE est
     réellement sélectionnée. */
  const touchees=[...z.querySelectorAll(".msg")].filter(m=>sel.containsNode(m, true));
  const lignes=touchees.filter(m=>_journalLigneSelectionnee(sel, m));
  if(touchees.length < 2 || !lignes.length || !ev.clipboardData) return;   // une seule ligne : la copie normale convient
  const txt=lignes.map(m=>[...m.childNodes].map(n=>(n.textContent||"").trim()).filter(Boolean).join(" ")).join("\n");
  ev.clipboardData.setData("text/plain", txt); ev.preventDefault();
}
function _journalLigneSelectionnee(sel, m){
  for(let i = 0; i < sel.rangeCount; i++){
    const r = sel.getRangeAt(i), x = document.createRange(); x.selectNodeContents(m);
    if(r.compareBoundaryPoints(Range.END_TO_START, x) >= 0) continue;     // la sélection finit avant la ligne
    if(r.compareBoundaryPoints(Range.START_TO_END, x) <= 0) continue;     // …ou commence après
    if(r.compareBoundaryPoints(Range.START_TO_START, x) > 0) x.setStart(r.startContainer, r.startOffset);
    if(r.compareBoundaryPoints(Range.END_TO_END, x) < 0) x.setEnd(r.endContainer, r.endOffset);
    if(x.toString().trim()) return true;
  }
  return false;
}
function majJournal(){
  const z=document.querySelector("#journal"); if(!z) return;
  if(!z.dataset.copie){ z.dataset.copie="1"; z.addEventListener("copy", _journalCopie); }
  _journalStyle();
  if(!etat.journal) etat.journal=[];
  _purgerJournal();
  const sig=_journalFiltre+"|"+etat.journal.length+"|"+(etat.journal[0]?etat.journal[0].d:0);
  if(z.dataset.jsig===sig) return;
  z.dataset.jsig=sig;
  const bar=document.querySelector("#journal-filtres");
  if(bar){
    bar.innerHTML=JOURNAL_CATS.map(c=>`<button class="jf-b${_journalFiltre===c.id?" actif":""}" data-jf="${c.id}">${c.nom}</button>`).join("");
    bar.querySelectorAll("[data-jf]").forEach(b=>b.addEventListener("click",()=>{ _journalFiltre=b.dataset.jf; _journalVoir=80; z.dataset.jsig=""; majJournal(); }));
  }
  /* v1.88c — on n'affichait que les 80 premières entrées, le reste semblait perdu.
     Tout ce qui est gardé (2 jours, 300 entrées) se consulte désormais : « Plus
     ancien » ajoute 80 lignes à la fois. */
  const tout=etat.journal.filter(e=>_journalFiltre==="tout"||e.cat===_journalFiltre);
  const list=tout.slice(0, _journalVoir).reverse();   // v2.00 : le plus ancien en haut, comme à l'écran
  const _basAvant = z.scrollHeight - z.scrollTop - z.clientHeight;   // distance au bas, avant de redessiner
  const _enBas = !z.dataset.vu || _basAvant < 40;
  z.innerHTML = list.length
    ? (tout.length > list.length ? `<p style="text-align:center;margin:6px 0"><button class="mini" id="journal-plus">Plus ancien (${tout.length - list.length})</button></p>` : "")
      + list.map(e=>`<div class="msg ${e.type||""}"><span class="j-h">${_heureJ(e.d)}</span><span class="j-cat j-${e.cat||"systeme"}">${_catNom(e.cat)}</span>${e.n>1?`<span class="j-n">${e.n}×</span> `:""}${_echapJ(e.t)}</div>`).join("")
    : `<p class="vide" style="margin:6px 0">Aucune entrée${_journalFiltre!=="tout"?" dans cette catégorie":""}.</p>`;
  /* v2.00 — on reste en bas (le plus récent) si on y était ; sinon on garde la même
     distance au bas (une ligne qui arrive ne fait pas sauter ce qu'on lisait). */
  z.dataset.vu = "1";
  z.scrollTop = _enBas ? z.scrollHeight : Math.max(0, z.scrollHeight - z.clientHeight - _basAvant);
  const bp=z.querySelector("#journal-plus"); if(bp) bp.addEventListener("click",()=>{ _journalVoir+=80; z.dataset.jsig=""; majJournal(); });
}

/* ---------- Niveaux ---------- */
/* ⚠⚠ v0.94 — L'XP EST UNE DONNÉE SERVEUR. AVANT : `etat.xp` et `etat.niveau`
   vivaient dans `donnees`, et `consommer_effets()` — une lecture DESTRUCTRICE —
   déposait l'XP d'un duel dans cette mémoire-là sans que rien ne la sauvegarde.
   Un onglet fermé ou un conflit de révision, et le niveau redescendait : un
   testeur est repassé de 9 à 8 avec `profils.niveau = 9` en base.
   MAINTENANT : `profils.xp` porte le TOTAL CUMULÉ et fait foi. Le niveau et
   l'XP dans le niveau se CALCULENT à partir de lui.
   ⚠ Le barème reste ici, côté client : le serveur ne range qu'un entier.
   ⚠ `xp`, `niveau` et `xpTotal` sont dans CLES_SERVEUR : plus jamais persistés
     dans `donnees`. Ce sont des valeurs dérivées, pas un état à garder. */
/* v1.74b — XP à gagner DANS le niveau n pour passer au suivant, tirée de la
   VRAIE courbe (xpCumulPour). L'ancien « 20·n » n'est juste que jusqu'au
   niveau 19 : au-delà, la cubique de la v1.33 s'étire (niv 20 → 21 : 610, pas
   400), et l'en-tête affichait « XP 558/400 » sans monter de niveau. */
function seuilXp(n){ return xpCumulPour((n|0) + 1) - xpCumulPour(n|0); }
// Total cumulé nécessaire pour ATTEINDRE le niveau n : somme(20k, k=1..n-1).
/* v1.33 — COURBE D'XP : la plus exigeante de l'ancienne (10·n·(n−1)) et d'une
   cubique (n²·(n−1)/2). Les deux se croisent EXACTEMENT au niveau 20 (3 800 XP) :
   début de partie inchangé, le haut s'étire (niv 40 : 31 200 XP au lieu de 15 600).
   n·(n−1) est toujours pair : la cubique tombe juste, pas d'arrondi.
   ⚠ Le serveur ne la connaît pas (niveau_monter croit le niveau annoncé) :
     à dupliquer le jour où il vérifiera l'XP (chantier anti-triche). */
function xpCumulPour(n){ return Math.max(10*n*(n-1), n*n*(n-1)/2); }
/* v2.50 (K178) — NIVEAU MAXIMUM : 80 (252 800 XP), demande de l'autrice : une borne sûre si le jeu
   n'est pas mis à jour à temps. L'XP continue de s'additionner en base (profils.xp), mais le niveau
   s'arrête là : plus de points de compétence ni d'énergie offerte au-delà. Le serveur ne la connaît
   pas (niveau_monter croit le niveau annoncé ; la console monte au plus au niveau 60). */
const NIVEAU_MAX = 80;

/* v1.33 — NIVEAU REQUIS POUR UTILISER UN OBJET (fixé à la main par l'autrice).
   Absent = sans condition. On peut tout faire d'un objet trop fort (posséder,
   acheter, vendre, donner, ranger, trouver) SAUF l'utiliser : équiper, poser au
   hangar, équiper comme vaisseau.
   ⚠ Barème DUPLIQUÉ : table `niveaux_objets` (v133_niveaux.sql) — le serveur
     ignore le bonus d'un objet trop fort (forces) et refuse de l'équiper (ranger). */
/* v3.92 (v352, K400) — relevés (l'autrice : niveau 17 en 14 jours, et les paliers trop serrés pour un équipement qui dure
   30 jours) : cinétique 5 → 10, armures légères 7 → 14, lame à plasma et ordinateur 10 → 22, pistolet à plasma 15 → 26,
   armures lourdes 25 → 28, fusil à ions 20 → 30, lame à singularité 32 → 36. ⚠ Même table au serveur (niveaux_objets). */
const NIVEAUX_OBJETS = {
  fab_pistolet_cinetique:10,
  fab_casque_leger:14, fab_plastron_leger:14, fab_jambieres_legeres:14,
  fab_lame_a_plasma:22, fab_ordinateur_de_hacking:22,
  fab_pistolet_a_plasma:26,
  fab_fusil_a_ions:30,
  fab_drone_de_recolte:22, fab_drone_d_elevage:22, fab_drone_recuperateur:22,
  fab_casque_lourd:28, fab_plastron_lourd:28, fab_jambieres_lourdes:28,
  fab_lame_a_singularite:36,
  fab_implant_de_force:33, fab_implant_d_agilite:33,
  fab_drone_de_combat:34,
  fab_implant_maitre:38,
  fab_canon_a_singularite:40,
  fab_navette_legere:5, fab_vaisseau_cargo:20, fab_vaisseau_maitre:35
};
function niveauRequis(id){ return NIVEAUX_OBJETS[id] || 0; }
function niveauJoueur(){ return (typeof etat !== "undefined" && etat && etat.niveau) ? etat.niveau|0 : 1; }
/* v3.92 (v352, K400) — ce que le joueur PORTAIT le 23/12/2026 sous l'ancien niveau requis continue de compter 30 jours
   (le serveur : niveaux_acquis, lu par niveau_ok). Le jeu le lit au chargement (niveaux_acquis_lire). */
let NIVEAUX_ACQUIS = {};   // id → date de fin (ms)
async function chargerNiveauxAcquis(){
  if(typeof sb === "undefined" || !sb) return;
  try{
    const { data, error } = await sb.rpc("niveaux_acquis_lire", {});
    if(error || !Array.isArray(data)) return;
    const m = {}; data.forEach(x => { if(x && x.item) m[x.item] = new Date(x.jusqu_au).getTime(); });
    NIVEAUX_ACQUIS = m;
  }catch(e){}
}
function niveauAcquis(id){ const t = NIVEAUX_ACQUIS[id]; return !!t && t > Date.now(); }
function niveauSuffisant(id){ return niveauJoueur() >= niveauRequis(id) || niveauAcquis(id); }
/* Refuse (avec message) si le niveau manque. Renvoie true si l'on peut utiliser. */
function verifierNiveau(id){
  if(niveauSuffisant(id)) return true;
  journal(`Niveau ${niveauRequis(id)} requis (tu es niveau ${niveauJoueur()}).`, "alerte");
  return false;
}
/* Mention à afficher partout où l'objet apparaît ("" si sans condition).
   Rouge si le joueur n'a pas encore le niveau. */
function mentionNiveauHtml(id){
  const n = niveauRequis(id); if(!n) return "";
  if(niveauJoueur() < n && niveauAcquis(id)){
    const d = new Date(NIVEAUX_ACQUIS[id]);
    return `<span class="mention-niveau">Utilisable dès le niveau ${n} — le tien compte encore jusqu'au ${String(d.getDate()).padStart(2,"0")}/${String(d.getMonth()+1).padStart(2,"0")}</span>`;
  }
  const ok = niveauSuffisant(id);
  return `<span class="mention-niveau${ok ? "" : " manque"}">Utilisable dès le niveau ${n}</span>`;
}
function niveauDeXp(total){
  let n = 1;
  while(n < NIVEAU_MAX && (total|0) >= xpCumulPour(n+1)) n++;   // v2.50 (K178) : 999 → NIVEAU_MAX
  return n;
}
function xpDansNiveau(total){ return (total|0) - xpCumulPour(niveauDeXp(total)); }

/* Recalcule niveau et XP affichée depuis le total serveur, et crédite les
   points de compétence des niveaux pas encore crédités.
   ⚠ `niveauCredite` est le registre des points DÉJÀ donnés. Il reste dans
     `donnees`, avec les compétences qu'il finance : si `donnees` revient en
     arrière, les points reviennent avec, et sont re-crédités ici. Les deux
     restent cohérents, c'est tout l'intérêt de ne pas le mettre au serveur. */
function majNiveauDepuisXp(){
  if(typeof etat.xpTotal !== "number") return false;   // colonne pas encore lue
  /* ⚠⚠ v0.94b — LE REPLI NE DOIT PAS S'APPUYER SUR `etat.niveau`. C'était le
     bug : `niveau` venant d'être retiré de CLES_SERVEUR, il disparaît de
     `donnees` à la PREMIÈRE sauvegarde. Au chargement SUIVANT, `hydraterEtat`
     repart du défaut de `nouvelEtat()` — niveau 1 — et le registre croyait
     qu'aucun point n'avait jamais été distribué : huit montées de niveau
     rejouées d'un coup, +24 points offerts. En l'absence de registre, la seule
     hypothèse sûre est que TOUT EST DÉJÀ CRÉDITÉ : on ne redonne rien pour le
     passé, on ne crédite que ce qui monte à partir de maintenant.
     ⚠ Ne jamais remplacer ce repli par une valeur tirée de `donnees` : c'est
       précisément ce qui n'y est plus. */
  if(typeof etat.niveauCredite !== "number") etat.niveauCredite = niveauDeXp(etat.xpTotal);
  const n = niveauDeXp(etat.xpTotal);
  etat.niveau = n;
  etat.xp     = xpDansNiveau(etat.xpTotal);
  let monte = false;
  while(etat.niveauCredite < n){
    etat.niveauCredite++;
    etat.pointsCompetence += PTS_PAR_NIVEAU;
    monte = true;
    journal(`Niveau ${etat.niveauCredite} atteint ! +${PTS_PAR_NIVEAU} points, énergie pleine.`,"gain");
  }
  if(monte){ _monterNiveauServeur(n); if(typeof sauvegarder==="function") sauvegarder(); }
  return monte;
}

/* Reste SYNCHRONE : une quinzaine d'appelants, aucun n'attend.
   ⚠ v2.93 (v295, K267) — avec le serveur, le gain n'est PLUS ajouté ici d'avance : `xp_gagner` le plafonne
   (30 par appel, 500 par jour de jeu, pour ce que le jeu annonce encore : patrouilles, combats de quête, vol,
   espionnage, piratage) et on adopte le total qu'il renvoie. La montée de niveau (niveau_monter, qui calcule
   désormais le niveau d'après l'XP du serveur) part donc APRÈS l'écriture de l'XP, jamais avant. Les autres
   activités (terrain, Gravier, Sélénite, sondes) reçoivent leur XP du serveur dans leur propre réponse. */
function gagnerXp(n){
  if(!(n > 0)) return;
  if(typeof SERVEUR_DISPO !== "undefined" && SERVEUR_DISPO){ _pousserXpServeur(n); return; }
  etat.xpTotal = (etat.xpTotal || 0) + n;   // hors ligne (démo, tests) : comme avant
  majNiveauDepuisXp();
}

/* ⚠ L'INCRÉMENT SE FAIT EN BASE (`xp = xp + n`), pas « je lis, j'ajoute,
   j'écris » : deux onglets qui gagnent de l'XP en même temps doivent compter
   tous les deux. On adopte ensuite le total renvoyé, qui fait foi. */
async function _pousserXpServeur(n){
  if(typeof SERVEUR_DISPO === "undefined" || !SERVEUR_DISPO) return;
  try{
    const { data, error } = await sb.rpc("xp_gagner", { p_n: n|0 });
    if(error){ if(typeof _catchLog==="function") _catchLog(error, "systeme.js#xp"); return; }
    if(data && data.ok && typeof data.xp === "number") adopterXpTotal(data.xp);
    /* v2.93 (v295, K267) — plafond du jour atteint (500 XP pour ce que le jeu annonce) : on le dit, une fois par jour. */
    if(data && data.ok && data.accorde === 0 && typeof jourDeJeu === "function" && etat.xpPlafondDit !== jourDeJeu()){
      etat.xpPlafondDit = jourDeJeu();
      journal("Tu as atteint aujourd'hui le plafond d'expérience des combats et des coups de main (500 XP). Le reste comptera demain.", "alerte");
    }
  }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "systeme.js#xp2"); }
}

/* Le serveur annonce un total : on le prend tel quel, SANS rien ajouter.
   ⚠ Utilisée par `consommer_effets`, qui a DÉJÀ crédité l'XP en base. Y
     appeler `gagnerXp()` la compterait deux fois. */
function adopterXpTotal(total){
  if(typeof total !== "number") return;
  etat.xpTotal = total;
  majNiveauDepuisXp();
  if(typeof afficher==="function") afficher();
}

async function _monterNiveauServeur(niveau){
  if(typeof SERVEUR_DISPO === "undefined" || !SERVEUR_DISPO) return;
  try{
    const { data, error } = await sb.rpc("niveau_monter", { p_niveau: niveau|0 });
    if(error){ if(typeof _catchLog==="function") _catchLog(error, "systeme.js#niveau"); return; }
    if(!data || !data.ok){
      console.warn("[niveau_monter]", (data && data.err) || "réponse inattendue", "— niveau client", niveau);
      return;
    }
    etat.energie = data.energie; etat.energieMaj = Date.now();
    if(typeof afficher==="function") afficher();
  }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "systeme.js#niveau2"); }
}

