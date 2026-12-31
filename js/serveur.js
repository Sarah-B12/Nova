/* ===========================================================
   _catchLog — trace les erreurs qu'on choisit d'ignorer.

   Trois bugs de la Phase 4 ont été masqués des heures durant par des
   `catch(e){ if(typeof _catchLog==="function") _catchLog(e, "serveur.js#1"); }` vides : la conversion de date qui faisait échouer TOUTE
   péremption, les gains de Cercle refusés par le trigger de sécurité, et les
   cadeaux dev qui n'atteignaient pas le serveur. Le comportement ne change
   pas — on continue de poursuivre —, mais plus rien ne disparaît en silence.

   Pour tout voir dans la console : filtre sur « [ignoré] ».
   =========================================================== */
function _catchLog(e, ou){
  try{ console.warn("[ignoré]", ou || "?", "→", (e && (e.message || e.error_description)) || e); }catch(_){ if(typeof _catchLog==="function") _catchLog(_, "serveur.js#2"); }
}

/* ⚠ v1.17 — JOURNAL DE SYNCHRONISATION (instrumentation des bugs 1 et 3).
   Chaque événement de synchro (chargement, conflit, reprise, lecture périmée,
   équipement réaligné) est gardé dans localStorage (`nova_diag`, 80 derniers) —
   lisible en F12 par `novaDiag()`. Les événements RARES et graves (`envoyer`)
   partent aussi dans la table `diag_sync` (SQL v117), pour les voir sans le
   téléphone du testeur. Un échec d'envoi est muet : c'est un journal, pas une
   fonction du jeu. */
function _diagSync(type, detail, envoyer){
  let e;
  try{ e = { t:Date.now(), type, sid:(typeof _SID!=="undefined"?_SID:null),
              rev:(typeof _rev!=="undefined"?_rev:null), majSync:(typeof _majSync!=="undefined"?_majSync:null),
              quete:(typeof etat!=="undefined" && etat && etat.quetes && etat.quetes.active) ? (etat.quetes.active.id+"/"+etat.quetes.active.etape) : null,
              visible:(typeof document!=="undefined") ? !document.hidden : null,
              ageMin:(typeof performance!=="undefined") ? Math.round(performance.now()/60000) : null,
              detail: detail || null }; }catch(_){ e = { t:Date.now(), type, detail: detail || null }; }
  try{ const l = JSON.parse(localStorage.getItem("nova_diag")||"[]"); l.push(e); while(l.length > 80) l.shift(); localStorage.setItem("nova_diag", JSON.stringify(l)); }catch(_){}
  if(envoyer && typeof sb!=="undefined" && sb){
    (async ()=>{ try{
      const { data } = await sb.auth.getSession(); const uid = data && data.session && data.session.user.id; if(!uid) return;
      await sb.from("diag_sync").insert({ profil_id:uid, source:"client", type, detail:e });
    }catch(_){} })();
  }
}
// F12 : novaDiag() affiche le journal de synchro de ce navigateur.
function novaDiag(){ try{ const l = JSON.parse(localStorage.getItem("nova_diag")||"[]"); console.table(l.map(e=>({ quand:new Date(e.t).toLocaleString(), type:e.type, rev:e.rev, majSync:e.majSync, quete:e.quete, sid:e.sid, visible:e.visible, ageMin:e.ageMin, detail:JSON.stringify(e.detail) }))); return l.length; }catch(e){ return 0; } }

/* ===========================================================
   SERVEUR — Connexion Supabase (Phase 1 : comptes + sauvegarde serveur).
   La clé « anon » est PUBLIQUE (prévue pour le navigateur) — c'est la RLS qui protège.
   Repli automatique en mode local si la librairie/le serveur est indisponible.
   =========================================================== */
const SB_URL = "https://htwrtainoqmjaxolpmif.supabase.co";
const SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh0d3J0YWlub3FtamF4b2xwbWlmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODgxMTc0ODksImV4cCI6MjEwMzY5MzQ4OX0.tDnZVbFMAU7GajR8x56wL4UtTtEjlxRP65CyV_GFgCs";

/* v2.20 — LE MODE CONTRÔLE (K136) : un onglet ouvert avec ?controle=1 joue AU NOM d'un autre
   joueur. ⚠ Sa connexion vit dans le sessionStorage DE CET ONGLET (clé à part) : la session de
   l'admin, dans ses autres onglets, n'est jamais touchée — et celle-ci meurt avec l'onglet. */
const NOVA_CONTROLE = (function(){ try{ return new URLSearchParams(location.search).has("controle"); }catch(e){ return false; } })();
/* v3.14 (K286) — LES LIENS DES E-MAILS. Un lien de confirmation, de mot de passe oublié ou de changement
   d'adresse ramène ici avec, derrière le #, ce qui s'est passé : type=signup | recovery | email_change,
   un message (premier des deux clics d'un changement d'adresse) ou une erreur (lien expiré, déjà servi).
   ⚠ supabase-js lit ce # et l'EFFACE dès la création du client : on le relève donc AVANT, ici.
   Lu par bootstrap.js et navigation.js (_annoncerLien, ouvrirNouveauMdp). */
const NOVA_LIEN = (function(){
  const vide = { type:null, message:null, erreur:null };
  try{
    const h = new URLSearchParams((location.hash || "").replace(/^#/, ""));
    const q = new URLSearchParams(location.search || "");
    return { type: h.get("type") || null, message: h.get("message") || null,
             erreur: h.get("error_code") || h.get("error") || q.get("error_code") || q.get("error") || null };
  }catch(e){ return vide; }
})();
let _lienRecuperation = false;    // v3.14 : posé par l'événement PASSWORD_RECOVERY (filet si le # a échappé à NOVA_LIEN)
/* Adresse où les liens des e-mails ramènent : la page du jeu elle-même (doit figurer dans les
   « Redirect URLs » de Supabase : https://nova-epic.pages.dev/**). */
function _urlRetour(){ return location.origin + location.pathname; }
const sb =(typeof supabase !== "undefined" && supabase.createClient)
  ? (NOVA_CONTROLE
      ? supabase.createClient(SB_URL, SB_KEY, { auth:{ storage:window.sessionStorage, storageKey:"nova-controle-auth", persistSession:true, autoRefreshToken:true, detectSessionInUrl:false } })
      : supabase.createClient(SB_URL, SB_KEY))
  : null;
const SERVEUR_DISPO = !!sb;
/* v3.59 — LE JOURNAL DES ERREURS DU SERVEUR. Quand une fonction du serveur plantait (colonne disparue, fonction
   introuvable, droit retiré…), le joueur lisait au mieux « le serveur ne répond pas », et l'erreur ne vivait que
   dans SA console (F12) : personne d'autre ne la voyait. Chaque vraie erreur est maintenant notée dans `diag_sync`
   (type `rpc_erreur` ; la table et son anti-inondation existent depuis v117 : 200 lignes par joueur et par 24 h),
   lisible par `lecture_erreurs.sql`. Ne sont PAS notés : les refus normaux du jeu (ils reviennent en réponse,
   `{ok:false, err}`, pas en erreur), les coupures de réseau, la session expirée. Jamais les valeurs envoyées
   (seulement leurs noms). Une seule ligne par fonction et par erreur dans une même page, 20 au plus.
   ⚠ `sb.rpc()` rend un objet PARESSEUX (voir voler.js, v0.94) : la requête part à CHAQUE appel de `then`. On ne
   l'appelle donc pas nous-mêmes : on remplace le `then` de CET objet, qui passe le résultat au journal puis à
   l'appelant — la requête part une fois, quand l'appelant attend la réponse, comme avant. */
const _rpcErrVues = new Set();
function _rpcErreurAnoter(err){
  if(!err) return false;
  const code = String(err.code || ""), msg = String(err.message || "");
  if(code === "PGRST202" || code === "PGRST203") return true;              // fonction introuvable, ou deux du même nom
  if(!/^[0-9A-Z]{5}$/.test(code) || code.startsWith("PGRST")) return false;   // réseau, session, PostgREST : pas un bug du serveur
  if(code === "57014" || /JWT|jwt expired/.test(msg)) return false;       // délai dépassé, jeton expiré
  return true;                                                             // une erreur SQL (42501, 42703, 42883, P0001…)
}
function _rpcErreurNoter(nom, args, err){
  try{
    if(!_rpcErreurAnoter(err)) return;
    const cle = nom + "|" + err.code + "|" + String(err.message || "").slice(0, 80);
    if(_rpcErrVues.has(cle) || _rpcErrVues.size >= 20) return;
    _rpcErrVues.add(cle);
    const cut = (v, n) => v == null ? null : String(v).slice(0, n);
    _diagSync("rpc_erreur", { fn:nom, code:err.code, message:cut(err.message, 300), details:cut(err.details, 300), hint:cut(err.hint, 200),
                              args:(args && typeof args === "object") ? Object.keys(args) : [],
                              version:(typeof document !== "undefined" && document.querySelector('script[src*="?v="]')
                                         ? (document.querySelector('script[src*="?v="]').getAttribute("src").split("?v=")[1] || null) : null) }, true);
  }catch(_){}
}
/* ===========================================================
   v4.00 (v359, K411) — LE LOT : MOINS D'APPELS.
   Le plan gratuit de Supabase était dépassé : 28 appels par minute de jeu, 43 pour une seule connexion. Chaque appel coûte
   ~2 Ko de sortie et ~2 Ko de journal, même quand la réponse tient en dix caractères.
   Les LECTURES de la liste ci-dessous parties à moins de 25 ms d'écart voyagent dans UN appel, `lot`, puis chacune reçoit sa
   réponse : ceux qui appellent sb.rpc() ne voient aucune différence ({ data, error }, une erreur ne touche que la sienne).
   ⚠ LOT_FONCTIONS = la liste fermée de `lot` au serveur (v359) : ajouter une lecture, c'est l'ajouter aux DEUX (o_v400 compare).
   ⚠ Jamais une action (achat, sauvegarde, combat…) : elles partent seules, tout de suite, comme avant.
   ⚠ Serveur sans la v359, ou réponse illisible : les appels repartent un par un, pour toute la session. Une erreur SQL du lot
     entier (rien n'a été fait) : un par un, cette fois-là. Réseau coupé : l'erreur est rendue à chacun, comme avant.
   =========================================================== */
const LOT_FONCTIONS = new Set(`
  mon_etat_prison pause_etat mort_etat jauges_lire sac_lire boisson_etat terrain_lire union_lire cercle_actif quete_choix_retro medailles_lire 
  registre_lire patrouille_facteur debris_etat missions_lire vaisseau_modules_lire fleau_objets_lire niveaux_acquis_lire formation_lire munitions_lire 
  annonce_dev_lire cadeau_etat sonde_etat patrouille_etat consommer_effets consommer_evenements veille dons_pa_recevoir poste_perturbee 
  surveillance_niveau marche_offres amis_infos arene_mes_defis arene_adversaires profil_conjoint profil_jauges amis_de profil_en_prison credits_ami 
  union_chat_lire gouv_chat_lire faction_etat apparence_etat notifs_lire solde_lire
  marche_lire messages_lire poste_lire relations_lire mur_lire bete_lire gouv_page_lire centre_lire fragments_lire`.trim().split(/\s+/));
const LOT_MS = 25, LOT_MAX = 25;
let _lot = null, _lotHS = false, _rpcSeul = null;
function _lotCopie(v){ return (v && typeof v === "object") ? JSON.parse(JSON.stringify(v)) : v; }
function _lotAjouter(nom, args){
  return new Promise(ok => {
    if(!_lot){ const l = _lot = []; setTimeout(() => { if(_lot === l) _lotPartir(); }, LOT_MS); }
    const cle = nom + JSON.stringify(args || {});
    // la même lecture demandée deux fois dans le même instant : une seule (jamais pour celles qui consomment)
    const deja = /^(consommer|veille|dons)/.test(nom) ? null : _lot.find(x => x.cle === cle);
    if(deja){ deja.oks.push(ok); return; }
    _lot.push({ nom, args:args || {}, cle, oks:[ok] });
    if(_lot.length >= LOT_MAX) _lotPartir();
  });
}
async function _lotPartir(){
  const L = _lot; _lot = null; if(!L || !L.length) return;
  const rendre = (x, r) => x.oks.forEach((ok, i) => ok(i ? { ...r, data:_lotCopie(r.data) } : r));
  const seuls = () => L.forEach(x => Promise.resolve(_rpcSeul(x.nom, x.args)).then(r => rendre(x, r), e => rendre(x, { data:null, error:e })));
  if(_lotHS || L.length === 1) return seuls();
  let r = null;
  try{ r = await _rpcSeul("lot", { p_appels: L.map(x => ({ f:x.nom, a:x.args })) }); }catch(e){ r = { data:null, error:e }; }
  const d = r && r.data;
  if(d && d.ok && Array.isArray(d.r) && d.r.length === L.length){
    L.forEach((x, i) => { const v = d.r[i] || {}; rendre(x, v.e ? { data:null, error:v.e } : { data:(v.d === undefined ? null : v.d), error:null }); });
    return;
  }
  const code = String((r && r.error && r.error.code) || "");
  if(r && r.error && !code) return L.forEach(x => rendre(x, { data:null, error:r.error }));   // réseau : peut-être passé, on ne refait rien
  if(!r || !r.error || code.startsWith("PGRST2")) _lotHS = true;                               // v359 absente
  seuls();
}
if(sb && typeof sb.rpc === "function"){
  const _rpcBrut = sb.rpc.bind(sb);
  _rpcSeul = _rpcBrut;
  /* Paresseux, comme l'original : la lecture entre dans le lot quand l'appelant attend la réponse. */
  const _rpc0 = (nom, args, opts) => (!opts && LOT_FONCTIONS.has(nom))
    ? { then(ok, ko){ return _lotAjouter(nom, args).then(ok, ko); } }
    : _rpcBrut(nom, args, opts);
  sb.rpc = function(nom, args, opts){
    const b = _rpc0(nom, args, opts);
    try{
      if(b && typeof b.then === "function"){
        const then0 = b.then;
        b.then = function(ok, ko){
          return then0.call(b, res => { if(res && res.error) _rpcErreurNoter(nom, args, res.error); return res; }).then(ok, ko);
        };
      }
    }catch(_){}
    return b;
  };
}
/* v4.11 (v368, K423) — UNE PAGE, UN APPEL. Le Marché, la messagerie, la Poste, les amis, les murs et le gouvernement demandaient chacun de 2 à 8 lectures :
   une fonction par page les rend ensemble, avec les pseudos. Rend l'objet {ok:true, …}, ou null : l'appelant fait alors comme avant la v4.11
   (serveur sans la v368 : pour toute la session ; autre erreur : cette fois-là). */
const _lireHS = new Set();
async function lirePage(nom, args){
  if(!sb || _lireHS.has(nom)) return null;
  try{
    const { data, error } = await sb.rpc(nom, args || {});
    if(error){ if(String(error.code || "").startsWith("PGRST2")) _lireHS.add(nom); return null; }
    if(!data || !data.ok) return null;
    if(Array.isArray(data.noms)) nomsRetenir(data.noms);
    return data;
  }catch(e){ if(typeof _catchLog === "function") _catchLog(e, "serveur.js#lirePage"); return null; }
}
/* v4.00 (K411) — LES NOMS. Chaque écran (mur, marché, messages, Poste, gouvernement…) redemandait les pseudos des mêmes joueurs à
   chaque affichage : un appel sur dix. Gardés 30 min en mémoire (jamais dans la sauvegarde) ; seuls les inconnus sont demandés.
   Rend { id: nom } ; nomsInfos : { id: { nom, faction } }. */
const NOMS_MS = 30 * 60000, _noms = new Map();
function nomsRetenir(l){ const t = Date.now(); for(const p of (l || [])) if(p && p.id && p.nom) _noms.set(p.id, { nom:p.nom, faction:p.faction || null, t }); }
async function nomsInfos(ids){
  const t = Date.now(), tous = [...new Set([...(ids || [])].filter(Boolean))];
  const manque = tous.filter(id => { const x = _noms.get(id); return !x || t - x.t > NOMS_MS; });
  if(manque.length){ const { data } = await sb.from("profils_publics").select("id,nom,faction").in("id", manque); nomsRetenir(data);
    // un joueur supprimé ne revient pas : on ne le redemande que toutes les 5 min
    if(data) for(const id of manque) if(!data.some(p => p.id === id)) _noms.set(id, { nom:null, faction:null, t:t - NOMS_MS + 300000 }); }
  const r = {}; for(const id of tous){ const x = _noms.get(id); if(x && x.nom) r[id] = { nom:x.nom, faction:x.faction }; }
  return r;
}
async function nomsDe(ids){ const i = await nomsInfos(ids), r = {}; for(const id in i) r[id] = i[id].nom; return r; }
function estAdmin(){ return etat && (etat.roleAdmin==='dev' || etat.roleAdmin==='admin'); }
function estDev(){ return etat && etat.roleAdmin==='dev'; }
if(!SERVEUR_DISPO) console.warn("[serveur] Librairie Supabase absente — mode local.");

/* ---------- Auth ---------- */
async function sInscrire(email, mdp, pseudo){
  return await sb.auth.signUp({ email, password: mdp, options: { data: { nom: pseudo }, emailRedirectTo: _urlRetour() } });
}
/* v3.14 (K286) — les e-mails du compte. Supabase les envoie par la boîte Gmail du jeu (SMTP réglé dans
   Authentication → Emails). Aucune ne dit si l'adresse existe : c'est voulu (personne ne peut sonder
   la liste des comptes). */
async function renvoyerConfirmation(email){
  return await sb.auth.resend({ type: "signup", email, options: { emailRedirectTo: _urlRetour() } });
}
async function demanderNouveauMdp(email){
  return await sb.auth.resetPasswordForEmail(email, { redirectTo: _urlRetour() });
}
async function seConnecter(email, mdp){
  return await sb.auth.signInWithPassword({ email, password: mdp });
}
/* ⚠ v0.60 — SESSION PERDUE. Quand le jeton ne se renouvelle pas (mobile en
   veille, réseau coupé au mauvais moment), supabase-js repasse en ANONYME sans
   rien dire : chaque action revenait « non_connecte », affichée comme un vague
   « Action refusée par le serveur » — un testeur a cru que les enclos ne
   mélangeaient pas les espèces. On tente de reprendre la session ; sinon on
   prévient clairement, une seule fois. */
let _deconnexionVolontaire = false, _sessionAlertee = false;
/* ⚠ v2.20 — en CONTRÔLE, on ne ferme QUE cette session (scope local) : la déconnexion ordinaire
   ferme toutes les sessions du compte, et mettrait le vrai joueur dehors sur tous ses appareils. */
async function seDeconnecter(){ _deconnexionVolontaire = true; if(SERVEUR_DISPO) try{ await sb.auth.signOut(NOVA_CONTROLE ? { scope:"local" } : undefined); }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "serveur.js#3"); } }
async function reprendreSession(){
  if(!SERVEUR_DISPO) return false;
  try{ const { data, error } = await sb.auth.refreshSession(); return !error && !!(data && data.session); }
  catch(e){ return false; }
}
function alerteSessionPerdue(){
  if(_sessionAlertee || _deconnexionVolontaire) return; _sessionAlertee = true;
  /* v3.85 — retour d'une joueuse : l'ancienne fin de phrase (« rien … débité ») faisait penser à une opération bancaire en cours. La phrase rassurait
     sur la dernière action (refusée par le serveur, donc sans effet) : on le dit avec des mots de jeu. */
  const msg = "Ta session a expiré : recharge la page pour te reconnecter. Ton personnage n'a rien perdu.";
  if(typeof journal==="function") journal(msg,"alerte");
  // v1.36l : boîte maison (un seul bouton) plutôt que l'alert() du navigateur.
  try{ if(typeof alerterJoli==="function") alerterJoli("Session expirée", msg, "Recharger").then(()=>location.reload()); else alert(msg); }catch(e){}
}
if(SERVEUR_DISPO){
  sb.auth.onAuthStateChange((ev)=>{
    if(ev==="PASSWORD_RECOVERY"){ _lienRecuperation = true; _sessionAlertee = false; return; }   // v3.14 : bootstrap.js ouvre la fenêtre
    if(ev==="SIGNED_IN" || ev==="TOKEN_REFRESHED"){ _sessionAlertee = false; return; }
    if(ev==="SIGNED_OUT" && typeof etat!=="undefined" && etat && etat.inscrit) alerteSessionPerdue();
  });
}
async function sessionActuelle(){ if(!SERVEUR_DISPO) return null; const { data } = await sb.auth.getSession(); return data ? data.session : null; }

/* Nom lisible de la formation (l'état stocke un objet {cle, points, ...}). */
function _nomFormation(){
  const f = etat && etat.formation; if(!f) return null;
  const cle = (typeof f==="object") ? f.cle : f; if(!cle) return null;
  return (typeof FORMATIONS!=="undefined" && FORMATIONS[cle]) ? FORMATIONS[cle].nom : cle;
}

/* ---------- Chargement / sauvegarde ---------- */
async function chargerDepuisServeur(){
  const s = await sessionActuelle(); if(!s) return null;
  const { data, error } = await sb.from("profils").select("*").eq("id", s.user.id).maybeSingle();
  if(error){ console.warn("[serveur] chargement:", error.message); return null; }
  _rev = (data && data.donnees && Number(data.donnees._rev)) || 0;   // v0.65 : point de départ du compteur anti-écrasement
  /* ⚠ v0.92 — CEINTURE. `_majSync` retient QUAND, selon l'horloge du SERVEUR,
     l'état que je tiens en mémoire a été écrit. Il ne sert qu'à une chose :
     refuser de forcer une sauvegarde par-dessus un état plus récent que le
     mien. Toutes les valeurs comparées viennent du serveur — aucune horloge
     de client n'entre dans la décision. */
  _majSync = (data && data.donnees && Number(data.donnees._maj)) || 0;
  _diagSync("chargement", { rev:_rev, maj:_majSync, sidBase:(data && data.donnees && data.donnees._sid) || null,
                            queteBase:(data && data.donnees && data.donnees.quetes && data.donnees.quetes.active) ? data.donnees.quetes.active.id+"/"+data.donnees.quetes.active.etape : null });
  /* ⚠ v0.92b — À PARTIR D'ICI SEULEMENT, CETTE PAGE A LE DROIT D'ÉCRIRE.
     Voir `sauverSurServeur()`. Posé même si `data` est nul (compte sans profil) :
     ce qui compte n'est pas d'avoir trouvé un profil, c'est d'avoir DEMANDÉ. */
  _profilLu = true;
  if(typeof chargerNiveauxAcquis === "function") chargerNiveauxAcquis();   // v3.92 (K400), sans attendre
  return data;   // ligne { id, nom, faction, ..., donnees } OU null si aucun profil
}
/* ⚠ v0.65 — ÉCRASEMENT ENTRE APPAREILS. La sauvegarde écrivait `donnees` en
   entier, sans jamais regarder ce qu'il y avait déjà. Deux navigateurs ouverts
   (un PC laissé allumé, un téléphone) : le dernier à écrire gagnait, même avec
   un état vieux de plusieurs heures. C'est ce qui a « dé-terminé » une quête
   déjà finie. Chaque sauvegarde porte maintenant un numéro de révision ; le
   serveur refuse celles qui arrivent en retard (RPC sauver_profil), et le
   client recharge au lieu d'écraser. */
let _rev = 0;
let _conflitSignale = false;
/* ⚠ v0.70 — FAUX CONFLIT AU RECHARGEMENT. En quittant la page (Ctrl+R inclus),
   le filet envoie une dernière sauvegarde : le serveur passe en révision N+1.
   Mais la page rechargée avait déjà lu la révision N — elle arrivait donc
   « en retard » et déclenchait l'alerte, sans qu'aucun autre appareil ne soit
   en cause. D'où ce jeton : si le dernier à avoir écrit est moi, ce n'est pas
   un conflit — on adopte la révision et on continue.

   ⚠⚠ v0.92 — CE JETON ÉTAIT EN `localStorage`, ET C'ÉTAIT LE BUG DE LA
   PROGRESSION QUI RECULE. localStorage est partagé par TOUS LES ONGLETS d'un
   même navigateur, et survit aux rechargements. Un onglet resté ouvert depuis
   le matin, avec son `etat` en mémoire périmé, reconnaissait donc le conflit
   comme « le sien » : il adoptait la révision du serveur et REPOUSSAIT sa
   version du matin par-dessus celle de l'après-midi. `sauver_profil` REMPLACE
   `donnees` en bloc — tout ce qui avait été fait entre-temps disparaissait.
   Sur mobile un onglet d'arrière-plan survit des heures, d'où un bug
   intermittent, jamais reproductible sur un poste propre.
   Symptômes vus par les joueurs : une quête revenue à l'étape précédente, et
   un verrou de défi « jamais déclenché » — c'était celui d'avant, restauré
   avec le reste de l'objet `quetes`.

   ⚠ LA BONNE GRANULARITÉ EST L'ONGLET, PAS LE NAVIGATEUR. `sessionStorage` est
   propre à chaque onglet et survit à un rechargement — exactement le cas que
   ce jeton devait couvrir. Deux onglets = deux jetons = un vrai conflit, donc
   refusé au lieu d'être écrasé.
   ⚠ NE PAS remettre ce jeton en localStorage. */
const _SID = (function(){
  try{
    let v = sessionStorage.getItem("nova_sid");
    if(!v){ v = Math.random().toString(36).slice(2) + Date.now().toString(36); sessionStorage.setItem("nova_sid", v); }
    try{ localStorage.removeItem("nova_sid"); }catch(e){}   // purge de l'ancien jeton partagé
    return v;
  }catch(e){ return "sid-" + Math.random().toString(36).slice(2); }
})();
let _creditsServeur = null;
function initCredits(v){ _creditsServeur = (typeof v==="number") ? v : null; }
/* Applique au serveur l'écart de crédits accumulé côté client (delta), et récupère
   la valeur autoritative (qui inclut d'éventuelles ventes encaissées entre-temps). */
/* ⚠ FILE D'ATTENTE DES CRÉDITS (v0.58). Trois défauts corrigés :
   1. Deux pousserCredits() simultanés (sauvegarde immédiate + minuterie de
      2,5 s + intervalle de 60 s + beforeunload) calculaient le MÊME écart
      contre le même _creditsServeur : le serveur l'appliquait DEUX fois.
   2. `etat.credits = data` au retour effaçait ce qui avait bougé en local
      PENDANT l'appel (un achat, un gain) : perdu pour toujours.
   3. Un solde renvoyé par une RPC (marché, apparence) jetait l'écart local
      pas encore poussé.
   Tout passe par une file (un appel à la fois) et l'écart en attente est
   TOUJOURS reposé par-dessus la valeur serveur. */
let _creditsFile = Promise.resolve();
function _enFileCredits(fn){
  const p = _creditsFile.then(fn, fn);
  _creditsFile = p.catch(()=>{});
  return p;
}
// Écart local pas encore connu du serveur.
function _creditsEnAttente(){ return (_creditsServeur===null) ? 0 : ((etat.credits|0) - _creditsServeur); }
/* Quand le serveur renvoie un solde : remplace `etat.credits = v; marquerCredits(v)`,
   qui jetait l'écart en attente. */
function appliquerSoldeServeur(v){
  if(typeof v!=="number") return;
  const attente = _creditsEnAttente();
  _creditsServeur = v; etat.credits = v + attente;
}
/* v3.31 (v327, K317 → K322) — les refus communs de l'économie (marché, Poste, brade, dons, boutique),
   dits au joueur de la même façon partout. Renvoie null si l'erreur n'est pas l'une d'elles. */
const ECO_REFUS = {
  non_connecte: "Session expirée — recharge la page.",
  mort:         "Tu es au Couloir de la mort : il faut d'abord revenir.",
  pause:        "Tu es en pause : sors de pause pour commercer.",
  prison:       "Tu es en prison — impossible jusqu'à ta libération.",
  lieu:         "Il faut être dans la cité de ce marché.",
  permis:       "Il te faut un permis de vaisseau.",
  perime:       "Cet objet a périmé.",
  trop_cher:    "Ce lot est vendu trop cher pour la caisse (plus de 2 fois le prix moyen).",
  soi:          "C'est ta propre offre."
};
function ecoRefusTexte(res){
  const e = res && res.err;
  if(e === "sac_plein" && res.contre_paiement)
    return `Il te faut ${res.requis} places libres pour récupérer ce colis (contre paiement).`;
  return ECO_REFUS[e] || null;
}
/* RPC qui touche aux crédits ET renvoie le solde (clé `cle`, « solde » par défaut) :
   exécutée DANS la file, pour qu'aucun pousserCredits() ne s'intercale entre
   l'appel et l'application du solde (sinon l'écart en attente partirait deux fois). */
function rpcAvecSolde(nom, args, cle){
  return _enFileCredits(async ()=>{
    await _pousserCreditsUneFois();
    const r = await sb.rpc(nom, args || {});
    const d = r && r.data;
    if(d && d.ok && typeof d[cle||"solde"]==="number") appliquerSoldeServeur(d[cle||"solde"]);
    return r;
  });
}
async function _pousserCreditsUneFois(){
  if(!SERVEUR_DISPO || !etat || !etat.inscrit) return;
  const s = await sessionActuelle(); if(!s) return;
  if(_creditsServeur===null){ _creditsServeur = (etat.credits|0); return; }
  const envoye = (etat.credits|0);
  const delta = envoye - _creditsServeur;
  if(delta===0) return;
  const avant = _creditsServeur;
  const { data, error } = await sb.rpc("crediter", { delta });
  if(error){ console.warn("[serveur] crediter:", error.message); return; }
  if(typeof data==="number"){
    const pendant = (etat.credits|0) - envoye;     // bougé en local pendant l'appel
    _creditsServeur = data; etat.credits = data + pendant;
    if(delta > 0 && data < avant + delta) console.warn("[serveur] crediter : gain refusé ou partiel (plafond ?)", { delta, avant, data });
  }
}
function pousserCredits(){ return _enFileCredits(_pousserCreditsUneFois); }
function rechargerCredits(){
  return _enFileCredits(async ()=>{
    if(!SERVEUR_DISPO || !etat || !etat.inscrit) return;
    await _pousserCreditsUneFois();                // d'abord ce qui attend, sinon on l'effacerait
    const s = await sessionActuelle(); if(!s) return;
    /* v4.00 (v359) : `solde_lire` voyage avec les autres lectures du retour sur l'onglet ; sinon la colonne, comme avant. */
    let data = null, error = null;
    if(!_lotHS){ const r = await sb.rpc("solde_lire"); if(r && !r.error && typeof r.data === "number") data = { credits:r.data }; }
    if(!data) ({ data, error } = await sb.from("profils").select("credits").eq("id", s.user.id).maybeSingle());
    if(error){ console.warn("[serveur] rechargerCredits:", error.message); return; }
    if(data && typeof data.credits==="number"){ appliquerSoldeServeur(data.credits); if(typeof afficher==="function") afficher(); }
  });
}
/* RÈGLE D'OR — une donnée qui appartient au SERVEUR ne doit avoir AUCUNE copie
   persistante côté client, ni dans `profils.donnees`, ni dans localStorage.
   Cette liste est la source unique : `_etatSansStocks()` (push serveur) ET
   `sauvegarder()` (localStorage, etat.js) s'en servent tous les deux.
   ⚠ Ne jamais ajouter une clé ici sans vérifier qu'elle est bien réécrite par
   une réponse serveur (sinon elle serait perdue au rechargement). */
const CLES_SERVEUR = [
  "sac", "coffre", "soute",          // stocks : table `inventaire`
  "lots",                            // lots datés : renvoyés par sac_lire()
  "sacDate", "coffreDate", "souteDate",  // vestiges : les dates sont serveur
  "_lotsSynchro",                    // garde-fou de majUsure : DOIT repartir à faux au démarrage
  "equipeServeur", "forceCombatServeur", // reflets de sac_lire() : recalculés à chaque appel
  "queteDispense",                   // v2.91 (K265) : reflet de quetes_dispense_etat(), relu au démarrage
  "faction",                         /* ⚠ colonne profils.faction, écrite par changer_faction() UNIQUEMENT.
                                        Le client a cessé de la pousser (course avec la RPC) mais continuait
                                        à la lire dans `donnees` : un joueur transféré voyait son ANCIENNE
                                        faction sur sa fiche, la bonne dans Population. Une donnée qu'on
                                        n'écrit plus ne doit plus être persistée non plus. */
  "avatar",                          // colonne profils.avatar, écrite par changer_apparence()
  "apparenceLe",                     // vestige : le verrou est calculé par apparence_etat()
  "jauges",                          // colonnes o2/sante/moral : lues par jauges_lire(), écrites par agir()
  /* ⚠ v0.92 — trois colonnes SERVEUR qui avaient gardé une copie persistante,
     en violation de la règle d'or. `reputation` et `cercles` sont protégées par
     le trigger `profils_protection` (le client ne peut PAS les écrire) et
     `role_admin` aussi : les persister ne servait qu'à afficher une valeur
     périmée au rechargement — console dev visible pour un admin démis, gain de
     Cercle obtenu ailleurs invisible. Même mécanisme que le bug `faction`.
     Elles sont relues à chaque entrée par `appliquerColonnesProfil()`. */
  "reputation", "cercles", "roleAdmin",
  "bete",                            // v1.00 : table `betes`, relue par chargerBete() à la connexion
  /* ⚠ v0.94 — L'XP ET LE NIVEAU. `profils.xp` porte le total cumulé et fait
     foi ; `niveau` et `xp` s'en DÉDUISENT (systeme.js), `xpTotal` en est la
     copie de travail. Les persister dans `donnees` était exactement le bug :
     `profils.niveau` disait 9, `donnees.niveau` disait 8, et personne ne
     relisait la colonne. ⚠ `niveauCredite`, lui, RESTE dans `donnees` : c'est
     le registre des points déjà distribués, il doit reculer avec eux. */
  "xp", "niveau", "xpTotal",
  /* ⚠ v0.95 — LA PRISON. La table `prison` fait foi (mon_etat_prison) ; ces
     deux clés n'en sont que le reflet. Persistées, elles affichaient au
     rechargement la cellule de la veille — ou la liberté d'hier — le temps que
     syncPrison() réponde. Réécrites par syncPrison(), appelée dans
     syncApresConnexion() sur les deux chemins d'entrée, puis toutes les 60 s. */
  "prisonJusqua", "prisonFaction",
  /* ⚠ v1.35 — LE TERRAIN ET LA MAISON. Tables `terrains`, `terrain_parcelles`,
     `terrain_cases` (BACKEND_PLAN §50-55) : chaque action passe par sa RPC,
     qui renvoie l'état. Relus par chargerTerrain() (terrain-serveur.js),
     appelée par chargerIntegrite() dans syncApresConnexion(). */
  "terrain", "maison",
  /* ⚠ v3.47 (v335, K356) — LA FORMATION. Table `formations` : commencée, oubliée et comptée par le serveur
     (formation_commencer, formation_abandonner, atelier_fabriquer). Relue par chargerFormation()
     (formations.js), appelée par chargerTerrain() — sur les mêmes chemins que le terrain. */
  "formation",
  /* ⚠ v3.49 (v338, K363 A) — LE CHARGEUR ENTAMÉ. Table `munitions_entamees`, décomptée par le serveur après chaque
     combat (patrouille_agir, quete_combat). Relu par chargerMunitions() (equipement.js), appelée par chargerTerrain(). */
  "munEntamees"
];
/* ⚠ v0.95 — VALEURS DE TRAVAIL, jamais persistées. Ce ne sont pas des données
   serveur au sens de CLES_SERVEUR (certaines sont de simples drapeaux), mais
   elles ne valent que pour la page qui les a calculées : rechargées, elles
   montraient l'état de la veille (décompte de pause périmé, onglet Bureau
   affiché ou masqué à tort). Chacune est réécrite par sa synchro :
   `_jourReelMs`, `_pauseResteMin/Max` → _syncPause() · `_aRoleGouv` → formations.js
   · `_jaugesEchec` → chargerJaugesServeur() · `_sacEchec` → chargerStocksServeur().
   ⚠ `_pauseCumulApplique` n'est PAS ici, et ne doit jamais y venir : c'est un
   REGISTRE (ce qui a déjà été décalé), il doit survivre au rechargement —
   sinon le dégel de pause serait réappliqué à chaque visite. */
const CLES_TRANSITOIRES = [
  "_jourReelMs", "_pauseResteMin", "_pauseResteMax", "_pauseMinJ", "_pauseMaxJ",
  "_aRoleGouv", "_jaugesEchec", "_sacEchec"
];

/* ⚠ v0.92 — LES COLONNES DE `profils` SE RELISENT EN UN SEUL ENDROIT.
   Cette séquence était copiée à l'identique dans `bootstrap.js` (démarrage) et
   `navigation.js` (connexion). Deux copies de la même règle, et elles avaient
   DÉJÀ divergé : seule celle de bootstrap posait `etat.avatar`.
   ⚠ RÈGLE : toute clé ajoutée à CLES_SERVEUR doit être relue ici. Cesser
   d'écrire une colonne sans se mettre à la relire, c'est le bug `faction`
   (BACKEND_PLAN §4quaterdecies). */
function appliquerColonnesProfil(prof){
  if(!prof || typeof etat === "undefined") return;
  if(typeof prof.credits === "number"){
    etat.credits = prof.credits;
    if(typeof initCredits === "function") initCredits(prof.credits);
  }
  /* v4.11 (K423) — l'énergie aussi : la page montrait celle de sa dernière sauvegarde le temps que jauges_lire réponde. */
  if(typeof prof.energie === "number"){ etat.energie = prof.energie; etat.energieMaj = Date.parse(prof.energie_maj) || Date.now(); }
  etat.reputation = (typeof prof.reputation === "number") ? prof.reputation : 0;
  etat.roleAdmin  = prof.role_admin || null;
  etat.cercles    = prof.cercles || {};
  etat.avatar     = prof.avatar || null;
  if(prof.faction) etat.faction = prof.faction;   // écrite par changer_faction() seule
  /* v2.98 (v300, K271) — la position au sol (pos_x / pos_y) appartient au SERVEUR : seuls
     deplacer, secours_sol et les fonctions qui déplacent (résurrection, prison, faction,
     foyer) l'écrivent ; la sauvegarde ne la change plus. On la relit donc ici, comme la
     faction : `donnees.pos` n'en est que le reflet (le serveur l'y recopie). */
  if(typeof prof.pos_x === "number" && typeof prof.pos_y === "number") etat.pos = { x:prof.pos_x, y:prof.pos_y };
  /* v4.03 — LE SECTEUR AUSSI (colonne profils.secteur, écrite par carte_changer, secours_orbite…). La page reprenait celui de sa dernière
     sauvegarde : s'il différait, elle se croyait sur Silène et n'appelait pas le secours, jusqu'à la sauvegarde suivante. */
  if(["silene","ecart","braise","suaire","ancolie","ceres"].includes(prof.secteur) && prof.secteur !== etat.secteur){
    etat.secteur = prof.secteur;
    if(!(typeof SURFACES !== "undefined" && SURFACES[prof.secteur])) etat.surface = null;
  }
  /* v0.94 : le total d'XP fait foi ; niveau et XP affichée en découlent, et les
     points des niveaux non encore crédités sont donnés ici. ⚠ Règle de
     CLES_SERVEUR : toute clé qu'on cesse d'écrire doit être relue. */
  if(typeof prof.xp === "number"){
    etat.xpTotal = prof.xp;
    if(typeof majNiveauDepuisXp === "function") majNiveauDepuisXp();
  }
}

// Copie de l'état SANS les données serveur : elles vivent dans `inventaire`.
function _etatSansStocks(){
  const c = Object.assign({}, etat);
  for(const k of CLES_SERVEUR) delete c[k];
  for(const k of CLES_TRANSITOIRES) delete c[k];
  // v2.21c (K138) : en contrôle, les lignes de journal du contrôle ne partent JAMAIS au serveur.
  if(NOVA_CONTROLE && Array.isArray(c.journal)) c.journal = c.journal.filter(e => !(e && e.ctrl));
  return c;
}

/* Attribution initiale de la faction, juste après l'inscription.
   Le trigger l'autorise UNIQUEMENT tant que profils.faction vaut NULL ; ensuite
   il faut passer par changer_faction(). On pose aussi faction_le à NULL
   volontairement : le premier changement ne doit pas être bloqué 30 jours. */
/* v2.94 (v296, K269, anti-triche) — le serveur CONTRÔLE la fiche à chaque sauvegarde (_perso_controler) :
   compétences et points à placer (niveau d'après l'XP + choix de quête), aptitudes (PA des quêtes payées + dons du
   staff ; chaîne dans l'ordre ; nœuds d'une autre faction rendus), drapeaux (permis, espace, Ancolie, Nid : la quête
   qui les donne doit être payée ou en cours). Ce qui ne colle pas reprend sa valeur précédente et revient ici dans
   `corrige` : on l'applique, pour que la page montre ce que le serveur a gardé (et que la sauvegarde suivante passe). */
let _ficheCorrigeeDite = false;
function _appliquerCorrectionFiche(c){
  const cles = Object.keys(c || {}); if(!cles.length) return;
  for(const k of cles){
    const v = c[k];
    if(k === "aptitudes" && (!v || typeof v !== "object")) etat.aptitudes = { pa:0, pris:[] };
    else if(k === "competences" && (!v || typeof v !== "object")) etat.competences = { ...nouvelEtat().competences };
    else if(k === "pointsCompetence") etat.pointsCompetence = (typeof v === "number") ? v : 0;
    else etat[k] = (v === null) ? false : v;
  }
  if(!_ficheCorrigeeDite && typeof journal === "function"){
    _ficheCorrigeeDite = true;
    journal("Le serveur a gardé ta fiche telle qu'il la connaît (compétences, aptitudes ou accès) : un changement ne correspondait pas à ce que tu as gagné.", "alerte");
  }
  if(typeof majAptitudes === "function") majAptitudes();
  if(typeof afficher === "function") afficher();
}
/* v2.98 (v300, K271, anti-triche) — la sauvegarde n'écrit plus la position : le serveur garde
   la sienne, et la renvoie (`pos`) quand elle diffère de celle envoyée. Cas réguliers : un
   prisonnier que le serveur conduit avant que la page ne le sache. Sinon c'est une page
   désaccordée (ancien onglet, trafic) : on se range à la position du serveur.
   ⚠ Seulement si rien n'a bougé pendant l'appel : un trajet (deplacer) a déjà la vérité, et
   un décollage parti entre-temps ne doit pas être défait par une réponse plus ancienne. */
function _adopterPositionServeur(p, envoye){
  if(!p || typeof p.x !== "number" || typeof p.y !== "number" || !etat || !envoye) return;
  let change = false;
  const posInchangee = !etat.pos || (Math.round(etat.pos.x) === envoye.pos_x && Math.round(etat.pos.y) === envoye.pos_y);
  if(posInchangee && (!etat.pos || etat.pos.x !== p.x || etat.pos.y !== p.y)){ etat.pos = { x:p.x, y:p.y }; change = true; }
  const sectActuel = ["ecart","braise","suaire","ancolie","ceres"].includes(etat.secteur) ? etat.secteur : "silene";
  /* v3.02 (v304) — le secteur appartient au serveur (carte_changer, carte_quete, secours_orbite,
     prison, résurrection) : s'il a gardé un autre secteur que celui envoyé, et que la page n'a pas
     changé de carte depuis, on s'y range (cartes fermées, positions reprises plus bas). */
  if(p.secteur && p.secteur !== envoye.secteur && sectActuel === envoye.secteur){
    etat.secteur = p.secteur;
    if(!(typeof SURFACES !== "undefined" && SURFACES[p.secteur])) etat.surface = null;
    if(p.secteur === "silene" && typeof fermerOrbite === "function" && document.querySelector("#modale-orbite")) fermerOrbite();
    if(typeof fermerCarteBraise === "function" && !(typeof SURFACES !== "undefined" && SURFACES[p.secteur])) fermerCarteBraise();
    if(p.posEspace && typeof p.posEspace.x === "number") etat.posEspace = { x:p.posEspace.x, y:p.posEspace.y };
    if(p.surface && typeof p.surface.x === "number") etat.surface = { x:p.surface.x, y:p.surface.y, abord:!!p.surface.abord };
    change = true;
  }
  /* v3.01 (v303) — la position dans l'espace (Triptolème, Cérès) : même règle, adoptée seulement si
     `etat.posEspace` est encore l'objet envoyé (un vol, espace_voler, le remplace). */
  const espEnvoyee = envoye.donnees ? envoye.donnees.posEspace : undefined;
  if(p.posEspace && typeof p.posEspace === "object" && p.secteur === etat.secteur && espEnvoyee === etat.posEspace
     && (!etat.posEspace || etat.posEspace.x !== p.posEspace.x || etat.posEspace.y !== p.posEspace.y)){
    etat.posEspace = { x:p.posEspace.x, y:p.posEspace.y };
    if(typeof majOrbite === "function") majOrbite();
    change = true;
  }
  /* v2.99 (v301) — la position au sol des surfaces (La Braise, Le Suaire, Ancolie) : même règle,
     adoptée seulement si `etat.surface` est encore l'objet envoyé (un pas, deplacer_sol, le remplace). */
  const surfEnvoyee = envoye.donnees ? envoye.donnees.surface : undefined;
  if(p.surface && typeof p.surface === "object" && p.secteur === etat.secteur && surfEnvoyee === etat.surface
     && (!etat.surface || etat.surface.x !== p.surface.x || etat.surface.y !== p.surface.y || !!etat.surface.abord !== !!p.surface.abord)){
    etat.surface = { x:p.surface.x, y:p.surface.y, abord:!!p.surface.abord };
    if(typeof majCarteBraise === "function") majCarteBraise();
    change = true;
  }
  if(!change) return;
  console.warn("[serveur] position gardée par le serveur :", p, "| envoyée :", envoye.pos_x, envoye.pos_y, envoye.secteur);
  if(typeof majApresDeplacement === "function") majApresDeplacement(); else if(typeof afficher === "function") afficher();
}
/* v3.01 (v303, K271) — le réservoir n'est plus écrit que par le serveur : la sauvegarde garde le
   sien et le renvoie (« carburant ») si la page envoie autre chose. Adopté seulement si aucun
   appel de carburant (saut, vol, plein) n'est parti ou revenu pendant ce temps. */
function _adopterCarburantSauvegarde(v, seq){
  if(typeof _carbSeq !== "undefined" && seq !== _carbSeq) return;
  const n = Number(v); if(!isFinite(n) || n === etat.carburant) return;
  console.warn("[serveur] réservoir gardé par le serveur :", n, "| la page avait :", etat.carburant);
  etat.carburant = n;
  if(typeof majVaisseau === "function") majVaisseau();
}
async function _premiereFaction(fid){
  if(!SERVEUR_DISPO || !fid) return;
  const s = await sessionActuelle(); if(!s) return;
  const { error } = await sb.from("profils").update({ faction: fid }).eq("id", s.user.id).is("faction", null);
  if(error) console.warn("[serveur] attribution faction ÉCHEC:", error.message);
}

/* ⚠ v0.70 — FAUX CONFLIT « partie ouverte ailleurs ». Depuis la v0.65, une
   dizaine d'endroits déclenchent une sauvegarde (chaque action de terrain, le
   déplacement, visibilitychange, la minuterie de 2,5 s…). RIEN ne les
   empêchait de partir EN MÊME TEMPS : deux sauvegardes lisaient la même
   révision 5, la première écrivait 6, et la seconde se voyait refusée — le
   joueur recevait l'alerte alors qu'il était seul, un seul onglet ouvert.
   C'est très visible sur la carte : voyager() sauvegarde ET appelle
   sauvegarder(), qui en planifie une deuxième.
   Les sauvegardes passent donc par une FILE : une à la fois, chacune lisant la
   révision laissée par la précédente. Une seule est mise en attente (l'état est
   global : la dernière contient déjà tout). */
let _majSync = 0;                 // v0.92 : horodatage serveur de ma dernière synchro (voir chargerDepuisServeur)
let _profilLu = false;            // v0.92b : le serveur a-t-il été interrogé dans CETTE page ? (voir sauverSurServeur)
/* v1.17 — écran bloquant « page périmée ». Rien derrière n'est cliquable : tout
   ce qu'on y ferait serait perdu. Le seul geste possible est de recharger. */
function _gelerPage(){
  _pageGelee = true;
  try{ clearTimeout(_sauveTimer); }catch(e){}
  if(typeof document === "undefined" || document.querySelector("#page-perimee")) return;
  const d = document.createElement("div");
  d.id = "page-perimee";
  d.style.cssText = "position:fixed; inset:0; z-index:99999; background:rgba(6,10,20,.94);"
    + "display:flex; align-items:center; justify-content:center; padding:20px;";
  d.innerHTML = `<div style="max-width:420px; background:#0e162a; border:1px solid #ff9a44; border-radius:14px; padding:18px 18px 14px; text-align:center; line-height:1.45">
    <div style="font-size:1.1em; margin-bottom:8px"><b>Cette page n'est plus à jour</b></div>
    <div style="margin-bottom:14px">Ta partie a avancé ailleurs : un autre onglet, un autre appareil, ou une page restaurée par ton navigateur.<br><br>Pour ne rien effacer, cette page n'enregistre plus. Recharge-la pour reprendre la bonne version.</div>
    <button class="mini" id="page-perimee-btn" style="font-size:1.05em; padding:8px 18px">Recharger</button></div>`;
  (document.body || document.documentElement).appendChild(d);
  const b = d.querySelector("#page-perimee-btn");
  if(b) b.addEventListener("click", ()=>{ try{ location.reload(); }catch(e){} });
}
/* Seul cas légitime de levée manuelle : l'inscription, où l'état vient d'être
   créé localement et où il n'y a aucun profil à lire. */
function marquerProfilLu(){ _profilLu = true; }
let _sauveFile = Promise.resolve();
let _sauveEnAttente = null;
let _pageGelee = false;           // v1.17 : vrai quand le serveur a refusé cette page (voir _gelerPage)
function sauverSurServeur(){
  if(!SERVEUR_DISPO || !etat || !etat.inscrit) return Promise.resolve();
  /* ⚠⚠ v0.92b — UNE PAGE QUI N'A PAS LU LE PROFIL N'A RIEN À DIRE AU SERVEUR.
     Au chargement, `etat` vient de localStorage — donc de la DERNIÈRE session,
     qui peut dater d'hier. `chargerDepuisServeur()` le remplace, mais c'est un
     aller-retour réseau, et pendant ce temps une sauvegarde peut partir avec
     l'état périmé.
     Le cas réel : Chrome restaure les onglets d'une session précédente EN
     ARRIÈRE-PLAN. `visibilitychange` part aussitôt, `_filetSauvegarde()` se
     déclenche, et l'état de la veille est proposé au serveur. La ceinture
     `_maj` le refusait déjà — mais elle refusait en montrant au joueur une
     alerte l'accusant d'avoir ouvert le jeu ailleurs, ce qui était faux.
     Ici on ne refuse pas : on n'envoie pas. Rien n'est perdu, puisque
     l'hydratation qui arrive juste après apporte l'état à jour. */
  if(!_profilLu){
    console.warn("[serveur] sauvegarde ignorée : le profil n'a pas encore été lu dans cette page.");
    return Promise.resolve();
  }
  if(_pageGelee) return Promise.resolve();          // v1.17 : page périmée, elle ne parle plus au serveur
  /* ⚠ v1.17 — « en attente » veut dire PAS ENCORE PARTIE. Avant, la promesse
     restait marquée en attente pendant toute son exécution : un changement fait
     pendant qu'une sauvegarde était en vol (une quête acceptée, une étape
     franchie) se raccrochait à elle… alors qu'elle avait déjà pris sa photo de
     l'état. `sauverMaintenant()` rendait la main en croyant le changement parti.
     On libère la place dès que la sauvegarde démarre : l'appel suivant en
     programme une nouvelle, qui partira juste après. */
  if(_sauveEnAttente) return _sauveEnAttente;       // pas encore partie : elle emportera nos changements
  const lancer = () => { _sauveEnAttente = null; return _sauverMaintenantInterne(); };
  const p = _sauveFile.then(lancer, lancer);
  _sauveEnAttente = p;
  _sauveFile = p.catch(()=>{});
  return p;
}
async function _sauverMaintenantInterne(){
  if(!SERVEUR_DISPO || !etat || !etat.inscrit) return;
  await pousserCredits();
  const s = await sessionActuelle();
  if(!s){ console.warn("[serveur] sauvegarde ignorée : pas de session active"); return; }
  const coqueSeq = (typeof _coqueSeq !== "undefined") ? _coqueSeq : 0;   // v3.00 (v302) : voir _adopterCoqueSauvegarde
  const carbSeq  = (typeof _carbSeq  !== "undefined") ? _carbSeq  : 0;   // v3.01 (v303) : voir _adopterCarburantSauvegarde
  const maj = {
    nom: etat.nom || null,
    // ⚠ `faction` N'EST PLUS POUSSÉE : la colonne appartient au serveur
    // (RPC changer_faction) et le trigger profils_protection la refuse dès
    // qu'elle a une valeur. La repousser ferait échouer TOUTE la sauvegarde.
    // Seule exception laissée par le trigger : old.faction IS NULL, c'est-à-dire
    // l'attribution initiale — traitée par _premiereFaction() ci-dessous.
    mur_public: (etat.murOuvertA==='tous'),
    // v3.47 (v335, K356) : `formation` n'est plus poussée — la colonne est écrite par le serveur seul.
    /* v0.86 : le secteur est une POSITION, au même titre que pos_x/pos_y.
       C'est lui qui dit au serveur qu'un joueur parti en orbite n'est plus
       dans sa zone de faction (O₂, expéditions) — voir dans_zone_faction. */
    // v0.98 : + 'braise' / 'suaire' (sous-cartes). Le serveur refuse toute autre valeur.
    secteur: ["ecart","braise","suaire","ancolie","ceres"].includes(etat.secteur) ? etat.secteur : "silene",   // v1.96 : + Cérès (SQL v221)
    /* ⚠ `niveau` N'EST PLUS POUSSÉ ici. niveau_monter() ne recharge l'énergie
       que si le niveau déclaré dépasse celui en base ; or cette sauvegarde
       écrivait la colonne de son côté, et quand elle arrivait la première la
       RPC voyait « pas de montée » et ne rechargeait rien. Course supprimée :
       niveau_monter() est désormais le seul à écrire profils.niveau. */
    // ⚠ PHASE 4 : energie / energie_maj NE SONT PLUS POUSSÉES ici.
    // Le serveur en est désormais propriétaire (RPC agir()). Les repousser
    // depuis le client écraserait la dépense serveur — même piège que les crédits.
    /* v2.98 (v300, K271) : la position n'est PLUS écrite par la sauvegarde (deplacer,
       secours_sol et les fonctions du serveur la changent). Elle part encore pour que le
       serveur dise si la page s'est désaccordée (réponse `pos`, _adopterPositionServeur). */
    pos_x: (etat.pos && typeof etat.pos.x==="number") ? Math.round(etat.pos.x) : null,
    pos_y: (etat.pos && typeof etat.pos.y==="number") ? Math.round(etat.pos.y) : null,
    derniere_activite: new Date().toISOString(),
    // ⚠ PHASE 4 : les stocks appartiennent à la table `inventaire`. En garder une
    // copie dans donnees créait des FANTÔMES : au rechargement, le client
    // réhydratait l'ancien sac avant que la synchro serveur n'arrive, puis le
    // re-sauvegardait. On les retire de la sauvegarde (le serveur fait foi).
    donnees: _etatSansStocks()
  };
  const photo = _sauvePhoto(maj.donnees);   // v4.11 : ce qui part, tel qu'il part
  let { data:res, error } = await sb.rpc("sauver_profil", { p_maj: maj, p_rev: _rev, p_sid: _SID });
  if(error){ console.warn("[serveur] sauvegarde ÉCHEC:", error.message); return; }
  /* Même onglet que le dernier écrivain (même _SID) : ce n'est pas une autre
     partie, seulement une de NOS sauvegardes arrivée entre-temps. On adopte sa
     révision et on rejoue, sans alerter le joueur.

     ⚠⚠ v0.92 — CETTE REPRISE EST CE QUI A FAIT PERDRE DEUX JOURNÉES DE JEU À UN
     JOUEUR. `sauver_profil` REMPLACE `donnees` en bloc : rejouer, c'est écraser.
     Tant que `_SID` vivait en localStorage (partagé par tous les onglets), un
     onglet resté ouvert depuis la veille reconnaissait le conflit comme le sien
     et réécrivait son état périmé par-dessus. `_SID` est passé en
     sessionStorage, ce qui ferme ce chemin — la ceinture ci-dessous ferme les
     autres, connus ou non.

     LA RÈGLE : on ne rejoue que si l'état en base est celui que je tiens, ou
     un plus ancien. `res.maj` est l'horodatage SERVEUR de la dernière écriture ;
     `_majSync` celui de ma dernière synchronisation. S'il est plus récent que
     moi, quelqu'un a écrit depuis, et mon état est périmé : je ne force pas.
     ⚠ Deux valeurs venues du SERVEUR : aucune horloge de client, donc aucun
     décalage possible entre appareils.
     ⚠ `maj` absent (profil écrit avant la v0.92) vaut 0 des deux côtés :
     l'égalité tient et l'ancien comportement est conservé. */
  if(res && res.err === "conflit" && res.sid && res.sid === _SID){
    const majSrv = Number(res.maj) || 0;
    _diagSync(majSrv > _majSync ? "conflit_meme_sid_refuse" : "conflit_meme_sid_repris",
              { revSrv:res.rev, majSrv, sidSrv:res.sid }, true);
    if(majSrv > _majSync){
      console.warn("[serveur] reprise REFUSÉE : la base est plus récente que mon état",
                   "(serveur", majSrv, "> ma synchro", _majSync, ") — je n'écrase pas.");
    } else {
      _rev = Number(res.rev) || _rev;
      ({ data:res, error } = await sb.rpc("sauver_profil", { p_maj: maj, p_rev: _rev, p_sid: _SID }));
      if(error){ console.warn("[serveur] sauvegarde ÉCHEC (2e essai):", error.message); return; }
    }
  }
  if(res && res.ok){
    _rev = Number(res.rev) || (_rev + 1); _conflitSignale = false;
    _majSync = Number(res.maj) || _majSync;   // v0.92 : je suis à jour avec ce que je viens d'écrire
    _sauveVu = photo;   // v4.11 (K423)
    _presenceDer = Date.now();   // elle écrit derniere_activite : inutile de doubler
    if(res.corrige && typeof res.corrige === "object") _appliquerCorrectionFiche(res.corrige);   // v2.94 (v296, K269)
    if(res.pos && typeof res.pos === "object") _adopterPositionServeur(res.pos, maj);        // v2.98 (v300, K271)
    if(res.coque && typeof res.coque === "object" && typeof _adopterCoqueSauvegarde === "function")
      _adopterCoqueSauvegarde(res.coque, coqueSeq);                                          // v3.00 (v302, K272)
    if(res.carburant != null) _adopterCarburantSauvegarde(res.carburant, carbSeq);          // v3.01 (v303, K271)
    return;
  }
  if(res && res.err === "conflit"){
    /* Une autre session a écrit depuis notre dernier chargement : on N'ÉCRASE
       PAS. On prévient, une seule fois, et on invite à recharger — la version
       du serveur est la bonne, la nôtre est périmée. */
    console.warn("[serveur] sauvegarde refusée : version plus récente en base (rev serveur", res.rev, "> locale", _rev, ")");
    if(!_conflitSignale){
      _conflitSignale = true;
      _diagSync("conflit_refuse", { revSrv:res.rev, majSrv:res.maj, sidSrv:res.sid }, true);
      if(typeof journal==="function") journal("Cette page n'est plus à jour : ta partie a avancé ailleurs. Recharge-la pour reprendre la bonne version.","alerte");
      /* ⚠⚠ v1.17 — BUG « QUÊTE DISPARUE, À RÉ-ACCEPTER » (24/09).
         Ici, avant, un simple alert(). Or un alert() lancé par un onglet en
         ARRIÈRE-PLAN est avalé par les navigateurs mobiles, et même vu, il se
         ferme d'un doigt : le joueur continuait à jouer dans une page qui
         n'enregistrait PLUS RIEN de ce qui vit dans `donnees` (quêtes, terrain,
         emplacements d'équipement…), tandis que les RPC (sac, crédits) passaient
         encore. Au rechargement suivant, la quête acceptée entre-temps avait
         disparu. La page se BLOQUE maintenant jusqu'au rechargement. */
      _gelerPage();
    }
    return;
  }
  console.warn("[serveur] sauvegarde refusée :", res);
}

/* Sauvegarde serveur « débounce » : appelée par sauvegarder(), max 1 écriture toutes ~2,5 s.
   v4.11 (K423) — UNE SAUVEGARDE SUR HUIT APPELS, SOUVENT POUR RIEN : le sac, les crédits, les jauges, l'XP, le terrain sont au serveur depuis
   longtemps ; bien des actions ne changent plus ici que le JOURNAL. On compare donc à la dernière sauvegarde ACCEPTÉE (_sauveVu) :
     0 rien de neuf            → rien ne part (au moins une toutes les 5 min quand on joue : elle dit aussi si la page est périmée) ;
     1 des lignes de journal   → 10 s après la dernière, 20 s au plus après la première ;
     2 le reste (quêtes, aptitudes, réglages, nouvelles reçues…) → 2,5 s, exactement comme avant.
   Quitter la page, la cacher, ou sauverMaintenant() : tout de suite, comme avant. */
let _sauveTimer = null, _sauveVu = null, _sauveJrnDepuis = 0, _sauveCredTimer = null;
const SAUVE_MS = 2500, SAUVE_JRN_MS = 10000, SAUVE_JRN_MAX = 20000, SAUVE_VEILLE_MS = 5 * 60000;
function _sauvePhoto(donnees){
  /* Des REFLETS, que le serveur tient lui-même et n'écrit jamais d'après la sauvegarde (positions v300 et v303, coque v302, réservoir v303, crédits et énergie en
     colonnes, relues par appliquerColonnesProfil) : l'énergie remonte à chaque seconde, elle aurait fait partir une sauvegarde à chaque fois. */
  const { journal, pos, posEspace, vaisseauPv, carburant, energie, energieMaj, credits, _rev:_r, _maj:_m, ...reste } = donnees || _etatSansStocks();
  return { t:Date.now(), jrn:JSON.stringify(journal || null), reste:JSON.stringify([etat.nom, etat.murOuvertA, etat.secteur, reste]) };
}
function _sauveEcart(){
  if(!_sauveVu || Date.now() - _sauveVu.t > SAUVE_VEILLE_MS) return 2;
  const p = _sauvePhoto();
  return p.reste !== _sauveVu.reste ? 2 : (p.jrn !== _sauveVu.jrn ? 1 : 0);
}
function _sauveParMinuterie(){
  _sauveTimer = null; _sauveJrnDepuis = 0;
  if(_sauveEcart() === 0){ if(typeof pousserCredits === "function") pousserCredits(); return Promise.resolve(); }
  return sauverSurServeur();
}
function planifierSauveServeur(){
  if(!SERVEUR_DISPO) return;
  clearTimeout(_sauveTimer);
  let ms = SAUVE_MS;
  if(_sauveEcart() === 1){
    if(!_sauveJrnDepuis) _sauveJrnDepuis = Date.now();
    ms = Math.max(0, Math.min(SAUVE_JRN_MS, _sauveJrnDepuis + SAUVE_JRN_MAX - Date.now()));
    clearTimeout(_sauveCredTimer); if(_creditsEnAttente() !== 0) _sauveCredTimer = setTimeout(() => { pousserCredits(); }, SAUVE_MS);   // les crédits, eux, n'attendent pas plus qu'avant
  } else _sauveJrnDepuis = 0;
  _sauveTimer = setTimeout(_sauveParMinuterie, ms);
}
/* ⚠ v0.65 — SAUVEGARDE IMMÉDIATE. Le terrain n'existait qu'en mémoire pendant
   2,5 s avant de partir au serveur. Sur téléphone, fermer l'onglet ou changer
   d'application dans cet intervalle perdait l'action : beforeunload ne se
   déclenche pas de façon fiable sur mobile. Un bâtiment payé disparaissait
   donc « pendant la nuit », en réalité au rechargement suivant.
   À utiliser pour tout ce qui coûte cher et ne se refait pas. */
async function sauverMaintenant(){
  if(!SERVEUR_DISPO) return false;
  clearTimeout(_sauveTimer);
  try{ await sauverSurServeur(); return true; }   // passe par la file (v0.70)
  catch(e){ if(typeof _catchLog==="function") _catchLog(e, "serveur.js#sauverMaintenant"); return false; }
}
/* ===========================================================
   PRÉSENCE — battement de cœur.
   `derniere_activite` n'était écrite que par sauverSurServeur(), donc
   uniquement quand le joueur AGISSAIT. Or le point vert s'éteint après
   2 minutes : quelqu'un qui lit une annonce, rédige un message ou regarde sa
   carte passait « hors ligne » l'onglet grand ouvert.
   ⚠ On n'écrit QUE `derniere_activite` — surtout pas via sauverSurServeur(),
   qui repousserait tout l'état et coûterait cent fois plus cher.
   ⚠ Rien n'est envoyé si l'onglet est masqué : un onglet oublié en arrière-plan
   ne doit pas faire croire que le joueur est là.
   =========================================================== */
const PRESENCE_MS = 60000;   // < 120 000, le seuil de _presenceEnLigne()
let _presenceDer = 0;
let _presenceVeille = 0;     // v4.00 (v359) : la veille écrit aussi la présence ; tant qu'elle répond, rien à envoyer ici
async function battementPresence(){
  if(!SERVEUR_DISPO || !etat || !etat.inscrit) return;
  if(NOVA_CONTROLE) return;   // v2.20 : en contrôle, le personnage n'apparaît pas en ligne (le serveur fait de même, v241)
  if(typeof document !== "undefined" && document.hidden) return;
  if(Date.now() - _presenceVeille < 95000) return;
  if(Date.now() - _presenceDer < PRESENCE_MS - 5000) return;   // une sauvegarde vient peut-être de le faire
  const s = await sessionActuelle(); if(!s) return;
  try{
    const { error } = await sb.from("profils")
      .update({ derniere_activite: new Date().toISOString() })
      .eq("id", s.user.id);
    if(error){ console.warn("[presence]", error.message); return; }
    _presenceDer = Date.now();
  }catch(e){ console.warn("[presence]", (e && e.message) || e); }
}
setInterval(battementPresence, PRESENCE_MS);

/* ===========================================================
   v2.07 — LE RYTHME : les relectures périodiques du serveur.
   Avant, chaque module avait son setInterval, et TOUS continuaient quand
   l'onglet était caché (jusqu'à la déconnexion des 30 minutes) : une dizaine
   de requêtes par minute pour un écran que personne ne regarde.
   Désormais une seule horloge (toutes les 15 s) lance ce qui est dû, et
   SEULEMENT si l'onglet est visible. Au retour au premier plan, elle rattrape
   d'un coup ce qui est en retard ; `auRetour` relance en plus à chaque retour,
   même à l'heure (le sac, les débris, le Protocole : comme avant).
   ⚠ Ne passent PAS par ici : la sauvegarde, l'envoi des crédits (pousserCredits),
     le filet de sortie — ce qui écrit ne doit jamais attendre.
   ⚠ Une nouvelle relecture périodique : `rythme(nom, période, fonction)`, jamais
     un setInterval qui appelle le serveur (outils/o_rythme.js liste les relectures).
   =========================================================== */
const RYTHME_PAS = 15000;
const _RYTHME = [];
function rythme(nom, periode, fn, opts){
  _RYTHME.push({ nom, periode, fn, auRetour: !!(opts && opts.auRetour), der: Date.now() });
}
function _rythmeLancer(r){
  r.der = Date.now();
  try{ const p = r.fn(); if(p && typeof p.then === "function") p.then(null, e => { if(typeof _catchLog === "function") _catchLog(e, "rythme#" + r.nom); }); }
  catch(e){ if(typeof _catchLog === "function") _catchLog(e, "rythme#" + r.nom); }
}
function _rythmeTic(retour){
  if(typeof document !== "undefined" && document.hidden) return;   // onglet caché : rien
  const t = Date.now();
  const du = _RYTHME.filter(r => (retour && r.auRetour) || t - r.der >= r.periode - 1000);
  /* v4.00 (K411) : quand quelque chose part, ce qui serait dû bientôt (aux trois quarts de sa période) part avec, dans le même lot. */
  if(du.length) for(const r of _RYTHME) if(!du.includes(r) && t - r.der >= r.periode * 0.75) du.push(r);
  du.forEach(_rythmeLancer);
}
if(typeof window !== "undefined"){
  setInterval(() => _rythmeTic(false), RYTHME_PAS);
  document.addEventListener("visibilitychange", () => { if(!document.hidden) _rythmeTic(true); });
}
document.addEventListener("visibilitychange", ()=>{ if(!document.hidden) battementPresence(); });

/* Filet : pousse la dernière version en quittant la page (meilleur effort).
   ⚠ v0.65 — beforeunload ne se déclenche PAS de façon fiable sur mobile (on
   change d'application, on verrouille l'écran). visibilitychange + pagehide
   sont les seuls signaux fiables sur iOS et Android. */
let _filetFait = false;
function _filetSauvegarde(){
  // pagehide ET visibilitychange se déclenchent tous deux en quittant : une seule fois suffit.
  if(_filetFait) return; _filetFait = true; setTimeout(()=>{ _filetFait = false; }, 1500);
  if(SERVEUR_DISPO && etat && etat.inscrit){ clearTimeout(_sauveTimer); _sauveTimer = null; if(_sauveEcart() !== 0) sauverSurServeur(); /* v4.11 : rien de neuf, rien à envoyer */ if(typeof pousserCredits==="function") pousserCredits(); }
}
window.addEventListener("beforeunload", _filetSauvegarde);
window.addEventListener("pagehide", _filetSauvegarde);
document.addEventListener("visibilitychange", ()=>{ if(document.hidden) _filetSauvegarde(); });
