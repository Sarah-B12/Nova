/* ===========================================================
   VOLER / HACKER — PvP. v1.22 : VRAIS joueurs, tout tiré par le serveur
   (vol_preparer / vol_conclure — voir plus bas et BACKEND_PLAN §38).
     • Voler  : objets. Plus risqué, moins payant. Réussite signée 70 % ;
                échec → démasqué (TON NOM), prison 45 %. Agilité. Prérequis : Discrétion.
     • Hacker : crédits (6 % + 0,02 % par point d'Intelligence, 10 % et 2 000 ₡ au plus — v2.51, K181).
                Anonyme 70 % (« un anonyme » chez la victime).
                Réussite = MINI-JEU (Intelligence = plus de temps). Prérequis : Ordinateur de hacking
                équipé + Intrusion. Risque de prison plus faible.
     • Coûte 15% d'énergie. Cible = un joueur AU HASARD présent dans la ville.
     • Intouchables : équipement porté (armes/armures) + vaisseau équipé.
     • Immunité des nouveaux (<20 j) ; une victime est protégée 48 h après un vol
       réussi, 72 h après un hack réussi, 24 h après un raté ou un vol vide (v222, v311).
     • v3.32 (v328) : en pause, ni vol, ni hack, ni évasion (le serveur refuse : « pause »).
   =========================================================== */
const VOL_ENERGIE     = 15;
/* v1.21 — 30 % → 20 % (décision de l'autrice, 27/09) : le plafond absolu de
   500 ₡ protégeait déjà les grosses fortunes ; c'étaient les PETITES que 30 %
   vidaient. Formule inchangée : 12 % + Intelligence/1000, donc 20 % atteints
   dès 80 d'Intelligence. Le texte de l'encart HACKER lit cette constante.
   v2.51 (K181, autrice) — 6 % + 0,02 % par point d'Intelligence, au plus 10 % (à 200), plafond 2 000 ₡
   (avant : 12 % + 0,1 %/pt, 20 % dès 80, plafond 500 ₡). Les 2 000 ₡ ne se prennent qu'à une victime
   d'au moins 20 000 ₡ ; les petites fortunes perdent moins qu'avant, les grosses davantage.
   ⚠ DUPLIQUÉ au serveur : vol_conclure (v270). Ici : TEXTES seulement. */
const VOL_PART_BASE   = 0.06, VOL_PART_PAR_INT = 0.0002;
const VOL_CAP_CREDITS = 0.10;
const VOL_CAP_ABS     = 2000;   // plafond absolu de crédits par hack (anti-jackpot)
const VOL_CAP_OBJETS  = 3;
/* v1.36k — XP du vol et du hack (proposition, à valider par l'autrice) :
   réussi avec butin, réussi mais vide, raté. Crédité comme partout
   (gagnerXp → xp_gagner). */
const XP_VOL_REUSSI = 8, XP_VOL_VIDE = 3, XP_VOL_RATE = 2;
const IMMUNITE_JOURS  = 20;
/* v1.97 (K107) — la victime est protégée, contre tout le monde et les deux gestes :
   après un vol réussi, un hack réussi, une tentative ratée — et, depuis la v3.12 (v311, K283), après un vol ou un
   hack réussi mais VIDE (24 h ; avant : rien, et les voleurs retombaient sur elle en boucle).
   TEXTES seulement : le serveur applique (vol_preparer, v222, v311). */
const PROTECTION_VOL_H = 48, PROTECTION_HACK_H = 72, PROTECTION_RATE_H = 24, PROTECTION_VIDE_H = 24;
const ITEM_HACK_VOL   = "fab_ordinateur_de_hacking";
let _volTimer = null, _hackTimer = null, _hackWin = null, _hackLose = null, _hackCleanup = null;

function _vfmt(ms){ return _dureePrison(ms); }   // v1.86 : j / h / min / s (était « 1434 min 12 s »)
function _apris(id){ return !!(etat.aptitudes && Array.isArray(etat.aptitudes.pris) && etat.aptitudes.pris.includes(id)); }
function aDiscretion(){ return _apris("om1"); }
function aIntrusion(){ return _apris("om4"); }
function _ordiEquipe(){ return !!(etat.equipement && (etat.equipement.arme===ITEM_HACK_VOL || etat.equipement.arme2===ITEM_HACK_VOL)); }
/* ⚠ v0.94b — LE VOL S'OUVRE HORS DE SILÈNE. Avant : « rends-toi dans une ville
   de faction », donc rien au Perchoir ni, demain, sur les sous-cartes.
   La règle est maintenant : on vole les gens qui sont LÀ — dans la même cité
   sur Silène, dans le même secteur ailleurs. C'est le serveur qui compte les
   présents (`presents_ici`), avec la même règle exactement.
   ⚠ v1.22 : le serveur applique la même règle pour DÉSIGNER la victime
     (`vol_preparer`) ; le butin n'est plus simulé. */
/* ⚠ v1.97 — LE VOL PARTOUT (K103 → K108, v222). Hors de Silène :
   · FAIRE LES POCHES se fait sur un LIEU NOMMÉ de la carte (le Perchoir, La
     Carcasse, Mousseron, Le Nid, une aire d'atterrissage, la station, le lac
     gelé…), aux joueurs présents sur ce même lieu ; en pleine nature ou en plein
     vol, personne. Rayon : celui de la carte (espaceRayon, `r` au sol).
   · HACKER se fait de n'importe où sur la carte, contre n'importe qui de la carte.
   Sur Silène, rien ne change : on vole et on hacke dans une cité, ses présents.
   Le serveur a la même liste de lieux (table vol_lieux, outils/o_vol_lieux.js). */
function lieuVolIci(){
  if(typeof horsSilene !== "function" || !horsSilene()) return null;
  const s = etat.secteur;
  let L = [], p = null, ray = l => l.r;
  if(s === "ecart" || s === "ceres"){
    if(typeof carteEspace !== "function") return null;
    L = carteEspace(s).lieux(); p = posEspace(); ray = l => espaceRayon(l);
  } else if(typeof surfaceCfg === "function" && surfaceCfg(s)){
    L = surfaceCfg(s).lieux || []; p = (typeof posSurface === "function") ? posSurface() : null;
  }
  if(!p) return null;
  let best = null, bd = Infinity;
  for(const l of L){ if(!l.nom) continue;
    const d = Math.hypot(Math.round(p.x) - l.x, Math.round(p.y) - l.y);
    if(d <= ray(l) && d < bd){ best = l; bd = d; } }
  return best;
}
function _volIci(mode){
  if(typeof horsSilene !== "function" || !horsSilene()) return (typeof enZoneFaction==="function") && enZoneFaction();
  return mode === "hack" ? true : !!lieuVolIci();
}
/* L'onglet a quelque chose à proposer ici (l'un ou l'autre geste). */
function _enVille(){ return _volIci("vol") || _volIci("hack"); }
let _volModeCourant = "vol";
/* v3.24 (v320, K296) — LE CAMBRIOLAGE. En volant (pas pour le hack), on choisit : « faire les poches » (le sac,
   comme avant) ou « cambrioler une maison » (le coffre de la victime et toute la réserve du couple, K298) :
   seulement dans une cité sur Silène, chez quelqu'un qui y a sa maison, présent ou non. Une seule protection pour
   les deux gestes (K297). La soute du vaisseau reste à l'abri (K299 : B, « pour l'instant »). Le serveur décide
   de tout (vol_preparer, vol_conclure, vol_echec) ; ici, le choix et les textes. */
let _volGesteCourant = "poches";
function _maisonIci(){ return !((typeof horsSilene === "function") && horsSilene()) && _volIci("vol"); }
/* v3.28 (v324, K307 à K309) — FOUILLER UNE SOUTE. Hors de Silène, sur un lieu (comme les poches), le second
   geste devient « fouiller une soute » : chez quelqu'un du même lieu qui a un vaisseau équipé, jusqu'à 3 objets de
   sa soute, JAMAIS le carburant (K308). Les bidons du sac restent volables aux poches (K309 : C). Sur Silène, la
   soute reste à l'abri et c'est la maison qu'on cambriole. */
function _souteIci(){ return (typeof horsSilene === "function") && horsSilene() && _volIci("vol"); }
function _lieuVolNom(mode){
  mode = mode || _volModeCourant;
  if(typeof horsSilene !== "function" || !horsSilene()) return "dans cette ville";
  if(mode === "hack") return `sur ${(typeof nomSecteur==="function") ? nomSecteur(etat.secteur) : "cette carte"}`;
  const l = lieuVolIci(); return l ? ((typeof aLieu==="function") ? aLieu(l.nom) : `à ${l.nom}`) : "ici";
}
function enPrison(){ return (etat.prisonJusqua||0) > Date.now(); }
/* ⚠⚠ v0.94 — LA PRISON NE TENAIT QUE LA MOITIÉ DU JEU.
   `agir()` refuse en prison, donc tout ce qui passe par elle était bloqué
   (miner, récolter, fabriquer, bâtir, se déplacer…). Mais tout ce qui NE passe
   pas par `agir()` restait ouvert : vendre et acheter au marché, envoyer un
   colis, publier une annonce, démolir ou reconstruire son logement. Un joueur
   emprisonné continuait de commercer depuis sa cellule.
   ⚠ Ce garde-ci n'est qu'un CONFORT D'INTERFACE. La vraie interdiction est
   côté serveur (`public.en_prison()` dans deposer_offre, acheter_offre,
   retirer_offre, poste_envoyer, publier_annonce) : le client ne protège de
   rien, il explique. Logement et terrain restent purement clients, donc non
   protégés — c'est une limite connue, pas un oubli. */
function refusPrison(quoi){
  if(typeof enPrison!=="function" || !enPrison()) return false;
  journal(`Tu es en prison — ${quoi} est impossible jusqu'à ta libération.`,"alerte");
  return true;
}
function prisonRestant(){ return Math.max(0, (etat.prisonJusqua||0)-Date.now()); }
/* ⚠⚠ v0.94 — L'OBJET RENVOYÉ PAR `sb.rpc()` N'EST PAS UNE PROMESSE.
   C'est un « thenable » PARESSEUX : il n'a QUE `then`, pas `catch` ni
   `finally`, et la requête ne part qu'au premier appel de `then`.
   `sb.rpc(« emprisonner », …).catch(()=>{})` levait donc un TypeError SYNCHRONE
   — « .catch is not a function » — avant même l'envoi. Résultat : la RPC
   n'était JAMAIS appelée, `sauvegarder()` non plus, et la ligne de journal qui
   suit l'appel ne s'affichait pas. La prison n'existait qu'en mémoire, et
   `syncPrison()` (60 s) l'effaçait en relisant le serveur.
   ⚠ RÈGLE : ne jamais chaîner `.catch` / `.finally` sur un appel Supabase.
   Soit `await`, soit `Promise.resolve(...)` qui adopte le thenable — c'est
   cette adoption qui DÉCLENCHE la requête. */
/* (v2.96 : _rpcFireAndForget, qui portait ce piège pour `emprisonner`, a été retiré avec emprisonnerJoueur — la règle
   ci-dessus reste valable partout.) */
/* v1.11 — RISQUE DE PRISON APRÈS UN ÉCHEC. Hack 35 % (10 points d'avance sur
   le vol, payés par l'équipement et l'aptitude).
   ⚠ v1.22 — CES CHIFFRES SONT TIRÉS PAR LE SERVEUR (`vol_echec`,
   v122_vol_reel.sql) : ici, ils ne servent plus qu'aux TEXTES des encarts.
   Les changer = changer les deux (BACKEND_PLAN §6). */
const RISQUE_PRISON_VOL  = 0.45;
const RISQUE_PRISON_HACK = 0.35;
/* v1.22 — SIGNATURE (décision de l'autrice, 27/09, cadrage de la traque) :
   vol RÉUSSI signé 70 % (avant : jamais), hack anonyme 70 % (inchangé).
   Vol raté : toujours repéré. Seul un vol ou un hack RÉUSSI ET SIGNÉ ouvrira
   droit à la plainte. Tirés par le serveur (`vol_conclure`, `vol_echec`) :
   ces constantes ne servent qu'aux textes. */
const CHANCE_SIGNATURE_VOL = 0.70;
const CHANCE_ANONYMAT_HACK = 0.70;
/* Sert encore à l'espionnage (espionnage.js). Le vol, lui, n'emprisonne plus
   depuis le client : c'est le serveur qui le fait, dans la même transaction. */
/* v2.96 (v298) — emprisonnerJoueur() et _vjm() retirés : l'espion raté est emprisonné PAR LE SERVEUR (espionner). */

/* ===========================================================
   v1.22 — LE VRAI VOL ENTRE JOUEURS (brique 0 de la traque)
   Avant : genererCible() fabriquait un PNJ (nom tiré d'une liste, sac et
   solde au hasard) ; butin, signature et prison se tiraient ICI.
   Maintenant tout se décide au serveur, en deux appels :
     1. vol_preparer(mode, coût) : refus AVANT dépense (personne, protégés,
        prérequis, énergie), puis débit et tirage d'une VRAIE victime parmi
        les présents (même règle que presents_ici). Renvoie { id, cible }.
     2. vol_conclure(id, réussi, score) après le mini-jeu : butin tiré dans
        le sac réel de la victime (barème `vol_risque`, copie de risqueVol),
        crédits prélevés sur son solde, signature, prison ; la victime est
        prévenue par `evenements`.
   ⚠ Le mini-jeu reste joué ici : le serveur ne peut pas prouver la victoire
     (même limite que tenter_evasion). Il borne le reste : 4 s mini, 10 min
     maxi, une tentative laissée en plan compte comme un échec.
   =========================================================== */
function _coutVol(){ return (typeof aptEnergieAction==="function") ? aptEnergieAction(VOL_ENERGIE) : VOL_ENERGIE; }
function _nomsButin(b){ return Object.keys(b||{}).map(id=>`${b[id]}× ${item(id)?item(id).nom:id}`).join(", "); }
/* `appel` = () => sb.rpc("…") : les noms de RPC restent écrits en toutes
   lettres, pour que outils/o_controle.js les croise avec pg_proc. */
async function _volRpc(appel, repere){
  try{
    let { data, error } = await appel();
    if(!error && data && data.err==="non_connecte" && typeof reprendreSession==="function" && await reprendreSession())
      ({ data, error } = await appel());
    if(error){ console.warn("[vol] "+repere+" :", error.message); return null; }
    return data;
  }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "voler.js#"+repere); return null; }
}
function _volAppliquer(d){
  if(!d) return;
  if(typeof d.energie==="number"){ etat.energie=d.energie; etat.energieMaj=Date.now(); }
  if(d.etat && typeof _appliquerEtatStocks==="function") _appliquerEtatStocks(d.etat);
  if(typeof d.solde==="number" && typeof appliquerSoldeServeur==="function") appliquerSoldeServeur(d.solde);
  if(d.prison && d.jusqua){ etat.prisonJusqua=new Date(d.jusqua).getTime(); etat.prisonFaction=d.prison_faction||null; }
}
const _VOL_REFUS = {
  personne:  ()=>_volGesteCourant === "maison" ? "Personne n'a sa maison dans cette cité : rien à cambrioler. Rien n'a été dépensé."   // v3.24
               : _volGesteCourant === "soute" ? `Personne n'a de vaisseau ${_lieuVolNom()} : aucune soute à fouiller. Rien n'a été dépensé.`   // v3.28
                 : `Personne ${_lieuVolNom()} en ce moment : tu n'as personne à cibler. Rien n'a été dépensé.`,
  proteges:  ()=>`${_volGesteCourant === "maison" ? "Ceux qui ont leur maison dans cette cité" : _volGesteCourant === "soute" ? `Ceux qui ont un vaisseau ${_lieuVolNom()}` : `Ceux qui sont ${_lieuVolNom()}`} sont protégés — nouveaux venus (< ${IMMUNITE_JOURS} j), ou visés récemment (${PROTECTION_VOL_H} h après un vol, ${PROTECTION_HACK_H} h après un hack, ${PROTECTION_RATE_H} h après une tentative ratée, ${PROTECTION_VIDE_H} h après un vol sans butin). Rien n'a été dépensé.`,
  lieu:      ()=>_volGesteCourant === "maison" ? _VOL_MAISON_TXT : _volGesteCourant === "soute" ? _VOL_SOUTE_TXT : _VOL_LIEU_TXT,
  lieu_maison:()=>_VOL_MAISON_TXT,   // v3.24
  lieu_soute: ()=>_VOL_SOUTE_TXT,    // v3.28
  geste:     ()=>"On ne cambriole qu'en volant, pas en hackant.",
  aptitude:  ()=>"Il te manque l'aptitude requise (Discrétion pour voler, Intrusion pour hacker).",
  chasseur:  ()=>"Un chasseur de primes ne vole pas.",   // v1.72 (H80)
  ordinateur:()=>"Équipe un Ordinateur de hacking pour hacker.",
  energie:   ()=>"Pas assez d'énergie.",
  mort:      ()=>"Tu es mort : impossible d'agir.",
  pause:     ()=>"Tu es en pause : ni vol ni hack tant qu'elle dure.",   // v3.32 (v328)
  prison:    ()=>"Tu es en prison."
};
const _VOL_LIEU_TXT = "Pour faire les poches : dans une cité sur Silène ; ailleurs, sur un lieu (le Perchoir, Le Nid, la station, une aire d'atterrissage…).";
const _VOL_MAISON_TXT = "Pour cambrioler une maison : dans une cité, sur Silène.";   // v3.24
const _VOL_SOUTE_TXT = "Pour fouiller une soute : hors de Silène, sur un lieu (le Perchoir, Le Nid, la station, une aire d'atterrissage…).";   // v3.28
async function _volPreparer(mode, geste){
  _volModeCourant = mode;   // v1.97 : les refus parlent du bon endroit
  _volGesteCourant = (mode === "vol" && (geste === "maison" || geste === "soute")) ? geste : "poches";   // v3.24 · v3.28 : la soute
  const d = await _volRpc(()=>sb.rpc("vol_preparer", { p_mode:mode, p_cout:_coutVol(), p_geste:_volGesteCourant }), "preparer");
  if(!d){ journal("Le serveur n'a pas répondu — rien n'a été dépensé.","alerte","vol"); return null; }
  if(!d.ok){
    if(d.err==="prison" && d.abandon){
      journal("Ta tentative précédente, laissée en plan, a mal tourné : on t'a repéré et jeté en prison.","alerte","vol");
      if(typeof syncPrison==="function") await syncPrison();
    } else journal((_VOL_REFUS[d.err]||(()=>`Action refusée par le serveur (${d.err||"réponse vide"}).`))(),"alerte","vol");
    if(typeof afficher==="function") afficher(); majVoler(); return null;
  }
  if(typeof noterEngagement==="function") noterEngagement("vol");   // v3.81 : 4 s au moins
  _volAppliquer(d);
  if(typeof sauverSurServeur==="function"){ try{ sauverSurServeur(); }catch(e){ if(typeof _catchLog==="function") _catchLog(e,"voler.js#sauver"); } }
  return d;
}
async function _volConclure(mode, prep, reussi, geste){
  const maison = mode === "vol" && geste === "maison";   // v3.24 : le cambriolage
  const soute  = mode === "vol" && geste === "soute";    // v3.28 : la soute
  const score = mode==="vol" ? agiliteEffective() : intelligenceEffective();
  if(reussi && typeof patienterMin==="function") await patienterMin("vol", 4400);   // v3.81
  const d = await _volRpc(()=>sb.rpc("vol_conclure", { p_id:prep.id, p_reussi:!!reussi, p_score:Math.round(score) }), "conclure");
  const nom = (d && d.cible) || prep.cible || "ta cible";
  if(!d || !d.ok){ journal("Le serveur n'a pas enregistré l'issue — elle comptera comme un échec.","alerte","vol"); apresAction(); majVoler(); return; }
  _volAppliquer(d);
  if(d.prison) setTimeout(_conduireEnPrison, 0);   // v1.97 : conduit tout de suite (avant : au prochain syncPrison)
  // v1.36k : le vol et le hack rapportent de l'XP (voir XP_VOL_*).
  const xp = d.reussi ? (d.vide ? XP_VOL_VIDE : XP_VOL_REUSSI) : XP_VOL_RATE;
  if(typeof gagnerXp==="function") gagnerXp(xp);
  const xpTxt = ` (+${xp} XP)`;
  /* v3.69 — le résultat dans un encart (butin avec icônes, crédits, XP). */
  const _encT = (soute ? "Soute" : maison ? "Cambriolage" : mode==="vol" ? "Vol" : "Hack") + (d.reussi ? " réussi" : " raté");
  const _encX = { xp, type: d.reussi ? "gain" : "alerte" };
  if(d.reussi && !d.vide){ if(d.butin) _encX.objets = d.butin; if(mode!=="vol" && !soute && !maison) _encX.credits = d.gain|0; }
  (typeof avecEncart==="function" ? avecEncart : (t,x,f)=>f())(_encT, _encX, ()=>{
    if(d.reussi){
      if(d.vide){
        /* v2.86 (testeuse Vortex, 11/11) : une réussite sans butin s'écrivait en ROUGE, comme un échec, et « tu fouilles…
           mais repars les mains vides » ne disait pas si le vol avait réussi. Désormais : « réussi » écrit.
           v3.11 (autrice, 15/11) : en BLEU comme les autres réussites (« gain ») — la couleur neutre était le gris de Système. */
        if(soute) journal((d.sac_plein ? `Tu as ouvert la soute de ${nom}, mais ton sac est plein : tu repars les mains vides.`
                                       : `Tu as ouvert la soute de ${nom}… mais il n'y avait rien à prendre (le carburant ne se vole pas).`)+xpTxt,"gain","vol");
        else if(maison) journal((d.sac_plein ? `Cambriolage réussi chez ${nom}, mais ton sac est plein : tu repars les mains vides.`
                                        : `Cambriolage réussi chez ${nom}… mais il n'y avait rien à prendre.`)+xpTxt,"gain","vol");
        else if(mode==="vol") journal((d.sac_plein ? `Vol réussi sur ${nom}, mais ton sac est plein : tu repars les mains vides.`
                                             : `Vol réussi sur ${nom}… mais ses poches étaient vides.`)+xpTxt,"gain","vol");
        else journal(`Hack réussi, mais le compte de ${nom} est vide.`+xpTxt,"gain","vol");
      } else if(soute){
        journal(`Soute fouillée, chez ${nom} : ${_nomsButin(d.butin)}.`+(d.sac_plein?" (sac plein : tu as dû en laisser)":"")+" "
          + (d.signe ? "Mais on t'a vu : son journal porte TON NOM." : "Personne ne t'a vu : son journal ne dira pas qui.") + xpTxt, "gain","vol");
      } else if(maison){
        journal(`Cambriolage réussi chez ${nom} : ${_nomsButin(d.butin)}.`+(d.sac_plein?" (sac plein : tu as dû en laisser)":"")+" "
          + (d.signe ? "Mais on t'a vu : son journal porte TON NOM." : "Personne ne t'a vu : son journal ne dira pas qui.") + xpTxt, "gain","vol");
      } else if(mode==="vol"){
        journal(`Vol réussi sur ${nom} : ${_nomsButin(d.butin)}.`+(d.sac_plein?" (sac plein : tu as dû en laisser)":"")+" "
          + (d.signe ? "Mais on t'a vu : son journal porte TON NOM." : "Personne ne t'a vu : son journal ne dira pas qui.") + xpTxt, "gain","vol");
      } else {
        journal(`Hack réussi : +${d.gain} ₡ siphonnés à ${nom}. `
          + (d.signe ? "Ta signature est passée : son journal porte TON NOM." : "Son journal ne verra qu'« un anonyme ».") + xpTxt, "gain","vol");
      }
    } else if(d.pique){
      /* v2.06 (K122) : la cible porte une pique du Fléau. Le mini-jeu était gagné ; la
         tentative échoue quand même. Son journal ne dit pas qui (jamais de plainte). */
      journal((soute ? `Tu ouvrais la soute, chez ${nom}… et tu t'es pris dans une pique noire plantée à côté. Tu repars les mains vides.`
             : maison ? `Tu forçais la porte, chez ${nom}… et tu t'es pris dans une pique noire plantée devant. Tu repars les mains vides.`
             : mode==="vol" ? `Tu tenais les poches de ${nom}… et tu t'es pris dans une pique noire plantée devant chez ${nom}. Tu repars les mains vides.`
                            : `Ton intrusion chez ${nom} s'est prise dans une pique noire. Tu repars les mains vides.`)
        + " Son journal ne dira pas qui." + xpTxt, "alerte", "vol");
      if(d.prison) journal(mode==="vol" ? "Pris la main dans le sac : direction la prison." : "Ta trace a été remontée : prison.","alerte","vol");
    } else {
      if(soute) journal(`Échec ! On t'a repéré près du vaisseau de ${nom} — ton nom apparaît dans son journal.`+xpTxt,"alerte","vol");   // v3.28
      else if(maison) journal(`Échec ! On t'a repéré chez ${nom} — ton nom apparaît dans son journal.`+xpTxt,"alerte","vol");   // v3.24
      else if(mode==="vol") journal(`Échec ! ${nom} t'a repéré — ton nom apparaît dans son journal.`+xpTxt,"alerte","vol");
      else journal(`Hack échoué sur ${nom}. `+(d.signe ? "Ta signature est passée : il sait QUI a essayé." : "Son journal : « un anonyme a tenté de me pirater ».")+xpTxt,"alerte","vol");
      if(d.prison) journal(mode==="vol" ? "Pris la main dans le sac : direction la prison." : "Ta trace a été remontée : prison.","alerte","vol");
    }
  });
  apresAction(); majVoler();
}

/* ---------- Actions ---------- */
async function tenterVoler(geste){
  const maison = geste === "maison";   // v3.24 : sans argument, faire les poches (comme avant)
  const soute  = geste === "soute";    // v3.28
  if(enPrison()){ journal("Tu es en prison.","alerte"); return; }
  if(maison ? !_maisonIci() : soute ? !_souteIci() : !_volIci("vol")){ journal(maison ? _VOL_MAISON_TXT : soute ? _VOL_SOUTE_TXT : _VOL_LIEU_TXT,"alerte"); return; }
  if(!aDiscretion()){ journal("Il te faut l'aptitude Discrétion pour voler.","alerte"); return; }
  const g = maison ? "maison" : soute ? "soute" : "poches";
  const prep = await _volPreparer("vol", g); if(!prep) return;
  lancerMiniVol(()=>_volConclure("vol", prep, true, g), ()=>_volConclure("vol", prep, false, g));
}
function tenterCambrioler(){ return tenterVoler("maison"); }   // v3.24
function tenterFouillerSoute(){ return tenterVoler("soute"); }   // v3.28
async function tenterHacker(){
  if(enPrison()){ journal("Tu es en prison.","alerte"); return; }
  if(!_volIci("hack")){ journal("Pour hacker : dans une cité sur Silène ; ailleurs, n'importe où sur la carte.","alerte"); return; }
  if(!_ordiEquipe()){ journal("Équipe un Ordinateur de hacking pour hacker.","alerte"); return; }
  if(!aIntrusion()){ journal("Il te faut l'aptitude Intrusion pour hacker.","alerte"); return; }
  const prep = await _volPreparer("hack"); if(!prep) return;
  lancerMiniHack(()=>_volConclure("hack", prep, true), ()=>_volConclure("hack", prep, false));
}

/* ---------- Mini-jeux de hack (1 au hasard) ---------- */
/* v2.29 — retour d'une testeuse (tablette) : « si j'appuie trop fort, ça déclenche les raccourcis et ça me bloque
   le jeu ». Un appui long ou appuyé lançait la sélection du texte et le menu de l'appui long (Copier, Rechercher…),
   qui interrompent le geste. Dans la fenêtre de piratage : ni sélection, ni menu (sauf dans un champ de saisie). */
function _hackModal(){ let m=document.querySelector("#hack-modale"); if(!m){ m=document.createElement("div"); m.id="hack-modale"; m.hidden=true; document.body.appendChild(m);
  const champ = e => e.target && e.target.closest && e.target.closest("input, textarea");
  m.addEventListener("contextmenu", e => { if(!champ(e)) e.preventDefault(); });
  m.addEventListener("selectstart", e => { if(!champ(e)) e.preventDefault(); });
} return m; }
function _hackClear(){ if(_hackTimer){ clearInterval(_hackTimer); _hackTimer=null; } }
function _hackFin(ok){ if(_hackCleanup){ try{_hackCleanup();}catch(e){ if(typeof _catchLog==="function") _catchLog(e, "voler.js#1"); } _hackCleanup=null; } _hackClear(); const m=_hackModal(); m.hidden=true; m.innerHTML=""; const cb=ok?_hackWin:_hackLose; _hackWin=_hackLose=null; if(cb) cb(); }
// Chaque entrée : { t:titre, c:consigne (lue avant de lancer), f:fonction du jeu }
const POOL_HACK = [
  { t:"🖥 Labyrinthe d'accès", c:"Incline le plateau (flèches du clavier ou pavé tactile) pour amener la bille dans la sortie orange.", f:_miniLabyrinthe },
  { t:"🖥 Traçage de route",   c:"Clique toujours le nœud le plus proche du dernier atteint. Une seule erreur = échec. 3 manches de plus en plus denses.", f:_miniCheminement },
  { t:"🖥 Routage de flux",    c:"Tourne les conduits (clic) pour relier l'entrée à la sortie. Le circuit alimenté passe en orange.", f:_miniRoutage }
];
const POOL_VOL = [
  { t:"🖥 Décodeur",           c:"Casse le code de 4 cœurs. Après chaque essai : ● bien placé · ○ présent mais mal placé. 8 essais.", f:_miniMastermind },
  { t:"🖥 Grille laser",       c:"Guide l'intrus (souris ou doigt) du sas bleu à la sortie orange. Passe par la brèche qui glisse le long de chaque faisceau. Un contact te renvoie au départ.", f:_miniLaser },
  { t:"🖥 Bypass du pare-feu", c:"Détruis (clic) les sondes ⚠ avant le pare-feu. Laisse passer les paquets ✓ — ne les clique pas.", f:_miniBypass }
];
// Écran de consigne + bouton Jouer : le jeu (et le chrono) ne démarre qu'au clic.
function _miniDemarrer(j){
  const m=_hackModal();
  m.innerHTML=_hackCadre(j.t, `<p class="hk-sous">${j.c}</p><p class="itip-gris" style="text-align:center;margin:4px 0 0">Le compte à rebours démarre quand tu cliques.</p><div class="hk-go"><button class="mini" id="hk-jouer">▶ Jouer</button></div>`);
  m.hidden=false;
  const ab=m.querySelector("#hk-abandon"); if(ab) ab.addEventListener("click",()=>_hackFin(false));
  m.querySelector("#hk-jouer").addEventListener("click",()=> j.f(m));
}
function lancerMiniVol(onWin,onLose){ _hackStyle(); _hackWin=onWin; _hackLose=onLose; _miniDemarrer(POOL_VOL[Math.floor(Math.random()*POOL_VOL.length)]); }
function lancerMiniHack(onWin,onLose){ _hackStyle(); _hackWin=onWin; _hackLose=onLose; _miniDemarrer(POOL_HACK[Math.floor(Math.random()*POOL_HACK.length)]); }
function _hackCadre(titre, inner){
  return `<div class="picker-cadre hk-cadre"><div class="picker-tete"><b>${titre}</b><span class="hk-chrono" id="hk-chrono"></span></div>${inner}<button class="mini danger" id="hk-abandon" style="margin-top:12px">Abandonner</button></div>`;
}
function _hackChrono(m, temps){
  const ab=m.querySelector("#hk-abandon"); if(ab) ab.addEventListener("click",()=>_hackFin(false));
  const fin=Date.now()+temps, el=m.querySelector("#hk-chrono"); _hackClear();
  _hackTimer=setInterval(()=>{ const r=fin-Date.now(); if(el) el.textContent=_vfmt(r); if(r<=0) _hackFin(false); },200);
}

/* labyrinthe à bascule : maze aléatoire (génération), incliner aux flèches ou au pavé */
const LAB_M = 13;   // taille logique (impair) — plus grand = plus difficile
/* v3.12 (K282, retour de Vortex sur iPad) — le temps : 25 s (avant 17) + 0,03 s par point d'Intelligence. Mesuré :
   un joueur parfait met 9 s en moyenne, 12 s au pire (chemin de 55 cases et 17 virages en moyenne). */
const LAB_TEMPS_MS = 25000, LAB_MS_PAR_INT = 30;
/* v3.12 (K282) — l'aide aux virages : on pousse vers une ouverture et la bille bute parce qu'elle n'est pas tout à
   fait en face (il fallait être à 0,2 case près ; au pavé, d'un seul pouce, presque impossible). Si son centre est
   dans la rangée (ou la colonne) de l'ouverture, elle y glisse, un peu à chaque image. Rend [x, y]. */
function _labGlisser(g, M, CS, R, px, py, ax, ay, k, collide){
  if(ax && collide(px + ax * 1.5, py)){
    const r = Math.floor(py / CS), c = Math.floor((px + ax * (R + 1.5)) / CS);
    if(r > 0 && r < M - 1 && c > 0 && c < M - 1 && g[r][c] === 0){
      const d = (r + 0.5) * CS - py, s = Math.sign(d) * Math.min(Math.abs(d), 1.6 * k);
      if(s && !collide(px, py + s)) py += s;
    }
  }
  if(ay && collide(px, py + ay * 1.5)){
    const c = Math.floor(px / CS), r = Math.floor((py + ay * (R + 1.5)) / CS);
    if(r > 0 && r < M - 1 && c > 0 && c < M - 1 && g[r][c] === 0){
      const d = (c + 0.5) * CS - px, s = Math.sign(d) * Math.min(Math.abs(d), 1.6 * k);
      if(s && !collide(px + s, py)) px += s;
    }
  }
  return [px, py];
}
function _genMaze(M){
  const g=Array.from({length:M},()=>Array(M).fill(1));
  const st=[[1,1]]; g[1][1]=0; const dirs=[[0,2],[0,-2],[2,0],[-2,0]];
  while(st.length){
    const [r,c]=st[st.length-1];
    const opts=dirs.map(([dr,dc])=>[r+dr,c+dc,dr,dc]).filter(([nr,nc])=>nr>0&&nr<M-1&&nc>0&&nc<M-1&&g[nr][nc]===1);
    if(!opts.length){ st.pop(); continue; }
    const [nr,nc,dr,dc]=opts[Math.floor(Math.random()*opts.length)];
    g[r+dr/2][c+dc/2]=0; g[nr][nc]=0; st.push([nr,nc]);
  }
  return g;
}
function _miniLabyrinthe(m){
  m.hidden=false;
  const M=LAB_M, BOX=300, CS=BOX/M, R=CS*0.30, g=_genMaze(M);
  const _loin=()=>{ const dist=Array.from({length:M},()=>Array(M).fill(-1)); dist[1][1]=0; const q=[[1,1]]; let far=[M-2,M-2], fd=0;
    while(q.length){ const [r,c]=q.shift();
      for(const [a,b] of [[0,1],[1,0],[-1,0],[0,-1]]){ const nr=r+a,nc=c+b;
        if(nr>0&&nr<M-1&&nc>0&&nc<M-1&&g[nr][nc]===0&&dist[nr][nc]<0){ dist[nr][nc]=dist[r][c]+1; if(dist[nr][nc]>fd){ fd=dist[nr][nc]; far=[nr,nc]; } q.push([nr,nc]); } } }
    return far; };
  const [erow,ecol]=_loin();
  let px=CS*1.5, py=CS*1.5, vx=0, vy=0;
  const ex=ecol*CS+CS/2, ey=erow*CS+CS/2;
  let walls="";
  for(let r=0;r<M;r++) for(let c=0;c<M;c++) if(g[r][c]===1) walls+=`<i class="lab-mur" style="left:${c*CS}px;top:${r*CS}px;width:${CS+0.6}px;height:${CS+0.6}px"></i>`;
  const inner=`<p class="hk-sous">Incline le plateau (flèches ou pavé) pour amener la bille dans la sortie orange.</p>
    <div class="lab-scene"><div class="lab-box" id="lab-box">${walls}
      <i class="lab-sortie" style="left:${ex-CS*0.45}px;top:${ey-CS*0.45}px;width:${CS*0.9}px;height:${CS*0.9}px"></i>
      <i class="lab-bille" id="lab-bille" style="width:${R*2}px;height:${R*2}px;left:${px-R}px;top:${py-R}px"></i></div></div>
    <div class="lab-pad"><button data-d="ArrowUp">▲</button><div><button data-d="ArrowLeft">◀</button><button data-d="ArrowDown">▼</button><button data-d="ArrowRight">▶</button></div></div>`;
  m.innerHTML=_hackCadre("🖥 Labyrinthe d'accès", inner);
  const box=m.querySelector("#lab-box"), bille=m.querySelector("#lab-bille");
  const keys={};
  const kd=e=>{ if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){ keys[e.key]=true; e.preventDefault(); } };
  const ku=e=>{ if(keys[e.key]!==undefined) keys[e.key]=false; };
  window.addEventListener("keydown",kd); window.addEventListener("keyup",ku);
  m.querySelectorAll(".lab-pad button").forEach(b=>{ const d=b.dataset.d;
    const on=e=>{ e.preventDefault(); try{ b.setPointerCapture(e.pointerId); }catch(_){} keys[d]=true; }, off=()=>{ keys[d]=false; };
    b.addEventListener("pointerdown",on); b.addEventListener("pointerup",off); b.addEventListener("pointerleave",off);
    b.addEventListener("pointercancel",off); });   // v2.29 : interrompue par la tablette → relâchée, jamais coincée
  function collide(x,y){
    for(const [qx,qy] of [[x-R,y-R],[x+R,y-R],[x-R,y+R],[x+R,y+R]]){
      const c=Math.floor(qx/CS), r=Math.floor(qy/CS);
      if(r<0||c<0||r>=M||c>=M||g[r][c]===1) return true;
    } return false;
  }
  let raf=null; const _pi={};   // v2.00 : même vitesse à 60 et à 144 images/s (pasImage, config.js)
  function frame(now){
    const k=pasImage(now,_pi);
    const ax=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0), ay=(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0);
    [px, py] = _labGlisser(g, M, CS, R, px, py, ax, ay, k, collide);   // v3.12 (K282)
    const fr=Math.pow(0.90,k); vx=(vx+ax*0.32*k)*fr; vy=(vy+ay*0.32*k)*fr;
    const sp=Math.hypot(vx,vy), MX=CS*0.42; if(sp>MX){ vx=vx/sp*MX; vy=vy/sp*MX; }
    let nx=px+vx*k; if(!collide(nx,py)) px=nx; else vx*=-0.25;
    let ny=py+vy*k; if(!collide(px,ny)) py=ny; else vy*=-0.25;
    bille.style.left=(px-R)+"px"; bille.style.top=(py-R)+"px";
    box.style.transform=`rotateX(${-ay*9}deg) rotateY(${ax*9}deg)`;
    if(Math.hypot(px-ex,py-ey)<CS*0.5){ _hackFin(true); return; }
    raf=requestAnimationFrame(frame);
  }
  _hackCleanup=()=>{ window.removeEventListener("keydown",kd); window.removeEventListener("keyup",ku); if(raf) cancelAnimationFrame(raf); };
  raf=requestAnimationFrame(frame);
  _hackChrono(m, LAB_TEMPS_MS + Math.round((typeof intelligenceEffective==="function"?intelligenceEffective():0)*LAB_MS_PAR_INT));   // v3.12 (K282) : 17 s → 25 s
}
/* path finder : 3 manches, cliquer toujours le nœud le plus proche du dernier atteint */
function _miniCheminement(m){
  m.hidden=false;
  const W=330, H=280, MANCHES=3, NS="http://www.w3.org/2000/svg"; let manche=0;
  const inner=`<p class="hk-sous">Clique toujours le nœud le <b>plus proche</b> du dernier atteint. Une erreur = échec. 3 manches.</p>
    <svg class="pf-svg" id="pf-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"></svg>
    <p class="itip-gris" id="pf-lbl"></p>`;
  m.innerHTML=_hackCadre("🖥 Traçage de route", inner);
  const svg=m.querySelector("#pf-svg"), lbl=m.querySelector("#pf-lbl");
  let current=null, remaining=[], preline=null;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function place(n){ const arr=[], mg=22, mind=36; let t=0;
    while(arr.length<n && t<4000){ t++; const x=mg+Math.random()*(W-2*mg), y=mg+Math.random()*(H-2*mg);
      if(arr.every(d=>Math.hypot(d.x-x,d.y-y)>=mind)) arr.push({x,y}); } return arr; }
  function nearest(){ let b=null,bd=Infinity; for(const d of remaining){ const dd=dist(current,d); if(dd<bd){bd=dd;b=d;} } return b; }
  function majPre(){ if(preline&&current){ preline.setAttribute("x1",current.x); preline.setAttribute("y1",current.y); preline.setAttribute("x2",current.x); preline.setAttribute("y2",current.y); } }
  function rendre(){
    svg.innerHTML="";
    const dots=place(6+manche*3);
    current=dots[0]; remaining=dots.slice(1);
    lbl.textContent=`Manche ${manche+1}/${MANCHES} · ${dots.length} nœuds`;
    preline=document.createElementNS(NS,"line"); preline.setAttribute("class","pf-preline"); svg.appendChild(preline);
    dots.forEach((d,i)=>{ const c=document.createElementNS(NS,"circle");
      c.setAttribute("cx",d.x); c.setAttribute("cy",d.y); c.setAttribute("r",8);
      c.setAttribute("class", i===0?"pf-dot pf-start":"pf-dot"); d.el=c;
      c.addEventListener("click",()=>clic(d)); svg.appendChild(c); });
    majPre();
  }
  function clic(d){
    if(!remaining.includes(d)){ if(d!==current){ d.el.classList.add("pf-bad"); _hackFin(false); } return; }
    if(d!==nearest()){ d.el.classList.add("pf-bad"); _hackFin(false); return; }
    const ln=document.createElementNS(NS,"line");
    ln.setAttribute("x1",current.x); ln.setAttribute("y1",current.y); ln.setAttribute("x2",d.x); ln.setAttribute("y2",d.y);
    ln.setAttribute("class","pf-line"); svg.insertBefore(ln, svg.firstChild);
    d.el.classList.add("pf-visited"); remaining=remaining.filter(x=>x!==d); current=d;
    if(!remaining.length){ if(++manche>=MANCHES){ _hackFin(true); return; } rendre(); return; }
    majPre();
  }
  const mm=e=>{ if(!preline||!current) return; const r=svg.getBoundingClientRect();
    preline.setAttribute("x2",(e.clientX-r.left)*(W/r.width)); preline.setAttribute("y2",(e.clientY-r.top)*(H/r.height)); };
  svg.addEventListener("mousemove",mm);
  _hackCleanup=()=>{ svg.removeEventListener("mousemove",mm); };
  rendre();
  _hackChrono(m, 34000 + Math.round((typeof intelligenceEffective==="function"?intelligenceEffective():0)*30));
}
/* routage de flux : tourner les conduits pour relier l'entrée à la sortie (board aléatoire, toujours solvable) */
function _miniRoutage(m){
  m.hidden=false;
  const ROWS=5, COLS=5, CS=52, NS="http://www.w3.org/2000/svg";
  const cells=Array.from({length:ROWS},()=>Array(COLS).fill(0));
  let sr, dr, path=null;                          // chemin borné à 7-13 cases : non-trivial mais toujours faisable dans le temps
  for(let att=0; att<30; att++){
    const s=1+Math.floor(Math.random()*(ROWS-2)), d=1+Math.floor(Math.random()*(ROWS-2));
    const vis=Array.from({length:ROWS},()=>Array(COLS).fill(false)), p=[];
    (function dfs(r,c){ vis[r][c]=true; p.push([r,c]); if(r===d&&c===COLS-1) return true;
      for(const [a,b] of [[0,1],[1,0],[-1,0],[0,-1]].sort(()=>Math.random()-0.5)){ const nr=r+a,nc=c+b;
        if(nr>=0&&nr<ROWS&&nc>=0&&nc<COLS&&!vis[nr][nc]&&dfs(nr,nc)) return true; } p.pop(); return false; })(s,0);
    if(!path || p.length<path.length){ path=p; sr=s; dr=d; }
    if(p.length>=7 && p.length<=13){ path=p; sr=s; dr=d; break; }
  }
  const bit=(r,c,tr,tc)=> tr<r?1 : tc>c?2 : tr>r?4 : 8;
  for(let i=0;i<path.length;i++){ const [r,c]=path[i]; let mk=0;
    mk |= i>0 ? bit(r,c,path[i-1][0],path[i-1][1]) : 8;
    mk |= i<path.length-1 ? bit(r,c,path[i+1][0],path[i+1][1]) : 2;
    cells[r][c]=mk; }
  const decoys=[3,6,12,9,5,10];
  for(let r=0;r<ROWS;r++) for(let c=0;c<COLS;c++) if(!cells[r][c]) cells[r][c]=decoys[Math.floor(Math.random()*decoys.length)];
  const rotCW=x=>((x&7)<<1)|((x&8)>>3);
  for(let r=0;r<ROWS;r++) for(let c=0;c<COLS;c++){ let k=Math.floor(Math.random()*4); while(k-->0) cells[r][c]=rotCW(cells[r][c]); }

  const inner=`<p class="hk-sous">Tourne les conduits (clic) pour relier l'entrée à la sortie avant la coupure. Le circuit alimenté passe en orange.</p>
    <svg class="rt-svg" id="rt-svg" viewBox="-16 -6 ${COLS*CS+32} ${ROWS*CS+12}"></svg>`;
  m.innerHTML=_hackCadre("🖥 Routage de flux", inner);
  const svg=m.querySelector("#rt-svg");
  function energ(){ const en=Array.from({length:ROWS},()=>Array(COLS).fill(false)), q=[];
    if(cells[sr][0]&8){ en[sr][0]=true; q.push([sr,0]); }
    const D=[[1,-1,0,4],[2,0,1,8],[4,1,0,1],[8,0,-1,2]];
    while(q.length){ const [r,c]=q.shift(), mm=cells[r][c];
      for(const [b,a,d,o] of D){ if(!(mm&b)) continue; const nr=r+a,nc=c+d;
        if(nr<0||nr>=ROWS||nc<0||nc>=COLS) continue; if(!en[nr][nc]&&(cells[nr][nc]&o)){ en[nr][nc]=true; q.push([nr,nc]); } } }
    return en; }
  const gagne=en=> en[dr][COLS-1] && (cells[dr][COLS-1]&2);
  function draw(){
    const en=energ(); let h="";
    h+=`<path d="M -14 ${sr*CS+CS/2-6} L -3 ${sr*CS+CS/2} L -14 ${sr*CS+CS/2+6} Z" class="rt-port on"/>`;
    h+=`<path d="M ${COLS*CS+3} ${dr*CS+CS/2-6} L ${COLS*CS+14} ${dr*CS+CS/2} L ${COLS*CS+3} ${dr*CS+CS/2+6} Z" class="rt-port ${gagne(en)?'on':''}"/>`;
    for(let r=0;r<ROWS;r++) for(let c=0;c<COLS;c++){
      const cx=c*CS+CS/2, cy=r*CS+CS/2, mm=cells[r][c], cls=en[r][c]?"rt-pipe on":"rt-pipe";
      const pts={1:[cx,r*CS],2:[(c+1)*CS,cy],4:[cx,(r+1)*CS],8:[c*CS,cy]};
      for(const b of [1,2,4,8]) if(mm&b) h+=`<line x1="${cx}" y1="${cy}" x2="${pts[b][0]}" y2="${pts[b][1]}" class="${cls}"/>`;
      h+=`<circle cx="${cx}" cy="${cy}" r="4" class="${en[r][c]?'rt-hub on':'rt-hub'}"/>`;
      h+=`<rect x="${c*CS}" y="${r*CS}" width="${CS}" height="${CS}" class="rt-cell" data-r="${r}" data-c="${c}"/>`;
    }
    svg.innerHTML=h;
    svg.querySelectorAll(".rt-cell").forEach(el=>el.addEventListener("click",()=>{
      const r=+el.dataset.r, c=+el.dataset.c; cells[r][c]=rotCW(cells[r][c]);
      if(gagne(energ())){ draw(); _hackFin(true); return; } draw();
    }));
  }
  draw();
  _hackChrono(m, 28000 + Math.round((typeof intelligenceEffective==="function"?intelligenceEffective():0)*30));
}
/* Mastermind — casser un code de cœurs (feedback bien placé / présent). Jeu de VOL. */
function _miniMastermind(m){
  m.hidden=false;
  const N=4, K=6, MAXG=8, COLS=["#ff8a3d","#5aa8e6","#8bd450","#c98bff","#ffd23d","#ff5257"];
  const code=Array.from({length:N},()=>Math.floor(Math.random()*K));
  let guess=[], history=[];
  const inner=`<p class="hk-sous">Casse le code de ${N} cœurs. Après chaque essai : ● bien placé · ○ présent mais mal placé. ${MAXG} essais.</p>
    <div id="mm-board"></div><div id="mm-palette"></div>
    <div class="quete-rep" style="justify-content:center"><button class="mini" id="mm-valider" disabled>Valider</button><button class="mini" id="mm-clear">Effacer</button></div>`;
  m.innerHTML=_hackCadre("🖥 Décodeur", inner);
  const board=m.querySelector("#mm-board"), pal=m.querySelector("#mm-palette"), bV=m.querySelector("#mm-valider"), bC=m.querySelector("#mm-clear");
  pal.innerHTML=COLS.map((col,i)=>`<button class="mm-orbe" style="--c:${col}" data-col="${i}"></button>`).join("");
  pal.querySelectorAll("[data-col]").forEach(b=>b.addEventListener("click",()=>{ if(guess.length<N){ guess.push(+b.dataset.col); render(); } }));
  bC.addEventListener("click",()=>{ guess=[]; render(); });
  bV.addEventListener("click",valider);
  function feedback(g){ let black=0, white=0; const cc=code.slice(), gg=g.slice();
    for(let i=0;i<N;i++) if(gg[i]===cc[i]){ black++; cc[i]=-1; gg[i]=-2; }
    for(let i=0;i<N;i++){ if(gg[i]<0) continue; const j=cc.indexOf(gg[i]); if(j>=0){ white++; cc[j]=-1; } }
    return {black,white}; }
  function valider(){
    if(guess.length!==N) return;
    const fb=feedback(guess); history.push({g:guess.slice(),b:fb.black,w:fb.white});
    if(fb.black===N){ render(); _hackFin(true); return; }
    guess=[]; if(history.length>=MAXG){ render(); _hackFin(false); return; } render();
  }
  const orb=i=> i==null?`<i class="mm-slot"></i>`:`<i class="mm-slot plein" style="--c:${COLS[i]}"></i>`;
  function pegs(b,w){ let p=""; for(let i=0;i<b;i++) p+='<i class="mm-peg noir"></i>'; for(let i=0;i<w;i++) p+='<i class="mm-peg blanc"></i>'; for(let i=b+w;i<N;i++) p+='<i class="mm-peg vide"></i>'; return p; }
  function render(){
    let h=""; history.forEach(row=>{ h+=`<div class="mm-ligne">${row.g.map(orb).join("")}<span class="mm-fb">${pegs(row.b,row.w)}</span></div>`; });
    if(history.length<MAXG){ let s=""; for(let i=0;i<N;i++) s+=orb(i<guess.length?guess[i]:null); h+=`<div class="mm-ligne actif">${s}<span class="mm-fb"></span></div>`; }
    board.innerHTML=h; bV.disabled=guess.length!==N;
  }
  render();
  /* v0.91 — 58 s pour huit essais laissaient 7 s par coup, déduction comprise :
     le seul mini-jeu où il faut RÉFLÉCHIR était aussi le plus pressé. 95 s, et
     l'Agilité pèse plus (40 ms/pt au lieu de 30). */
  _hackChrono(m, 95000 + Math.round((typeof agiliteEffective==="function"?agiliteEffective():0)*40));
}
/* Faisceaux laser — guider l'intrus (souris/doigt) du sas à la sortie sans toucher les rayons. Jeu de VOL. */
function _miniLaser(m){
  m.hidden=false;
  const W=320, H=280, R=7, PAD=44, mid1=PAD, mid2=W-PAD;
  const cy0=H/2, agi=(typeof agiliteEffective==="function"?agiliteEffective():0);
  const nb=3, gapH=16, LEN=Math.hypot(W,H)+80, beams=[];
  for(let i=0;i<nb;i++){
    const ang=(Math.random()<0.5?1:-1)*(30+Math.random()*22)*Math.PI/180;   // ±30..52°
    const cx=mid1+(i+1)*(mid2-mid1)/(nb+1);                                  // barrieres reparties (chacune traverse toute la zone)
    beams.push({ ang, cx, cy:cy0, dx:Math.cos(ang), dy:Math.sin(ang),
      gapAmp:82+Math.random()*22, gapSp:(0.5+Math.random()*0.4)*(1-Math.min(0.4,agi/700)), gapPh:Math.random()*6.28, gapS:0 });
  }
  let px=PAD/2, py=H/2, tx=px, ty=py, dead=false, deadT=0;
  const inner=`<p class="hk-sous">Guide l'intrus (souris ou doigt) du sas bleu à la sortie orange. Passe par la <b>brèche</b> qui glisse le long de chaque faisceau. Un contact te renvoie au départ.</p>
    <div class="ls-area" id="ls-area"><div class="ls-start"></div><div class="ls-exit"></div>
      ${beams.map((b,i)=>`<div class="ls-beam" id="ls-b${i}"></div>`).join("")}
      <div class="ls-dot" id="ls-dot"></div></div>`;
  m.innerHTML=_hackCadre("🖥 Grille laser", inner);
  const area=m.querySelector("#ls-area"), dot=m.querySelector("#ls-dot"), bel=beams.map((b,i)=>m.querySelector("#ls-b"+i));
  beams.forEach((b,i)=>{ bel[i].style.width=LEN+"px"; bel[i].style.left=b.cx+"px"; bel[i].style.top=b.cy+"px"; bel[i].style.transform=`translate(-50%,-50%) rotate(${b.ang}rad)`; });
  const move=e=>{ const r=area.getBoundingClientRect();
    tx=Math.max(R,Math.min(W-R,(e.clientX-r.left)*(W/r.width))); ty=Math.max(R,Math.min(H-R,(e.clientY-r.top)*(H/r.height))); };
  area.addEventListener("pointermove",move);
  // v2.29 : au toucher, la cible part tout de suite, et le doigt reste « tenu » même s'il glisse hors du cadre.
  const down=e=>{ e.preventDefault(); try{ area.setPointerCapture(e.pointerId); }catch(_){} move(e); };
  area.addEventListener("pointerdown",down);
  function hit(){ dead=true; deadT=performance.now(); px=PAD/2; py=H/2; tx=px; ty=py; dot.classList.add("mort"); dot.style.left=(px-R)+"px"; dot.style.top=(py-R)+"px"; }
  let raf=null, t0=performance.now(); const _pi={};   // v2.00 : pasImage
  function frame(now){
    const t=(now-t0)/1000, k=pasImage(now,_pi);
    for(let i=0;i<nb;i++){ const b=beams[i];
      b.gapS=b.gapAmp*Math.sin(t*b.gapSp*Math.PI+b.gapPh);
      const A=Math.max(0,Math.min(100,(LEN/2+b.gapS-gapH)/LEN*100)), B=Math.max(0,Math.min(100,(LEN/2+b.gapS+gapH)/LEN*100));
      const mk=`linear-gradient(90deg,#000 ${A}%,transparent ${A}%,transparent ${B}%,#000 ${B}%)`;
      bel[i].style.webkitMaskImage=mk; bel[i].style.maskImage=mk; }
    if(!dead){
      const dx=tx-px, dy=ty-py, d=Math.hypot(dx,dy), MX=4.2*k;
      if(d>MX){ px+=dx/d*MX; py+=dy/d*MX; } else { px=tx; py=ty; }
      dot.style.left=(px-R)+"px"; dot.style.top=(py-R)+"px";
      if(px>=mid2){ _hackFin(true); return; }
      if(px>mid1-R && px<mid2+R){
        for(const b of beams){
          const perp=Math.abs((px-b.cx)*b.dy-(py-b.cy)*b.dx);
          if(perp<R+3){ const s=(px-b.cx)*b.dx+(py-b.cy)*b.dy; if(Math.abs(s-b.gapS)>=gapH){ hit(); break; } }
        }
      }
    } else if(now-deadT>500){ dead=false; dot.classList.remove("mort"); }
    raf=requestAnimationFrame(frame);
  }
  _hackCleanup=()=>{ area.removeEventListener("pointermove",move); area.removeEventListener("pointerdown",down); if(raf) cancelAnimationFrame(raf); };
  raf=requestAnimationFrame(frame);
  _hackChrono(m, 22000 + Math.round((typeof agiliteEffective==="function"?agiliteEffective():0)*35));
}
/* Bypass de pare-feu — détruire les sondes avant le pare-feu, laisser passer les paquets. Jeu de VOL. */
function _miniBypass(m){
  m.hidden=false;
  const W=340, H=180, GATE=W-56, TOTAL=16;
  const agi=(typeof agiliteEffective==="function"?agiliteEffective():0), base=0.9-Math.min(0.4,agi/600);
  let integrite=100, spawned=0, resolved=0, dead=false, packets=[], raf=null, lastSpawn=0;
  const inner=`<p class="hk-sous">Détruis (clic) les <b style="color:#ff5257">sondes ⚠</b> avant le pare-feu. Laisse passer les <b style="color:#5aa8e6">paquets ✓</b> — ne les clique pas.</p>
    <div class="bp-integ"><div class="bp-integ-bar" id="bp-bar"></div></div>
    <div class="bp-area" id="bp-area"><div class="bp-gate"></div><div class="bp-reste" id="bp-reste"></div></div>`;
  m.innerHTML=_hackCadre("🖥 Bypass du pare-feu", inner);
  const area=m.querySelector("#bp-area"), bar=m.querySelector("#bp-bar"), reste=m.querySelector("#bp-reste");
  function maj(){ bar.style.width=Math.max(0,integrite)+"%"; bar.style.background=integrite>50?"#8bd450":(integrite>25?"var(--orange,#ff8a3d)":"#ff5257"); reste.textContent=`${resolved}/${TOTAL}`; }
  function flash(){ area.classList.add("bp-hit"); setTimeout(()=>area.classList.remove("bp-hit"),160); }
  function check(){ if(integrite<=0){ dead=true; _hackFin(false); } else if(resolved>=TOTAL){ dead=true; _hackFin(true); } }
  function resolve(p, penalite){ if(dead||p.done) return; p.done=true; p.el.remove(); if(penalite){ integrite-=penalite; flash(); } resolved++; maj(); check(); }
  function spawnP(){
    const bad=Math.random()<0.5, el=document.createElement("div");
    el.className="bp-pkt "+(bad?"bad":"good"); el.textContent=bad?"⚠":"✓";
    const y=16+Math.random()*(H-32); el.style.top=y+"px"; el.style.left="-26px";
    const p={el,bad,x:-26,done:false, speed:base*(0.8+Math.random()*0.5)*(1+spawned/TOTAL*0.3)};
    el.addEventListener("pointerdown",e=>{ e.preventDefault(); resolve(p, p.bad?0:15); });
    area.appendChild(el); packets.push(p); spawned++;
  }
  const _pi={};   // v2.00 : pasImage
  function frame(now){
    if(dead) return;
    const k=pasImage(now,_pi);
    if(spawned<TOTAL && now-lastSpawn>700){ lastSpawn=now; spawnP(); }
    for(const p of packets){ if(p.done) continue; p.x+=p.speed*2.0*k; p.el.style.left=p.x+"px"; if(p.x>=GATE) resolve(p, p.bad?25:0); }
    packets=packets.filter(p=>!p.done);
    raf=requestAnimationFrame(frame);
  }
  maj(); _hackCleanup=()=>{ if(raf) cancelAnimationFrame(raf); };
  raf=requestAnimationFrame(frame);
  _hackChrono(m, 26000 + Math.round(agi*30));
}

/* ---------- Onglet Voler / Hacker ---------- */
function majVoler(){
  const z=document.querySelector("#voler-vue"); if(!z) return;
  _hackStyle();
  if(_volTimer){ clearInterval(_volTimer); _volTimer=null; }
  if(!_enVille()){ z.innerHTML=`<p class="vide">Le vol et le hacking visent les <b>joueurs présents là où tu te trouves</b> : sur Silène, <b>dans une cité</b>. Ailleurs, on fait les poches <b>sur un lieu</b> (le Perchoir, Le Nid, la station…) et on hacke <b>n'importe où sur la carte</b>.</p>`; return; }
  if(enPrison()){
    z.innerHTML=`<div class="vol-prison"><b>Tu es en prison.</b><br>Libération dans <b id="vol-ptemps">${_vfmt(prisonRestant())}</b>. Impossible de voler ou hacker d'ici là.<div style="margin-top:10px"><button class="mini" id="vol-evasion">Tenter une évasion (−10% énergie)</button></div><p class="itip-gris" style="margin-top:6px">Chance selon Agilité + Intelligence. Échec → tu restes en prison.</p></div>`;
    const _be=z.querySelector("#vol-evasion"); if(_be) _be.addEventListener("click", tenterEvasion);
    _volTimer=setInterval(()=>{ const el=z.querySelector("#vol-ptemps"); if(!el){ clearInterval(_volTimer); return; } if(enPrison()) el.textContent=_vfmt(prisonRestant()); else { clearInterval(_volTimer); majVoler(); } },500);
    return;
  }
  const ici = _volIci("vol"), hors = (typeof horsSilene==="function") && horsSilene();
  const dV=aDiscretion()&&ici, dH=_ordiEquipe()&&aIntrusion(), e=Math.floor(etat.energie);
  /* v1.97 — hors de Silène, les deux gestes ne visent pas les mêmes gens (K103, K106). */
  const qui = !hors ? `présent <b>dans cette ville</b> (poches), ou qui <b>y a sa maison</b> (cambriolage)`   // v3.24
    : `présent ${ici ? `<b>${_lieuVolNom("vol")}</b> (poches, ou sa soute s'il a un vaisseau)` : `sur un lieu (poches et soutes : <b>tu n'es sur aucun lieu</b>)`}, ou n'importe où <b>${_lieuVolNom("hack")}</b> (hack)`;   // v3.28
  z.innerHTML=`
    <p class="vide">Cible un <b>vrai joueur, au hasard,</b> ${qui}. S'il n'y a personne, rien n'est dépensé. Coûte <b>${_coutVol()}%</b> d'énergie (tu as ${e}%). L'équipement porté et le vaisseau lui-même sont intouchables, ainsi que le carburant d'une soute ; les nouveaux venus (< ${IMMUNITE_JOURS} j) sont protégés, et une victime l'est ${PROTECTION_VOL_H} h après un vol, ${PROTECTION_HACK_H} h après un hack, ${PROTECTION_RATE_H} h après une tentative ratée ou un vol sans butin.</p>
    <div class="vol-cartes">
      <div class="vol-carte">
        <h3>Voler <span class="qte">· objets</span></h3>
        <p>Moins payant, mais sans matériel. Vole jusqu'à ${VOL_CAP_OBJETS} objets, au choix : <b>dans un sac</b> (faire les poches d'un présent), <b>dans une maison</b> (cambrioler : le coffre et la réserve du couple, chez quelqu'un qui a sa maison dans cette cité, même absent ; sur Silène seulement), ou <b>dans une soute</b> (hors de Silène, sur un lieu : chez quelqu'un qui a un vaisseau, jamais le carburant). Même réussi, on te reconnaît <b>${Math.round(CHANCE_SIGNATURE_VOL*100)} % du temps</b> (ton nom dans son journal). Échec → <b>démasqué</b>, et <b>${Math.round(RISQUE_PRISON_VOL*100)} % de risque de prison</b>.</p>
        <p class="itip-gris">Réussite : réussir le mini-jeu (Agilité = plus de temps). Prérequis : Discrétion ${aDiscretion()?"✅":"❌"}${hors?` · sur un lieu ${ici?"✅":"❌"}`:""}.</p>
        <div class="vol-gestes"><button class="mini" id="vol-voler" ${dV&&e>=_coutVol()?"":"disabled"}>Faire les poches</button>
        ${hors ? `<button class="mini" id="vol-soute" ${aDiscretion()&&_souteIci()&&e>=_coutVol()?"":"disabled"}>Fouiller une soute</button>`
               : `<button class="mini" id="vol-cambrioler" ${aDiscretion()&&_maisonIci()&&e>=_coutVol()?"":"disabled"}>Cambrioler une maison</button>`}</div>
      </div>
      <div class="vol-carte">
        <h3>Hacker <span class="qte">· crédits</span></h3>
        <p>Meilleur butin : de ${Math.round(VOL_PART_BASE*100)} à ${Math.round(VOL_CAP_CREDITS*100)} % des crédits selon ton Intelligence (max ${VOL_CAP_ABS.toLocaleString("fr-FR")} ₡), via un <b>mini-jeu</b>. Tu restes anonyme <b>${Math.round(CHANCE_ANONYMAT_HACK*100)} % du temps</b> — sinon ta signature passe. Et l'échec coûte cher : <b>${Math.round(RISQUE_PRISON_HACK*100)} % de risque de prison</b>.</p>
        <p class="itip-gris">Réussite : réussir le mini-jeu (Intelligence = plus de temps). Prérequis : Ordinateur équipé ${_ordiEquipe()?"✅":"❌"} + Intrusion ${aIntrusion()?"✅":"❌"}.</p>
        <button class="mini" id="vol-hacker" ${dH&&e>=_coutVol()?"":"disabled"}>Hacker</button>
      </div>
    </div>`;
  const bv=z.querySelector("#vol-voler"); if(bv) bv.addEventListener("click",()=>tenterVoler());
  const bc=z.querySelector("#vol-cambrioler"); if(bc) bc.addEventListener("click",tenterCambrioler);   // v3.24
  const bs=z.querySelector("#vol-soute"); if(bs) bs.addEventListener("click",tenterFouillerSoute);   // v3.28
  const bh=z.querySelector("#vol-hacker"); if(bh) bh.addEventListener("click",tenterHacker);
}

/* ---------- Onglet Prison (Centre) ---------- */
function _factionNom(fid){
  if(fid==="perchoir") return "Le Perchoir";   // v0.94b : lieu de détention, pas faction
  const f=(typeof FACTIONS!=="undefined")?FACTIONS.find(x=>x.id===fid):null; return f?f.nom:(fid||"cette faction");
}
/* v1.86 — l'avatar du prisonnier (couches d'avatar.js), sinon la silhouette. */
function _avatarPrison(av){
  const L = (av && typeof _avCouches==="function") ? _avCouches(av) : [];
  if(!L.length) return _avatarMini();
  return `<span class="prison-av prison-av-img">${L.map(c=>_avImg(c,"prison-couche")).join("")}</span>`;
}
/* v1.86 — « 1434 min 12 s » → « 23 h 54 min 12 s » ; au-delà d'un jour, « 2 j 3 h 10 min ». */
function _dureePrison(ms){
  const s = Math.ceil(Math.max(0, ms)/1000), j = Math.floor(s/86400), h = Math.floor(s%86400/3600), m = Math.floor(s%3600/60), sec = s%60;
  if(j) return `${j} j ${h} h ${m} min`;
  if(h) return `${h} h ${m} min ${sec} s`;
  if(m) return `${m} min ${sec} s`;
  return `${sec} s`;
}
function _avatarMini(){ return `<span class="prison-av"><svg viewBox="0 0 120 130"><path d="M18 128 Q18 88 60 88 Q102 88 102 128 Z"/><path d="M60 20 a32 32 0 0 1 32 32 v8 a32 32 0 0 1 -64 0 v-8 a32 32 0 0 1 32 -32 Z"/><rect x="38" y="46" width="44" height="13" rx="6"/></svg></span>`; }
async function tenterEvasion(){
  if(!enPrison()) return;
  if((etat.energie||0) < 10){ journal("Il te faut au moins 10% d'énergie pour tenter une évasion.","alerte"); return; }
  /* ⚠ v0.95 — LE TIRAGE SE FAIT AU SERVEUR. Le client tirait lui-même au
     sort puis appelait `liberer_moi()` : n'importe quel prisonnier pouvait
     l'appeler depuis F12 et sortir. `tenter_evasion()` débite les 10 %
     d'énergie, tire, et libère — tout ou rien, en une transaction.
     Le client n'envoie que son score (Agilité + Intelligence EFFECTIVES :
     équipement, boisson et moral compris, que le serveur ne sait pas
     recalculer). La chance est plafonnée côté serveur : v229 (29/10, K118), 20 % + 0,15 % par point, au plus 50 %.
     `liberer_moi()` n'est plus exécutable par les joueurs. */
  const agi=(typeof agiliteEffective==="function")?agiliteEffective():5;
  const intel=(typeof intelligenceEffective==="function")?intelligenceEffective():5;
  let data=null;
  try{ ({ data } = await sb.rpc("tenter_evasion", { p_score: Math.round(agi+intel) })); }
  catch(e){ if(typeof _catchLog==="function") _catchLog(e, "voler.js#evasion"); }
  if(!data || !data.ok){
    const err=data && data.err;
    if(err==="energie") journal("Il te faut au moins 10% d'énergie pour tenter une évasion.","alerte");
    else if(err==="pause") journal("Tu es en pause : pas d'évasion tant qu'elle dure.","alerte");   // v3.32 (v328)
    else if(err==="libre"){ etat.prisonJusqua=0; etat.prisonFaction=null; etat.prisonFinConnue=0; journal("Tu n'es plus en prison.","gain"); }
    else journal("Le serveur n'a pas répondu — réessaie.","alerte");
    if(typeof afficher==="function") afficher(); majVoler(); return;
  }
  if(typeof data.energie==="number"){ etat.energie=data.energie; etat.energieMaj=Date.now(); }
  if(data.reussi){
    etat.prisonJusqua=0; etat.prisonFaction=null; etat.prisonFinConnue=0;   // v2.00 : pas de « peine purgée » après une évasion
    journal("Évasion réussie ! Tu disparais dans les couloirs. (−10% énergie)","gain","vol");
  } else {
    journal("Évasion ratée — tu restes en prison. (−10% énergie)","alerte","vol");
  }
  if(typeof sauvegarder==="function") sauvegarder();
  if(typeof afficher==="function") afficher();
  majVoler();
  if(typeof majCentre==="function") majCentre();
}
async function syncPrison(){
  if(typeof sb==="undefined" || !sb) return;
  try{ const { data } = await sb.rpc("mon_etat_prison");
    _prisonEtatAppliquer(data);
  }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "voler.js#2"); }
  _prisonFinVerifier();
  _conduireEnPrison();
}
/* v2.09 — l'état de prison, qu'il vienne d'ici ou de la veille (veille.js). */
function _prisonEtatAppliquer(data){
  if(data && data.en_prison){ etat.prisonJusqua=new Date(data.jusqua).getTime(); etat.prisonFaction=data.faction; }
  else if(etat.prisonJusqua){ etat.prisonJusqua=0; etat.prisonFaction=null; }
  _prisonSyncFaite = true;
}
function _prisonAppliquer(data){ _prisonEtatAppliquer(data); _prisonFinVerifier(); _conduireEnPrison(); }
/* v2.00 — retour d'une bêta-testeuse : la fin d'une peine n'était dite nulle part. La
   table `prison` fait foi (syncPrison) et `prisonJusqua` n'est pas sauvegardé ; on garde
   donc, SAUVEGARDÉE, la fin de peine connue (`etat.prisonFinConnue`). Quand on n'est plus
   en prison et que cette fin est passée : une ligne dans le journal, une seule fois, même
   si la peine s'est finie pendant l'absence. Une sortie avant la fin (évasion, grâce) a
   déjà sa propre ligne : rien de plus. Rien n'est conclu avant la 1re réponse du serveur. */
let _prisonSyncFaite = false;
function _prisonFinVerifier(){
  if(typeof etat === "undefined" || !etat) return;
  if(enPrison()){ if(etat.prisonFinConnue !== etat.prisonJusqua) etat.prisonFinConnue = etat.prisonJusqua; return; }
  const f = etat.prisonFinConnue || 0;
  if(!f || !_prisonSyncFaite) return;
  etat.prisonFinConnue = 0; etat.prisonJusqua = 0; etat.prisonFaction = null;
  if(Date.now() >= f - 60000){
    const d = new Date(f), hh = String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");
    const absent = Date.now() - f > 5*60000;
    journal(absent ? `Ta peine s'est terminée pendant ton absence (${String(d.getDate()).padStart(2,"0")}/${String(d.getMonth()+1).padStart(2,"0")} à ${hh}) : tu es sorti de prison.`
                   : "Ta peine est purgée : tu sors de prison.", "gain", "vol");
  }
  if(typeof sauvegarder === "function") sauvegarder();
}
/* v1.36f — retour de l'autrice : un voleur capturé par un chasseur de primes
   restait là où on l'avait trouvé (en pleine nature, voire dans l'espace) ;
   hors d'une cité, pas de Centre, donc pas d'évasion possible. Un prisonnier
   est désormais CONDUIT dans la cité de la faction qui l'enferme (le serveur
   le fait aussi dans `traquer`, v149). v1.97 : la geôle du Perchoir aussi (K105). */
function _conduireEnPrison(){
  const f = etat.prisonFaction;
  /* v1.97 (K105) — la geôle du Perchoir : un voleur pris hors d'une cité (La Braise,
     Ancolie, Cérès…) est conduit au Perchoir, à Triptolème (le serveur aussi, v222). */
  if(enPrison() && f === "perchoir"){
    if(typeof surBase==="function" && surBase()) return;
    const b = (typeof espaceLieu==="function") ? espaceLieu("base") : null; if(!b) return;
    etat.secteur = "ecart"; etat.posEspace = { x:b.x, y:b.y };
    if(typeof fermerCarteBraise==="function") fermerCarteBraise();
    journal("Tu as été conduit à la geôle du Perchoir.", "alerte", "vol");
    if(typeof sauverMaintenant==="function") sauverMaintenant();
    if(typeof majApresDeplacement==="function") majApresDeplacement(); else if(typeof afficher==="function") afficher();
    return;
  }
  if(!enPrison() || !f || typeof VILLES==="undefined" || !VILLES[f]) return;
  const surSilene = (etat.secteur||"silene")==="silene";
  if(surSilene && typeof villeActuelle==="function" && villeActuelle()===f) return;
  etat.secteur = "silene";
  etat.pos = { x:VILLES[f].x, y:VILLES[f].y };
  if(typeof fermerOrbite==="function" && document.querySelector("#modale-orbite")) fermerOrbite();
  if(typeof fermerCarteBraise==="function") fermerCarteBraise();
  journal(`Tu as été conduit à la prison ${f ? facNom(f, "de") : "de cette faction"}.`, "alerte", "vol");
  if(typeof sauverMaintenant==="function") sauverMaintenant();
  if(typeof majApresDeplacement==="function") majApresDeplacement();
  else if(typeof afficher==="function") afficher();
}
/* ⚠ v0.76 — ON NE VOYAIT AUCUN PRISONNIER. La vue lisait villeActuelle() : hors
   d'une ville, fid valait null et la liste était vide. La lecture passe par la
   RPC prison_liste, car la table `prison` n'est pas lisible directement.
   ⚠ v1.02 — LE SÉLECTEUR « Voir la prison de… » EST RETIRÉ (retour testeur) :
   on ne regardait plus dans une prison, on la choisissait depuis n'importe où.
   Règle : on voit la prison DU LIEU où l'on se tient — sa cité sur Silène, le
   Perchoir à Triptolème ; un prisonnier voit la sienne. Hors d'une cité : rien.
   Seule exception : le RÉGENT garde la vue de SA prison depuis n'importe où,
   puisqu'il peut gracier à distance (règle inchangée). */
/* v1.23 — Deux sous-onglets : la prison du lieu (ci-dessous, inchangée) et
   les Plaintes et Wanted (traque.js). */
let _prisonOnglet = "prison";
async function majPrison(el){
  if(!el) el=document.querySelector("#centre-corps"); if(!el) return;
  if(typeof _tqStyle==="function") _tqStyle();
  const onglets=[["prison","Prison"],["plaintes","Plaintes"],["wanted","Wanted"]];
  el.innerHTML=`<div class="lieu-banniere"><img src="images/lieux/prison.png" alt="" onerror="this.parentElement.remove()"></div><div class="tq-menu">${onglets.map(([k,t])=>`<button class="tq-lien${_prisonOnglet===k?" actif":""}" data-ponglet="${k}">${t}</button>`).join("")}</div><div id="prison-corps"></div>`;
  el.querySelectorAll("[data-ponglet]").forEach(b=>b.addEventListener("click",()=>{ _prisonOnglet=b.dataset.ponglet; majPrison(el); }));
  const corps=el.querySelector("#prison-corps");
  if(_prisonOnglet==="plaintes" && typeof majPlaintes==="function") return majPlaintes(corps);
  if(_prisonOnglet==="wanted" && typeof majWanted==="function") return majWanted(corps);
  return _rendrePrisonCellules(corps);
}
let _prisonRegentVue = false;   // v1.02 : le Régent, hors de chez lui, a demandé à voir SA prison
async function _rendrePrisonCellules(el){
  if(!el) return;
  _hackStyle();
  el.innerHTML=`<h3 style="margin:2px 0">Prison</h3><p class="vide">Chargement…</p>`;
  const roles=(typeof _chargerMesRolesGouv==="function")?await _chargerMesRolesGouv():[];
  const regent = roles.includes("regent") && !!etat.faction;
  const ici = (enPrison() && etat.prisonFaction) ? etat.prisonFaction
            : ((typeof enEcart==="function"&&enEcart()) ? "perchoir"
            : ((typeof villeActuelle==="function")?villeActuelle():null));
  const fid = (regent && (_prisonRegentVue || !ici)) ? etat.faction : ici;
  const basculeRegent = (regent && ici && ici!==etat.faction)
    ? `<div class="actions" style="margin:0 0 8px"><button class="mini" id="prison-regent">${fid===etat.faction?`Voir la prison d'ici (${_factionNom(ici)})`:"Voir la prison de ma faction (Régent)"}</button></div>` : "";
  if(!fid){
    el.innerHTML=`<h3 style="margin:2px 0">Prison</h3><p class="vide">Tu n'es dans aucune cité. Chaque prison ne se consulte que <b>sur place</b> : rends-toi dans une cité pour voir qui y est enfermé.</p>`;
    return;
  }
  let prisonniers=[];
  try{ const { data } = await sb.rpc("prison_liste", { p_faction: fid });
    prisonniers = (data||[]).map(r=>({ id:r.profil_id, nom:r.nom||"(?)", reste:new Date(r.jusqua)-Date.now() }));
    /* v1.86 — l'avatar, comme sur le Wanted (vue publique profils_publics). */
    if(prisonniers.length){ try{
      const { data:pubs } = await sb.from("profils_publics").select("id,avatar").in("id", prisonniers.map(p=>p.id));
      const av = {}; for(const p of (pubs||[])) av[p.id] = p.avatar; prisonniers.forEach(p=>{ p.avatar = av[p.id] || null; });
    }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "voler.js#prison_avatars"); } }
  }catch(e){ if(typeof _catchLog==="function") _catchLog(e, "voler.js#3"); }
  const estRegent = regent && fid===etat.faction;   // Régent de SA propre faction, où qu'il soit
  const s=(typeof sessionActuelle==="function")?await sessionActuelle():null; const moiId=s?s.user.id:null;
  /* ⚠ `perchoir` n'est pas une faction : `estRegent` compare `fid` à
     `etat.faction`, qui ne vaudra jamais "perchoir" — Gracier y reste grisé. */
  let html=`<h3 style="margin:2px 0">Prison — ${_factionNom(fid)}</h3>${basculeRegent}
    <p class="vide">${fid==="perchoir"?"Le Perchoir enferme qui se fait prendre là-haut. <b>Aucun gouvernement n'y siège : personne ne peut gracier.</b> On s'en évade, ou on attend son heure.":"Quiconque se fait prendre à voler, hacker ou espionner dans cette faction y est enfermé : ni déplacement, ni action. Le <b>Régent</b> de la faction peut gracier — depuis n'importe où."}</p>`;
  if(!prisonniers.length) html+=`<p class="vide">Personne en prison ici.</p>`;
  else{
    html+=`<div class="prison-liste">`;
    for(const pr of prisonniers){ const moi=pr.id===moiId;
      html+=`<div class="prison-ligne${moi?" moi":""}">${_avatarPrison(pr.avatar)}`
        + `<button class="prison-nom" data-nom="${pr.nom}">${pr.nom}${moi?" (toi)":""}</button>`
        + `<span class="qte">${_dureePrison(Math.max(0,pr.reste))}</span>`
        + (estRegent?`<button class="mini" data-gracier="${pr.id}">Gracier</button>`:`<button class="mini" disabled title="Réservé au Régent">Gracier</button>`)
        + `</div>`;
    }
    html+=`</div>`;
  }
  if(enPrison()) html+=`<div style="margin-top:10px"><button class="mini" id="prison-evasion">Tenter une évasion (−10% énergie)</button> <span class="itip-gris">Chance selon Agilité + Intelligence. Échec → tu restes.</span></div>`;
  el.innerHTML=html;
  const pr=el.querySelector("#prison-regent"); if(pr) pr.addEventListener("click",()=>{ _prisonRegentVue=!_prisonRegentVue; _rendrePrisonCellules(el); });
  const pe=el.querySelector("#prison-evasion"); if(pe) pe.addEventListener("click", tenterEvasion);
  el.querySelectorAll("[data-gracier]").forEach(b=>b.addEventListener("click", async()=>{
    const { data:res, error } = await sb.rpc("gracier",{ p_profil:b.dataset.gracier });
    if(error || !res || !res.ok){ journal("Grâce impossible.","alerte"); return; }
    journal("Prisonnier gracié.","gain"); _rendrePrisonCellules(el);
  }));
  el.querySelectorAll(".prison-nom").forEach(b=>b.addEventListener("click",()=>{ if(typeof ouvrirPageProfil==="function") ouvrirPageProfil(b.dataset.nom); }));
}

/* ---------- Style ---------- */
let _volStyleMonte=false;
function _hackStyle(){
  if(_volStyleMonte) return;
  const st=document.createElement("style");
  st.textContent=`
    .vol-cartes{ display:flex; gap:14px; flex-wrap:wrap; margin-top:10px; }
    .vol-carte{ flex:1 1 260px; border:1px solid var(--line); border-radius:var(--r-s); padding:12px 14px; background:rgba(16,40,37,.35); }
    .vol-carte h3{ margin:0 0 6px; } .vol-carte p{ margin:4px 0; font-size:13px; }
    .vol-gestes{ display:flex; gap:8px; flex-wrap:wrap; }   /* v3.24 : poches ou maison · v3.28 : ou soute */
    .vol-prison{ border:1px solid rgba(255,82,87,.5); background:rgba(255,82,87,.10); color:#ff8f92; border-radius:var(--r-s); padding:14px; line-height:1.5; }
    #hack-modale{ position:fixed; inset:0; z-index:300; background:rgba(4,8,20,.78); display:grid; place-items:center; padding:20px; }
    #hack-modale[hidden]{ display:none; }
    /* v2.29 — tablettes : ni sélection, ni menu de l'appui long, ni surbrillance au toucher dans les jeux de piratage */
    #hack-modale{ -webkit-user-select:none; user-select:none; -webkit-touch-callout:none; -webkit-tap-highlight-color:transparent; }
    #hack-modale input, #hack-modale textarea{ -webkit-user-select:text; user-select:text; -webkit-touch-callout:default; }
    .lab-scene, .lab-pad, .pf-svg{ touch-action:none; }
    .hk-cadre{ min-width:280px; max-width:440px; }
    .hk-chrono{ font-family:"Space Mono",monospace; color:var(--orange-hi,#ffb060); }
    .hk-sous{ color:var(--sourdine); font-size:13px; margin:6px 0 10px; }
    .hk-go{ display:flex; justify-content:center; margin:18px 0 6px; }
    .hk-go .mini{ padding:11px 34px; font-size:15px; border-color:var(--orange,#ff8a3d); color:var(--orange-hi,#ffb060); }
    .hk-go .mini:hover{ background:var(--orange,#ff8a3d); color:#0b1220; }
    .hk-code{ font-family:"Space Mono",monospace; font-size:24px; letter-spacing:.14em; color:var(--bleu); text-align:center; user-select:none; margin:10px 0; }
    .hk-rep{ display:flex; gap:8px; }
    .hk-rep input{ flex:1; background:#0f1830; border:1px solid var(--line); border-radius:8px; color:var(--texte); padding:8px 10px; font-family:"Space Mono",monospace; letter-spacing:.1em; }
    .hk-err{ animation:hkshake .3s; border-color:#ff5257 !important; }
    @keyframes hkshake{ 0%,100%{transform:translateX(0)} 25%{transform:translateX(-4px)} 75%{transform:translateX(4px)} }
    .hk-fils{ display:flex; justify-content:space-between; gap:70px; padding:4px 10px; }
    .hk-col{ display:flex; flex-direction:column; gap:14px; }
    .hk-port{ width:34px; height:34px; border-radius:50%; border:2px solid #0006; background:var(--c); cursor:pointer; }
    .hk-port.hk-sel{ box-shadow:0 0 0 3px #fff8; }
    .hk-port.hk-done{ opacity:.35; cursor:default; }
    .hk-grille{ display:grid; grid-template-columns:repeat(4,1fr); gap:8px; }
    .hk-cell{ font-family:"Space Mono",monospace; font-size:16px; padding:12px 0; background:#0f1830; border:1px solid var(--line); border-radius:8px; color:var(--bleu); cursor:pointer; }
    .hk-cell:hover{ border-color:var(--bleu); }
    .prison-liste{ display:flex; flex-direction:column; gap:6px; margin-top:10px; }
    .prison-ligne{ display:flex; align-items:center; gap:10px; border:1px solid var(--line); border-radius:8px; padding:6px 10px; }
    .prison-ligne.moi{ border-color:rgba(255,82,87,.5); background:rgba(255,82,87,.08); }
    .prison-av{ width:32px; height:32px; border-radius:8px; overflow:hidden; background:#0a1730; display:grid; place-items:center; flex:0 0 auto; }
    .prison-av-img{ position:relative; width:40px; height:52px; display:block; background:rgba(0,0,0,.35); }
    .prison-couche{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
    .prison-av svg{ width:100%; height:100%; } .prison-av path{ fill:#2b4a72; } .prison-av rect{ fill:#5aa8e6; }
    .prison-nom{ flex:1; text-align:left; background:none; border:none; color:var(--bleu); cursor:pointer; font:inherit; text-decoration:underline; padding:0; }
    .hk-cadre{ max-height:92vh; overflow:auto; }
    .lab-scene{ perspective:700px; display:grid; place-items:center; margin:8px 0; }
    .lab-box{ position:relative; width:300px; height:300px; background:#0b1220; border:1px solid var(--line); transition:transform .07s; }
    .lab-mur{ position:absolute; background:linear-gradient(#2a4a78,#1c3358); }
    .lab-sortie{ position:absolute; border-radius:50%; background:radial-gradient(var(--orange-hi,#ffb060), rgba(255,138,61,.15)); box-shadow:0 0 12px var(--orange,#ff8a3d); }
    .lab-bille{ position:absolute; border-radius:50%; background:radial-gradient(circle at 35% 30%, #fff, #9bbdd8); box-shadow:0 0 8px #fff, 0 2px 4px #000a; z-index:2; }
    .lab-pad{ display:flex; flex-direction:column; align-items:center; gap:4px; margin-top:6px; }
    .lab-pad>div{ display:flex; gap:4px; }
    .lab-pad button{ width:44px; height:34px; background:#0f1830; border:1px solid var(--line); border-radius:8px; color:var(--bleu); font-size:13px; cursor:pointer; touch-action:none; }
    .lab-pad button:active{ border-color:var(--orange,#ff8a3d); color:var(--orange-hi,#ffb060); }
    .pf-svg{ display:block; margin:8px auto; background:#0b1220; border:1px solid var(--line); border-radius:8px; background-image:linear-gradient(rgba(90,168,230,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(90,168,230,.08) 1px,transparent 1px); background-size:22px 22px; cursor:crosshair; max-width:100%; }
    .pf-dot{ fill:var(--bleu); stroke:#0b1220; stroke-width:3; cursor:pointer; transition:transform .15s; transform-box:fill-box; transform-origin:center; }
    .pf-dot:hover{ transform:scale(1.4); }
    .pf-start{ fill:var(--orange-hi,#ffb060); stroke:var(--orange,#ff8a3d); }
    .pf-visited{ fill:var(--orange-hi,#ffb060); }
    .pf-bad{ fill:#ff5257 !important; }
    .pf-line{ stroke:var(--orange,#ff8a3d); stroke-width:2.5; stroke-linecap:round; }
    .pf-preline{ stroke:rgba(255,138,61,.5); stroke-width:1.5; stroke-dasharray:4 5; pointer-events:none; }
    .rt-svg{ display:block; margin:8px auto; width:100%; max-width:300px; background:#0b1220; border:1px solid var(--line); border-radius:8px; }
    .rt-pipe{ stroke:#2a4a78; stroke-width:10; stroke-linecap:round; transition:stroke .12s; }
    .rt-pipe.on{ stroke:var(--orange,#ff8a3d); }
    .rt-hub{ fill:#2a4a78; } .rt-hub.on{ fill:var(--orange-hi,#ffb060); }
    .rt-cell{ fill:transparent; cursor:pointer; }
    .rt-cell:hover{ fill:rgba(90,168,230,.10); }
    .rt-port{ fill:#3a5a86; } .rt-port.on{ fill:var(--orange,#ff8a3d); }
    #mm-board{ display:flex; flex-direction:column; gap:6px; margin:8px 0; }
    .mm-ligne{ display:flex; align-items:center; gap:8px; padding:5px 10px; border:1px solid var(--line); border-radius:10px; background:rgba(16,40,37,.25); }
    .mm-ligne.actif{ border-color:var(--orange,#ff8a3d); }
    .mm-slot{ width:26px; height:26px; border-radius:50%; background:#0f1830; border:1px solid var(--line); box-shadow:inset 0 2px 5px #0007; }
    .mm-slot.plein{ background:radial-gradient(circle at 35% 30%, #ffffffaa, var(--c)); border-color:var(--c); box-shadow:0 0 8px var(--c); }
    .mm-fb{ margin-left:auto; display:grid; grid-template-columns:repeat(2,11px); gap:3px; }
    .mm-peg{ width:10px; height:10px; border-radius:50%; box-sizing:border-box; }
    .mm-peg.noir{ background:var(--orange-hi,#ffb060); box-shadow:0 0 5px var(--orange,#ff8a3d); }
    .mm-peg.blanc{ background:transparent; border:2px solid var(--bleu); }
    .mm-peg.vide{ background:#1a2740; }
    #mm-palette{ display:flex; gap:10px; justify-content:center; margin:10px 0; flex-wrap:wrap; }
    .mm-orbe{ width:34px; height:34px; border-radius:50%; border:2px solid #0006; background:radial-gradient(circle at 35% 30%, #ffffffcc, var(--c)); box-shadow:0 0 8px var(--c); cursor:pointer; padding:0; transition:transform .1s; }
    .mm-orbe:hover{ transform:scale(1.12); }
    .ls-area{ position:relative; width:320px; height:280px; margin:8px auto; max-width:100%; background:#0b1220; border:1px solid var(--line); border-radius:8px; overflow:hidden; background-image:linear-gradient(rgba(90,168,230,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(90,168,230,.06) 1px,transparent 1px); background-size:20px 20px; cursor:crosshair; touch-action:none; }
    .ls-start{ position:absolute; left:0; top:0; width:44px; height:100%; background:linear-gradient(90deg, rgba(90,168,230,.28), transparent); border-right:1px dashed rgba(90,168,230,.5); }
    .ls-exit{ position:absolute; right:0; top:0; width:44px; height:100%; background:linear-gradient(-90deg, rgba(255,138,61,.30), transparent); border-left:1px dashed rgba(255,138,61,.6); }
    .ls-beam{ position:absolute; height:4px; transform-origin:center; pointer-events:none; background:linear-gradient(90deg, rgba(255,82,87,0), #ff5257 22%, #ff9a9a 50%, #ff5257 78%, rgba(255,82,87,0)); box-shadow:0 0 6px #ff5257; }
    .ls-dot{ position:absolute; width:14px; height:14px; border-radius:50%; background:radial-gradient(circle at 35% 30%, #fff, #5aa8e6); box-shadow:0 0 8px #5aa8e6; z-index:3; }
    .ls-dot.mort{ background:radial-gradient(circle at 35% 30%, #fff, #ff5257); box-shadow:0 0 14px #ff5257; }
    .bp-integ{ height:9px; background:#0f1830; border:1px solid var(--line); border-radius:6px; overflow:hidden; margin:6px 0 4px; }
    .bp-integ-bar{ height:100%; width:100%; background:#8bd450; transition:width .15s, background .15s; }
    .bp-area{ position:relative; width:340px; height:180px; margin:6px auto; max-width:100%; background:#0b1220; border:1px solid var(--line); border-radius:8px; overflow:hidden; background-image:linear-gradient(90deg,rgba(90,168,230,.06) 1px,transparent 1px); background-size:20px 100%; }
    .bp-gate{ position:absolute; top:0; bottom:0; left:284px; width:0; border-left:2px dashed var(--orange,#ff8a3d); box-shadow:0 0 12px var(--orange,#ff8a3d); }
    .bp-reste{ position:absolute; right:6px; top:4px; font-family:"Space Mono",monospace; font-size:11px; color:var(--sourdine); }
    .bp-pkt{ position:absolute; width:36px; height:36px; border-radius:9px; display:grid; place-items:center; font-size:19px; cursor:pointer; transform:translateY(-50%); touch-action:none; user-select:none; }
    .bp-pkt.good{ background:rgba(90,168,230,.22); border:1px solid #5aa8e6; color:#bfe0ff; box-shadow:0 0 8px rgba(90,168,230,.5); }
    .bp-pkt.bad{ background:rgba(255,82,87,.22); border:1px solid #ff5257; color:#ffb3b5; box-shadow:0 0 8px rgba(255,82,87,.6); }
    .bp-pkt.bad:hover{ transform:translateY(-50%) scale(1.15); }
    .bp-hit{ animation:bpHit .16s; }
    @keyframes bpHit{ 0%,100%{box-shadow:inset 0 0 0 rgba(255,82,87,0)} 50%{box-shadow:inset 0 0 34px rgba(255,82,87,.6)} }
  `;
  document.head.appendChild(st); _volStyleMonte=true;
}
