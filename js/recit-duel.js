/* ===========================================================
   v3.84 (v347, K385) — LE RÉCIT DES DUELS ET LE SALUT D'APRÈS-COMBAT
   Demande d'une joueuse (16/12) : « j'ai cliqué, j'ai perdu, et je suis retournée à la tonte de mes cuprins ».
   Maquette choisie par l'autrice : une fiche (image de l'arène, les deux combattants, deux jauges), trois phrases qui
   arrivent l'une après l'autre (ouverture, échange, coup final), le verdict et la foule ; « un chouilla d'humour », assez
   de phrases pour ne pas tourner en rond. En bas : le SALUT (un geste, une fois, écrit au journal de l'adversaire).
   - Celui qui ACCEPTE voit la fiche tout de suite ; celui qui a DÉFIÉ, par « Voir le récit » dans l'historique (onglet
     Duels du Réseau, et l'arène du Perchoir).
   - ⚠ Le récit est TIRÉ du numéro du duel (graine) : les deux joueurs lisent EXACTEMENT les mêmes trois phrases. Seule
     la ligne de la foule dépend de qui regarde (gagné ou perdu). Ajouter des phrases change le récit des vieux duels :
     sans importance, mais ne pas réordonner pour rien.
   - ⚠ Le serveur décide de tout (arene_repondre) et ne donne que l'écart en un mot (marge : exploit | serre | net |
     large), jamais la force ni la chance (v0.92c). Les jauges sont un décor tiré de cette marge, rien de plus.
   - Option des Paramètres « Récit des duels » (etat.recitDuels, activée par défaut) : désactivée, ni fenêtre, ni bouton
     « Voir le récit », ni salut — la ligne du journal, comme avant. On reçoit quand même les saluts des autres.
   - Les phrases ne s'accordent JAMAIS en genre (pas de « il/elle », pas d'adjectif sur un combattant) : on ne sait pas
     qui est qui. L'arène est holographique : aucune blessure (index.html, majArene).
   =========================================================== */

const RECIT_GESTES = [
  { id:"respect",     e:"🙇", t:"Respect" },
  { id:"bravo",       e:"👏", t:"Bien joué" },
  { id:"revanche",    e:"🤝", t:"Revanche quand tu veux" },
  { id:"tu_vas_voir", e:"😤", t:"Tu vas voir" },
  { id:"rigole",      e:"😂", t:"Bien rigolé" },
  { id:"salut",       e:"🫡", t:"Salut" }
];
const RECIT_PAS_MS = 1100;   // une phrase par seconde environ

/* Les armes (celles de _patrouille_cfg().armes) : catégorie, « sa … » et « la … ». */
const RECIT_ARMES = {
  fab_couteau_de_survie:   { cat:"lame", pos:"son couteau de survie",   def:"le couteau de survie" },
  fab_lame_a_plasma:       { cat:"lame", pos:"sa lame à plasma",        def:"la lame à plasma" },
  fab_lame_a_singularite:  { cat:"lame", pos:"sa lame à singularité",   def:"la lame à singularité" },
  fab_pistolet_cinetique:  { cat:"tir",  pos:"son pistolet cinétique",  def:"le pistolet cinétique" },
  fab_pistolet_a_plasma:   { cat:"tir",  pos:"son pistolet à plasma",   def:"le pistolet à plasma" },
  fab_fusil_a_ions:        { cat:"tir",  pos:"son fusil à ions",        def:"le fusil à ions" },
  fab_canon_a_singularite: { cat:"tir",  pos:"son canon à singularité", def:"le canon à singularité" }
};

/* {C} a défié, {D} a accepté ; {G} gagne, {P} perd ; {ag} = « sa lame à plasma » du gagnant, {agd} = « la lame à plasma ». */
const RECIT_OUVERTURES = [
  "Les projecteurs du Perchoir s'allument. {C} entre en premier et salue une foule qui n'a pas encore décidé pour qui crier.",
  "L'arbitre-IA annonce « {C} contre {D} » avec l'enthousiasme d'un grille-pain. Le public, lui, se lève.",
  "{D} arrive sur l'anneau en finissant un sandwich. {C} trouve ça légèrement vexant.",
  "Deux hologrammes se matérialisent au centre de l'anneau. Celui de {C} a une seconde de retard, ce qui n'arrange rien.",
  "Dans les gradins, quelqu'un brandit une banderole « Allez {D} ». Avec une faute. L'ambiance est électrique.",
  "{C} fait craquer ses doigts. {D} fait craquer ses doigts. L'arbitre-IA fait craquer… rien, il n'a pas de doigts.",
  "Le gong retentit, puis se met à jouer une musique de fête. Un technicien du Perchoir le débranche en s'excusant.",
  "{C} lance un regard de défi. {D} répond par un bâillement parfaitement maîtrisé.",
  "« Aucune blessure, que de la gloire », rappelle le panneau à l'entrée. Ni {C} ni {D} ne lisent jamais les panneaux.",
  "Les paris des gradins donnent {D} gagnant, puis {C}, puis personne. Le bookmaker s'est trompé de feuille.",
  "Les hologrammes de {C} et de {D} s'étalonnent. Pendant trois secondes, ils ont tous les deux une tête de canard.",
  "Le Perchoir est plein à craquer : deux mécaniciens, trois curieux et un drone de nettoyage qui ne voulait pas rater ça.",
  "{D} entre au son d'une musique de héros. Mauvais fichier : c'est la berceuse de la station. Le public adore.",
  "{C} a lancé le défi, {D} l'a relevé : trop tard pour prétendre avoir un rendez-vous chez le coiffeur.",
  "L'anneau holographique s'illumine. {C} sautille sur place, {D} étire un mollet. Le public mange des graines de Sylve.",
  "Un silence tombe sur les gradins. Puis quelqu'un éternue. Le duel {C} contre {D} peut commencer."
];
const RECIT_ECHANGES = {
  lame: [
    "{G} fait tournoyer {ag} : c'est joli, c'est lumineux, et ça fait reculer {P} de trois pas.",
    "{P} tente une feinte. {G} ne tombe pas dans le panneau et {agd} siffle à un cheveu d'une oreille holographique.",
    "Les étincelles de {agd} éclairent tout l'anneau. {P} plisse les yeux : c'est le moment qu'attendait {G}.",
    "{G} pare, pivote, pare encore. {P} commence à soupçonner {agd} d'avoir une volonté propre.",
    "{agD} de {G} trace un arc parfait. Le public fait « oooh ». {P} fait « oups ».",
    "{P} esquive une fois, deux fois… à la troisième, {agd} de {G} lui chatouille les côtes."
  ],
  tir: [
    "{G} dégaine {ag} et arrose l'anneau. {P} découvre qu'on ne se cache pas derrière un hologramme.",
    "Un tir, puis deux. Le troisième rate {P} et éteint un projecteur. L'arbitre-IA le facturera plus tard.",
    "{P} fonce au corps à corps, mais {G} recule en tirant, avec l'élégance d'un crabe très entraîné.",
    "{G} vise, souffle, tire. {P} plonge au sol avec beaucoup de conviction et un peu trop de bruit.",
    "Les impacts zèbrent le sol de l'anneau. {P} danse entre eux, mais la musique s'arrête toujours trop tôt.",
    "{G} recharge {ag} sans quitter {P} des yeux. Rien que ça, c'est intimidant."
  ],
  mains: [
    "{G} n'a pas d'arme et n'en a visiblement pas besoin : {P} reçoit une leçon de boxe de comptoir.",
    "À mains nues, {G} attrape le bras de {P} et le fait tourner comme une toupie. L'arbitre-IA prend des notes.",
    "{P} prend de l'élan ; {G} attend, les poings levés et un sourire inquiétant.",
    "Une prise, une clé, une pirouette : {G} a pris des cours, et {P} sert de démonstration."
  ],
  commun: [
    "{P} attaque en premier. Mauvaise idée : {G} avait justement prévu ça, et un peu plus.",
    "Les deux hologrammes s'entrechoquent dans une pluie de pixels. Quand la fumée virtuelle retombe, {G} a l'avantage.",
    "{P} glisse sur une flaque de lumière. Ce n'est pas réglementaire, mais l'arbitre-IA regardait ailleurs.",
    "{G} encaisse, sourit, et rend le coup au double. {P} vérifie le règlement : c'est autorisé.",
    "Le public scande les deux noms en même temps, ce qui en fait un troisième, assez ridicule. {G} en profite.",
    "{P} tente une botte vue dans un holofilm. Dans le film, ça marchait mieux.",
    "{G} et {P} tournent en rond si longtemps que le drone de nettoyage passe entre les deux."
  ]
};
const RECIT_FINS = {
  exploit: [
    "Personne n'y croyait, à commencer par {P} : d'un dernier coup, {G} renverse le combat. Le bookmaker s'évanouit.",
    "{G} trouve une ouverture que même l'arbitre-IA n'avait pas vue. {P} se retrouve au tapis, l'air profondément vexé.",
    "Le coup final part de nulle part. Même {G} n'en revient pas ; les gradins, eux, hurlent.",
    "Coup de chance ou coup de génie ? {G} ne le saura jamais, mais l'hologramme de {P} vient de s'éteindre.",
    "Les gradins se taisent une seconde, puis explosent : {G} vient de réussir l'exploit du jour."
  ],
  serre: [
    "Les deux hologrammes vacillent. Le dernier coup est pour {G} : d'un souffle, d'un rien, d'un pixel.",
    "Égalité parfaite… jusqu'à la dernière seconde, où {P} trébuche sur sa propre ombre. {G} ne laisse pas passer ça.",
    "L'arbitre-IA repasse le ralenti trois fois. Verdict : {G}, d'une demi-longueur de bras.",
    "{P} était à deux doigts de gagner. {G} aussi. Ce sont les deux doigts de {G} qui ont touché en premier.",
    "Un dernier échange, haletant. Quand les projecteurs se rallument, c'est {G} qui tient encore debout, de justesse."
  ],
  net: [
    "{G} conclut proprement, sans fioritures. {P} a droit à une poignée de main et à un regard compatissant.",
    "Trois coups bien placés et c'est plié : l'hologramme de {P} se dissout en jolies étincelles bleues.",
    "{G} termine le combat d'un geste sûr. {P} reste un instant au sol, le temps de repenser sa stratégie.",
    "L'issue ne faisait plus de doute depuis un moment. {G} l'officialise d'une dernière attaque.",
    "{P} lève la main pour demander une pause. L'arbitre-IA y voit un abandon. {G} ne proteste pas."
  ],
  large: [
    "Ce n'était pas un duel, c'était une leçon. {G} salue la foule ; {P} cherche encore d'où venaient les coups.",
    "Au troisième échange, {G} envoie {P} au tapis d'un revers. Le reste n'est qu'une formalité, joliment chorégraphiée.",
    "L'hologramme de {P} s'éteint si vite que le public croit à une panne. Non : c'était juste {G}.",
    "{G} n'a même pas décoiffé son hologramme. {P}, en revanche, y a laissé une chaussure virtuelle.",
    "Le combat est plié avant que les retardataires aient trouvé leur siège. {G} repart sous les acclamations, {P} sous les encouragements."
  ]
};
/* La foule s'adresse à CELUI QUI REGARDE : gagné (g) ou perdu (p), selon l'écart. */
const RECIT_FOULE = {
  g_exploit: [ "Le Perchoir scande ton nom. Ce soir, on parlera de toi à la buvette.",
               "Tu viens de déjouer tous les pronostics : les gradins sont debout.",
               "Quelqu'un pleure dans les gradins. Le bookmaker, sans doute." ],
  g_serre:   [ "Victoire à l'arraché : le public n'a plus de voix.",
               "Les gradins ont retenu leur souffle jusqu'au bout. Toi aussi, avoue.",
               "Une victoire d'un cheveu. Les meilleures." ],
  g_net:     [ "Le public applaudit ce travail bien fait.",
               "Propre, net, efficace : l'arbitre-IA te met un 9 sur 10.",
               "Quelques sifflets admiratifs descendent des gradins." ],
  g_large:   [ "Le public t'acclame… et plaint un peu ton adversaire.",
               "Démonstration de force : même le drone de nettoyage applaudit.",
               "Victoire écrasante. Garde un peu de modestie pour la prochaine fois." ],
  p_exploit: [ "Le public n'en revient pas. Toi non plus.",
               "Tous les paris étaient sur toi. Les gradins réclament leur argent en grognant.",
               "Ça arrive aux meilleurs. Si, si." ],
  p_serre:   [ "Défaite d'un cheveu : le Perchoir t'applaudit quand même.",
               "Si près du but… La revanche s'impose.",
               "Le public a hésité jusqu'au bout. Toi aussi, visiblement." ],
  p_net:     [ "Le public salue ton courage et ta résistance.",
               "Pas ton jour, mais une belle tenue.",
               "On a vu pire. Bien pire." ],
  p_large:   [ "Tu as tenu trois échanges contre plus fort que toi : le Perchoir t'applaudit.",
               "L'important, c'est de participer. Et de se relever.",
               "Le public a aimé ton cran. Les holo-soigneurs aussi : ils n'ont rien eu à faire." ],
  g: [ "Le Perchoir t'applaudit." ], p: [ "Le Perchoir salue ton courage." ]
};

function recitDuelsActif(){ return !(typeof etat !== "undefined" && etat && etat.recitDuels === false); }

/* Tirage reproductible (mulberry32) : même duel → mêmes phrases, chez les deux joueurs. */
function _recitAlea(graine){
  let a = (Number(graine) * 2654435761) >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1);
                 t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const _recitPioche = (r, l) => l[Math.floor(r() * l.length) % l.length];
const _recitEch = t => (typeof echapper === "function") ? echapper(t) : String(t).replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));

/* Le récit d'un duel de l'historique (arene_mes_defis, v347) : { lignes:[3], foule, jauges:[[moi, lui] × 4] }. */
function recitDuelCalcul(h){
  const r = _recitAlea(h.id || 1);
  const moi = h.moi || { nom:(typeof etat !== "undefined" && etat && etat.nom) || "Toi" }, lui = h.lui || { nom: h.adversaire || "?" };
  const chal = h.jetais === "challenger" ? moi : lui, defi = h.jetais === "challenger" ? lui : moi;
  const gagnant = h.gagne ? moi : lui, perdant = h.gagne ? lui : moi;
  const arme = gagnant.arme_connue ? (RECIT_ARMES[gagnant.arme] || null) : undefined;   // undefined = vieux duel : on ne sait pas
  const cat = arme === undefined ? null : (arme ? arme.cat : "mains");
  const marge = RECIT_FINS[h.marge] ? h.marge : "net";
  const remp = t => t.replace(/\{agD\}/g, arme ? arme.def.charAt(0).toUpperCase() + arme.def.slice(1) : "L'arme")
                     .replace(/\{agd\}/g, arme ? arme.def : "l'arme").replace(/\{ag\}/g, arme ? arme.pos : "ses poings")
                     .replace(/\{C\}/g, chal.nom).replace(/\{D\}/g, defi.nom).replace(/\{G\}/g, gagnant.nom).replace(/\{P\}/g, perdant.nom);
  const ouv = _recitPioche(r, RECIT_OUVERTURES);
  // L'échange : les phrases de l'arme du gagnant, plus les communes (une chance sur trois, ou toujours si l'arme est inconnue).
  const ech = (cat && r() < 0.67) ? _recitPioche(r, RECIT_ECHANGES[cat]) : _recitPioche(r, RECIT_ECHANGES.commun);
  const fin = _recitPioche(r, RECIT_FINS[marge]);
  const fl = RECIT_FOULE[(h.gagne ? "g_" : "p_") + (h.marge || "")] || RECIT_FOULE[h.gagne ? "g" : "p"];
  const foule = _recitPioche(r, fl);
  // Les jauges (décor) : 100 → ouverture → échange → fin. Serré ou exploit : le futur gagnant est DERRIÈRE avant la fin.
  const n = (a, b) => Math.round(a + r() * (b - a));
  const g1 = n(80, 95), p1 = n(80, 95);
  let g2, p2;
  if(marge === "serre" || marge === "exploit"){ g2 = n(35, 55); p2 = n(55, 75); } else { g2 = n(60, 85); p2 = n(30, 55); }
  const gf = { exploit:n(10, 25), serre:n(5, 18), net:n(30, 55), large:n(65, 90) }[marge], pf = Math.max(0, Math.min(n(0, 8), gf - 3));   // le perdant finit toujours derrière
  const J = [[100, 100], [g1, p1], [g2, p2], [gf, pf]].map(([g, p]) => h.gagne ? [g, p] : [p, g]);
  return { lignes:[remp(ouv), remp(ech), remp(fin)], foule, jauges:J, marge };
}

/* ---------- La fiche ---------- */
let _recitStyleMonte = false, _recitTimer = null;
function _recitStyle(){
  if(_recitStyleMonte) return; _recitStyleMonte = true;
  if(typeof _avStyle === "function") _avStyle();
  const st = document.createElement("style");
  st.textContent = `
  #recit-duel{ position:fixed; inset:0; z-index:300; background:rgba(4,8,20,.78); display:grid; place-items:center; padding:16px; overscroll-behavior:contain; }
  #recit-duel[hidden]{ display:none; }
  .rd{ width:min(480px,100%); max-height:92vh; overflow:auto; border-radius:16px; border:1px solid rgba(255,176,96,.35);
       background:#0b1224; box-shadow:0 20px 60px rgba(0,0,0,.6); font-size:14px; overscroll-behavior:contain; }
  .rd-scene{ position:relative; padding:12px 16px 14px; background:#141a30 center 45% / cover no-repeat; }
  .rd-scene::before{ content:""; position:absolute; inset:0; background:linear-gradient(180deg, rgba(8,10,24,.55), rgba(8,10,24,.35) 45%, rgba(11,18,36,.95)); }
  .rd-scene > *{ position:relative; }
  .rd-titre{ text-align:center; letter-spacing:.22em; font-size:11px; color:#ffcf99; text-transform:uppercase; margin-bottom:10px; text-shadow:0 1px 4px #000; }
  .rd-face{ display:grid; grid-template-columns:1fr auto 1fr; align-items:center; gap:8px; }
  .rd-j{ text-align:center; min-width:0; }
  .rd-av{ position:relative; width:72px; aspect-ratio:666/900; margin:0 auto 6px; border-radius:12px; overflow:hidden; border:2px solid var(--c);
          background:radial-gradient(circle at 50% 35%,#123152,#0a1730); box-shadow:0 0 16px color-mix(in srgb, var(--c) 45%, transparent);
          display:grid; place-items:center; }
  .rd-av .rd-x{ font-size:28px; color:var(--sourdine); }
  .rd-nom{ font-weight:700; color:#fff; text-shadow:0 1px 4px #000; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .rd-niv{ font-size:12px; color:#c9d2e8; text-shadow:0 1px 3px #000; }
  .rd-vs{ font-weight:800; color:#ffcf99; font-size:20px; text-shadow:0 0 10px rgba(255,160,80,.8); }
  .rd-jauge{ height:7px; border-radius:4px; background:rgba(255,255,255,.12); margin:8px auto 0; width:86%; overflow:hidden; }
  .rd-jauge > i{ display:block; height:100%; width:100%; background:linear-gradient(90deg,var(--c),#ffffff55); transition:width .6s ease; }
  .rd-recit{ padding:12px 16px 4px; min-height:110px; }
  .rd-l{ margin:0 0 8px; line-height:1.45; color:#dfe6f5; transition:color .4s; }
  .rd-l.vieux{ color:#8d98b3; }
  .rd-l.cache{ visibility:hidden; }
  .rd-fin{ text-align:center; padding:4px 16px 10px; }
  .rd-fin.cache{ visibility:hidden; }
  .rd-verdict{ font-size:22px; font-weight:800; letter-spacing:.12em; }
  .rd-verdict.v{ color:#9fe070; text-shadow:0 0 12px rgba(139,212,80,.6); } .rd-verdict.d{ color:#ff8a8d; text-shadow:0 0 12px rgba(255,82,87,.5); }
  .rd-gain{ color:#ffcf99; font-size:13px; margin-top:2px; }
  .rd-foule{ font-style:italic; color:#b9c3dc; font-size:13px; margin:8px 0 0; }
  .rd-salut{ border-top:1px solid rgba(255,255,255,.08); padding:10px 16px 4px; }
  .rd-salut.cache{ display:none; }
  .rd-salut-t{ font-size:12px; color:var(--sourdine); margin:0 0 6px; }
  .rd-gestes{ display:flex; flex-wrap:wrap; gap:6px; }
  .rd-gestes button{ font-size:13px; }
  .rd-salut-ok{ font-size:13px; color:#c9d2e8; margin:2px 0 4px; }
  .rd-bas{ display:flex; justify-content:flex-end; gap:8px; padding:8px 16px 14px; }
  .arene-recit{ margin-left:6px; padding:1px 8px; font-size:11px; }`;
  document.head.appendChild(st);
}
function _recitAvatar(j, coul){
  const L = (j && j.avatar && typeof _avCouches === "function") ? _avCouches(j.avatar) : [];
  const dedans = (L.length && typeof _avImg === "function") ? L.map(c => _avImg(c, "av-couche")).join("") : `<span class="rd-x">?</span>`;
  return `<div class="rd-av" style="--c:${coul}">${dedans}</div>`;
}
function _recitCouleur(fid){
  const f = (typeof FACTIONS !== "undefined") ? FACTIONS.find(x => x.id === fid) : null;
  return f && f.couleur ? f.couleur : "#8d98b3";
}
function _recitGeste(id){ return RECIT_GESTES.find(g => g.id === id) || null; }
function _recitSalutHtml(h){
  const lui = (h.lui && h.lui.nom) || h.adversaire || "ton adversaire";
  const recu = _recitGeste(h.salut_lui);
  let s = recu ? `<p class="rd-salut-ok">${_recitEch(lui)} te salue : ${recu.e} ${recu.t}</p>` : "";
  const env = _recitGeste(h.salut_moi);
  if(env) s += `<p class="rd-salut-ok">Tu as salué : ${env.e} ${env.t}</p>`;
  else s += `<p class="rd-salut-t">Saluer ${_recitEch(lui)} (facultatif, une seule fois) :</p><div class="rd-gestes">`
          + RECIT_GESTES.map(g => `<button class="mini" data-geste="${g.id}">${g.e} ${g.t}</button>`).join("") + `</div>`;
  return s;
}

/* Ouvre la fiche d'un duel (un élément de arene_mes_defis().historique). `anime` : faux = tout d'un coup (revoir). */
function ouvrirRecitDuel(h, anime){
  if(!h || h.statut !== "accepte" || typeof h.gagne !== "boolean" || !recitDuelsActif()) return false;
  _recitStyle();
  let m = document.querySelector("#recit-duel");
  if(!m){ m = document.createElement("div"); m.id = "recit-duel"; m.hidden = true; document.body.appendChild(m);
          m.addEventListener("click", e => { if(e.target === m) fermerRecitDuel(); }); }
  const R = recitDuelCalcul(h);
  const moi = h.moi || { nom:(typeof etat !== "undefined" && etat && etat.nom) || "Toi", faction:(typeof etat !== "undefined" && etat) ? etat.faction : null },
        lui = h.lui || { nom:h.adversaire || "?" };
  const cm = _recitCouleur(moi.faction), cl = _recitCouleur(lui.faction);
  const r = h.rapport || {}, xp = (h.jetais === "challenger") ? r.xp_challenger : r.xp_defie, rep = (h.jetais === "challenger") ? r.rep_challenger : r.rep_defie;
  const niv = j => (typeof j.niveau === "number") ? `niveau ${j.niveau}` : "";
  m.innerHTML = `<div class="rd" role="dialog" aria-label="Récit du duel">
    <div class="rd-scene" style="background-image:url('images/lieux/arene.png')"><div class="rd-titre">Arène du Perchoir</div>
      <div class="rd-face">
        <div class="rd-j">${_recitAvatar(moi, cm)}<div class="rd-nom">${_recitEch(moi.nom || "Toi")}</div><div class="rd-niv">${niv(moi)}</div><div class="rd-jauge" style="--c:${cm}"><i data-j="0"></i></div></div>
        <div class="rd-vs">VS</div>
        <div class="rd-j">${_recitAvatar(lui, cl)}<div class="rd-nom">${_recitEch(lui.nom || h.adversaire || "?")}</div><div class="rd-niv">${niv(lui)}</div><div class="rd-jauge" style="--c:${cl}"><i data-j="1"></i></div></div>
      </div></div>
    <div class="rd-recit">${R.lignes.map(t => `<p class="rd-l cache">${_recitEch(t)}</p>`).join("")}</div>
    <div class="rd-fin cache"><div class="rd-verdict ${h.gagne ? "v" : "d"}">${h.gagne ? "VICTOIRE" : "DÉFAITE"}</div>
      <div class="rd-gain">+${xp || 0} XP${rep > 0 ? " · +1 réputation" : ""}</div><p class="rd-foule">${_recitEch(R.foule)}</p></div>
    <div class="rd-salut cache">${_recitSalutHtml(h)}</div>
    <div class="rd-bas"><button class="mini" data-rd="passer">Passer ›</button></div>
  </div>`;
  const etape = k => {   // k = 0 (rien) … 3 (trois phrases), 4 (verdict)
    const L = m.querySelectorAll(".rd-l");
    L.forEach((p, i) => { p.classList.toggle("cache", i >= k); p.classList.toggle("vieux", i < k - 1 && k <= 3); });
    const j = R.jauges[Math.min(k, 3)];
    m.querySelectorAll(".rd-jauge > i").forEach(b => { b.style.width = j[+b.dataset.j] + "%"; });
    if(k >= 4){
      L.forEach(p => p.classList.remove("vieux"));
      m.querySelector(".rd-fin").classList.remove("cache"); m.querySelector(".rd-salut").classList.remove("cache");
      const b = m.querySelector("[data-rd]"); b.textContent = "Fermer"; b.dataset.rd = "fermer";
    }
  };
  clearTimeout(_recitTimer);
  let k = 0;
  const suite = () => { k++; etape(k); if(k < 4) _recitTimer = setTimeout(suite, RECIT_PAS_MS); };
  m.querySelector("[data-rd]").addEventListener("click", e => {
    if(e.currentTarget.dataset.rd === "fermer") return fermerRecitDuel();
    clearTimeout(_recitTimer); k = 4; etape(4);
  });
  m.querySelector(".rd-salut").addEventListener("click", e => {
    const b = e.target.closest("[data-geste]"); if(b) _recitSaluer(h, b.dataset.geste, m);
  });
  m.hidden = false;
  etape(0);
  if(anime === false){ k = 4; etape(4); } else _recitTimer = setTimeout(suite, 350);
  return true;
}
function fermerRecitDuel(){
  clearTimeout(_recitTimer);
  const m = document.querySelector("#recit-duel"); if(m){ m.hidden = true; m.innerHTML = ""; }
}

/* Le salut : arene_saluer (v347). Un seul par joueur et par duel ; le serveur le refuse ensuite (« deja »). */
let _recitSalutEnCours = false;
async function _recitSaluer(h, geste, m){
  if(_recitSalutEnCours || !_recitGeste(geste)) return;
  _recitSalutEnCours = true;
  m.querySelectorAll("[data-geste]").forEach(b => b.disabled = true);
  try{
    const { data, error } = await sb.rpc("arene_saluer", { p_defi: Number(h.id), p_geste: geste });
    if(error) throw new Error(error.message);
    if(data && (data.ok || data.err === "deja")){
      h.salut_moi = data.geste || geste;
      const z = m.querySelector(".rd-salut"); if(z) z.innerHTML = _recitSalutHtml(h);
      const g = _recitGeste(h.salut_moi), lui = (h.lui && h.lui.nom) || h.adversaire;
      if(data.ok && g) journal(`Tu as salué ${lui} : ${g.e} ${g.t}.`, "", "combat");
    } else {
      journal(data && data.err === "indisponible" ? "Impossible de saluer en pause." : "Le salut n'a pas pu partir.", "alerte", "combat");
      m.querySelectorAll("[data-geste]").forEach(b => b.disabled = false);
    }
  }catch(e){
    if(typeof _catchLog === "function") _catchLog(e, "recit-duel.js#1");
    journal("Le salut n'a pas pu partir — réessaie.", "alerte", "combat");
    m.querySelectorAll("[data-geste]").forEach(b => b.disabled = false);
  } finally { _recitSalutEnCours = false; }
}

/* Après « Accepter » : relit l'historique et ouvre la fiche de CE duel (celui qui accepte la voit tout de suite). */
async function recitApresAcceptation(id){
  if(!recitDuelsActif() || typeof sb === "undefined" || !sb) return;
  try{
    const { data, error } = await sb.rpc("arene_mes_defis");
    if(error) throw new Error(error.message);
    const h = ((data && data.historique) || []).find(x => String(x.id) === String(id));
    if(h) ouvrirRecitDuel(h, true);
  }catch(e){ if(typeof _catchLog === "function") _catchLog(e, "recit-duel.js#2"); }
}
