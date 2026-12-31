/* ===========================================================
   DATA — Données statiques : icônes SVG, objets/matières/plantes/animaux, monde (villes, lieux) et helpers de géographie.
   =========================================================== */
// --- Objets du jeu : consommables (achetables) + matières (récoltées) ---
// Chaque objet a une icône SVG. Tout va dans le sac (50 places, 1 par unité).
const SVG = {
  ration:  `<svg viewBox="0 0 24 24"><path d="M5 10h14l-1.4 9H6.4z" fill="none" stroke="#ffb060" stroke-width="1.6"/><path d="M8 10c0-3 8-3 8 0" fill="none" stroke="#ffb060" stroke-width="1.6"/></svg>`,
  cendrite:`<svg viewBox="0 0 24 24"><path d="M6 14l3-7 6 1 3 6-5 4z" fill="rgba(255,138,61,.18)" stroke="#ff9a44" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  voltane: `<svg viewBox="0 0 24 24"><path d="M13 3L6 13h5l-1 8 8-11h-5z" fill="rgba(79,214,230,.18)" stroke="#4fd6e6" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
  givrite: `<svg viewBox="0 0 24 24"><path d="M12 3v18M4.5 7.5l15 9M19.5 7.5l-15 9" stroke="#8fd8ff" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg>`,
  biofibre:`<svg viewBox="0 0 24 24"><path d="M12 20c0-6 6-9 6-14-6 0-10 4-10 9M12 20c0-4-2-7-6-8" fill="none" stroke="#6fd08a" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  silite:  `<svg viewBox="0 0 24 24"><path d="M12 4l6 6-6 10-6-10z" fill="rgba(230,184,79,.18)" stroke="#e6b84f" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
  cristal: `<svg viewBox="0 0 24 24"><path d="M12 3l6 6-6 12-6-12z" fill="rgba(154,123,240,.2)" stroke="#c08cf0" stroke-width="1.4" stroke-linejoin="round"/><path d="M6 9h12" stroke="#c08cf0" stroke-width="1"/></svg>`,
  sylve:   `<svg viewBox="0 0 24 24"><path d="M12 21V7M12 11c-3 0-5-2-5-5 3 0 5 2 5 5zM12 13c3 0 5-2 5-4-3 0-5 1-5 4z" fill="none" stroke="#8fcf6f" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  filaine: `<svg viewBox="0 0 24 24"><path d="M5 8c4-3 10-3 14 0M5 12c4-3 10-3 14 0M5 16c4-3 10-3 14 0" fill="none" stroke="#e0a86f" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  cuir:    `<svg viewBox="0 0 24 24"><path d="M6 5c4-2 8-2 12 0 1 5-1 9-6 14-5-5-7-9-6-14z" fill="rgba(180,120,70,.18)" stroke="#b4784a" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
  proteines:`<svg viewBox="0 0 24 24"><ellipse cx="12" cy="13" rx="7" ry="6" fill="rgba(230,110,120,.18)" stroke="#e66e78" stroke-width="1.4"/><path d="M9 6l2 3M13 6l1 3" stroke="#e66e78" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  sporelle: `<svg viewBox="0 0 24 24"><path d="M12 21v-8" stroke="#7fe0a0" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="9" r="5" fill="rgba(127,224,160,.2)" stroke="#7fe0a0" stroke-width="1.4"/><circle cx="10" cy="8" r="1" fill="#7fe0a0"/><circle cx="14" cy="10" r="1" fill="#7fe0a0"/></svg>`,
  nectine:  `<svg viewBox="0 0 24 24"><path d="M12 21v-7" stroke="#9fd06f" stroke-width="1.6" stroke-linecap="round"/><path d="M12 14c-4 0-6-3-5-7 4 0 6 3 5 7zM12 14c2-2 5-2 7-1-1 3-4 4-7 1z" fill="rgba(159,208,111,.2)" stroke="#9fd06f" stroke-width="1.3"/></svg>`,
  ferragave:`<svg viewBox="0 0 24 24"><path d="M12 21l-5-4M12 21l5-4M12 21V6M12 8L6 5M12 10l6-4M12 12l-5-2M12 13l5-2" stroke="#e6c24f" stroke-width="1.3" stroke-linecap="round" fill="none"/></svg>`,
  cuprin:   `<svg viewBox="0 0 24 24"><ellipse cx="11" cy="14" rx="7" ry="5" fill="rgba(224,168,111,.2)" stroke="#e0a86f" stroke-width="1.4"/><circle cx="18" cy="10" r="3" fill="rgba(224,168,111,.2)" stroke="#e0a86f" stroke-width="1.4"/><path d="M6 18l1 2M10 19l0 2M15 18l1 2M17 9l1-2M19 9l1-2" stroke="#e0a86f" stroke-width="1.3" stroke-linecap="round"/></svg>`,
  cuirasson:`<svg viewBox="0 0 24 24"><path d="M4 16a8 5 0 0 1 16 0z" fill="rgba(200,138,90,.2)" stroke="#c88a5a" stroke-width="1.4"/><path d="M8 14v2M12 13v3M16 14v2" stroke="#c88a5a" stroke-width="1.2"/><path d="M5 16l1 3M19 16l-1 3" stroke="#c88a5a" stroke-width="1.3" stroke-linecap="round"/></svg>`,
  toisard:  `<svg viewBox="0 0 24 24"><path d="M6 16a3.5 3.5 0 0 1 0-7 3.5 3.5 0 0 1 5-2 3.5 3.5 0 0 1 5 2 3.5 3.5 0 0 1 0 7z" fill="rgba(216,224,208,.25)" stroke="#cbd3c0" stroke-width="1.4"/><path d="M8 16v3M12 16v3M16 16v3" stroke="#cbd3c0" stroke-width="1.2" stroke-linecap="round"/></svg>`,
  nourrin:  `<svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="5" ry="6.5" fill="rgba(224,196,111,.25)" stroke="#e0c46f" stroke-width="1.4"/><path d="M9 11c1-1.6 5-1.6 6 0" stroke="#e0c46f" stroke-width="1.2" fill="none"/></svg>`
};
// Consommables : fusionnés dans les produits Biotech (Recharge d'oxygène, Kit de soin,
// Ration chaude…). Un seul objet par type, fabriqué par les Biotech ou vendu (plus cher) en Boutique.
const CONSOMMABLES = [];
// Matières : les mêmes partout. Minerais (raretés), organiques et animales.
const MATIERES = [
  { id:"cendrite", nom:"Cendrite", type:"matiere", cat:"minerai", poids:40 },
  { id:"voltane",  nom:"Voltane",  type:"matiere", cat:"minerai", poids:30 },
  { id:"silite",   nom:"Silite",   type:"matiere", cat:"minerai", poids:18 },
  { id:"givrite",  nom:"Givrite",  type:"matiere", cat:"minerai", poids:9  },
  { id:"cristal",  nom:"Cristal de Nyx", type:"matiere", cat:"minerai", poids:0.5 },
  /* v1.11 — CRISTAL DE SÉLÉNITE : verrouille les objets de FIN de formation
     (armures lourdes, singularité, supraconducteur, IA, implants, coque et
     cockpit blindés, vaisseau maître). Pierre pâle et laiteuse, en aiguilles.
     ⚠ Il vient de TRIPTOLÈME, pas de Silène : comme le Cristal de Nyx, il est
     EXCLU du pool de minage au sol (voir MINERAIS juste en dessous).
     ⚠ PLUS RARE QUE LE NYX (décision du 23/09) : son gisement ne donnera rien
     la plupart du temps. 📌 Gisement et icône restent À FAIRE — en attendant,
     les treize recettes qui l'exigent sont infabricables. */
  { id:"selenite", nom:"Cristal de Sélénite", type:"matiere", cat:"minerai", poids:0.5 },
  { id:"biofibre", nom:"Biofibre", type:"matiere", cat:"organique" },
  { id:"filaine",  nom:"Filaine",  type:"matiere", cat:"animal" },
  { id:"cuir",     nom:"Cuir",     type:"matiere", cat:"animal" },
  { id:"proteines",nom:"Protéines",type:"matiere", cat:"animal" }
];
const MINERAIS = MATIERES.filter(m => m.cat === "minerai" && m.id !== "cristal" && m.id !== "selenite");   // Cristal de Nyx : PAS dans le pool de minage (butin de patrouille uniquement)
// Plantes cultivées dans le bio-dôme (croissance = % gagné par arrosage quotidien).
// Noms et images provisoires — à remplacer quand tu me donneras tes visuels.
const PLANTES = [
  { id:"sylve",     nom:"Sylve",     type:"matiere", cat:"organique", croissance:30 },  // matériau (pas du fourrage : cat ≠ plante)
  { id:"sporelle",  nom:"Sporelle",  type:"matiere", cat:"plante", croissance:20 },  // 5 arrosages
  { id:"nectine",   nom:"Nectine",   type:"matiere", cat:"plante", croissance:25 },  // 4 arrosages
  /* ⚠ La Ferragave est la SEULE plante qui nourrit les animaux (terrain.js:144),
     et il faut 4 repas par bête pour l'amener à l'âge adulte. À 20 %/arrosage
     elle était la plus lente du bio-dôme : l'élevage attendait la culture.
     Passée à 50 % — 2 arrosages, donc 2 jours — elle devient la denrée de base.
     Aucun risque d'exploit économique : c'est aussi la moins chère (3 ₡). */
  { id:"ferragave", nom:"Ferragave", type:"matiere", cat:"plante", croissance:50 }   // 2 arrosages
];
function plante(id){ return PLANTES.find(p=>p.id===id); }
// Animaux élevés dans l'enclos.
const ANIMAUX = [
  { id:"cuprin",    nom:"Cuprin",    repasAdulte:4, produit:"filaine" },   // fibre fine
  { id:"cuirasson", nom:"Cuirasson", repasAdulte:6, produit:"cuir" },      // grosse bête cuirassée : mue et perd sa peau dure (récolte non létale)
  { id:"toisard",   nom:"Toisard",   repasAdulte:5, produit:"biofibre" },  // laine blanche rêche, pour les recettes (pas comestible)
  { id:"nourrin",   nom:"Nourrin",   repasAdulte:5, produit:"proteines" }  // pond une substance riche en protéines (récolte non létale)
];
function animal(id){ return ANIMAUX.find(a=>a.id===id); }

// --- Graines (petites plantes) et bébés animaux : prérequis pour planter / élever, vendus en Boutique ---
const PRIX_GRAINE = { sporelle:6, nectine:7, ferragave:6, sylve:8 };
const GRAINES = PLANTES.map(p => ({ id:"graine_"+p.id, nom:"Graine de "+p.nom, type:"graine", plante:p.id, prix:(PRIX_GRAINE[p.id]||6) }));
const PRIX_BEBE = { cuprin:20, cuirasson:32, toisard:26, nourrin:28 };
const BEBES = ANIMAUX.map(a => ({ id:"bebe_"+a.id, nom:"Petit "+a.nom, type:"bebe", animal:a.id, prix:(PRIX_BEBE[a.id]||24) }));
function graineDe(plId){ return "graine_"+plId; }
function bebeDe(anId){ return "bebe_"+anId; }

// Consommables UTILISABLES (cliquer dans le sac pour regagner des jauges). Effets multi-jauges.
// Les valeurs sont volontairement modestes : les gros soins (Tank à oxygène, Boîte de soin) restent supérieurs.
const EFFET_CONSO = {
  fab_recharge_d_oxygene: { o2:25 },                 // recharge O₂ (le Tank fait mieux)
  fab_tank_a_oxygene:     { o2:60 },                 // grosse réserve d'O₂
  fab_kit_de_soin:        { sante:20, moral:20 },
  fab_boite_de_soin:      { sante:45, moral:30 },    // gros kit
  fab_ration_chaude:      { moral:25, sante:5 },
  fab_stimulant:          { moral:20, sante:10 },
  fab_antidote:           { sante:20 },
  // v1.93 — K62 : les vivres des réserves de la station d'Ancolie. ⚠ Appliqués par le
  // SERVEUR (reserves_manger, v214 : énergie comprise), jamais par agir/p_jauges.
  barre_proteinee:        { energie:20, moral:-10 },
  ration_reglementaire:   { energie:40, sante:10, moral:-15 }
  // Biocarburant / Biocarburant raffiné = carburant de vaisseau (pas un soin joueur).
};
function labelJauge(g){ return { o2:"O₂", sante:"santé", moral:"moral", energie:"énergie" }[g] || g; }
// Renvoie les effets d'un consommable { jauge:montant, ... } ou null.
function effetConso(id){
  if(EFFET_CONSO[id]) return EFFET_CONSO[id];
  const it=item(id); if(it && it.type==="conso") return { [it.jauge]: it.soin };   // consommables de base (legacy)
  return null;
}

// Catalogue de la Boutique (identique pour toutes les factions, stock illimité)
const BOUTIQUE = [
  ...GRAINES.map(g => ({ id:g.id, nom:g.nom, prix:g.prix, cat:"graines" })),
  ...BEBES.map(b => ({ id:b.id, nom:b.nom, prix:b.prix, cat:"bebes" })),
  { id:"fab_recharge_d_oxygene", nom:"Recharge d'oxygène", prix:340, cat:"conso" },
  /* v2.80 (K252) — Kit de soin 100 → 160 (au-dessus du prix moyen des Biotech, 139 ; le Perchoir reste à 260) ;
     Biocarburant 460 → 320 (comme le Perchoir : plus cher en ville qu'en orbite n'avait pas de sens). */
  { id:"fab_kit_de_soin",        nom:"Kit de soin",        prix:160, cat:"conso" },   // v0.59 : 200 → 100 (provisoire) ; v2.80 : 160
  { id:"fab_biocarburant",       nom:"Biocarburant",       prix:150, cat:"conso" }   // v2.80 : 460 → 320 ; v3.87 : 280 ; v3.98 (v357, K408) : 150
];
const CAT_BOUTIQUE = [ { id:"graines", nom:"Graines" }, { id:"bebes", nom:"Bébés animaux" }, { id:"conso", nom:"Consommables" } ];

/* ---- Comptoir du Perchoir, à Triptolème (v0.87) ----
   Ni graines ni bêtes : là-haut on vend de quoi TENIR et REPARTIR. Les prix
   sont volontairement lourds — acheter aux Biotech ou au marché d'une faction
   doit rester le bon calcul. Le comptoir est le filet, pas la solution. */
const BASE_BOUTIQUE = [
  { id:"fab_recharge_d_oxygene",   nom:"Recharge d'oxygène",   prix:520,  cat:"survie" },
  { id:"fab_tank_a_oxygene",       nom:"Tank à oxygène",       prix:1250, cat:"survie" },
  { id:"fab_kit_de_soin",          nom:"Kit de soin",          prix:260,  cat:"survie" },
  { id:"fab_biocarburant",         nom:"Biocarburant",         prix:150,  cat:"carburant" },   // v3.98 (v357, K408) : 280 → 150 (max au marché : 97)
  { id:"fab_biocarburant_raffine", nom:"Biocarburant raffiné", prix:900,  cat:"carburant" },   // v3.98 (v357, K408) : 1 400 → 900 (max au marché : 374)
  /* v0.91 — la porte de sortie du joueur échoué. Un vaisseau qui lâche là-haut
     laissait sans recours ; le comptoir en vend un, à un prix qui fait mal.
     ⚠ 4500 ₡ contre ~1430 ₡ au marché : TROIS FOIS le prix. C'est délibéré —
     le Constructeur doit rester le bon calcul, et ce comptoir le filet cher.
     Le secours automatique (200 ₡, retour forcé au sol) reste moins coûteux :
     on n'achète ici que si l'on veut RESTER en haut. */
  { id:"fab_navette_legere",       nom:"Navette légère",       prix:4500, cat:"vaisseau",
    sous:"vaisseau neuf — 3× le prix du marché" },
  /* v0.91 — objet d'URGENCE, pas une marchandise. On l'achète AVANT d'en avoir
     besoin : une coque clouée ne peut plus rejoindre le comptoir.
     ⚠ Volontairement PAS fabricable par le Constructeur. La Carcasse répare à
     1,5 ₡ le PV et se trouve sur le chemin du retour du Gravier (3 % d'énergie
     et 2 L de détour) : aucun kit fabriqué n'aurait jamais trouvé preneur. */
  { id:"kit_reparation",           nom:"Kit de réparation",    prix:150,  cat:"vaisseau",   // v2.79 (K246) : 450 → 150
    sous:"+40 PV de coque, utilisable partout" },
  /* v2.79 (K250) — le grand kit : vendu au NID SEULEMENT (nidSeul, voir _catalogueBoutique). Même prix au PV
     que le petit (3,75 ₡) ; son avantage : 150 PV pour UNE place de soute, et une seule réparation. */
  { id:"kit_reparation_lourd",     nom:"Kit de réparation lourd", prix:560, cat:"vaisseau", nidSeul:true,
    sous:"+150 PV de coque, utilisable partout" }
];
const CAT_BASE_BOUTIQUE = [ { id:"survie", nom:"Survie" }, { id:"carburant", nom:"Carburant" }, { id:"vaisseau", nom:"Vaisseau" } ];

/* v0.91 — le Kit de réparation n'appartient à aucune des familles ci-dessus :
   ni consommable de survie, ni matière, ni vivant. Il est déclaré à part. */
const OUTILS = [ { id:"kit_reparation", nom:"Kit de réparation", type:"outil", cat:"vaisseau", poids:1 },
                 { id:"kit_reparation_lourd", nom:"Kit de réparation lourd", type:"outil", cat:"vaisseau", poids:1 } ];   // v2.79 (K250)
/* v0.97 — OBJETS DE QUÊTE LIÉS. Ils ne quittent JAMAIS le sac : ni vente,
   ni marché, ni Poste, ni coffre/soute, ni drones, ni diversion, ni péremption,
   ni vol ; conservés à la mort.
   ⚠ La SOURCE DE VÉRITÉ est serveur : table `objets_lies` + trigger
   `inventaire_objet_lie` (v097_objets_lies.sql). OBJETS_LIES n'en est que le
   REFLET, pour masquer les boutons : toute entrée ajoutée ici doit l'être là-bas
   (BACKEND_PLAN §6 et §14). Sans l'entrée serveur, rien n'est protégé. */
const OBJETS_QUETE = [ { id:"bouture", nom:"Bouture de silène", type:"quete", cat:"quete", poids:1 },
  /* v2.35 (K159) — le transat du Nid (Q35) : la chaise pliante d'AREPO de Dagon, à rapporter à Asulf. */
  { id:"transat", nom:"Transat du Nid", type:"quete", cat:"quete", poids:1,
    desc:"Une chaise pliante d'AREPO, toile délavée, armature tordue. Sur la toile, à la craie : un petit bonhomme allongé, très content de lui. Pour Asulf." } ];
const OBJETS_LIES = new Set(["bouture","transat"]);   // ⚠ reflet de la table serveur `objets_lies` (v097 ; v255 : + transat)
function estObjetLie(id){ return OBJETS_LIES.has(id); }
/* v1.63 — OBJETS DE MISSION (récompenses des quêtes de groupe, G12).
   La Mousse-amie (bouture capricieuse, B2-B4, H28-H32) : objet PERSONNEL. */
const OBJETS_MISSION = [
  { id:"mousse_amie", nom:"Mousse-amie", type:"mission", cat:"mission", poids:1,
    desc:"Une touffe de mousse vivante, encore attachée à sa motte. Posée sur une parcelle, elle aide les bio-dômes voisins (+5 de croissance par arrosage). Elle flétrit si elle n'est pas plantée sous 7 jours ; plantée, elle vit 10 jours. Elle ne se vend pas et ne se donne pas." },
  // v1.64 — la balise sous la glace (D3, H41).
  { id:"regulateur_arepo", nom:"Régulateur d'AREPO", type:"mission", cat:"vaisseau", poids:1,
    desc:"Une pièce d'AREPO, intacte depuis trois siècles. Installée sur ton vaisseau (onglet Vaisseau), elle réduit la consommation de carburant de 20 % pendant 15 jours, puis s'use. Elle ne se vend pas et ne se donne pas." },
  // v1.65 — l'infiltration (I3, H54) : une caisse par nombre d'objets, lisible dans le sac.
  // v1.68 — le satellite (S3, H72) : le module de vaisseau, 20 jours une fois installé.
  { id:"module_arepo", nom:"Module d'AREPO", type:"mission", cat:"vaisseau", poids:1,
    desc:"Un module d'AREPO pour vaisseau. Installé (onglet Vaisseau), il ajoute 3 places de soute et 20 % de coque pendant 20 jours, puis s'use. Il ne se vend pas et ne se donne pas." },
  // v1.67 — le casse (C8, C14, H63) : la cape de voleur, sur le torse, 15 jours.
  { id:"cape_voleur", nom:"Cape de voleur", type:"mission", cat:"mission", poids:1,
    desc:"Une cape sombre, taillée pour passer inaperçu. Équipée sur le torse, elle rend un vol réussi plus discret (signature 1 fois sur 3) et un vol raté moins risqué (prison 30 %). Elle dure 15 jours. Elle ne se vend pas et ne se donne pas, mais se brade." },
  ...[3,4,5,6].map(n => ({ id:"caisse_arepo_" + n, nom:`Caisse scellée d'AREPO (${n} objets)`, type:"mission", cat:"mission", poids:1,
    desc:"Une caisse d'AREPO, scellée depuis trois siècles. Elle s'ouvre dans ta cité de faction. Elle ne se vend pas et ne se donne pas." }))
];
/* v1.63 — OBJETS PERSONNELS (H32) : ne se vendent pas, ne s'envoient pas, ne se
   donnent pas ; se rangent (coffre, soute). ⚠ SOURCE DE VÉRITÉ serveur : table
   `objets_personnels` (v185), lue par deposer_offre, poste_envoyer,
   reserve_deposer. Ce Set n'en est que le REFLET, pour masquer les boutons
   (BACKEND_PLAN §6). La cape du casse (C8) s'y ajoutera. */
/* v1.93 — K62 : LES RÉSERVES DE LA STATION D'ANCOLIE (ouvertes par l'habilitation de Q29).
   Les vivres du personnel d'AREPO : ils rendent de l'ÉNERGIE (aucun objet acheté n'en
   rendait) et coûtent du moral. Très chers, 3 de chaque par jour de jeu et PAR JOUEUR.
   Objets personnels (ni vente, ni don, ni Poste) : la rareté ne se revend pas.
   ⚠ Barème DUPLIQUÉ côté serveur : _reserves_catalogue() (v214). Changer l'un = changer l'autre. */
const VIVRES_STATION = {
  barre_proteinee:      { prix:1500, stock:3 },
  ration_reglementaire: { prix:2900, stock:3 }
};
const OBJETS_VIVRES = [
  { id:"barre_proteinee", nom:"Barre protéinée « goût nature »", type:"vivre", cat:"conso", poids:1,
    desc:"Une barre sèche et beige, sous vide depuis trois siècles. Elle a le goût de l'emballage. Rend 20 d'énergie, coûte 10 de moral. Elle ne se vend pas et ne se donne pas." },
  { id:"ration_reglementaire", nom:"Ration réglementaire", type:"vivre", cat:"conso", poids:1,
    desc:"Le repas complet du personnel, servi froid, à dix-neuf degrés comme tout le reste. Rend 40 d'énergie et 10 de santé, coûte 15 de moral. Elle ne se vend pas et ne se donne pas." }
];
const OBJETS_PERSONNELS = new Set(["mousse_amie", "regulateur_arepo", "cape_voleur", "module_arepo", "caisse_arepo_3", "caisse_arepo_4", "caisse_arepo_5", "caisse_arepo_6",
  "barre_proteinee", "ration_reglementaire"]);   // v1.93 : + les vivres (table objets_personnels, v214)
function estObjetPersonnel(id){ return OBJETS_PERSONNELS.has(id); }
const TOUS_ITEMS = [...CONSOMMABLES, ...MATIERES, ...PLANTES, ...GRAINES, ...BEBES, ...OUTILS, ...OBJETS_QUETE, ...OBJETS_MISSION, ...OBJETS_VIVRES];   // v1.93 : + vivres
function item(id){ return TOUS_ITEMS.find(i => i.id === id); }

// --- Icônes-images : remplacent le SVG quand une image existe (sinon fallback SVG).
// Chemins relatifs à la page (le rendu se fait via JS dans le document).
const IMG_ITEM = {
  // v0.91 — réutilise l'image de la Plaque de coque : c'est exactement ce qu'on rustine.
  kit_reparation:"images/items/kit_reparation.png",   // v1.69 : sa propre image (était plaque_coque)
  kit_reparation_lourd:"images/items/kit_reparation_lourd.png",   // v2.79 (K250) : image fournie par l'autrice
  mousse_amie:"images/items/mousse_amie.png",   // v1.63 (prompt : PROMPTS_IMAGES_QUETES.md)
  regulateur_arepo:"images/items/regulateur_arepo.png",   // v1.64
  cape_voleur:"images/items/cape_voleur.png",              // v1.67
  module_arepo:"images/items/module_arepo.png",            // v1.68
  caisse_arepo_3:"images/items/caisse_arepo.png", caisse_arepo_4:"images/items/caisse_arepo.png",   // v1.65
  caisse_arepo_5:"images/items/caisse_arepo.png", caisse_arepo_6:"images/items/caisse_arepo.png",
  cendrite:"images/items/cendrite.png", voltane:"images/items/voltane.png",
  silite:"images/items/silite.png",     givrite:"images/items/givrite.png",
  cristal:"images/items/cristal.png",   selenite:"images/items/selenite.png",   biofibre:"images/items/biofibre.png",
  filaine:"images/items/filaine.png",   sylve:"images/items/sylve.png",
  sporelle:"images/items/sporelle.png", nectine:"images/items/nectine.png", ferragave:"images/items/ferragave.png",
  proteines:"images/items/proteines.png",
  cuir:"images/items/cuir.png",   // v1.89c : l'image existait, elle n'était pas branchée (marché, sac)
  fab_ration_chaude: "images/items/ration_chaude.png",
  barre_proteinee: "images/items/barre_proteinee.png",          // v1.93u : les vivres des réserves (K62)
  ration_reglementaire: "images/items/ration_reglementaire.png",
  fab_lingot_de_cendrite:"images/items/lingot_cendrite.png",
  fab_lingot_de_voltane: "images/items/lingot_voltane.png",
  fab_lingot_de_silite:  "images/items/lingot_silite.png",
  fab_lingot_de_givrite: "images/items/lingot_givrite.png",
  fab_couteau_de_survie:   "images/items/couteau.png",
  fab_munitions_cinetiques:"images/items/munitions_cinetiques.png",
  fab_pistolet_cinetique:  "images/items/pistolet.png",
  fab_munitions_a_plasma:  "images/items/munitions_plasma.png",
  fab_lame_a_plasma:       "images/items/lame_plasma.png",
  fab_pistolet_a_plasma:   "images/items/pistolet_plasma.png",
  fab_munitions_a_ions:    "images/items/munitions_ions.png",
  fab_fusil_a_ions:        "images/items/fusil_ions.png",
  fab_tourelle_de_vaisseau:"images/items/tourelle.png",
  fab_lame_a_singularite:  "images/items/lame_singularite.png",
  fab_canon_a_singularite: "images/items/canon_singularite.png",
  fab_plaque_de_coque: "images/items/plaque_coque.png",
  fab_coque_blindee: "images/items/coque_blindee.png",
  fab_reservoir: "images/items/reservoir.png",
  fab_cellule_d_energie: "images/items/cellule_energie.png",
  fab_propulseur_d_appoint: "images/items/propulseur.png",
  fab_bloc_de_propulsion: "images/items/bloc_propulsion.png",
  fab_cockpit_leger: "images/items/cockpit_leger.png",
  fab_cockpit_blinde: "images/items/cockpit_blinde.png",
  fab_moteur_basique: "images/items/moteur_basique.png",
  fab_moteur_a_distorsion: "images/items/moteur_distorsion.png",
  fab_soute_cargo: "images/items/soute_cargo.png",
  fab_navette_legere: "images/items/navette_legere.png",
  fab_vaisseau_cargo: "images/items/vaisseau_cargo.png",
  fab_vaisseau_maitre: "images/items/vaisseau_maitre.png",
  fab_stimulant: "images/items/stimulant.png",
  fab_antidote: "images/items/antidote.png",
  fab_combinaison_pressurisee: "images/items/combinaison_pressurisee.png",
  fab_implant_de_force: "images/items/implant_force.png",
  fab_implant_d_agilite: "images/items/implant_agilite.png",
  fab_implant_maitre: "images/items/implant_maitre.png",
  fab_fil: "images/items/fil.png",
  fab_biofil_renforce: "images/items/biofil_renforce.png",
  fab_ia_d_assistance: "images/items/ia_assistance.png",
  fab_drone_de_recolte: "images/items/drone_recolte.png",
  fab_drone_d_elevage: "images/items/drone_elevage.png",
  fab_drone_recuperateur: "images/items/drone_recuperateur.png",
  fab_drone_de_combat: "images/items/drone_combat.png",
  fab_panneau_de_sylve: "images/items/panneau_sylve.png",
  fab_biogel: "images/items/biogel.png",
  fab_biocarburant: "images/items/biocarburant.png",
  fab_biocarburant_raffine: "images/items/biocarburant_raffine.png",
  fab_tank_a_oxygene: "images/items/tank_oxygene.png",
  fab_kit_de_soin: "images/items/kit_soin.png",
  fab_boite_de_soin: "images/items/boite_soin.png",
  fab_recharge_d_oxygene: "images/items/recharge_oxygene.png",
  fab_casque_leger: "images/items/casque_leger.png",
  fab_plastron_leger: "images/items/plastron_leger.png",
  fab_jambieres_legeres: "images/items/jambieres_legeres.png",
  fab_casque_lourd: "images/items/casque_lourd.png",
  fab_plastron_lourd: "images/items/plastron_lourd.png",
  fab_jambieres_lourdes: "images/items/jambieres_lourdes.png",
  fab_composant_simple: "images/items/composant_simple.png",
  fab_circuit_imprime: "images/items/circuit_imprime.png",
  fab_cablage: "images/items/cablage.png",
  fab_panneau_renforce: "images/items/panneau_renforce.png",
  fab_servomoteur: "images/items/servomoteur.png",
  fab_composant_avance: "images/items/composant_avance.png",
  fab_panneau_composite: "images/items/panneau_composite.png",
  fab_noyau_de_calcul: "images/items/noyau_calcul.png",
  fab_ordinateur_de_hacking: "images/items/ordinateur_hacking.png",
  fab_supraconducteur: "images/items/supraconducteur.png",

};

const ICONE_GRAINE = `<svg viewBox="0 0 24 24"><path d="M12 21c0-5 3-7 3-11 0-2-1-3-3-3s-3 1-3 3c0 4 3 6 3 11z" fill="rgba(127,224,160,.2)" stroke="#7fe0a0" stroke-width="1.4"/><path d="M12 14c-2 0-3-1-3-3 2 0 3 1 3 3z" fill="#7fe0a0"/></svg>`;
const ICONE_BEBE = `<svg viewBox="0 0 24 24"><ellipse cx="12" cy="14" rx="6" ry="5" fill="rgba(224,168,111,.22)" stroke="#e0a86f" stroke-width="1.4"/><circle cx="10" cy="13" r="1" fill="#e0a86f"/><circle cx="14" cy="13" r="1" fill="#e0a86f"/><path d="M9 8l1.5 2M15 8l-1.5 2" stroke="#e0a86f" stroke-width="1.3" stroke-linecap="round"/></svg>`;
const ICONE_TRANSAT = `<svg viewBox="0 0 24 24"><path d="M5 20 L11 9 M9 20 L16 7 M7 14 L15 14 M11 9 L19 9 M16 7 L19 9" fill="none" stroke="#d9b37a" stroke-width="1.6" stroke-linecap="round"/><path d="M11 9 L16 7 L18 13 L13 15 Z" fill="rgba(217,179,122,.25)"/></svg>`;   // v2.35 : repli du transat
const ICONE_BIOCARB = `<svg viewBox="0 0 24 24"><path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z" fill="rgba(230,194,79,.2)" stroke="#e6c24f" stroke-width="1.4"/></svg>`;
// Plantes disposant d'un sprite « jeune » (images/plantes/<id>_jeune.png).
// Réutilisé par le bio-dôme (plante en croissance) ET par les graines (même visuel).
const PLANTE_JEUNE = new Set(["sporelle","nectine","ferragave","sylve"]);
function imgPlanteJeune(plId){ return PLANTE_JEUNE.has(plId) ? `images/plantes/${plId}_jeune.png` : null; }
// Animaux avec images (images/animaux/<id>_bebe.png et <id>_adulte.png).
// Réutilisé par l'enclos (bébé vs adulte) ET par les bébés animaux de la boutique (même visuel que le bébé).
const ANIMAL_IMG = new Set(["cuprin","cuirasson","toisard","nourrin"]);
function imgAnimal(anId, adulte){ return ANIMAL_IMG.has(anId) ? `images/animaux/${anId}_${adulte?"adulte":"bebe"}.png` : null; }
/* La bouture ne réagit pas à la lumière mais au SIGNAL (LORE.md §10) :
   allumée partout à Silène et près du Muet, éteinte ailleurs.
   📌 Q15 : pulser plus fort au bout du bras est. */
/* v1.00 — LES CINQ BÊTES (LORE §7, Q15). Une par joueur, pour la vie, choisie à
   l'étape 6 de Q15. Serveur : table `betes` (v100_betes.sql) — l'espèce y est
   un identifiant ; ⚠ la liste des identifiants est dupliquée dans la contrainte
   `betes.espece` et dans `bete_adopter`. Pas d'effet de jeu (chantier séparé). */
const BETES = [
  { id:"chaume",     nom:"le Chaume",     cercle:"racines",     img:"images/betes/chaume.png" },
  { id:"braisillon", nom:"le Braisillon", cercle:"eclats",      img:"images/betes/braisillon.png" },
  { id:"sentinelle", nom:"la Sentinelle", cercle:"veilleurs",   img:"images/betes/sentinelle.png" },
  { id:"goupille",   nom:"la Goupille",   cercle:"assembleurs", img:"images/betes/goupille.png" },
  { id:"iris",       nom:"l'Iris",        cercle:"langues",     img:"images/betes/iris.png" }
];
function beteInfo(id){ return BETES.find(b=>b.id===id) || null; }
/* Même règle que public.bete_nom_valide (serveur) : 2 à 20 caractères, lettres
   (accents compris), espaces / tirets / apostrophes seulement entre deux lettres. */
const BETE_NOM_RE = /^[A-Za-zÀ-ÖØ-öø-ÿŒœ]+([ '’-][A-Za-zÀ-ÖØ-öø-ÿŒœ]+)*$/;
function beteNomNormal(s){ return String(s||"").trim().replace(/\s+/g," "); }
function beteNomValide(s){ const n=beteNomNormal(s); return n.length>=2 && n.length<=20 && BETE_NOM_RE.test(n); }
/* Lecture serveur (lisible par tout joueur connecté). Renvoie {espece,nom} ou null. */
async function beteDe(profilId){
  if(!profilId || typeof sb==="undefined" || !sb) return null;
  if(typeof lirePage==="function"){ const B = await lirePage("bete_lire", { p_profil:profilId }); if(B) return B.bete || null; }   // v4.11 (v368, K423) : dans le lot
  try{ const { data, error } = await sb.from("betes").select("espece,nom").eq("profil_id", profilId).maybeSingle();
       if(error){ console.warn("[bete] lecture:", error.message); return null; } return data || null; }
  catch(e){ if(typeof _catchLog==="function") _catchLog(e, "data.js#beteDe"); return null; }
}
/* À la connexion : etat.bete est un REFLET de la table (CLES_SERVEUR), jamais persisté. */
async function chargerBete(){
  const s = (typeof sessionActuelle==="function") ? await sessionActuelle() : null; if(!s) return;
  etat.bete = await beteDe(s.user.id);
}
/* Vignette pour une fiche de profil : image + nom + espèce. */
/* v1.88g — retour de l'autrice : à droite des infos, la bête chargeait trop l'en-tête
   du profil. Elle s'assoit désormais AU PIED DU PORTRAIT (petite, en surimpression,
   comme une bête qui suit son maître), et son nom passe en une ligne dans les infos. */
function beteVignetteHtml(b){
  const i = b && beteInfo(b.espece); if(!i) return "";
  return `<img class="pp-compagnon" src="${i.img}" alt="${i.nom}" onerror="this.remove()">`;
}
function beteLigneHtml(b){
  const i = b && beteInfo(b.espece); if(!i) return "";
  const nom = String(b.nom||"").replace(/[<>&"]/g, c=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;"}[c]));
  return `<p>Compagnon : <b>${nom}</b> <span class="itip-gris">(${i.nom})</span></p>`;
}
function imgBouture(){
  // v0.97 — allumée aussi près du Muet (Q7) : le signal ne vient pas que de Silène.
  const auMuet = (typeof surLieuEspace==="function" && typeof espaceLieu==="function") && surLieuEspace(espaceLieu("antenne"));
  const ailleurs = horsSilene() && !auMuet;   // v0.98 : éteinte aussi sur La Braise (planète stérilisée)
  return ailleurs ? "images/items/bouture_eteinte.png" : "images/items/bouture_allumee.png";
}
function iconeItem(id){
  if(id === "bouture") return `<img src="${imgBouture()}" alt="">`;
  /* v2.35 — le transat : son image si elle est là, sinon un dessin de repli (l'image est à générer). */
  if(id === "transat") return `<img src="images/items/transat.png" alt="" onerror="this.nextElementSibling.hidden=false;this.remove()"><span hidden>${ICONE_TRANSAT}</span>`;
  if(IMG_ITEM[id]) return `<img src="${IMG_ITEM[id]}" alt="">`;
  if(SVG[id]) return SVG[id];
  if(id.indexOf("graine_")===0){ const j=imgPlanteJeune(id.slice(7)); return j ? `<img src="${j}" alt="">` : ICONE_GRAINE; }
  if(id.indexOf("bebe_")===0){ const j=imgAnimal(id.slice(5), false); return j ? `<img src="${j}" alt="">` : ICONE_BEBE; }
  if(id==="fab_ration_chaude")      return SVG.ration;
  if(id==="fab_biocarburant")       return ICONE_BIOCARB;
  return "";
}

// --- Carte continue (à la Kingdom Epic) : un vaste monde en coordonnées.
// Chaque (x,y) est un endroit distinct ; entre les points marqués, le vide est
// traversable — d'où la possibilité (à venir) de se cacher ou de traquer. ---
const MONDE = { w:2400, h:1600 };
// Villes de faction : centre + rayon (zone où l'on peut se reposer / acheter).
const VILLES = {
  ignis:        { x:1225, y:325,  r:100 },   // volcan (haut-milieu)
  cultivateurs: { x:1250, y:770,  r:100 },   // forêt centrale (Le Rhizome)
  nomades:      { x:1195, y:1250, r:100 },   // campement (bas-milieu)
  toundra:      { x:1920, y:355,  r:100 },   // glace (haut-droite)
  rouage:       { x:1895, y:1050, r:100 }     // ruines rouillées (bas-droite)
};
// Zone de l'antagoniste : entrée interdite ; on ne peut que toucher l'ANNEAU (pour hacker/espionner).
const ZONE_PROTOCOLE = { x:450, y:1042, r:115 };
const TOL_PROTOCOLE  = 70;   // tolérance (unités monde) pour être considéré « sur l'anneau »
/* ⚠ v0.82 — LIEUX SUPPRIMÉ. Les points extérieurs (mines, terrains de chasse,
   étapes de quête à coordonnées fixes) avaient été retirés de la CARTE, mais
   la liste vivait encore ici : `lieuActuel()` les détectait toujours et la
   barre d'état annonçait « Filon riche » sur un endroit invisible. Les cibles
   de quête ont leurs propres coordonnées dans quetes-data.js. */

function dist(x1,y1,x2,y2){ return Math.hypot(x1-x2, y1-y2); }
function posDefaut(){ const v=VILLES[etat.faction]||VILLES.ignis; return {x:v.x, y:v.y}; }
// Ville dont on est dans le rayon (ou null).
/* ⚠ v0.87 — `etat.pos` n'est PAS modifié au décollage : sans ce garde-fou, un
   joueur parti à Triptolème resterait « dans sa ville » pour tout le client
   (repos, marché, terrain…). Même règle que dans_zone_faction côté serveur. */
/* v0.98 — hors de Silène = en orbite OU à la surface d'une planète. ⚠ Ne pas
   utiliser enEcart() pour dire « pas sur Silène » : sur La Braise, enEcart()
   est faux, et le joueur serait resté « dans sa ville » (etat.pos inchangé). */
/* v1.96 — LE NOM d'un secteur, pour l'afficher (liste d'amis, traque…). Avant,
   la liste d'amis disait « Sur Triptolème » pour tout ce qui n'était pas Silène :
   un ami en Ancolie ou sur La Braise passait pour un ami au Perchoir. */
function nomSecteur(s){
  if(!s || s === "silene") return "Silène";
  if(s === "ecart") return "Triptolème";
  if(s === "ceres") return "Cérès";
  if(typeof SURFACES !== "undefined" && SURFACES[s] && SURFACES[s].nom) return SURFACES[s].nom;
  return s;
}
/* v1.97 — « à » + un nom de lieu, avec la contraction : au Perchoir, aux Solfatares,
   à La Carcasse, à l'aire d'atterrissage, à Mousseron. */
function aLieu(nom){
  nom = String(nom || "");
  if(/^Le /.test(nom))  return "au " + nom.slice(3);
  if(/^Les /.test(nom)) return "aux " + nom.slice(4);
  if(/^Aire /.test(nom)) return "à l'a" + nom.slice(1);
  return "à " + nom;
}
function horsSilene(){ return !!(typeof etat!=="undefined" && etat && etat.secteur && etat.secteur !== "silene"); }
function enSurface(){ return !!(typeof etat!=="undefined" && etat && (etat.secteur === "braise" || etat.secteur === "suaire" || etat.secteur === "ancolie")); }   // v1.85 : + Ancolie
function villeActuelle(){
  if(horsSilene()) return null;
  if(!etat.pos) return null;
  for(const fid in VILLES){ const v=VILLES[fid]; if(dist(etat.pos.x,etat.pos.y,v.x,v.y)<=v.r) return fid; }
  return null;
}
function enZoneFaction(){ return villeActuelle(); }
// Vrai si le joueur est sur l'anneau du Protocole (à TOL près) — servira au hack/espionnage.
function surAnneauProtocole(){ if(!etat.pos) return false; return Math.abs(dist(etat.pos.x,etat.pos.y,ZONE_PROTOCOLE.x,ZONE_PROTOCOLE.y) - ZONE_PROTOCOLE.r) <= TOL_PROTOCOLE; }

// Tirage d'un minerai selon sa rareté ; bonus augmente la chance des rares.
/* Zones thermiques (v0.59) — aptitudes Ignis (ig1, ig2) et Toundra (to1, to4).
   Cercles PROVISOIRES de 350 u autour des deux cités : à remplacer par les
   contours réels des biomes si besoin (seul cet endroit change). */
const ZONE_CHAUDE = { x:1225, y:325, r:350 };
const ZONE_FROIDE = { x:1920, y:355, r:350 };
function _dansZoneTh(z){ return !!(typeof etat!=="undefined" && etat && etat.pos && Math.hypot(etat.pos.x-z.x, etat.pos.y-z.y) <= z.r); }
// v0.98 — La Braise est tout entière zone chaude, Le Suaire tout entier zone froide.
/* v1.85 — Ancolie : deux zones (SURFACES.ancolie.zonesTh), lues sur la position au sol. */
function _zoneAncolie(cle){
  if(!(typeof etat!=="undefined" && etat && etat.secteur==="ancolie" && typeof SURFACES!=="undefined")) return null;
  const z = SURFACES.ancolie.zonesTh[cle], p = etat.surface; if(!z || !p) return false;
  return Math.hypot(p.x - z.x, p.y - z.y) <= z.r;
}
function enZoneChaude(){ const za=_zoneAncolie("chaude"); if(za!==null) return za; if(typeof etat!=="undefined" && etat && etat.secteur==="braise") return true; if(horsSilene()) return false; return _dansZoneTh(ZONE_CHAUDE); }
function enZoneFroide(){ const za=_zoneAncolie("froide"); if(za!==null) return za; if(typeof etat!=="undefined" && etat && etat.secteur==="suaire") return true; if(horsSilene()) return false; return _dansZoneTh(ZONE_FROIDE); }
/* v1.86 — `moinsCendrite` (Œil du mineur, choix B de l'autrice) : retranché au poids
   de la Cendrite (40 → 24) ; tous les autres minerais montent d'autant, sans en
   favoriser un. `bonusRare` reste disponible, mais plus personne ne s'en sert. */
function tirerMatiere(bonusRare=0, moinsCendrite=0){
  const pool = MINERAIS.map(m => ({ id:m.id, p: Math.max(1, m.poids + (m.poids<20 ? bonusRare : 0) - (m.id==="cendrite" ? moinsCendrite : 0)) }));
  const total = pool.reduce((a,b)=>a+b.p,0);
  let x = Math.random()*total;
  for(const m of pool){ if((x-=m.p)<0) return m.id; }
  return pool[0].id;
}

