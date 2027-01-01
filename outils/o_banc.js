// Banc d'essai (facultatif) : cd outils && npm i jsdom@24 acorn acorn-walk && node o_banc.js .. lent|rapide|unitaire|mvt
// Banc d'essai : charge index.html dans jsdom avec un faux Supabase.
// Usage : node o_banc.js <racine> <scenario>
// v1.30b — tous les fichiers d'outils commencent par « o_ » ; un scénario
// <nom> est le fichier o_<nom>.js (le banc le trouve tout seul).
const fs = require("fs"), path = require("path");
const { JSDOM, ResourceLoader, VirtualConsole } = require("jsdom");
const RAC = process.argv[2], SCEN = process.argv[3] || "lent";

const DELAIS = {
  lent:   { profil: 2500, sac: 100, jauges: 100 },   // réseau mobile : le profil arrive APRÈS la minuterie de 1,2 s
  rapide: { profil: 50,   sac: 100, jauges: 100 },
  mvt: { profil: 50, sac: 50, jauges: 50 },
  unitaire: { profil: 50, sac: 50, jauges: 50 },
  sync: { profil: 50, sac: 50, jauges: 50 },   // v1.17 : bugs de synchro (o_sync.js)
  retours: { profil: 50, sac: 50, jauges: 50 }, // v1.19 : retours testeurs (o_retours.js)
  sondes: { profil: 50, sac: 50, jauges: 50 },  // v1.20 : gain des sondes (o_sondes.js)
  volrisque: { profil: 50, sac: 50, jauges: 50 }, // v1.22 : extrait le barème de vol (o_volrisque.js)
  prixmoyen: { profil: 50, sac: 50, jauges: 50 }, // v1.60 : extrait le prix moyen des missions (o_prixmoyen.js)
  kits: { profil: 50, sac: 50, jauges: 50 },      // v2.79 : les deux kits de réparation, Perchoir / Nid (o_kits.js)
  boutique: { profil: 50, sac: 50, jauges: 50 },  // v2.87 : catalogue serveur de la Boutique, K260 (o_boutique.js)
  boutiqueachat: { profil: 50, sac: 50, jauges: 50 }, // v2.87 : l'achat passe par boutique_acheter, v289 (o_boutiqueachat.js)
  recettes: { profil: 50, sac: 50, jauges: 50 },  // v2.88 : recettes serveur de l'atelier, K261 (o_recettes.js)
  fabrication: { profil: 50, sac: 50, jauges: 50 }, // v2.88 : fabriquer passe par atelier_fabriquer, v290 (o_fabrication.js)
  hangar: { profil: 50, sac: 50, jauges: 50 },      // v2.90 : le vaisseau équipé au hangar, v292 (o_hangar.js)
  quetessrv: { profil: 50, sac: 50, jauges: 50 },   // v2.91 : barèmes de quête du serveur, K264 (o_quetessrv.js)
  quetefin: { profil: 50, sac: 50, jauges: 50 },    // v2.91 : terminer une quête passe par quete_terminer, v293 (o_quetefin.js)
  soinssrv: { profil: 50, sac: 50, jauges: 50 },    // v2.92 : catalogue des soins copié au serveur, v294 (o_soinssrv.js)
  soins: { profil: 50, sac: 50, jauges: 50 },       // v2.92 : soins, repos, régénération, séquelles par le serveur, v294 (o_soins.js)
  xpsrv: { profil: 50, sac: 50, jauges: 50 },       // v2.93 : courbe des niveaux copiée au serveur, v295 (o_xpsrv.js)
  xpfin: { profil: 50, sac: 50, jauges: 50 },       // v2.93 : XP par le serveur, plafond du jeu, portes fermées, v295 (o_xpfin.js)
  persosrv: { profil: 50, sac: 50, jauges: 50 },    // v2.94 : barèmes de la fiche copiés au serveur, v296 (o_persosrv.js)
  perso: { profil: 50, sac: 50, jauges: 50 },       // v2.94 : la fiche corrigée par le serveur, v296 (o_perso.js)
  respec: { profil: 50, sac: 50, jauges: 50 },      // v2.95 : réattribution et étape payante par le serveur, v297 (o_respec.js)
  minijeux: { profil: 50, sac: 50, jauges: 50 },    // v2.96 : partie ouverte au serveur, prison de l'espion par le serveur, v298 (o_minijeux.js)
  missessai: { profil: 50, sac: 50, jauges: 50 },   // v2.97 : l'essai d'un jeu de poste payé au serveur, v299 (o_missessai.js)
  deplsrv: { profil: 50, sac: 50, jauges: 50 },     // v2.98 : coût des trajets sur Silène copié au serveur, v300 (o_deplsrv.js)
  deplacer: { profil: 50, sac: 50, jauges: 50 },    // v2.98 : trajet, détresse et position par le serveur, v300 (o_deplacer.js)
  solsrv: { profil: 50, sac: 50, jauges: 50 },      // v2.99 : coût des trajets au sol des surfaces copié au serveur, v301 (o_solsrv.js)
  deplsol: { profil: 50, sac: 50, jauges: 50 },     // v2.99 : trajet au sol, bord et position des surfaces par le serveur, v301 (o_deplsol.js)
  coquesrv: { profil: 50, sac: 50, jauges: 50 },    // v3.00 : chiffres de la coque recopiés au serveur, v302 (o_coquesrv.js)
  coque: { profil: 50, sac: 50, jauges: 50 },       // v3.00 : réparer, abîmer, remorquer, sauvegarder la coque par le serveur, v302 (o_coque.js)
  espsrv: { profil: 50, sac: 50, jauges: 50 },      // v3.01 : coût des vols et des sauts copié au serveur, v303 (o_espsrv.js)
  secsrv: { profil: 50, sac: 50, jauges: 50 },      // v3.02 : secours en orbite au serveur, v304 (o_secsrv.js)
  cartes: { profil: 50, sac: 50, jauges: 50 },      // v3.02 : changements de carte et secours par le serveur, v304 (o_cartes.js)
  sondesrv: { profil: 50, sac: 50, jauges: 50 },    // v3.03 : chances des sondes copiées au serveur, v305 (o_sondesrv.js)
  patrsrv: { profil: 50, sac: 50, jauges: 50 },     // v3.48 : patrouilles tirées et réglées par le serveur, v337 (o_patrsrv.js)
  rencontre: { profil: 50, sac: 50, jauges: 50 },   // v3.03 : rencontres de sondes par le serveur, v305 (o_rencontre.js)
  chezsoi: { profil: 50, sac: 50, jauges: 50 },     // v3.05 : terrain « chez soi » vérifié au serveur, v307 (o_chezsoi.js)
  deuxarmes: { profil: 50, sac: 50, jauges: 50 },   // v3.06 : deux fois la même arme comptée deux fois, v308 (o_deuxarmes.js)
  sondecat: { profil: 50, sac: 50, jauges: 50 },    // v3.08 : messages du duel de sonde dans « Combats » (o_sondecat.js)
  navette20: { profil: 50, sac: 50, jauges: 50 },   // v3.09 : Navette de réserve, 20 jours et avertissements, K279 (o_navette20.js)
  ecophoto: { profil: 50, sac: 50, jauges: 50 },    // v3.10 : la photo de l'économie, bouton de la console, K281 (o_ecophoto.js)
  v311: { profil: 50, sac: 50, jauges: 50 },        // v3.11 : vols vides en bleu, plus de chaînes sur le portrait (o_v311.js)
  v312: { profil: 50, sac: 50, jauges: 50 },        // v3.12 : forum, 45 min, labyrinthe (K282), protection après un vol vide (K283) (o_v312.js)
  v313: { profil: 50, sac: 50, jauges: 50 },        // v3.13 : texte de la page d'accueil, K285 (o_v313.js)
  v314: { profil: 50, sac: 50, jauges: 50 },        // v3.14 : les e-mails du compte, K286 (o_v314.js)
  v316: { profil: 50, sac: 50, jauges: 50 },        // v3.16 : la discussion de groupe des missions, K289 (o_v316.js)
  v318: { profil: 50, sac: 50, jauges: 50 },        // v3.18 : ronde, marché, aptitudes, mercenaires (o_v318.js)
  v322: { profil: 50, sac: 50, jauges: 50 },        // v3.22 : au mariage, le sens imposé (o_v322.js)
  v323: { profil: 50, sac: 50, jauges: 50 },        // v3.23 : l'onglet Missions suit le joueur (o_v323.js)
  v324: { profil: 50, sac: 50, jauges: 50 },        // v3.24 : le cambriolage (o_v324.js)
  v325: { profil: 50, sac: 50, jauges: 50 },        // v3.25 : Fournaise, réputation du marché, Ancolie (o_v325.js)
  v326: { profil: 50, sac: 50, jauges: 50 },        // v3.26 : XP des quêtes −33 %, gardiens Q16 et Q30 (o_v326.js)
  v328: { profil: 50, sac: 50, jauges: 50 },        // v3.28 : fouiller une soute (o_v328.js)
  v329: { profil: 50, sac: 50, jauges: 50 },        // v3.29 : le casse de la Poste (o_v329.js)
  v331: { profil: 50, sac: 50, jauges: 50 },        // v3.31 : vérification de l'économie, K317 → K322 (o_v331.js)
  v332: { profil: 50, sac: 50, jauges: 50 },        // v3.32 : vol, hack et prison — refus « pause » dits au joueur (o_v332.js)
  v333: { profil: 50, sac: 50, jauges: 50 },        // v3.33 : vérification des quêtes — combat au serveur, refus dits (o_v333.js)
  v334: { profil: 50, sac: 50, jauges: 50 },        // v3.34 : journal des combats — XP dans les comptes rendus, dernières batailles (o_v334.js)
  v335: { profil: 50, sac: 50, jauges: 50 },        // v3.35 : la couleur des batailles dans le journal, K331 (o_v335.js)
  v336: { profil: 50, sac: 50, jauges: 50 },        // v3.36 : le duel accepté ne s'écrit plus deux fois, K332 (o_v336.js)
  v337: { profil: 50, sac: 50, jauges: 50 },        // v3.37 : les couleurs du journal — événements, messages, pertes, K333 et K334 (o_v337.js)
  v338: { profil: 50, sac: 50, jauges: 50 },        // v3.38 : les bulles suivent les couleurs du journal, K335 (o_v338.js)
  v339: { profil: 50, sac: 50, jauges: 50 },        // v3.39 : messagerie presque pleine, une fois par palier dans la sauvegarde, K336 (o_v339.js)
  v341: { profil: 50, sac: 50, jauges: 50 },        // v3.41 : se désinscrire ne rend plus l'énergie, K338 (o_v341.js ; serveur v331)
  v342: { profil: 50, sac: 50, jauges: 50 },        // v3.42 : piratage sans « rien à prendre », rapports d'expédition sans les forces (o_v342.js)
  v343: { profil: 50, sac: 50, jauges: 50 },        // v3.43 : le mot de la développeuse à la première quête (o_v343.js)
  v345: { profil: 50, sac: 50, jauges: 50 },        // v3.45 : vérification de la faction — refus dits, second tour, console (o_v345.js ; serveur v333)
  fabpoints: { profil: 50, sac: 50, jauges: 50 },   // v3.47 : points de formation du serveur, K356 (o_fabpoints.js ; serveur v335)
  espace: { profil: 50, sac: 50, jauges: 50 },      // v3.01 : vols, sauts, plein et carburant par le serveur, v303 (o_espace.js)
  volvide: { profil: 50, sac: 50, jauges: 50 },   // v2.86 : vol/hack réussi mais vide, en couleur normale (o_volvide.js)
  missions: { profil: 50, sac: 50, jauges: 50 },  // v1.61 : client des missions (o_missions.js)
  chronique: { profil: 50, sac: 50, jauges: 50 }, // v1.62 : Chronique du gouvernement (o_chronique.js)
  bouture: { profil: 50, sac: 50, jauges: 50 },   // v1.63 : la bouture capricieuse (o_bouture.js)
  balise: { profil: 50, sac: 50, jauges: 50 },    // v1.64 : la balise sous la glace (o_balise.js)
  infiltration: { profil: 50, sac: 50, jauges: 50 }, // v1.65 : l'infiltration (o_infiltration.js)
  drones: { profil: 50, sac: 50, jauges: 50 },    // v1.66 : drones de surveillance (o_drones.js)
  casse: { profil: 50, sac: 50, jauges: 50 },     // v1.67 : le casse (o_casse.js)
  satellite: { profil: 50, sac: 50, jauges: 50 }, // v1.68 : le satellite (o_satellite.js)
  chasseur: { profil: 50, sac: 50, jauges: 50 },  // v1.72 : chasseur ou voleur (o_chasseur.js)
  logements: { profil: 50, sac: 50, jauges: 50 }, // v1.73 : logements par faction (o_logements.js)
  choixgains: { profil: 50, sac: 50, jauges: 50 }, // v1.79 : gains des choix de quête (o_choixgains.js)
  patrmef: { profil: 50, sac: 50, jauges: 50 },   // v1.83 : les patrouilles se méfient (o_patrmef.js)
  arclass: { profil: 50, sac: 50, jauges: 50 },   // v1.84 : classements de l'Arène (o_arclass.js)
  barclass: { profil: 50, sac: 50, jauges: 50 },  // v1.93z : classements des tables de jeu (o_barclass.js)
  boite: { profil: 50, sac: 50, jauges: 50 },     // v1.94 : messagerie pleine (o_boite.js)
  placement2: { profil: 50, sac: 50, jauges: 50 }, // v1.95 : placement de la carte 2 (o_placement2.js)
  lot1: { profil: 50, sac: 50, jauges: 50 },      // v1.85 : Q16 → Q20, Ancolie (o_lot1.js)
  lot2: { profil: 50, sac: 50, jauges: 50 },      // v1.87 : Q21 → Q25, air d'Ancolie, Sélénite (o_lot2.js)
  lot3: { profil: 50, sac: 50, jauges: 50 },
  des: { profil: 50, sac: 50, jauges: 50 },        // v1.93y : les dés plafonnés (o_des.js)      // v1.93 : Q26 → Q30, la fin de l'arc (o_lot3.js)
  tranq: { profil: 50, sac: 50, jauges: 50 },     // v1.93c : onglet Tranquillité des consoles (o_tranq.js)
  canon: { profil: 50, sac: 50, jauges: 50 },     // v1.93e : canon de bord du Vaisseau maître (o_canon.js)
  maisonban: { profil: 50, sac: 50, jauges: 50 }, // v1.93g : bannière du logement, onglet Maison (o_maisonban.js)
  avatarvue: { profil: 50, sac: 50, jauges: 50 }, // v1.93l : fenêtre d'avatar et zoom (o_avatarvue.js)
  usureequipe: { profil: 50, sac: 50, jauges: 50 }, // v1.93o : usure de l'équipement porté (o_usureequipe.js)
  gardiens: { profil: 50, sac: 50, jauges: 50 },  // v1.93s : les gardiens de niveau (o_gardiens.js)
  ceres: { profil: 50, sac: 50, jauges: 50 },     // v1.96 : Cérès jouable, sans quêtes (o_ceres.js)
  volpartout: { profil: 50, sac: 50, jauges: 50 },   // v1.97 : le vol partout, K103 → K108 (o_volpartout.js)
  q31: { profil: 50, sac: 50, jauges: 50 },       // v1.98 : Q31 « Une sonde de plus » (o_q31.js)
  q32: { profil: 50, sac: 50, jauges: 50 },       // v2.32 : Q32 « Une sonde qui s'arrête » (o_q32.js)
  q33: { profil: 50, sac: 50, jauges: 50 },       // v2.33 : Q33 « L'encoche » (o_q33.js)
  q34: { profil: 50, sac: 50, jauges: 50 },       // v2.34 : Q34 « La Lanterne » (o_q34.js)
  q35: { profil: 50, sac: 50, jauges: 50 },       // v2.35 : Q35 « Ça passe » (o_q35.js)
  q36: { profil: 50, sac: 50, jauges: 50 },       // v2.36 : Q36 « Le quai » (o_q36.js)
  q37: { profil: 50, sac: 50, jauges: 50 },       // v2.37 : Q37 « Ce qui entre » (o_q37.js)
  q38: { profil: 50, sac: 50, jauges: 50 },       // v2.38 : Q38 « Le passage », la Fugueuse le dimanche (o_q38.js)
  q39: { profil: 50, sac: 50, jauges: 50 },       // v2.39 : Q39 « Ce qu'elle regarde » (o_q39.js)
  q40: { profil: 50, sac: 50, jauges: 50 },       // v2.40 : Q40 « La fête du passage », fin du lot 2 (o_q40.js)
  q41: { profil: 50, sac: 50, jauges: 50 },       // v2.41 : Q41 « Une sonde de plus » (o_q41.js)
  q42: { profil: 50, sac: 50, jauges: 50 },       // v2.42 : Q42 « Rencontre » ; plus aucun « Un temps » (o_q42.js)
  q43: { profil: 50, sac: 50, jauges: 50 },       // v2.43 : Q43 « Quatre » ; Q41 renommée « Dépôt accepté » (o_q43.js)
  q44: { profil: 50, sac: 50, jauges: 50 },       // v2.44 : Q44 « Au passage d'après » ; le son TAINE (o_q44.js)
  q45: { profil: 50, sac: 50, jauges: 50 },       // v2.45 : Q45 « Le motif », fin de l'arc de Cérès (o_q45.js)
  v247: { profil: 50, sac: 50, jauges: 50 },      // v2.47 : retours des testeuses (o_v247.js)
  medailles: { profil: 50, sac: 50, jauges: 50 }, // v2.48 : les médailles du mois (o_medailles.js)
  atelierxp: { profil: 50, sac: 50, jauges: 50 }, // v2.49 : l'XP d'atelier, K173 (o_atelierxp.js)
  v250: { profil: 50, sac: 50, jauges: 50 },      // v2.50 : pente, gardiens, niveau max (o_v250.js)
  v251: { profil: 50, sac: 50, jauges: 50 },      // v2.51 : trouvaille, espionnage, hack, grille du tir (o_v251.js)
  v252: { profil: 50, sac: 50, jauges: 50 },      // v2.52 : Cœur de forge, Veine de cristal, Survie (o_v252.js)
  v254: { profil: 50, sac: 50, jauges: 50 },      // v2.54 : la voie de la Toundra remaniée (o_v254.js)
  v255: { profil: 50, sac: 50, jauges: 50 },      // v2.55 : Réparateur répare (o_v255.js)
  v256: { profil: 50, sac: 50, jauges: 50 },      // v2.56 : maître 1,5 L/u, la Gorge moins chère en énergie (o_v256.js)
  v257: { profil: 50, sac: 50, jauges: 50 },      // v2.57 : le vaisseau maître dure 45 jours (o_v257.js)
  v258: { profil: 50, sac: 50, jauges: 50 },      // v2.58 : le plein avec des bidons en soute (o_v258.js)
  correctifs199: { profil: 50, sac: 50, jauges: 50 },   // v1.99 : retours du 29/10 (o_correctifs199.js)
  correctifs200: { profil: 50, sac: 50, jauges: 50 },   // v2.00 : retours du 29/10, 2e série (o_correctifs200.js)
  parloir: { profil: 50, sac: 50, jauges: 50 },   // v2.01 : la prison comme un parloir, K114 (o_parloir.js)
  ptsfab: { profil: 50, sac: 50, jauges: 50 },    // v2.02 : points de formation selon le coût (o_ptsfab.js)
  visiere: { profil: 50, sac: 50, jauges: 50 },    // v2.30 : la visière des débris (o_visiere.js)
  tactile: { profil: 50, sac: 50, jauges: 50 },    // v2.29 : les jeux sur tablette (o_tactile.js)
  alertes: { profil: 50, sac: 50, jauges: 50 },    // v2.28 : les envois suspects (o_alertes.js)
  liste: { profil: 50, sac: 50, jauges: 50 },      // v2.26 : la liste des personnages (o_liste.js)
  sanctions: { profil: 50, sac: 50, jauges: 50 },  // v2.22 : bannir, supprimer (o_sanctions.js)
  controlemode: { profil: 50, sac: 50, jauges: 50 }, // v2.20 : le mode contrôle (o_controlemode.js)
  console: { profil: 50, sac: 50, jauges: 50 },    // v2.18 : console, prison et Fléau (o_console.js)
  retour: { profil: 50, sac: 50, jauges: 50 },     // v2.18 : le carburant du retour (o_retour.js)
  essais: { profil: 50, sac: 50, jauges: 50 },     // v2.17 : le coût des essais (o_essais.js)
  categories: { profil: 50, sac: 50, jauges: 50 }, // v2.16 : le tri du journal (o_categories.js)
  rafraichir: { profil: 50, sac: 50, jauges: 50 }, // v2.12 : onglet Quêtes, veille, boutons de carte (o_rafraichir.js)
  postes: { profil: 50, sac: 50, jauges: 50 },    // v2.10 : missions, postes figés, étapes (o_postes.js)
  veille: { profil: 50, sac: 50, jauges: 50 },    // v2.09 : la veille (o_veille.js)
  rythme: { profil: 50, sac: 50, jauges: 50 },    // v2.07 : le rythme des relectures (o_rythme.js)
  fleau: { profil: 50, sac: 50, jauges: 50 },     // v2.06 : le Fléau, K81 → K88, K120 → K126 (o_fleau.js)
  entretien: { profil: 50, sac: 50, jauges: 50 }, // v2.04 : l'Entretien remplace l'Apprentissage, K117 (o_entretien.js)
  dureevie: { profil: 50, sac: 50, jauges: 50 },  // v2.05 : source de la table serveur duree_vie (o_dureevie.js)
  nav: { profil: 50, sac: 50, jauges: 50 },       // v1.93t : boutons de voyage, Triptolème ⇄ Ancolie (o_nav.js)
  vol: { profil: 50, sac: 50, jauges: 50 },       // v1.22 : vrai vol entre joueurs (o_vol.js)
  plaintes: { profil: 50, sac: 50, jauges: 50 },  // v1.23 : plaintes et primes (o_plaintes.js)
  traque: { profil: 50, sac: 50, jauges: 50 },    // v1.24 : la chasse (o_traque.js)
  aptitudes: { profil: 50, sac: 50, jauges: 50 }, // v1.25 : arbre remanié (o_aptitudes.js)
  glyphes: { profil: 50, sac: 50, jauges: 50 },   // v1.28 : écriture de l'ancien (o_glyphes.js)
  ordre: { profil: 50, sac: 50, jauges: 50 },     // v1.29 : ordre avec glyphes (o_ordre.js)
  debris: { profil: 50, sac: 50, jauges: 50 },    // v1.31 : chutes de débris (o_debris.js)
  niveaux: { profil: 50, sac: 50, jauges: 50 },   // v1.33 : niveau requis (o_niveaux.js)
  terrain: { profil: 50, sac: 50, jauges: 50 },   // v1.35 : terrain côté serveur (o_terrain.js)
  couple: { profil: 50, sac: 50, jauges: 50 },    // v1.36 : mariage (o_couple.js)
  mariage_terrain: { profil: 50, sac: 50, jauges: 50 }, // v2.60 : le terrain au mariage, K194 → K200 (o_mariage_terrain.js)
  hackpatr: { profil: 50, sac: 50, jauges: 50 },  // v2.61 : pirater une patrouille, brouiller une sonde, K201 → K203 (o_hackpatr.js)
  reputation: { profil: 50, sac: 50, jauges: 50 }, // v2.62 : paliers de réputation, secours, résurrection, K206 → K216 (o_reputation.js)
  quetesrecharge: { profil: 50, sac: 50, jauges: 50 }, // v2.63 : finJour et gardiens gardés au rechargement (o_quetesrecharge.js)
  depart: { profil: 50, sac: 50, jauges: 50 },     // v2.63 : partir avec l'aller seulement (K217), le kit au Nid (o_depart.js)
  missions265: { profil: 50, sac: 50, jauges: 50 }, // v2.65 : rangement au doigt, coffre « qui », textes des missions (o_missions265.js)
  version: { profil: 50, sac: 50, jauges: 50 },    // v2.71 : l'écran « nouvelle version » (o_version.js, K235)
  bonneteau: { profil: 50, sac: 50, jauges: 50 },  // v2.73 : le tenancier triche (o_bonneteau.js, K236)
  quatre: { profil: 50, sac: 50, jauges: 50 },     // v2.74 : Quatre alignés (o_quatre.js, K237 → K239)
  fleau_partir: { profil: 50, sac: 50, jauges: 50 }, // v2.75 : partir du Fléau = défaite (o_fleau_partir.js, K240)
  traversee: { profil: 50, sac: 50, jauges: 50 },  // v2.76 : la traversée rejouable tout de suite (o_traversee.js, K241)
  seq: { profil: 50, sac: 50, jauges: 50 },
  banq: { profil: 50, sac: 50, jauges: 50 },
  q7: { profil: 50, sac: 50, jauges: 50 },
  prison: { profil: 50, sac: 50, jauges: 50 },
  dialogues: { profil: 50, sac: 50, jauges: 50 },
  calques: { profil: 50, sac: 50, jauges: 50 },
  loup: { profil: 50, sac: 50, jauges: 50 },
  profil: { profil: 50, sac: 50, jauges: 50 },    // v1.36p : page profil (o_profil.js)
  journalcat: { profil: 50, sac: 50, jauges: 50 },
  fichebete: { profil: 50, sac: 50, jauges: 50 }, // v1.36v : bête sur la fiche (o_fichebete.js)
  marchestable: { profil: 50, sac: 50, jauges: 50 }, // v3.75 : les lignes du marché ne bougent plus (o_marchestable.js)
  mesventes: { profil: 50, sac: 50, jauges: 50 },    // v3.82 : Mes ventes partout, halo des messages, descente à 8 L (o_mesventes.js)
  recitduel: { profil: 50, sac: 50, jauges: 50 },    // v3.84 : récit des duels et salut (o_recitduel.js)
  fourchette: { profil: 50, sac: 50, jauges: 50 },   // v3.86 : la fourchette de « Récolter » (o_fourchette.js)
  maisonsac: { profil: 50, sac: 50, jauges: 50 },    // v3.88 : « Ranger à la maison » depuis le sac (o_maisonsac.js)
  liensip:   { profil: 50, sac: 50, jauges: 50 },    // v3.89 : marche_offres, délai de la Poste perturbée, console (o_liensip.js)
  v390s:     { profil: 50, sac: 50, jauges: 50 },    // v3.90 : aperçu du mur, Mes annonces, ✓ du terrain, marché nommé (o_v390s.js)
  v391s:     { profil: 50, sac: 50, jauges: 50 },    // v3.91 : fabriquer plusieurs fois, Veine de cristal, réattribution (o_v391s.js)
  v392s:     { profil: 50, sac: 50, jauges: 50 },    // v3.92 : niveaux relevés, objets gardés, Mes ventes (o_v392s.js)
  v393s:     { profil: 50, sac: 50, jauges: 50 },    // v3.93 : équiper l'exemplaire choisi (o_v393s.js)
  v395s:     { profil: 50, sac: 50, jauges: 50 },    // v3.95 : secours à sec sur La Braise (o_v395s.js)
  v396s:     { profil: 50, sac: 50, jauges: 50 },    // v3.96 : le cadeau de Noël (o_v396s.js)
  v397s:     { profil: 50, sac: 50, jauges: 50 },    // v3.97 : les combats de quête sur le total (o_v397s.js)
  v399s:     { profil: 50, sac: 50, jauges: 50 },    // v3.99 : l'annonce de la développeuse (o_v399s.js)
  v400s:     { profil: 50, sac: 50, jauges: 50 },    // v4.00 : le lot, les noms, le marché et les lieux sans relecture (o_v400s.js)
  v402s:     { profil: 50, sac: 50, jauges: 50 },    // v4.02 : trop loin du comptoir, et la descente sur une planète (o_v402s.js)
  v403s:     { profil: 50, sac: 50, jauges: 50 },    // v4.03 : bouton des secours, secteur du serveur, ventes périmées (o_v403s.js)
  v412s:     { profil: 50, sac: 50, jauges: 50 },    // v4.12 : messages privés mis en forme, « En pause » sur un profil (o_v412s.js)
  v411s:     { profil: 50, sac: 50, jauges: 50 },    // v4.11 : une page, un appel ; la sauvegarde (o_v411s.js)
  v410s:     { profil: 50, sac: 50, jauges: 50 },    // v4.10 : la Combinaison portée, l'O₂ à bord (o_v410s.js)
  v409s:     { profil: 50, sac: 50, jauges: 50 },    // v4.09 : la tournée du Nouvel An (o_v409s.js)
  v408s:     { profil: 50, sac: 50, jauges: 50 },    // v4.08 : le Protocole lit les défenses (o_v408s.js)
  v407s:     { profil: 50, sac: 50, jauges: 50 },    // v4.07 : air des cités, recharges, confirmation de démolir (o_v407s.js)
  v406s:     { profil: 50, sac: 50, jauges: 50 },    // v4.06 : cibles, fouille « L'intrus », console rangée (o_v406s.js)
  v405s:     { profil: 50, sac: 50, jauges: 50 },    // v4.05 : relevé du cycle, carnet, piratage, console (o_v405s.js)
  soldeserveur: { profil: 50, sac: 50, jauges: 50 }, // v3.79 : un solde du serveur n'est pas renvoyé une 2e fois (o_soldeserveur.js)
  murneuf: { profil: 50, sac: 50, jauges: 50 }, // v3.80 : le mur se recharge (o_murneuf.js)
  tempsmin: { profil: 50, sac: 50, jauges: 50 }, // v3.81 : une victoire trop rapide attend le temps minimum (o_tempsmin.js)
  cfsaisie: { profil: 50, sac: 50, jauges: 50 },  // v1.36z : saisie des Confidences (o_cfsaisie.js)
  avertcombat: { profil: 50, sac: 50, jauges: 50 },// v1.36aa : avertissement combat (o_avertcombat.js)
  famille: { profil: 50, sac: 50, jauges: 50 },
  histoires: { profil: 50, sac: 50, jauges: 50 },
  avatar: { profil: 50, sac: 50, jauges: 50 },
  registre: { profil: 50, sac: 50, jauges: 50 },
  registre2: { profil: 50, sac: 50, jauges: 50 },
  vote: { profil: 50, sac: 50, jauges: 50 },
  niveau: { profil: 50, sac: 50, jauges: 50 },
  mur: { profil: 50, sac: 50, jauges: 50 },
  intel: { profil: 50, sac: 50, jauges: 50 },     // v1.36ab : bonus de l'Intelligence (o_intel.js)// v1.36u : tri des messages serveur (o_journalcat.js)      // v1.36o : pas de loup, flèches seules (o_loup.js)   // v1.36n : repères des calques (o_calques.js) // v1.36l : boîtes maison (o_dialogues.js)    // v1.36f : conduite en prison (o_prison.js)        // v1.36e : Q7 plus difficile (o_q7.js)      // v1.36d : bannière du donneur (o_banq.js)       // v1.36c : séquence Q3/Q5 (o_seq.js)
}[SCEN];

const donnees = {
  inscrit: true, nom: "Testeuse", pos: { x: 1225, y: 325 }, creeLe: Date.now() - 86400000 * 5, _rev: 7, _maj: 1,
  energie: 80, energieMaj: Date.now(), sacOrdre: ["cendrite"], avatar: null,
  maison: { palier: 1, plot: 0, chantier: null },
  terrain: { parcelles: [{ type: "maison" }, { type: "mine", stock: 200, max: 500 }, { type: "atelier", nomDonne: "Forge" },
                         { type: "hangar", drones: [null, null] }, { type: "biodome", cases: [null, null, null, null] }, null] },
  quetes: { done: ["q1"], active: null, verrous: {} },
  prisonJusqua: Date.now() + 3600e3, prisonFaction: "toundra",           // prison de la VEILLE, levée depuis
  _pauseResteMin: 999999, _aRoleGouv: true,                               // transitoires de la veille
  _pauseCumulApplique: 1234                                               // registre : doit survivre
};
const profil = { id: "u1", nom: "Testeuse", faction: "ignis", credits: 4321, xp: 250, reputation: 3, cercles: {}, role_admin: null,
                 avatar: { genre: "f" }, donnees };

const STUB = `
(function(){
  const D = ${JSON.stringify(DELAIS)};
  const PROFIL = ${JSON.stringify(profil)};
  window.__appels = [];
  const retard = (ms, v) => new Promise(r => setTimeout(() => r(v), ms));
  const RPC = {
    sac_lire:      () => retard(D.sac, { data: { sac: { cendrite: 12, sylve: 3 }, coffre: { voltane: 2 }, soute: {}, lots: [], equipe: {} }, error: null }),
    jauges_lire:   () => retard(D.jauges, { data: { ok: true, o2: 41, sante: 52, moral: 63, energie: 77 }, error: null }),
    pause_etat:    () => retard(30, { data: { ok: true, en_pause: false, jour_reel_ms: 86400000, cumul_ms: 1234, reste_min_ms: 0, reste_max_ms: 0 }, error: null }),
    mon_etat_prison: () => retard(30, { data: { en_prison: false }, error: null }),
    mort_etat:     () => retard(30, { data: { ok: true, mort: false }, error: null }),
    sauver_profil: () => retard(30, { data: { ok: true, rev: 8, maj: 2 }, error: null }),
    crediter:      () => retard(30, { data: 4321, error: null }),
    // v1.35 : le terrain vient du serveur (même contenu que la fixture donnees)
    terrain_lire:  () => retard(40, { data: { ok: true, proprio: "u1", abandons: 0,
      parcelles: Array.from({ length: 24 }, (_, i) => PROFIL.donnees.terrain.parcelles[i] || null),
      maison: PROFIL.donnees.maison, integrite: {} }, error: null }),
  };
  function lazy(fn){ let p = null; return { then(a, b){ p = p || fn(); return p.then(a, b); } }; }  // thenable PARESSEUX, comme supabase-js
  function builder(table){
    let unique = false;
    const b = new Proxy({}, { get(_, k){
      if(k === "then") return (a, r) => {
        window.__appels.push("from:" + table);
        let data = unique ? null : [];
        if(table === "profils" && unique) return retard(D.profil, { data: PROFIL, error: null }).then(a, r);
        return retard(20, { data, error: null }).then(a, r);
      };
      if(k === "catch" || k === "finally") return undefined;
      return (...args) => { if(k === "maybeSingle" || k === "single") unique = true; return b; };
    }});
    return b;
  }
  window.supabase = { createClient(){ return {
    auth: {
      getSession: () => Promise.resolve({ data: { session: { user: { id: "u1" } } } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe(){} } } }),
      signOut: () => Promise.resolve({}), refreshSession: () => Promise.resolve({ data: { session: {} } })
    },
    from: builder,
    rpc: (nom, args) => lazy(() => { window.__appels.push("rpc:" + nom); return RPC[nom] ? RPC[nom](args) : retard(20, { data: null, error: null }); }),
    channel: () => ({ on(){ return this; }, subscribe(){ return this; } }), removeChannel(){}
  }; } };
})();`;

class Chargeur extends ResourceLoader {
  fetch(url, opt){
    if(/supabase-[\d.]+\.js/.test(url)) return Promise.resolve(Buffer.from(STUB));
    if(/\.(png|jpg|webp|gif)$/i.test(url)) return Promise.resolve(Buffer.from(""));
    if(url.startsWith("http://localhost/")){
      const f = path.join(RAC, decodeURIComponent(url.slice("http://localhost/".length).split("?")[0]));
      return Promise.resolve(fs.existsSync(f) ? fs.readFileSync(f) : Buffer.from(""));
    }
    return Promise.resolve(Buffer.from(""));
  }
}
const erreurs = [];
const vc = new VirtualConsole();
vc.on("jsdomError", e => erreurs.push("jsdom: " + (e.detail && e.detail.stack ? String(e.detail.stack).split("\n").slice(0,3).join(" | ") : e.message)));
vc.on("error", (...a) => erreurs.push("console.error: " + a.map(String).join(" ").slice(0, 200)));

const html = fs.readFileSync(path.join(RAC, "index.html"), "utf8");
const dom = new JSDOM(html, {
  url: "http://localhost/index.html" + (process.env.BANC_QUERY || ""), runScripts: "dangerously", resources: new Chargeur(), virtualConsole: vc, pretendToBeVisual: true,
  beforeParse(w){
    // état de la VEILLE dans localStorage : sac périmé, jauges de la veille
    w.localStorage.setItem("nova-epic-save", JSON.stringify({ ...donnees, jauges: { o2: 5, sante: 5, moral: 5 }, sac: {} }));
    w.addEventListener("error", e => erreurs.push("window.error: " + (e.message || e.error)));
    w.addEventListener("unhandledrejection", e => erreurs.push("rejet: " + (e.reason && e.reason.stack ? String(e.reason.stack).split("\n").slice(0,2).join(" | ") : e.reason)));
    w.HTMLCanvasElement.prototype.getContext = () => null;
    w.scrollTo = () => {};
  }
});
setTimeout(() => {
  const w = dom.window;
  if(fs.existsSync(__dirname + "/o_" + SCEN + ".js")){ Promise.resolve(w.eval(fs.readFileSync(__dirname + "/o_" + SCEN + ".js", "utf8"))).then(r => { console.log(JSON.stringify(r, null, 1)); process.exit(0); }, e => { console.log("ÉCHEC DU SCÉNARIO : " + ((e && e.stack) || e)); process.exit(1); }); return; }   // v2.20 : un scénario qui échoue le dit
  const e = w.eval("etat");
  const res = {
    scenario: SCEN,
    sac: e.sac, coffre: e.coffre, lotsSynchro: e._lotsSynchro, jauges: e.jauges, energie: e.energie,
    credits: e.credits, faction: e.faction, niveau: e.niveau,
    prison: [e.prisonJusqua, e.prisonFaction], pauseResteMin: e._pauseResteMin, aRoleGouv: e._aRoleGouv, cumul: e._pauseCumulApplique,
    parcelles: e.terrain.parcelles.slice(0, 6), quetes: e.quetes,
    sacLu: w.__appels.filter(x => x === "rpc:sac_lire").length,
    effetsLus: w.__appels.filter(x => x === "rpc:consommer_effets").length,
    prisonLue: w.__appels.filter(x => x === "rpc:mon_etat_prison").length,
    persisteLocal: (() => { const s = JSON.parse(w.localStorage.getItem("nova-epic-save") || "{}");
      return ["prisonJusqua","prisonFaction","_pauseResteMin","_aRoleGouv","_jourReelMs","_pauseCumulApplique","sac","jauges"].filter(k => k in s); })(),
    erreurs
  };
  console.log(JSON.stringify(res, null, 1));
  process.exit(0);
}, 5000);
