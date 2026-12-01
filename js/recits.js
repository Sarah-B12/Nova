/* =====================================================================================================
   v3.51 (K372 A, K373 A, K374 A) — LES RÉCITS D'EXPÉDITION.
   Écrits par un ami de l'autrice, retravaillés avec elle (30/11 → 01/12, fichier expeditions_v3.ods).
   Chaque compte rendu d'expédition reçoit, devant le bilan du serveur, un petit récit : une INTRODUCTION, une ACTION
   et une ISSUE tirées dans les listes ci-dessous — « … récit … — Raid éclair contre Ignis : succès ! … +22 XP. ».
   Qui le reçoit : les participants (expédition contre une faction ou contre le Protocole) et les défenseurs PRÉSENTS
   (ceux dont le compte rendu dit « Tu défendais ») ; les membres restés en arrière et les absents gardent le bilan seul.

   ✏️ POUR CORRIGER OU AJOUTER UN TEXTE : modifier les listes, rien d'autre. Les règles qui font tenir les combinaisons :
     · ATTAQUE — introduction = AVANT le signal (on attend, on se prépare) ; action = le top départ, sans dire qui gagne ;
       issue = le moment décisif et le résultat, sans revenir en arrière.
     · DÉFENSE — l'attaque est ATTENDUE : introduction = l'ennemi approche, tu es déjà à ton poste ; action = le choc arrive
       sur toi, là où tu es (pas de course vers le poste, pas d'alerte surprise) ; issue = la défense tient ou cède.
     · {de_cible} (attaque) et {de_attaquant} (défense) : « d'Ignis », « du Rhizome », « de la Toundra », « du Rouage »,
       « des Nomades », « du Protocole ».
     · Pas de chiffres ni de « l'expédition est un succès » dans les issues (le bilan du serveur suit) ; aucun mot genré
       (le texte parle à une joueuse comme à un joueur) ; le joueur ne parle jamais entre guillemets (LORE) ; ~140 caractères.
   Le tirage dépend du numéro de la nouvelle : relue (vieil onglet, rechargement), elle garde le même récit.
   ===================================================================================================== */
const RECITS_ATTAQUE = {
  intro: [
    "En embuscade aux abords {de_cible}, tu guettes le signal. Ton estomac, lui, guette surtout la ration de midi.",
    "La nuit est tombée sur les positions {de_cible}. Un petit somme, une grosse dose de stimulant, et tes paupières acceptent de coopérer.",
    "En vue des lignes {de_cible}, les troupes se déploient. Tu gagnes ton poste sans hésiter. Après avoir demandé deux fois le chemin.",
    "Quelques secondes avant l'offensive, le doute te saisit : as-tu coupé le réchaud en partant ? Trop tard, le signal va tomber.",
    "Au point de ralliement, tu vérifies ton arme pour la troisième fois. Ton voisin aussi. Personne n'ose en rire.",
    "Le briefing a duré une heure. Tu en as retenu deux mots : « objectif » et « cantine ». Ça devrait suffire."
  ],
  action: [
    "Les tirs éclatent ! Ta radio était éteinte : tu rejoins la mêlée au pas de course, avec trente secondes de retard.",
    "Le signal ! Tu franchis l'enceinte ennemie et t'arrêtes une seconde devant une vitrine : casque rajusté, cliché souvenir. Priorités.",
    "Ça y est ! Tu cours en répétant ton mantra : courir, accomplir la mission, rentrer en un seul morceau. Courir, accomplir…",
    "La boule au ventre, entre peur et adrénaline, tu t'élances l'arme au poing. Ton cri de guerre sort un peu plus aigu que prévu.",
    "On avait dit discrétion mais ton coéquipier se prend les pieds dans des câbles, s'agrippe à toi, et vous arrachez un panneau. L'alarme hurle.",
    "C'est parti ! Tu plonges derrière une caisse. Une caisse de rations : elle sent le cuprin mouillé, mais elle arrête les balles."
  ],
  victoire: [
    "Une unité ennemie te prend pour cible : tu ripostes avec tant d'aplomb qu'elle détale sans demander son reste.",
    "Un tir d'artillerie éventre le bâtiment voisin et t'ouvre un passage : tu prends l'ennemi à revers. Il n'a rien vu venir.",
    "Entre deux ruelles, tu perds ton groupe. Le temps de le retrouver, la bataille est gagnée. Personne n'a remarqué ton absence.",
    "Malgré quelques couacs, la mission est remplie avec brio. Ce soir, chacun racontera sa version, de plus en plus héroïque.",
    "À force de t'acharner sur un coffre, tu rates le signal de repli. Tu rentres avec une heure de retard : la fête a commencé sans toi.",
    "Tu lances un lingot de voltane au hasard ; il assomme un officier ennemi. Tu jureras ensuite que tu avais visé.",
    "Dans la confusion, un drone ennemi te prend pour son chef et retourne ses armes contre les siens. Tu acceptes la promotion."
  ],
  defaite: [
    "Un lingot de givrite lancé par l'ennemi t'arrive en plein casque. Tu reprends tes esprits quand tout est fini, des étoiles plein les yeux.",
    "Un tir d'artillerie frappe tout près. Les oreilles qui sifflent, tu n'entends pas venir le drone qui te neutralise.",
    "L'unité d'en face vous met une raclée mémorable. Le moral dans les chaussettes, vous rentrez à la cité sans vous regarder.",
    "Ton arme s'enraye au pire moment. Tu tapes dessus, tu souffles dedans, tu la secoues. Rien. L'ennemi, lui, n'a pas ce problème.",
    "Ton binôme se trompe de cible et te tire dans le pied. Il s'excuse pendant tout le retour. Ton pied, lui, ne pardonne pas.",
    "En plein assaut, tu t'aperçois que ton chargeur est resté sur la table de la cantine. Demi-tour : tu cours plus vite qu'à l'aller.",
    "Tu tentes de saboter une installation ennemie : court-circuit, belle décharge, cheveux dressés sur la tête. Fin de la mission pour toi."
  ]
};
const RECITS_DEFENSE = {
  intro: [
    "Les troupes {de_attaquant} ont été repérées. Tu serres ton arme contre toi et vérifies ton équipement. Deux fois. Trois, en fait.",
    "La nuit est tombée et les troupes {de_attaquant} se font attendre. Deuxième stimulant, troisième ration : l'attente, c'est le pire.",
    "Hors de portée, les troupes {de_attaquant} se mettent en formation. Elles ont l'air nombreuses. Très nombreuses. Tu recomptes.",
    "Tu les entends avant de les voir. À couvert, tu fermes les yeux une seconde et promets de ranger ton casier si tu t'en sors.",
    "Ton tour de garde devait finir il y a dix minutes. Évidemment, c'est le moment que choisissent les troupes {de_attaquant}."
  ],
  action: [
    "Ça tire de tous les côtés et le brouillage ennemi a rendu ta radio muette. Tant pis : tu tires au jugé, sur tout ce qui bouge en face.",
    "Une brèche dans l'enceinte ! Tu fonces tenir une nouvelle position, en sautant par-dessus un étal de légumes.",
    "Depuis ton abri, tu tires sur chaque assaillant qui entre dans le marché. Tenir la position. Ne pas flancher. Ne pas éternuer.",
    "La première vague s'écrase contre la barricade. Tu tires en serrant les dents, ta ration à moitié mangée posée à côté de toi.",
    "L'officier hurle de tenir la ligne. Tu la tiens. Tu ne sais pas très bien laquelle, mais tu la tiens fermement."
  ],
  tenue: [
    "Une défense héroïque : tu repousses deux… non, des centaines d'assaillants ! Le chiffre grandira à chaque récit.",
    "L'artillerie ennemie n'entame même pas la muraille. Plus qu'un combat, un tir aux canards. Et les canards finissent par fuir.",
    "De ton poste, tu ne vois pas l'ennemi. Tu tires quand même dans le noir, pour pouvoir dire le contraire. Et ça marche.",
    "Ton unité tient la zone sous un feu nourri, jusqu'à ce que l'ennemi abandonne. Ce soir, la cantine sert du rab.",
    "Un assaillant glisse sur une ration renversée et entraîne la moitié des siens dans sa chute. La retraite est sonnée."
  ],
  percee: [
    "Ils se rapprochent. À couvert, tu tires tant que tu peux, puis il faut se replier. Vite. Très vite.",
    "Un drone ennemi s'est faufilé : tu ne le remarques qu'au moment où il te neutralise. Il avait pourtant l'air si inoffensif.",
    "L'ennemi était bien trop préparé. Un goût amer dans la bouche, tu te réfugies dans les abris.",
    "Plus de munitions. Tu jettes tout ce qui te tombe sous la main, ration comprise, puis tu bats en retraite.",
    "Un tir allié te touche. Hors de toi, tu te fais évacuer en promettant une explication au tireur. Une longue explication."
  ]
};

/* Un nombre stable tiré d'un texte (FNV-1a) : même nouvelle, même récit. */
function _recitHache(s){
  let h = 2166136261;
  for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function _recitTirer(liste, graine, morceau){
  return liste.length ? liste[_recitHache(graine + "#" + morceau) % liste.length] : "";
}
/* Quel compte rendu ? Lu sur le texte BRUT du serveur (marqueurs {fac:…} / {obj:…}).
   → { camp:"attaque"|"defense", gagne, faction } ou null. */
function recitReconnaitre(brut){
  const s = String(brut || "");
  let m = s.match(/^\{obj:[a-z_]+\} contre \{fac:([a-z0-9_]+)\} : (succès|échec)/);
  if(m) return { camp:"attaque", gagne: m[2] === "succès", faction: m[1] };
  if(/^Assaut victorieux contre le Protocole/.test(s)) return { camp:"attaque", gagne:true,  faction:"protocole" };
  if(/^Assaut repoussé par le Protocole/.test(s))     return { camp:"attaque", gagne:false, faction:"protocole" };
  m = s.match(/^\{fac:([a-z0-9_]+)\} a (tenté|mené) un \{obj:[a-z_]+\} contre notre faction/);
  if(m && /Tu défendais/.test(s)) return { camp:"defense", gagne: m[2] === "tenté", faction: m[1] };
  // Attaques du Protocole (protocole_attaque_resoudre) : seulement pour les défenseurs présents.
  if(/^Attaque du Protocole REPOUSSÉE/.test(s) && /Tu défendais/.test(s)) return { camp:"defense", gagne:true,  faction:"protocole" };
  if(/^LE PROTOCOLE A FRAPPÉ notre faction/.test(s) && /Tu défendais/.test(s)) return { camp:"defense", gagne:false, faction:"protocole" };
  return null;
}
/* Le récit d'un compte rendu (texte prêt à afficher), ou "" si ce n'en est pas un. */
function recitExpedition(brut, ev){
  const r = recitReconnaitre(brut);
  if(!r) return "";
  const graine = (ev && ev.num != null) ? "n" + ev.num : String(brut) + "|" + ((ev && ev.quand) || "");
  const L = r.camp === "attaque" ? RECITS_ATTAQUE : RECITS_DEFENSE;
  const issue = r.camp === "attaque" ? (r.gagne ? L.victoire : L.defaite) : (r.gagne ? L.tenue : L.percee);
  const de = (typeof facNom === "function") ? facNom(r.faction, "de") : "de " + r.faction;
  return [_recitTirer(L.intro, graine, "intro"), _recitTirer(L.action, graine, "action"), _recitTirer(issue, graine, "issue")]
    .join(" ").replace(/\{de_(cible|attaquant)\}/g, de);
}
