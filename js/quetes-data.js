/* ===========================================================
   QUETES-DATA — Données pures des quêtes (carte de Silène). Ordre IMPOSÉ.
   Donneur unique de cette carte : le VIEUX SORN (bourru, sarcastique, un passé
   trouble avec le Protocole — on le découvre au fil des étapes).

   SITE = { indice, cible:{x,y,r}, leurres:[...], image?, arrivee, defi }
     - arrivee     : string OU tableau de répliques (dialogue multi-lignes).
     - image       : ambiance de l'étape (facultatif) — voir dossiers ci-dessous.
     - defi.type="enigme" → { texte, question, reponses:[...], indice, reussite? }
         · texte    : mise en scène (string ou tableau).
         · reussite : réplique(s) de Sorn quand on réussit (facultatif).
   Récompense = { credits, pa, objets:{id:qte}, flags:{clef:valeur} }.

   IMAGES (à déposer par toi) :
     images/quetes/<donneur>.png       → bannière du donneur au comptoir. ⚠ Le nom
         de fichier est DÉRIVÉ du champ `donneur` par quetes.js (~ligne 486) :
         minuscules, accents retirés, tout caractère non alphanumérique en «_».
         « Vieux Sorn » → vieux_sorn.png · « Kessa » → kessa.png
         Pour imposer un autre chemin, ajouter `donneurImg` sur la quête.
     images/quetes/<questid>/<n>.png   → ambiance de l'étape n (ex. images/quetes/q1/1.png).
   Monde : 2400 × 1600. Coordonnées approximatives, à ajuster.
   =========================================================== */
/* ⚠ v0.58 — LA CADENCE DU PÉRIMÈTRE. Q3 (corolles) et Q5 (allumage de la
   navette) disent reproduire LA MÊME séquence, mais le moteur tirait une suite
   au hasard à chaque partie : l'« écho long de l'arc » n'existait pas. Et Q5
   était un défi `memoire` SANS info, question ni réponse — impossible à
   réussir, donc Q5 bloquée pour tout le monde. Indices des symboles ◤◥◣◢.
   Ne pas changer sans relire Q3, Q4 et Q5. */
const CADENCE_PERIMETRE = [0, 2, 1, 3, 2];

/* v3.26 (K303 : B) — l'XP de la RÉCOMPENSE de chaque quête baisse de 33 % (× 0,67, arrondi à 5) : les quêtes
   pesaient les trois quarts de l'XP d'un joueur. ⚠ Copiée au serveur (_quete_recompenses, v322) ; l'XP des choix
   (_choix_gains, serveur) suit la même proportion. Avant : 20, 35, 55 … 745 ; après : 15, 25, 35 … 500. */
const QUETES = [
  {
    id:"q1",
    nom:"Les quatre balises",
    donneur:"Vieux Sorn",
    // ⚠ Coordonnées approximatives (monde 2400×1600) — à ajuster en jouant.
    // Fil rouge : les quatre balises rediffusent un même vieil ordre, en morceaux.
    //   « TOUTES UNITÉS — MAINTENIR LE PÉRIMÈTRE JUSQU'À L'EMBARQUEMENT
    //     DU PERSONNEL NON ÉVACUÉ. »
    // Le joueur n'apprend qu'une chose ici : ce n'est pas du bruit, c'est UN
    // texte, et ce texte est un ordre. Le mot semé est « embarquement » —
    // Sorn le désamorce trop vite à la balise 4.
    // ⚠ CANON v3 (21/09) : l'évacuation date d'environ TROIS CENTS ans. Sorn
    //    n'est pas un témoin mais un DESCENDANT (LORE.md §11) : il a hérité d'un
    //    métier — réparer les relais POUR ÉCOUTER — dont la raison s'est perdue,
    //    et de « l'ancien », la langue des machines, que sa famille est seule à
    //    parler encore. Il TRADUIT ce que disent les balises.
    // AUCUN défi ratable ici : première quête, on ne verrouille jamais un débutant.
    intro:[
      "Un vieux bonhomme voûté te jauge de son unique œil valide — l'autre disparaît sous un bandeau d'implants qui grésille par intermittence. « Encore un bleu qui croit qu'on survit ici avec du courage et un joli sac. »",
      "Il crache par terre, puis désigne du menton un boîtier fumant sur son établi. « J'ai réveillé un vieux relais du Protocole. Il recrache d'anciennes coordonnées — quatre balises. Moi, mes genoux rendent l'âme avant la première. »",
      "« Réparer ces saloperies, c'est le métier de ma famille. Mon père, son père, et ainsi de suite jusqu'à un type dont il ne reste qu'un nom sur un registre. » Il hausse une épaule. « Mon grand-père disait : on répare pas pour parler, on répare pour écouter. Écouter quoi, il savait plus. On le fait quand même. »",
      "Il tapote le boîtier. « Et ça cause en ancien, ces bestioles. La langue des machines. Chez nous on l'apprend au berceau, va savoir pourquoi — personne d'autre la parle depuis des siècles. Je te traduirai au vol. »",
      "« Toi, tu vas suivre ces balises et me rapporter ce qu'elles disent. Je te paie, et personne ne pleure. Enfin… si tu reviens. » Un rictus fend sa barbe grise. « Ce que je ne garantis pas, gamin. »",
      "Il te tend une oreillette cabossée. « Je te guide d'ici. Préviens-toi tout de suite : mon décodeur crache des zones, pas des points. Je te dirai où chercher, à toi de fouiller le coin. »",
      "« Et note ce que tu trouves. » Il désigne vaguement ton poignet. « T'as un carnet là-dedans — Communication, onglet Carnet. Ces balises disent des choses par bouts, et les bouts, ça se perd. Moi j'ai passé ma vie à regretter ce que j'ai pas écrit. »"
    ],
    etapes:[

      /* ---- 1. La Forge et l'écume — ÉNIGME (essais illimités) ---- */
      { indice:"Nord. Là où la roche de la Forge plonge dans l'eau — un point chaud à portée de l'écume. Fouille ce coin-là, j'ai pas mieux.",
        cible:{ x:1050, y:140, r:80 }, leurres:[ {x:1850,y:170,r:80}, {x:300,y:780,r:80}, {x:1500,y:1420,r:80} ],
        image:"images/quetes/q1/1.png",
        arrivee:[
          "La roche tiède fume doucement sous tes bottes. Un relais à demi enfoui clignote dans la caillasse ; une voix synthétique en jaillit, distordue, dans une langue que tu n'as jamais entendue : des consonnes sèches, des voyelles plates, une grammaire de formulaire. Elle se stabilise sur deux mots qu'elle répète en boucle.",
          "« Toutes unités », traduit Sorn dans ton oreille, sans même réfléchir. « Elle dit : toutes unités. Encore et encore. »",
          "Ta radio crachote. « Bien, t'y es. Le relais va vouloir que tu lui répètes ce qu'il vient de dire — c'est comme ça qu'ils vérifient qu'on les a reçus. Réponds, je lui passe ta voix en ancien. »"
        ],
        /* ⚠ Était une devinette (« je grandis en dévorant… ») : contenu
           interchangeable, aucun lien avec Silène ni le Protocole. Devient
           une TRANSCRIPTION — le premier geste du joueur est de recoudre ce
           que la balise crache mal. Essais illimités. */
        defi:{ type:"enigme",
          texte:"La litanie se brouille, revient, se brouille encore. Le relais ne pose aucune question : il attend qu'on lui confirme ce qu'il vient de dire.",
          question:"« RÉPÉTEZ LA BRIBE REÇUE. » — deux mots.",
          reponses:["toutes unites","toutes unités","toutes unite","toutes unité","unites","unités"],
          indice:"Écoute encore. La voix les répète en boucle depuis que tu es arrivé.",
          reussite:[
            "Le relais accuse réception — deux tons secs, comme un fonctionnaire qui coche une case — puis son écran se vide et n'affiche plus qu'une ligne : les coordonnées du relais suivant de la chaîne. Un relais ne sait faire que ça — renvoyer au suivant.",
            "Tu relèves les coordonnées. La radio grésille. « Toutes unités… » Sorn mâchonne le mot. « C'est un début de phrase, ça. Y en a d'autres, forcément. » Une pause. « Ça pointe vers le froid. Là où même l'eau renonce à geler. » Il se gratte la nuque. « Tu sais ce qui me fait drôle ? J'ai réparé des relais toute ma vie. J'en ai jamais entendu un parler. »"
          ] } },

      /* ---- 2. La borne givrée — ATTENTE (non ratable) ---- */
      { indice:"Le froid, maintenant. Lisière sud de la cité de glace, là où la neige cesse d'être poudreuse et commence à crisser. Cherche dans ce secteur.",
        cible:{ x:1960, y:600, r:80 }, leurres:[ {x:700,y:300,r:80}, {x:1150,y:1050,r:80}, {x:2000,y:1300,r:80} ],
        image:"images/quetes/q1/2.png",
        arrivee:[
          "Une borne émerge de la neige, prise dans une gangue de glace épaisse comme un poing. L'écran vit encore dessous, vert pâle, mais aucune commande ne répond.",
          "« Elle est gelée jusqu'aux entrailles », grogne Sorn. « Force pas, tu la casseras. Ces trucs-là se réchauffent tout seuls quand on les sollicite — mets la main dessus et attends. Va faire un tour si t'as la bougeotte, elle t'attendra. »",
          "Sa voix baisse d'un cran. « La Toundra… il paraît qu'on avait de la famille là-bas. Très loin en arrière. » Un silence de givre. « Chez nous on n'en parle pas. Va savoir pourquoi. …Bref. »"
        ],
        defi:{ type:"attente", duree:45000,
          texte:["Tu poses la paume sur la gangue. Sous la glace, quelque chose se remet lentement à tourner.",
                 "Lance le réchauffage, puis laisse-la travailler — tu peux t'éloigner et revenir."],
          reussite:[
            "La borne dégèle d'un coup dans un cliquetis mécanique. L'écran s'anime et débite une bribe d'un vieux message, la même voix que la première balise, deux mots plus loin : « …maintenir le périmètre… »",
            "Puis elle déroule, ligne après ligne, les coordonnées du relais suivant, et se rendort.",
            "« Maintenir le périmètre, maintenir le périmètre… » Sorn souffle par le nez. « Trois siècles qu'ils montent la garde devant une porte que plus personne ne franchira. Voilà ce que c'est, le Protocole : des chiens qui attendent un maître mort. » Il crache, tu l'entends très bien. « Et qui mordent ceux qui passent trop près. »",
            "Il ajoute, plus bas : « Deuxième morceau. Ça se recolle, ton machin. »"
          ] } },

      /* ---- 3. Le relais éventré — LIVRAISON (non ratable) ---- */
      { indice:"Sud-ouest, vers les vieilles galeries. Et remue-toi : à ce compte-là, un autre charognard sera passé avant toi.",
        cible:{ x:760, y:1320, r:80 }, leurres:[ {x:1400,y:400,r:80}, {x:1750,y:900,r:80}, {x:980,y:640,r:80} ],
        image:"images/quetes/q1/3.png",
        arrivee:[
          "Celle-ci a été ouverte au pied-de-biche, il y a longtemps. Les entrailles pendent, le boîtier est vide de tout ce qui avait de la valeur. Un voyant s'obstine pourtant à clignoter, patient.",
          "« Ah. » Sorn a un petit rire sans joie. « Y a plus vieux charognard que moi sur cette caillasse, on dirait. Elle veut parler, mais il lui manque de quoi. Trouve-lui de quoi refermer son circuit — de la Voltane, de la Silite. Ça se mine, ou ça s'achète au marché si t'es fainéant. »"
        ],
        defi:{ type:"livraison",
          objets:{ voltane:2, silite:1 },
          texte:"Le logement de la carte est béant. Deux fragments de Voltane et un peu de Silite refermeraient le circuit.",
          // (la livraison n'est pas ratable : on complète ou on revient plus tard)
          reussite:[
            "Tu cales les composants dans le logement. Le relais avale le courant d'un coup et parle, la même voix, quelques mots plus loin : « …jusqu'à l'embarquement… »",
            "Puis il recrache une dernière série de coordonnées — vers l'ouest, vers l'anneau. La radio reste muette une seconde de trop.",
            "« Vers l'ouest ? » La voix de Sorn a changé de texture. « Bon. Vas-y. Mais tu t'approches pas de l'anneau, t'entends ? Tu restes au seuil. »"
          ] } },

      /* ---- 4. Le seuil — ÉNIGME retournée (essais illimités) ---- */
      { indice:"Ouest. Jusqu'à voir l'anneau — et pas un pas de plus. Tu t'arrêtes au seuil, c'est pas négociable.",
        cible:{ x:620, y:1000, r:80 }, leurres:[ {x:1300,y:1250,r:80}, {x:900,y:220,r:80}, {x:1700,y:1150,r:80} ],
        image:"images/quetes/q1/4.png",
        arrivee:[
          "L'anneau du Protocole occupe tout l'horizon, violet et silencieux. Aucune silhouette sur la crête, aucun mouvement — et c'est plus inquiétant que s'il y en avait. On raconte dans toutes les cités que les gens qu'on emmène d'ici ne reviennent pas.",
          "La dernière balise est plantée là, face à lui, comme un piquet de garde qu'on aurait oublié de relever.",
          "Elle ne pose pas de devinette. Elle affiche les trois bribes que tu as ramassées, bout à bout, avec un trou à la fin — et elle attend que tu combles le trou."
        ],
        /* ⚠ Était « quel est le nom de ce secteur ? », dont la réponse était
           affichée en haut de l'écran en permanence : ce n'était pas une
           épreuve. Devient la RECOUTURE des trois bribes — le joueur découvre
           que ce n'était pas du bruit mais un seul ordre. Essais illimités.
           La contradiction SILÈNE / MAAR-3 est déplacée dans la réussite :
           c'est une révélation, pas une question. */
        defi:{ type:"enigme",
          texte:"TOUTES UNITÉS — MAINTENIR LE PÉRIMÈTRE JUSQU'À ██████████ DU PERSONNEL NON ÉVACUÉ.",
          question:"« Les trois balises disaient la même phrase. De quoi le Protocole attend-il la fin ? »",
          reponses:["embarquement","l embarquement","l'embarquement","embarquer","embarcation"],
          indice:"La troisième balise l'a prononcé. Un seul mot.",
          reussite:[
            "Le mot se met en place et la phrase se referme sur elle-même. Ce n'était pas quatre machines cassées : c'était une seule, répétée quatre fois, depuis si longtemps qu'elle s'est fêlée en route.",
            "TOUTES UNITÉS — MAINTENIR LE PÉRIMÈTRE JUSQU'À L'EMBARQUEMENT DU PERSONNEL NON ÉVACUÉ.",
            "L'écran ne s'éteint pas. Il ajoute une ligne, comme s'il se parlait à lui-même :",
            "SILÈNE — TERME NON RÉPERTORIÉ. STATION : MAAR-3. ORDRE EN COURS.",
            "« En cours. » Sorn a un rire sec. « Trois cents ans, et le truc dit encore “en cours”. »",
            "Puis, trop vite, sans que tu aies rien demandé : « Et l'embarquement, t'emballe pas. C'est le mot qu'ils collaient sur tout, à l'époque. Embarquement des cargaisons, embarquement des équipes, embarquement de la soupe. Ça veut rien dire. »",
            "Il enchaîne aussitôt, un ton plus haut : « Silène non répertorié, forcément. Ces machines connaissent que les matricules. MAAR-3, MAAR-12, va savoir. C'est des machines. »",
            "« Bon. T'as ce que je voulais. Rentre. » Puis, plus bas, alors que tu crois la liaison coupée : « Toutes unités. C'est à qui qu'ils parlent, bon sang, depuis trois cents ans ? »"
          ] } }
    ],
    recompense:{ credits:120, xp:15, flags:{} }
  },

  {
    id:"q2",
    nom:"L'écho du Protocole",
    donneur:"Vieux Sorn",
    // Q2 = la quête où Sorn est OBLIGÉ de parler. Révélations en escalier :
    //   1. il connaît les codes (savoir de famille) · 2. son NOM est sur un
    //   registre vieux de trois siècles · 3. il y est barré (« déserteur »)
    //   · 4. son aïeul n'a pas fui : il a EXÉCUTÉ, puis déserté trois jours après.
    // ⚠ Sorn DÉCOUVRE tout ça en même temps que le joueur. Il n'a jamais su.
    // ⚠ Les 80 réfractaires sont une révélation de Q4 : ne PAS les citer ici.
    //    Le journal laisse seulement voir que la septième n'est pas rentrée — et
    //    qu'elle l'a DIT (CANON v3 : les 80 sont restés EXPRÈS, LORE.md §5).
    // ⚠ Le signataire de l'ordre reste ILLISIBLE. (La piste « Maar = Mère » est
    //    ABANDONNÉE — voir LORE.md §12. Le mystère porte sur le Protocole.)
    intro:[
      "Sorn ne lève pas les yeux de son établi quand tu pousses la porte. Il démonte le même connecteur depuis un moment, et le remonte, et le redémonte.",
      "« Le truc, à l'anneau. Ce qu'il t'a sorti. » Il repose son tournevis, très lentement. « Un ordre qui tourne encore. Ça veut dire que quelqu'un l'a signé, et que personne ne l'a jamais annulé. »",
      "« Et c'est en ancien, cet ordre. » Il fait tourner le tournevis entre ses doigts. « Toute ma vie je me suis demandé pourquoi on apprenait aux gosses une langue que personne parle. Maintenant je sais au moins une chose : c'est la leur. Celle du Protocole. »",
      "« Je veux savoir qui l'a donné. » Il te regarde enfin, et pour une fois il n'y a aucune moquerie dedans. « Trois endroits. Tu me rapportes ce que tu trouves, et tu poses pas de questions. Marché conclu ? »"
    ],
    etapes:[

      /* ---- 1. L'atelier enseveli — CADENAS (ratable, mais rendu facile par Sorn) ---- */
      { indice:"Toundra, à l'écart de la cité. Sous la neige, un poste de maintenance. Personne l'a rouvert depuis. Personne.",
        cible:{ x:2050, y:250, r:80 }, leurres:[ {x:1200,y:900,r:80}, {x:600,y:1300,r:80}, {x:1650,y:520,r:80} ],
        image:"images/quetes/q2/1.png",
        arrivee:[
          "Une trappe affleure sous la poudreuse, marquée d'un sigle du Protocole à demi effacé. Le sas est verrouillé par un cadenas à glyphes, de ceux qu'on ouvrait au chalumeau faute de mieux.",
          "« Perds pas ton temps à le forcer. » Sorn s'est manifesté avant même que tu ne demandes. Un silence. « Ils utilisaient jamais plus de trois glyphes. Et toujours dans le même petit jeu. Essaie, tu verras. »",
          "Tu ne lui demandes pas comment il le sait. Il dirait que c'est un savoir de famille, et il aurait raison sans savoir pourquoi."
        ],
        /* ⚠ Les quatre glyphes sont ceux du Protocole, repris tels quels dans
           l'épreuve de Q4 : le joueur les manipule ici sans les comprendre et
           en apprend le sens deux quêtes plus tard. Rétroactivement, ce cadenas
           devient un indice. Ne pas les changer sans changer Q4. */
        /* ⚠ v0.73 — CES QUATRE SYMBOLES SONT CEUX DE Q4. Le cadenas du poste (Q2) se
             manipule « à l'aveugle » ; en Q4, le joueur apprend leur sens. Les
             deux listes doivent rester IDENTIQUES, sans quoi le texte d'arrivée
             de Q4 (« quatre d'entre eux te sont familiers ») devient faux.
             ⛨ et ⛔ ont été remplacés : ils s'affichaient en emoji couleur sur
             iOS et Android, alors que le reste du jeu est en trait. */
        defi:{ type:"cadenas", longueur:3, symboles:["▣","⌁","⚑","⊘"], essais:8,
          texte:["Trois logements, quatre glyphes possibles. Le sas te dira, à chaque tentative, combien sont bien placés."],
          reussite:[
            "Le sas cède avec un soupir d'air comprimé vieux de trois cents ans. À l'intérieur : un établi, des outils rangés au carré, une combinaison pliée sur un tabouret. Sept patères au mur, six vides. Une tasse sur la table, le fond noirci par trois siècles. Quelqu'un est parti d'ici en pensant revenir.",
            "Tu ramasses un carnet de maintenance. Des relevés, des dates, des signatures abrégées — et dans la marge, d'une écriture pressée, un croquis de relais avec une flèche : « écouter ici ».",
            "« Alors ? » La voix de Sorn est trop neutre. « …Bon. Y a un registre d'équipe quelque part au nord-ouest. Va le chercher. »"
          ] } },

      /* ---- 2. Le registre d'équipe — ORDRE (ratable) ---- */
      { indice:"À l'opposé, maintenant. L'angle le plus reculé du nord-ouest, loin de tout. Y avait de l'administratif là-bas.",
        cible:{ x:430, y:380, r:80 }, leurres:[ {x:1600,y:1200,r:80}, {x:1150,y:700,r:80}, {x:2100,y:500,r:80} ],
        image:"images/quetes/q2/2.png",
        arrivee:[
          "Un bloc administratif écrasé sous son propre toit. Dans ce qui fut un bureau, une console de registre tient encore debout, alimentée par on ne sait quoi.",
          "L'écran demande la reconstitution du journal de bord avant de délivrer la fiche d'équipe — une vérification de routine, pour un personnel qui n'existe plus depuis trois siècles."
        ],
        /* ⚠ v0.53 — l'épreuve demandait l'ordre d'AFFECTATION de sept noms, dont
           trois paires de postes identiques : rien à l'écran ne permettait de
           trancher (8 combinaisons possibles), et `ordre` est dans DEFIS_UNTRY,
           donc UN essai par jour. Remplacé par une chaîne de causes : chaque
           entrée nomme la précédente, l'ordre se lit dans le texte. */
        defi:{ type:"ordre",
          texte:["Six entrées de journal flottent à l'écran, dispersées par trois siècles de mémoire corrompue. La console refuse d'ouvrir la fiche d'équipe tant que la chronologie n'est pas rétablie."],
          consigne:"Remets les entrées dans l'ordre où elles ont été écrites.",
          elements:[
            "Relevé de routine 93487627. Rien à signaler sur le secteur nord.",
            "Relevé de routine 93487628. Le relais 9 émet une porteuse qui n'est pas au catalogue. Vareck demande une inspection.",
            "Inspection faite: ce n'est pas une panne, c'est un ordre. Nous n'avons pas l'habilitation pour le lire.",
            "Habilitations vérifiées. Demande de consigne transmise à l'autorité. En attente de réponse.",
            "Réponse reçue. Évacuation immédiate. Ne rien emporter, ne rien éteindre.",
            "Poste fermé jusqu'à nouvel ordre. Sept noms au registre, six passages au sas. La septième a répondu par radio depuis le relevé nord : elle ne rentre pas."
          ],
          reussite:[
            "La console valide et affiche la fiche complète de l'équipe. Ton regard s'arrête à la deuxième ligne.",
            "SORN, E. — TECHNICIEN RELAIS — STATUT : DÉSERTION. RADIÉ. NE PAS RÉINTÉGRER.",
            "Tu appelles. Pas de réponse. Tu appelles encore. Quand la radio se rallume enfin, la voix est méconnaissable de platitude : « Lis-moi la ligne. Mot pour mot. »",
            "Tu la lis. Le silence qui suit dure le temps d'un trajet entier.",
            "Tu remarques, en dessous, la troisième ligne : un nom de femme, et à côté du statut, un seul mot — ABSENTE. Pas « radiée ». Absente, comme on note quelqu'un qu'on attend encore.",
            "« Chez nous, on disait qu'il s'était sauvé. Un lâche, dans la famille, on fait avec. » Un raclement de gorge. « On disait pas qu'il était technicien relais. Ça, on l'a jamais dit. »",
            "Puis, trop vite : « Y a un péage mort dans les vieilles galeries du sud-ouest. Il lui faut de la monnaie. Vas-y. »"
          ] } },

      /* ---- 3. Le péage mort — PAIEMENT (non ratable) ---- */
      { indice:"Vieilles galeries du sud-ouest. Un portique qui réclame encore son dû. Prends de la monnaie.",
        /* ⚠ v0.61 — la cible était en (820,500), dans le NORD-ouest, sur l'autre
           filon : l'indice envoie au sud-ouest, aux « vieilles galeries » de Q1
           (760,1320). Un joueur qui suivait l'indice ne pouvait pas trouver. */
        cible:{ x:700, y:1260, r:80 }, leurres:[ {x:1450,y:1100,r:80}, {x:1900,y:250,r:80}, {x:1000,y:1350,r:80} ],
        image:"images/quetes/q2/3.png",
        arrivee:[
          "Le portique se dresse au milieu de nulle part, barrant une galerie qui ne mène plus à rien. Un lecteur de crédits clignote, patient, impeccablement entretenu par ses propres automatismes.",
          "REDEVANCE D'ACCÈS — PERSONNEL AUTORISÉ UNIQUEMENT. Trois cents ans que la machine facture le passage à des ouvriers qui ne viendront pas.",
          "« Paie », lâche Sorn. « Discute pas avec une caisse enregistreuse. Elle a pas d'avis, elle a une consigne. C'est pire. »"
        ],
        defi:{ type:"paiement", cout:80,
          texte:["Le lecteur attend. La somme est dérisoire ; c'est l'obstination qui glace."],
          reussite:[
            "Le portique s'ouvre sur un couloir de service, et derrière, une antenne relais toujours en fonction — celle qui rediffuse l'ordre à tout le secteur depuis le début.",
            "« Voilà. » Sorn a repris sa voix normale, ou presque. « C'est de là que ça part. Va au bout, gamin. Autant que ce soit toi. »"
          ] } },

      /* ---- 4. L'émetteur — ÉNIGME (essais illimités : on ne bloque jamais un final) ---- */
      { indice:"Le seuil de l'anneau. Un peu au nord de la balise que tu connais. …Vas-y. Autant que ce soit toi.",
        cible:{ x:560, y:900, r:80 }, leurres:[ {x:1750,y:700,r:80}, {x:1100,y:1300,r:80}, {x:2050,y:1000,r:80} ],
        image:"images/quetes/q2/4.png",
        arrivee:[
          "L'émetteur est une colonne noire plantée face à l'anneau. Aucune arme, aucune défense : juste une voix qui répète un ordre depuis trois cents ans, dans le vide.",
          "Un terminal de service s'allume à ton approche. QUESTION DE CONTRÔLE REQUISE POUR CONSULTATION DE L'ORDRE PERMANENT.",
          "Il demande le nom du technicien de garde le jour de la fermeture du périmètre. Tu as lu le registre. Tu sais."
        ],
        defi:{ type:"enigme",
          texte:"NOM DU TECHNICIEN DE GARDE — FERMETURE DU PÉRIMÈTRE.",
          question:"« Qui était de garde ce jour-là ? »",
          reponses:["sorn","e. sorn","sorn, e.","vieux sorn","e sorn"],
          indice:"Deuxième ligne du registre d'équipe.",
          reussite:[
            "RÉPONSE CONFORME. ORDRE PERMANENT — SCELLEMENT DU PÉRIMÈTRE. EXÉCUTANT : SORN, E. SIGNATAIRE : [DONNÉE CORROMPUE]. STATUT : JAMAIS ANNULÉ.",
            "Exécutant. Pas témoin, pas suspect. Celui qui a fait le geste — quand la dernière relève est passée, c'est sa main qui a fermé le périmètre derrière elle.",
            "« Il l'a fait. » La voix de Sorn arrive sans prévenir, très calme, et c'est cette platitude qui inquiète. « On m'a raconté toute mon enfance qu'il avait détalé. Il a pas détalé. Il a fermé la boucle, proprement, parce qu'on le lui avait demandé. »",
            "« Et il a déserté trois jours après. » Un long silence. « Trois jours. Qu'est-ce qu'on comprend, en trois jours, pour lâcher un poste qu'on vient de tenir ? »",
            "« Le signataire est illisible. Évidemment. » Un rire bref, pas drôle du tout. « Trois siècles que ma famille répare leurs relais pour écouter on sait pas quoi. Et le premier d'entre nous, c'est lui qui a fermé leur porte. J'ai la moitié de la réponse, et elle me plaît pas. »",
            "Un cliquetis : il te vire ta paie avant que tu dises quoi que ce soit. « Rentre. Et va pas t'imaginer qu'on est amis. »"
          ] } }
    ],
    recompense:{ credits:250, xp:25, pa:1, flags:{} }   // v1.01 : PA (répartition irrégulière, voir APT en tête d'aptitudes-data)
  },

  {
    id:"q3",
    nom:"La fleur qui n'aurait pas dû",
    donneur:"Adaya",
    /* ⚠ v0.67 — « Serre du Rhizome » était faux : la quête se prend au comptoir
       de SA PROPRE cité, quelle que soit la faction du joueur. Adaya y vient,
       puis emmène le joueur à sa serre (étape 1, cible = Le Rhizome). */
    donneurLieu:"Comptoir",
    // Première quête sans Sorn : Adaya porte le nom de la 3e ligne du registre
    // de Q2. ⚠ CANON v2 — elle n'est PAS un témoin (trois siècles) mais une
    // DESCENDANTE. CANON v3 : son ancêtre a REFUSÉ de rentrer (une des 80) ;
    // la famille le raconte encore, mais le POURQUOI est « la partie qu'on
    // saute ». Celle des Sorn dit « il s'est sauvé ». Les deux familles ne se
    // parlent jamais : le joueur est leur seul lien.
    // La ligne a DEUX bras depuis la souche : l'ouest vers l'anneau (remonté en
    // Q4) et l'est, que personne ne suit — un interdit transmis sans raison
    // (reste des 80, qui cachaient les bêtes au bout ; révélé en Q15).
    // ✅ v0.97 — BOUTURE : Adaya la confie à la fin (LORE.md §10). Objet LIÉ
    //    (serveur : objets_lies + trigger). Remise en tout-ou-rien (quetes.js).
    // Premier défi « choix » de la campagne (site 3) : savoir / vivant / profit.
    // Gains SEULEMENT (pas de malus tant que les joueurs n'ont rien accumulé).
    // Le moteur gère pourtant les valeurs négatives : à envisager plus tard.
    intro:[
      /* ⚠ v0.67 — l'intro se passait « sous la verrière » alors qu'on prend la quête
       au comptoir de sa propre cité : Adaya vient au comptoir, et c'est l'étape 1
       qui emmène le joueur à sa serre, au Rhizome. */
    "La vieille femme t'attend au comptoir, un bocal serré contre elle et de la terre noire encore sous les ongles. Elle ne se retourne pas tout de suite.",
      "« Adaya. » Elle s'essuie enfin les paumes. « On m'a dit qu'un bleu était allé fouiller un registre d'équipe au nord-ouest. Un registre où il y a mon nom, figure-toi. Troisième ligne. Trois cents ans avant moi, mais c'est le même. »",
      "Elle te laisse encaisser, puis désigne du menton un bocal posé sur l'établi : une tige pâle, luminescente, qui pulse doucement dans son bouillon.",
      "« Ça, ça pousse en ligne. Une seule ligne, droite comme un fil tendu, qui traverse le secteur sans se soucier du relief. Nulle part ailleurs. Et ça pulse. » Elle fait tourner le bocal : la lueur monte, retombe, remonte. « Trois siècles qu'on vit à côté, et personne s'est jamais demandé pourquoi. »",
      "« J'aimerais comprendre avant de mourir. Tu m'aides ? »",
      "« Mais pas ici. » Elle rassemble son bocal dans un linge. « Mon matériel est au Rhizome, sous verrière. Rejoins-moi là-bas : on monte le bain d'analyse, et après seulement tu iras dehors. »",
    "Elle t'accroche une oreillette au col — la même camelote que celle de Sorn, en mieux entretenue. « Je te guide. Je serai précise sur le pourquoi, approximative sur le où. La carte date d'avant. »"
    ],
    etapes:[

      /* ---- 1. La serre obstinée — LIVRAISON (non ratable) ---- */
      { indice:"Rejoins-moi au Rhizome, sous la grande verrière — c'est là qu'est mon matériel. Apporte de quoi monter le bain d'analyse.",
        cible:{ x:1250, y:770, r:90 }, leurres:[ {x:1900,y:400,r:80}, {x:700,y:1250,r:80}, {x:1500,y:150,r:80} ],
        image:"images/quetes/q3/1.png",
        arrivee:[
          "Les serres du Rhizome bourdonnent d'insectes pollinisateurs relâchés là depuis des générations. Adaya a monté sa paillasse entre deux rangs de ferragave, comme si de rien n'était.",
          "« Avant de courir dehors, on prépare le bain. Sans milieu de culture, ton échantillon sera bon à jeter en deux heures. »"
        ],
        defi:{ type:"livraison",
          objets:{ sylve:3, sporelle:2 },
          texte:["Il lui faut de la Sylve pour le substrat et de la Sporelle pour la culture. Ça pousse dans le coin, ou ça s'achète."],
          reussite:[
            "Elle broie, filtre, verse. Ses gestes ont la précision d'un métier qu'on n'oublie pas.",
            "« Chez nous, on raconte toujours la même histoire aux gosses. » Elle ne lève pas les yeux de sa pipette. « Celle-là était dehors ce jour-là, relevé de sondes, tout au bord nord. L'ordre est tombé dans la radio : rentrer au quai, ne rien emporter. Et elle a répondu non. »",
            "« Pas \"j'arrive pas à temps\". Non. » Elle pèse le mot. « Après, elle a entendu le périmètre se fermer, d'un coup, comme une paupière. Et puis plus de radio. Elle a marché onze jours pour revenir ici — pas au quai. Ici, aux serres. »",
            "« Pourquoi elle a dit non, ça, c'est la partie qu'on saute. Ma grand-mère la sautait, sa mère aussi. Je crois qu'au bout d'un moment, plus personne l'a sue. »",
            "Elle bouche le flacon d'un coup sec. « Bon. Le tracé, maintenant. »"
          ] } },

      /* ---- 2. Le tracé — SEQUENCE (ratable) ---- */
      { indice:"Entre nos champs et l'anneau, à mi-chemin. Cherche la ligne de floraison — tu la rateras pas, elle est trop droite pour être honnête.",
        cible:{ x:900, y:1079, r:80 }, leurres:[ {x:1600,y:1250,r:80}, {x:2000,y:700,r:80}, {x:1150,y:300,r:80} ],
        image:"images/quetes/q3/2.png",
        arrivee:[
          "La silène court sur le sol nu, en un ruban pâle qui file vers l'horizon sans dévier d'un mètre. Rien dans la nature ne pousse aussi droit. De près, chaque tige porte une corolle close, et sous la peau des pétales, une lueur attend son tour.",
          "« Les pieds s'allument en cascade, l'un après l'autre », grésille Adaya. « Relève l'ordre. Si c'est un signal, il se répète. Si c'est du hasard, on le saura aussi. »"
        ],
        /* ⚠ Cette séquence EST le rythme du périmètre — le cycle d'appel que le
           Protocole rejoue depuis trois siècles. Le joueur la reproduit ici
           sans le savoir, la reconnaît en Q4 et l'exécute de ses mains en Q5
           (défi `sequence`, même CADENCE_PERIMETRE). Ne pas la traiter comme un Simon Says décoratif. */
        defi:{ type:"sequence", longueur:5, cadence:CADENCE_PERIMETRE,
          texte:["Les corolles s'illuminent l'une après l'autre, puis s'éteignent. Reproduis la séquence."],
          reussite:[
            "Le motif se répète, identique, à la seconde près. Ce n'est pas une plante qui pousse : c'est une plante qui bat la mesure.",
            "Un long silence dans l'oreillette. « …Répète-moi ça. » Adaya te fait recommencer deux fois. Puis, très bas : « Elles suivent une horloge. Pas une saison, petit — une horloge. »",
            "« Et les Nomades ont un chant de route qui fait exactement ce trajet. Personne chez eux ne sait pourquoi. Ils le chantent, c'est tout. »",
            "« Il y a un creux, vers l'ouest, où elles sont vieilles et serrées. Va voir. Et écoute-moi bien : ce que tu ramènes de là-bas, c'est toi qui décides. »"
          ] } },

      /* ---- 3. La souche mère — CHOIX (Cercles) ---- */
      { indice:"Suis le ruban jusqu'à un creux abrité. C'est le plus vieux massif du secteur. Et le seul.",
        cible:{ x:700, y:1062, r:80 }, leurres:[ {x:1350,y:1150,r:80}, {x:1800,y:520,r:80}, {x:520,y:1400,r:80} ],
        image:"images/quetes/q3/3.png",
        arrivee:[
          "Le creux respire. Des centaines de tiges enchevêtrées, certaines épaisses comme un bras, pulsent ensemble dans une lumière laiteuse. Au centre, une souche unique dont tout le reste semble partir.",
          "Et elle part dans deux directions. Un bras file vers l'ouest, vers l'anneau, bien net, bien battu. L'autre file vers l'est, droit vers l'horizon — et là, pas une trace de pas, pas une tige cassée. Comme si personne n'avait jamais osé le suivre.",
          "« Le bras est ? » Adaya hésite, et c'est la première fois. « On le suit pas. On l'apprend aux gosses avant de leur apprendre à nager : la ligne de l'est, on la laisse tranquille. » Elle détourne les yeux. « Me demande pas pourquoi. Je te l'ai dit, chez nous, y a des parties qu'on saute. »",
          "« Trois façons de faire, et je te mentirai pas sur les prix », dit Adaya. « Tu prélèves la souche, j'ai ma réponse et le massif meurt. Tu relèves sans toucher, j'ai des bribes et il vit. Ou tu ramasses ce qui se vend, et tu manges ce mois-ci. »",
          "« Je te demanderai pas de te justifier. »"
        ],
        defi:{ type:"choix",
          texte:["La souche pulse sous ta paume, tiède. Ce que tu fais maintenant, personne ne le verra jamais."],
          options:[
            { texte:"Prélever la souche entière — la réponse, quel qu'en soit le prix.",
              cercles:{ assembleurs:5 }, flags:{ q3Souche:"tranchee" },   // v1.00 : relu en Q15 étape 1
              journal:"Tu as tranché la souche. Le massif s'éteint derrière toi, tige après tige." },
            { texte:"Relever sans prélever — des données incomplètes, un massif vivant.",
              cercles:{ racines:5 }, flags:{ q3Souche:"relevee" },
              journal:"Tu as tout noté et rien pris. Le creux respire encore." },
            { texte:"Récolter tout ce qui se monnaie et vendre le reste au plus offrant.",
              cercles:{ eclats:5 }, flags:{ q3Souche:"pillee" },
              journal:"Ton sac est plein et ta conscience légère. Le creux, lui, ne s'en remettra pas." }
          ],
          reussite:[
            "Tu remontes du creux. La lumière du massif — ce qu'il en reste — décroît lentement derrière toi.",
            "« Rentre », dit Adaya. « On analyse. »"
          ] } },

      /* ---- 4. Le verdict — ATTENTE (non ratable) ---- */
      { indice:"Reviens à la serre. Et prends ton temps, l'analyse en prendra aussi.",
        cible:{ x:1250, y:770, r:90 }, leurres:[ {x:800,y:400,r:80}, {x:1700,y:1100,r:80}, {x:2100,y:800,r:80} ],
        image:"images/quetes/q3/4.png",
        arrivee:[
          "Adaya travaille sans un mot pendant que la centrifugeuse hurle. Dehors, la nuit tombe sur les serres.",
          "« Deux heures, au moins. Assieds-toi, ou va faire un tour. Je t'appelle. »"
        ],
        // ⚠ v0.66 : 60000 ms = 1 min (valeur de test oubliée). L'analyse de la
        // centrifugeuse dure 2 h — le joueur peut s'éloigner et revenir.
        defi:{ type:"attente", duree:2*3600*1000,
          texte:["La centrifugeuse tourne. Rien à faire qu'attendre — tu peux t'éloigner et revenir."],
          reussite:[
            "« La plante n'est pas d'ici. » Adaya pose ses lunettes. « Enfin — elle n'est pas d'ici comme le reste n'est pas d'ici. Elle est arrivée avec nous. Elle a juste mieux tenu le coup. »",
            "« Et elle ne compte pas les jours : elle suit quelque chose. » Adaya tapote son relevé. « Les vagues reviennent au même intervalle, encore et encore, sans jamais aboutir à rien. Ça ne descend pas vers une date. Ça tourne. »",
            "« Quelque chose, là-bas, recommence la même chose depuis trois cents ans. Je saurai pas te dire quoi, pas avec ce que j'ai, pas avec ce qu'il me reste de temps. »",
            "« Et ça pulse des deux côtés de la souche, pareil. » Elle fronce les sourcils sur son relevé. « Comme si la ligne était tenue par ses deux bouts. L'ouest, on sait où il mène. L'est… » Elle ne finit pas.",
            "Elle range ses flacons un long moment. Puis, sans se retourner : « Il reste un Sorn ? Du technicien relais, celui de la deuxième ligne. »",
            "Tu réponds. Elle hoche la tête, une seule fois, et ne demande rien d'autre — ni où, ni comment, ni pourquoi les deux familles ne se sont jamais adressé la parole en trois siècles.",
            "Elle ouvre un tiroir, en sort un petit bocal de verre épais cerclé de métal, et y couche une tige pâle prélevée sur la souche, dans un fond de terreau. Elle visse le couvercle, le rafistole d'un tour de fil de fer, et te le met dans les mains.",
            "« Garde-la sur toi. Pas au coffre, pas dans une soute : sur toi. » Elle referme tes doigts dessus. « Elle s'allume quand quelque chose passe dans la ligne. Ici, elle s'éteindra jamais tout à fait. Si un jour tu vas quelque part où elle s'allume alors qu'elle devrait pas… » Elle hausse les épaules. « Tu sauras que c'est pas qu'ici que ça parle. »",
            "« Et la vends pas. » Un vrai sourire, le premier. « De toute façon, personne en voudrait. Moi je l'ai jamais trouvée jolie. Juste têtue. »",
            "« Reviens quand tu veux, petit. La serre est ouverte. »"
          ] } }
    ],
    recompense:{ credits:350, xp:35, objets:{ bouture:1 }, flags:{} }   // v1.01 : plus de PA
  },

  {
    id:"q4",
    nom:"Ce qui dormait",
    donneur:"Vieux Sorn",
    // ⚠ CANON v2 — l'intervalle de la silène (Q3) n'est PAS un compte à rebours
    // (un décompte de trois siècles n'a pas de sens) : c'est un CYCLE D'APPEL.
    // Périodiquement, le Protocole rouvre le quai, diffuse l'appel, attend,
    // referme. Depuis trois cents ans. Personne ne vient. Il recommence.
    // Sorn n'y était pas : il le DÉDUIT, comme le joueur.
    // ⚠ CONTRÔLE DE NIVEAU : combat au site 3 (v3.97 : niveau 5 environ, armé ; 8 sans arme).
    // Le manifeste du site 4 amorce Q5 : une navette encore enregistrée à quai.
    // CANON v3 (LORE.md §5) : les 80 ne sont pas des retardataires mais des
    // RÉFRACTAIRES — ils ont refusé l'évacuation. La réponse d'AREPO à leur
    // sujet est CORROMPUE (la silène l'a brouillée) : il ne reste que « maintenir
    // le périmètre jusqu'à l'embarquement du personnel non évacué ». Le joueur
    // voit le trou ; il ne sait pas ce qu'il contenait (radier et partir).
    // L'automate du hall s'appelle l'HUISSIER (« la Sentinelle » est une bête, §7).
    intro:[
      "Sorn t'attend debout, ce qui ne lui ressemble pas. Il a un papier à la main — le relevé d'Adaya, transmis par tu ne sais quel détour.",
      "« Elle dit que ta fleur bat la mesure. Elle a raison. » Il pose le papier. « Et moi j'ai passé la nuit dessus. »",
      "« Une horloge, ça tourne en rond. Celle-là aussi. Sauf qu'une horloge, ça sert à savoir l'heure — et ce truc-là, il sert à appeler quelqu'un. » Il laisse le mot tomber tout seul. « À intervalle fixe. Encore. Et encore. »",
      "« Et ça appelle vers un endroit précis. » Il décroche l'oreillette du clou, et sa main tremble un peu. « L'embarquement, gamin. Le mot que je t'avais dit de laisser tomber. Tu vas y aller, et après ça on n'en parle plus jamais. »"
    ],
    etapes:[

      /* ---- 1. Le point de convergence — GLYPHES (ratable) ---- */
      { indice:"Reprends le ruban de fleurs et remonte-le vers l'ouest, là où il se resserre. La signalétique du Protocole tient encore debout par là.",
        cible:{ x:640, y:1057, r:80 }, leurres:[ {x:1500,y:1150,r:80}, {x:1950,y:480,r:80}, {x:1050,y:1400,r:80} ],
        image:"images/quetes/q4/1.png",
        arrivee:[
          "Les tiges se resserrent en un faisceau qui ne laisse plus de doute sur la direction. À l'endroit où elles convergent, des panneaux de service émergent du sol, leurs pictogrammes encore lisibles sous la poussière.",
          "Quatre d'entre eux te sont familiers. Tu les as manipulés à l'aveugle, sur le cadenas du poste enseveli, sans savoir qu'ils voulaient dire quelque chose.",
          "« Ces symboles, c'est le seul héritage propre de ma famille », grogne Sorn. « On me les a appris avant l'alphabet, et personne n'a jamais su me dire pourquoi. Apparie-les, ils t'indiqueront la porte de service. »"
        ],
        defi:{ type:"glyphes",
          texte:["Six panneaux de service, six glyphes du Protocole. Rends à chacun son sens."],
          consigne:"Associe chaque pictogramme à sa signification.",
          paires:[
            /* v1.28 — ÉCRITURE PHONÉTIQUE (glyphes.js) : `sons` = les morceaux
               de son, dessinés en SVG. Q4 est la PIERRE DE ROSETTE : ne pas
               changer ces sons sans changer Q9 étape 4 et le LORE. */
            { picto:"▣", glyphe:"ΛΞ", sons:["PERI","METRE"],               sens:"Périmètre" },
            { picto:"⌁", glyphe:"ΘΠΩ", sons:["ALI","MENT","ATION"],        sens:"Alimentation" },
            { picto:"⚑", glyphe:"ΨΨΠ", sons:["POINT","RASSEMBLE","MENT"],  sens:"Point de rassemblement" },
            { picto:"◷", glyphe:"ΔΣΦΦ", sons:["DE","PART","PRO","GRAMME"], sens:"Départ programmé" },
            { picto:"✚", glyphe:"ΠΛΧ", sons:["POSTE","MEDI","CAL"],        sens:"Poste médical" },
            { picto:"⊘", glyphe:"ΔΣΧ", sons:["AC","CES","RESTREINT"],      sens:"Accès restreint" }
          ],
          distracteurs:["Zone de forage","Réfectoire","Quarantaine"],
          reussite:[
            "Les panneaux racontent tous la même chose : ici, on rassemblait, on soignait, et on partait. À heure fixe.",
            "Une flèche à demi effacée pointe vers un talus. Dessous, une porte de service, close. Sur le linteau, gravé dans l'ancien, un mot que Sorn te traduit d'une voix blanche : « Départs ».",
            "« Voilà. » La voix de Sorn s'est éteinte d'un cran. « Le hangar est derrière. »"
          ] } },

      /* ---- 2. La pile morte — LIVRAISON (non ratable) ---- */
      { indice:"La porte de service est juste à côté, mais elle n'a plus de jus depuis trois cents ans. Trouve de quoi la réveiller.",
        cible:{ x:598, y:1054, r:80 }, leurres:[ {x:1400,y:900,r:80}, {x:1800,y:1300,r:80}, {x:1200,y:200,r:80} ],
        image:"images/quetes/q4/2.png",
        arrivee:[
          "La porte est intacte, ce qui est déjà une information : personne n'est entré ici depuis la fermeture. Le boîtier d'alimentation pend, vidé de sa cellule.",
          "« Trois Voltane et un lingot, ça suffira à lui redonner le goût de s'ouvrir », dit Sorn. « Prends ton temps. Elle est pas pressée, elle. »"
        ],
        defi:{ type:"livraison",
          objets:{ voltane:3, fab_lingot_de_voltane:1 },
          texte:["Le boîtier réclame de la Voltane brute et un lingot pour tenir la charge."],
          reussite:[
            "La porte remonte de trente centimètres et se bloque en grinçant. Assez pour passer, pas assez pour être rassurant.",
            "De l'autre côté : un hall d'embarquement. Des bancs alignés. Des sacs, encore posés dessous, bouclés, étiquetés — laissés là parce que l'ordre disait de ne rien emporter.",
            "Au mur, un tableau d'affichage figé sur une seule ligne, qui n'a jamais changé : PROCHAIN DÉPART — EN ATTENTE DE CONFIRMATION."
          ] } },

      /* ---- 3. L'Huissier — COMBAT (contrôle de niveau) ---- */
      { indice:"Entre dans le hall. Et gamin — quoi que tu croises là-dedans, ça fait que son boulot. Ça change rien, mais je préfère que tu le saches.",
        cible:{ x:580, y:1053, r:80 }, leurres:[ {x:1600,y:400,r:80}, {x:900,y:1250,r:80}, {x:2000,y:950,r:80} ],
        image:"images/quetes/q4/3.png",
        arrivee:[
          "Il est au fond du hall, derrière un pupitre de contrôle, immobile depuis si longtemps que la poussière a fait de lui une statue. Ton pas le réveille. Il se déplie sans hâte, sans colère, et se met en travers du couloir.",
          "Sous la poussière, la silhouette est blindée, close, sans visage, un tampon encreur encore vissé au bout d'un bras. Impossible de dire s'il y a un mécanisme là-dedans ou quelqu'un. Tu ne le sauras pas aujourd'hui.",
          "ACCÈS RESTREINT. ÉVACUATION EN COURS. VEUILLEZ REJOINDRE LE POINT DE RASSEMBLEMENT.",
          "« Il croit encore que l'embarquement a lieu aujourd'hui », souffle Sorn. « Trois cents ans qu'il attend qu'on lui dise que c'est fini. Personne l'a jamais fait. Personne peut. »"
        ],
        defi:{ type:"combat",
          nom:"Huissier d'embarquement",
          puissance:65,   // v3.97 (K407) : 22 → 65, sur le TOTAL des trois compétences (niveau 5, armé) ; ⚠ même valeur au serveur (_quete_epreuves)
          gain:2,
          xp:10,
          texte:["Il ne t'attaquera pas le premier. Il ne te laissera pas passer non plus. Il applique une consigne, et la consigne n'a pas de date de fin."],
          reussite:[
            "L'Huissier se replie enfin, ou s'effondre, ou se tait — selon la manière dont tu t'y es pris. Le couloir est libre. Le tampon roule jusqu'à tes pieds. Sur la semelle, à l'envers, un seul mot : EMBARQUÉ.",
            "Sorn ne dit rien pendant que tu enjambes ce qu'il en reste."
          ] } },

      /* ---- 4. Le manifeste — ÉNIGME (essais illimités : jamais de verrou sur un final) ---- */
      { indice:"Au bout du couloir, le poste d'embarquement. C'est là que tout s'est joué. Vas-y.",
        cible:{ x:568, y:1062, r:80 }, leurres:[ {x:1300,y:1000,r:80}, {x:1850,y:650,r:80}, {x:1100,y:1450,r:80} ],
        image:"images/quetes/q4/4.png",
        arrivee:[
          "Le poste d'embarquement est resté ouvert, registres compris. Sur l'écran principal, le manifeste de la dernière rotation clignote encore, jamais clôturé.",
          "PERSONNEL RECENSÉ : 1 324.   EMBARQUÉS : 1 244.   RÉFRACTAIRES : ___.",
          "MOTIF DE NON-EMBARQUEMENT : REFUS D'ÉVACUATION. INSTRUCTIONS DEMANDÉES À LA DIRECTION.",
          "CLÔTURE IMPOSSIBLE — SAISIE MANQUANTE. La machine attend depuis trois cents ans qu'un opérateur lui donne le chiffre. Les deux autres sont là, sous tes yeux, depuis le début."
        ],
        /* ⚠ Le chiffre 80 est une RÉVÉLATION de cette quête, pas un acquis :
           il ne peut donc pas être demandé de mémoire. L'écran affiche le
           recensé et les embarqués — le joueur soustrait. Comprendre l'écran
           EST la solution. (L'ancien indice renvoyait à une réplique de Q2
           qui n'existe plus : les 80 y étaient annoncés trop tôt.) */
        defi:{ type:"enigme",
          texte:"RÉFRACTAIRES — SAISIE REQUISE POUR CLÔTURE.",
          question:"« Combien de personnes ont refusé de partir ? »",
          reponses:["80","quatre-vingts","quatre vingts","quatre-vingt","80 personnes"],
          indice:"Recensés moins embarqués. Les deux nombres sont affichés au-dessus.",
          reussite:[
            "Quatre-vingts. Tu saisis le chiffre, et il te paraît d'abord petit — jusqu'à ce que tu penses aux bancs du hall : quatre-vingts places que personne n'est venu prendre.",
            "Le registre se clôt dans un déclic minuscule, et l'écran affiche, pour la première fois depuis trois cents ans : ROTATION CLÔTURÉE.",
            "Sous le mot, la réponse de la direction s'affiche enfin — ou ce qu'il en reste :",
            "INSTRUCTIONS POUR LE PERSONNEL RÉFRACTAIRE : ████████ [DONNÉE CORROMPUE] ████████. EN ATTENDANT : MAINTENIR LE PÉRIMÈTRE JUSQU'À L'EMBARQUEMENT DU PERSONNEL NON ÉVACUÉ.",
            "La phrase des quatre balises. Elle n'était pas le début de l'ordre. C'était ce qui restait quand le reste a disparu.",
            "« Réfractaires. » Sorn répète le mot comme s'il le pesait. « Ils ont pas raté l'heure, gamin. Ils ont dit non. Quatre-vingts gens de la maison, qui connaissaient les procédures mieux que personne, et qui ont dit non. » Il laisse ça faire son chemin. « Faut une sacrée raison pour ça. »",
            "« Et mon aïeul a fermé la porte derrière les autres. Et trois jours après, il est sorti les rejoindre. » Un silence. « Voilà ce qu'il a compris en trois jours : leur raison. Et c'est la seule chose qu'il nous a pas laissée. »",
            "Puis, en dessous, une ligne que personne n'était là pour lire :",
            "APPAREIL DE RÉSERVE — NAVETTE MAAR-3/07 — STATUT : À QUAI. ENTRETIEN AUTOMATIQUE ACTIF. EN ATTENTE D'ÉQUIPAGE.",
            "« …Répète. » La voix de Sorn n'est plus la même. « Répète ce que tu viens de lire, gamin. Lentement. »",
            "Un silence très long. Puis, presque pour lui-même : « Y en a une qui est jamais partie. »"
          ] } }
    ],
    recompense:{ credits:500, xp:45, flags:{} }   // v1.01 : plus de PA
  },

  {
    id:"q5",
    nom:"L'appareil de réserve",
    donneur:"Vieux Sorn",
    // Dernière vérité : c'est le NOM des Sorn qui est radié (« NE PAS
    // RÉINTÉGRER », lu en Q2), pas l'homme. Un registre vieux de trois siècles
    // refuse encore un patronyme. Il n'a jamais cherché la navette parce que
    // la trouver l'obligerait à constater qu'il ne peut pas monter dedans.
    // ⚠ C'est ici que tombe la révélation majeure de l'arc (étape 2) : le
    //    Protocole est fait d'HOMMES. Tout le fil « c'est des machines »,
    //    semé dès Q1 par Sorn lui-même, se paie là.
    // CANON v3 : ceux qu'ils « enlèvent » dans les cités, ils les EMBARQUENT —
    //    ils appliquent l'ordre reçu. Sorn le comprend ici ; le POURQUOI des 80
    //    (les bêtes, le bouclier) reste pour Q15.
    intro:[
      "Sorn n'a pas dormi. Ça se voit à sa façon de tenir sa tasse à deux mains.",
      "« Un appareil de réserve, c'était dans les procédures. Une navette qu'on laisse à quai au cas où. » Il pose côte à côte le carnet que tu as rapporté du poste enseveli et un autre, aux pages gondolées, passé de main en main depuis trois siècles — celui de sa famille. « C'est écrit dans les deux, en marge. Le mien, je l'ai lu à quinze ans. J'ai jamais cherché. »",
      "Il repose la tasse. « Le quai est sous l'anneau. C'est pour ça qu'ils le gardent, tu comprends ? Ils gardent pas un secret. Ils gardent une zone d'embarquement, parce que personne a jamais déclaré l'évacuation terminée. »",
      "« Et tu sais ce que ça veut dire, pour nous ? » Il fixe un point au-dessus de ton épaule. « Personnel non évacué. C'est nous. Les petits-enfants des quatre-vingts. Sur leurs registres, on est toujours des employés en retard. »",
      "« Toi tu viens de clôturer la rotation. Donc y a une place d'équipage qui s'est ouverte. » Il te regarde. « Va la prendre. »"
    ],
    etapes:[

      /* ---- 1. Le quai scellé — PIRATAGE (ratable) ---- */
      { indice:"Reprends les couloirs de service du hall. Ça descend, ça passe sous l'anneau. T'entres pas dedans, tu passes dessous — nuance.",
        cible:{ x:572, y:1062, r:80 }, leurres:[ {x:1450,y:800,r:80}, {x:1900,y:1200,r:80}, {x:1000,y:180,r:80} ],
        image:"images/quetes/q5/1.png",
        arrivee:[
          "Le couloir descend longtemps. Puis il débouche sur un volume immense, éclairé par des veilleuses qui n'ont jamais cessé de fonctionner : un quai d'embarquement, sous des centaines de tonnes de structure.",
          "Le sas terminal est scellé par une procédure toujours active. « Cherche le canal de maintenance, pas la porte », dit Sorn. « Ils laissaient toujours une voie de service. » Puis, comme s'il se surprenait lui-même : « …Je le sais, c'est tout. »"
        ],
        defi:{ type:"piratage",
          texte:["Le sas refuse l'accès. Un canal de maintenance reste ouvert, mal protégé — il n'a jamais servi."],
          reussite:[
            "Le sas s'ouvre sur le quai. Elle est là, posée sur ses béquilles, bâchée, minuscule sous la voûte : la navette de réserve.",
            "Sorn ne dit rien pendant un long moment. Puis : « Elle est propre. L'entretien automatique a tenu trois cents ans. » Sa voix se casse à peine. « Ces machines-là aussi, elles ont fait leur boulot. »"
          ] } },

      /* ---- 2. Le dépôt de pièces — PAIEMENT ---- */
      { indice:"Y a un dépôt corporatif à l'étage au-dessus. Il facture encore. Prends de quoi payer, il négocie pas.",
        cible:{ x:585, y:1035, r:80 }, leurres:[ {x:1250,y:1100,r:80}, {x:1750,y:300,r:80}, {x:2050,y:900,r:80} ],
        image:"images/quetes/q5/2.png",
        arrivee:[
          "Le dépôt a survécu à tout, y compris à la fin du monde qui l'employait. Derrière une vitre blindée, des rechanges alignés au cordeau, et un terminal de facturation d'une politesse insupportable.",
          "La coursive qui y mène surplombe le quai. Tu y arrives au mauvais moment — ou au bon.",
          "En bas, le quai s'illumine d'une lumière ambrée sur toute sa longueur. Puis une seconde. Puis une troisième, et la cadence s'installe : celle que tu as reproduite sur les corolles, à la fleur près.",
          "APPEL D'EMBARQUEMENT — PERSONNEL NON ÉVACUÉ — PRÉSENTEZ-VOUS AU POINT DE RASSEMBLEMENT.",
          "Ils sont treize. Ils se rangent le long de la ligne jaune, à intervalles réguliers, et ils attendent. Personne ne vient. Ils attendent quand même, le temps qu'il faut, parce que c'est le temps prévu.",
          "Puis les lumières s'éteignent dans l'ordre inverse, et l'un d'eux fait un geste. Ils décrochent leurs casques.",
          "Il y a des visages dessous. Un homme âgé, deux très jeunes. L'un se frotte les yeux. Un autre dit quelque chose et deux épaules se secouent de rire — tu n'entends rien, la vitre est trop épaisse, mais on rit pareil partout.",
          "Dans ton oreillette, Sorn ne dit rien du tout. Pendant très longtemps.",
          "Puis : « …J'ai passé ma vie à dire que c'était des machines. »",
          "Encore un silence. Quand il reprend, c'est à peine un souffle. « Mon cousin, il y a vingt ans. La petite des Varn, l'hiver dernier. Tous ceux qu'ils ont pris chez nous, on disait qu'ils les avaient enlevés. » Il avale sa salive. « Ils les ont pas enlevés. Ils les ont embarqués. Pour eux, c'est un retour à la maison. »",
          "L'entretien automatique de la navette a consommé ses stocks depuis des décennies. Il lui faut des joints, un régulateur, une cellule neuve.",
          "« Paie. » Sa voix est enrouée. « Le dépôt, lui, c'est bien une machine. Elles ont pas d'avis, elles ont un tarif. »"
        ],
        defi:{ type:"paiement", cout:800,
          texte:["Le terminal affiche la note. Elle est salée, et parfaitement indifférente à ta situation."],
          reussite:[
            "Le bras de service délivre les pièces une à une, avec des précautions dérisoires, et te souhaite une bonne rotation.",
            "Tu remontes les bras chargés. La navette, elle, n'a pas bougé d'un millimètre depuis trois cents ans."
          ] } },

      /* ---- 3. Le réveil — SÉQUENCE (ratable) ---- */
      { indice:"Retourne au quai et monte à bord. Elle va te demander de répéter sa séquence d'allumage — c'est sa façon de vérifier qu'elle a un équipage.",
        cible:{ x:572, y:1062, r:80 }, leurres:[ {x:1350,y:700,r:80}, {x:1850,y:1000,r:80}, {x:950,y:1300,r:80} ],
        image:"images/quetes/q5/3.png",
        arrivee:[
          "L'habitacle sent le plastique neuf et l'air recyclé mille fois. Les sièges n'ont jamais été occupés. Sur la console, un mot manuscrit, scotché puis oublié : « pour la dernière rotation ».",
          "Tu poses les pièces. La navette s'éveille, teste ses circuits un par un, puis affiche une séquence lumineuse et attend."
        ],
        /* ⚠ C'est la MÊME cadence que les corolles de Q3 et que l'appel vu à
           l'étape 2 : le joueur exécute de ses mains le geste que le Protocole
           répète dans le vide depuis trois siècles. Écho long de l'arc. */
        defi:{ type:"sequence", longueur:5, cadence:CADENCE_PERIMETRE,
          texte:["VÉRIFICATION D'ÉQUIPAGE. RÉPÉTEZ LA SÉQUENCE D'ALLUMAGE."],
          reussite:[
            "Tes doigts la connaissent avant toi. C'est la cadence des corolles, celle du quai, celle qu'ils battent en bas depuis trois cents ans — la navette et les fleurs et les hommes suivent tous la même horloge, et tu viens de la reproduire sans y penser.",
            "Les réacteurs de manœuvre s'amorcent dans un souffle grave qui fait vibrer tout le quai. Au-dessus, une trappe de plafond commence à s'écarter sur un morceau de ciel.",
            "« Elle marche. » Sorn a un rire bref, incrédule. « Bon sang, elle marche. »"
          ] } },

      /* ---- 4. Le rôle d'équipage — CHOIX (narratif + Cercles) ---- */
      /* ⚠ v0.91 — ce choix portait sur un CAP (autre station / astéroïdes /
         orbite de l'anneau). Il était démenti dans la minute : le premier vol
         dépose toujours le joueur à la base. Ce n'est pas le choix qu'il fallait
         retirer mais la PROMESSE — la navette n'a qu'une destination enregistrée
         depuis trois siècles, et c'est Triptolème. Le joueur remplit donc un MOTIF
         DE ROTATION : une case de formulaire, pour une administration morte.
         Le cap verrouillé s'affiche sous son nom AREPO (LORE.md §9) :
         ça explique mécaniquement l'atterrissage imposé et ça sème l'écart
         officiel/courant sans qu'aucun personnage ait à l'expliquer (règle R2). */
      { indice:"Reste à bord. Elle va te demander de justifier la rotation. Réfléchis avant de répondre — c'est le genre de question qu'on te pose une fois.",
        cible:{ x:572, y:1062, r:80 }, leurres:[ {x:1500,y:1250,r:80}, {x:2000,y:600,r:80}, {x:1100,y:250,r:80} ],
        image:"images/quetes/q5/4.png",
        arrivee:[
          "RÔLE D'ÉQUIPAGE — POSTE VACANT. INSCRIPTION ACCEPTÉE. La navette vient de t'enregistrer sans cérémonie, comme elle l'aurait fait il y a trois cents ans.",
          "CAP DE ROTATION — VERROUILLÉ. DESTINATION : RELAIS TRIPTOLÈME-1.",
          "Elle ne te demande pas où aller. Elle le sait depuis trois siècles, et ça n'a jamais changé. Ce qu'elle veut, c'est la case d'à côté.",
          "MOTIF DE ROTATION — SAISIE REQUISE.",
          "Derrière toi, Sorn s'est approché du sas. Tu l'entends poser la main sur le lecteur d'identité."
        ],
        defi:{ type:"choix",
          texte:["Trois motifs s'affichent. Aucun n'est recommandé — la machine n'a pas d'avis là-dessus non plus. Personne ne lira jamais ta réponse."],
          options:[
            { texte:"RELÈVE TECHNIQUE. Une machine de trois cents ans qui marche encore : tu veux savoir comment elle est faite.",
              cercles:{ assembleurs:5 },
              journal:"Motif de rotation : relève technique." },
            { texte:"TRANSPORT DE FRET. Ce qui se ramasse là-haut vaut cher ici, et tu comptes bien le redescendre.",
              cercles:{ eclats:5 },
              journal:"Motif de rotation : transport de fret." },
            { texte:"RECONNAISSANCE. Voir l'anneau d'en haut, une bonne fois, et noter ce qu'il y a autour.",
              cercles:{ veilleurs:5 },
              journal:"Motif de rotation : reconnaissance." }
          ],
          reussite:[
            "MOTIF ENREGISTRÉ. ROTATION EN ATTENTE DE DÉPART. DESTINATION : RELAIS TRIPTOLÈME-1.",
            "Le nom ne te dit rien. Il est écrit là comme une évidence, dans la typographie soignée d'une entreprise qui classait des mondes.",
            "Derrière toi, le lecteur d'identité émet un bip bref. SORN, E. — IDENTITÉ RADIÉE. ACCÈS REFUSÉ. NE PAS RÉINTÉGRER.",
            "Ce n'est pas lui qu'on refuse. C'est un nom, sur un registre qu'aucun vivant n'a signé, tenu par une administration partie depuis trois siècles. La machine ne fait pas la différence. Elle n'a jamais eu à la faire.",
            "Sorn retire sa main sans un mot. Il hoche la tête, une fois, comme on valide un calcul dont on connaissait déjà le résultat.",
            "« Bon. » Il redescend la passerelle. « J'ai des relais à écouter, moi. » Il s'arrête sur la dernière marche, sans se retourner. « Si t'entends quelque chose, là-haut — n'importe quoi, en ancien — tu me le dis. Mon grand-père disait qu'un jour, il y aurait quelque chose à entendre. »",
            "Il ne se retourne pas. Sur la console, le mot manuscrit est toujours scotché là : « pour la dernière rotation ». Ce n'était pas la dernière.",
            "ÉTAT DE COQUE : DÉGRADÉ. STOCKS D'ENTRETIEN : ÉPUISÉS. AUTONOMIE DE SERVICE ESTIMÉE : 10 JOURS.",
            "Elle t'emmènera là-haut. Elle ne t'y gardera pas. D'ici là, il faudra t'en payer une vraie — ou apprendre à en construire une. J'ai ouî-dire qu'il y a un ferailleur dans une carcasse en haut. Tu devrais y aller pour réparer ton engin."
          ] } }
    ],
    /* ⚠ v0.91 — le permis seul obligeait à attendre qu'un Constructeur mette un
       vaisseau au marché. La Navette de réserve débloque le vol TOUT DE SUITE,
       et disparaît en vingt jours (dix avant la v3.09, K279) : le métier de Constructeur garde sa clientèle,
       et le joueur découvre l'orbite avant de devoir payer. */
    recompense:{ credits:800, xp:55, pa:1, objets:{ navette_reserve:1 }, flags:{ permisVaisseau:true, espace1:true } }
  },

  /* ===========================================================
     Q6 — LA CARCASSE (v0.97). Première quête de Triptolème.
     Donneuse : GALM, ferrailleuse qui vit dans la Carcasse (TR-217). Elle parle
     peu, ne demande pas d'où tu viens, ne dit pas d'où elle vient.
     Le joueur apprend : la maison a un NOM — AREPO (carré SATOR gravé).
     Fil de Sorn : une révision de relais signée SORN, E., datée d'AVANT le
     scellement — l'aïeul montait en orbite pour son service (LORE.md §11).
     Sorn répond par radio : ses relais portent jusqu'ici (c'est leur métier).
     ⚠ Toutes les étapes sont en ORBITE : `cible:{ lieu:"epave" }` (moteur v0.97).
       Leurres : d'autres lieux du secteur. `lieuPrise:"carcasse"` : la quête se
       prend chez Galm, pas au comptoir d'une cité.
     ⚠ Pas de PA en récompense (décision du 21/09 : on en gagne trop).
     =========================================================== */
  {
    id:"q6",
    nom:"La Carcasse",
    donneur:"Galm",
    donneurLieu:"La Carcasse",
    lieuPrise:"carcasse",
    intro:[
      "Une femme sort de sous une plaque de coque, sur le dos, un chalumeau éteint à la main et des lunettes de soudeur relevées sur le front. Elle te détaille de la tête aux bottes, puis ta coque, plus longtemps.",
      "« Choc de sortie d'atmosphère. Trois plaques, un rivet sauté. » Elle se relève sans te tendre la main. « Galm. Je rafistole. Je découpe. Je revends. Je pose pas de questions, et j'aime pas qu'on m'en pose. »",
      "Elle désigne du pouce le fond de la Carcasse, là où la coque se referme sur elle-même comme un poing. « Y a un compartiment, là-derrière. Scellé. Trois siècles que personne l'a ouvert, et moi, seule, je peux pas étayer la cloison et couper en même temps. »",
      "« Tu m'apportes de quoi étayer et de quoi alimenter le chalumeau. Tu tiens la cloison pendant que je coupe. Ce qu'il y a derrière, on partage. » Elle rabat ses lunettes. « Et si c'est vide, je t'aurai quand même fait perdre ta journée. Ça arrive. »"
    ],
    etapes:[

      /* ---- 1. La cloison — LIVRAISON (non ratable) ---- */
      { indice:"Reviens à la Carcasse avec deux lingots de cendrite pour les étais et de la Voltane pour le chalumeau. Ça se trouve en bas, sur Silène.",
        cible:{ lieu:"epave" }, leurres:[ { lieu:"base" }, { lieu:"asteroides" }, { lieu:"antenne" } ],
        image:"images/quetes/q6/1.png",
        arrivee:[
          "Galm a déjà dégagé l'accès. Au bout d'une coursive où l'on avance courbé, une cloison noire, sans poignée, sans soudure visible, barre le passage. Au toucher, elle est tiède — comme si quelque chose, derrière, tournait encore.",
          "« Tu vois ? Même pas un joint. Ils faisaient du beau travail, les anciens. » Elle frappe du plat de la main. « Ça sonne creux. Allez, pose ce que t'as apporté. »"
        ],
        defi:{ type:"livraison",
          objets:{ fab_lingot_de_cendrite:2, voltane:3 },
          texte:["Deux lingots de cendrite pour étayer la cloison, trois fragments de Voltane pour la cellule du chalumeau."],
          reussite:[
            "Vous calez les étais à deux. Galm branche la Voltane, règle la flamme au bleu, et attaque la cloison en silence. Il faut une heure pour y ouvrir un trou d'homme. L'air qui en sort sent le métal froid et la poussière très ancienne.",
            "Galm passe la tête la première, et ne bouge plus. Puis, d'une voix qui a perdu un peu de son aplomb : « …Viens voir. »"
          ] } },

      /* ---- 2. Le carré — ÉNIGME (essais illimités) ---- */
      { indice:"Dans le compartiment de la Carcasse. Galm t'attend devant la plaque.",
        cible:{ lieu:"epave" }, leurres:[ { lieu:"base" }, { lieu:"asteroides" }, { lieu:"antenne" } ],
        image:"images/quetes/q6/2.png",
        arrivee:[
          "Le compartiment est un local technique, pas plus grand qu'une cabine. Tout y est rangé, sanglé, étiqueté. Et au mur, face à l'entrée, une plaque de métal gris qui n'a pas pris une trace de rouille en trois siècles.",
          "Dessus, gravées profond, vingt-cinq lettres en carré. Cinq lignes de cinq. La quatrième a été rongée par une fuite de liquide de refroidissement : il n'en reste qu'une traînée brillante.",
          "S A T O R · A R E P O · T E N E T · █ █ █ █ █ · R O T A S",
          "« C'est pas de l'ancien, ça », dit Galm. « C'est des lettres. Mais ça veut rien dire. » Elle penche la tête. « Sauf que ça se lit pareil dans tous les sens. Regarde la première et la dernière. »"
        ],
        defi:{ type:"enigme",
          texte:"Le carré se lit de gauche à droite, de droite à gauche, de haut en bas, de bas en haut. La dernière ligne est la première à l'envers.",
          question:"« Quelle était la quatrième ligne ? » — cinq lettres.",
          reponses:["opera","o p e r a","o.p.e.r.a"],
          indice:"La dernière ligne est la première, lue à l'envers. La quatrième est donc la deuxième, lue à l'envers.",
          reussite:[
            "O P E R A. La ligne se referme, et le carré avec elle : le même mot vers l'avant, vers l'arrière, vers le haut, vers le bas. Un objet parfait, qui ne dit rien d'autre que sa propre perfection.",
            "Galm passe le pouce sur la deuxième ligne. « AREPO… » Elle fronce les sourcils, sort un boulon de sa poche, le fait tourner à la lumière. Sur la tête, en tout petit, à peine lisible : AREPO. « Je croyais que c'était une marque de boulons. J'en ai des caisses. C'est gravé sur tout ce que je découpe ici. Tout. »",
            "Elle regarde la plaque, puis la Carcasse autour d'elle, comme si elle la voyait pour la première fois. « C'est pas une marque de boulons. C'est une marque d'appartenance. »",
            "Sous le carré, une ligne plus petite, en ancien. Tu ne la lis pas. Mais un mot revient deux fois, que Sorn t'a appris à reconnaître : SATOR. Et le long de la paroi du fond, derrière des panneaux sanglés, un faisceau de câbles part vers une jonction de relais."
          ] } },

      /* ---- 3. La jonction — ATTENTE (non ratable) : Sorn déchiffre ---- */
      { indice:"Au fond du compartiment de la Carcasse, la jonction de relais. Appelle Sorn — ses relais portent jusqu'ici, c'est leur métier.",
        cible:{ lieu:"epave" }, leurres:[ { lieu:"base" }, { lieu:"asteroides" }, { lieu:"antenne" } ],
        image:"images/quetes/q6/3.png",
        arrivee:[
          "La jonction est vieille, et elle a été réparée. Pas remplacée : réparée, à la main. Un manchon de fil de cuivre serré en torsade, trois tours, puis un nœud plat, puis trois tours dans l'autre sens. Une étiquette de service est fixée dessus, couverte de l'ancien language.",
          "Tu appelles Sorn. Grésillement, long. Puis sa voix, lointaine, comme au fond d'un puits : « …Gamin ? T'es où, là ? T'as une voix de boîte de conserve. »",
          "Tu lui décris le manchon. Trois tours, le nœud, trois tours à l'envers.",
          "Le silence dure si longtemps que tu crois la liaison coupée. Puis : « Lis-moi l'étiquette. Lettre par lettre. Je te la traduis. Ça va me prendre un moment, c'est de l'ancien de service, plein d'abréviations. Va faire un tour, je te rappelle. »"
        ],
        defi:{ type:"attente", duree:2*3600*1000,
          texte:["Tu épelles l'étiquette, signe après signe, pendant que Sorn note à l'autre bout. Il te fait répéter, recommencer, vérifier. Tu peux t'éloigner et revenir : il rappellera."],
          reussite:[
            "« Bon. » La voix de Sorn a changé de texture. « RÉVISION DE JONCTION — RELAIS ORBITAL — TECHNICIEN : SORN, E. » Il s'éclaircit la gorge. « Et la date, c'est un compte de jours de service. Deux cent douze jours avant la clôture du secteur. »",
            "« Deux cent douze jours avant. » Il répète. « Avant qu'il ferme la porte. Avant tout. Il était là-haut, gamin. Il montait faire son travail, comme un type normal, dans un vaisseau d'AREPO, et il réparait leurs jonctions. »",
            "« Ce nœud-là. » Tu l'entends respirer. « Trois tours, le plat, trois tours à l'envers. C'est notre marque. Mon père la faisait. Moi aussi. Je l'ai apprise avant de savoir lacer mes bottes. Personne m'a jamais dit qu'elle venait de lui. »",
            "Galm, qui a tout écouté appuyée contre la paroi, ne dit rien. Puis elle décroche une lampe et la pose près de la jonction, pour qu'elle ne soit plus dans le noir."
          ] } },

      /* ---- 4. La plaque — CHOIX (Cercles) ---- */
      { indice:"Retourne dans le compartiment de la Carcasse. Galm veut savoir ce qu'on fait de la plaque.",
        cible:{ lieu:"epave" }, leurres:[ { lieu:"base" }, { lieu:"asteroides" }, { lieu:"antenne" } ],
        image:"images/quetes/q6/4.png",
        arrivee:[
          "Galm a décroché la plaque du mur. Elle la tient à deux mains, et pour la première fois elle a l'air de ne pas savoir quoi faire d'un morceau de métal.",
          "« On avait dit : on partage. » Elle te la tend. « Moi j'en sais rien. Ça vaut de l'argent, ça, là-haut comme en bas — un métal qui rouille pas en trois siècles, les collectionneurs du Perchoir se battraient pour. Mais c'est toi qui décides. »"
        ],
        defi:{ type:"choix",
          texte:["La plaque est froide et lourde. Personne ne saura jamais ce que tu en as fait — sauf Galm, qui ne le dira à personne."],
          options:[
            { texte:"La laisser à Galm. Qu'elle la vende : c'est son métier, et le métal ne sert à rien accroché à un mur.",
              cercles:{ eclats:5 },
              journal:"Tu as laissé la plaque à Galm. Quelqu'un, au Perchoir, l'accrochera au-dessus d'un comptoir sans savoir ce qu'elle dit." },
            { texte:"La démonter, pour comprendre comment un métal tient trois siècles sans rouiller.",
              cercles:{ assembleurs:5 },
              journal:"Tu as démonté la plaque avec Galm. Sous la gravure, un alliage que personne ici ne sait refaire." },
            { texte:"La remettre en place, et relever chaque lettre dans ton carnet. Elle est à sa place ici.",
              cercles:{ veilleurs:5 },
              journal:"Tu as remis la plaque à son mur et recopié le carré, lettre par lettre. Il est dans ton carnet, maintenant." }
          ],
          reussite:[
            "Galm hoche la tête, une seule fois, sans commenter. Elle rallume son chalumeau.",
            "« AREPO. » Elle essaie le mot, comme on essaie une pièce qui ne s'emboîte pas encore. « Ça sonne comme quelque chose qui existe toujours, tu trouves pas ? Les choses mortes, ça sonne pas comme ça. »",
            "Dans ton oreillette, Sorn n'a plus rien dit depuis un moment. Puis, juste avant de couper : « Il y a d'autres jonctions, là-haut. Au Muet, forcément. S'il est monté ici, il est monté là-bas aussi. »",
            "« Reviens quand tu veux », dit Galm sans se retourner. « J'ai toujours quelque chose à découper. »"
          ] } }
    ],
    recompense:{ credits:900, xp:70, flags:{} }
  },

  /* ===========================================================
     Q7 — LE MUET (v0.97). Relais Triptolème-2.
     Donneur : SORN, par radio (la quête se prend à La Carcasse, chez Galm).
     Le joueur apprend : le réseau relie sol et espace ; la RÉPONSE d'AREPO à la
     question des réfractaires est restée coincée ici, EN BOUILLIE ; le parasite
     qui l'a mangée bat au rythme de la silène.
     Fil de Sorn : l'ENREGISTREUR DE TRAFIC que Sorn, E. a branché pendant son
     service (le croquis « écouter ici » du carnet de Q2) — « qui écoute entend ».
     La bouture s'ALLUME, pour la première fois hors de Silène (data.js).
     ⚠ Le texte de la réponse reste illisible ici : il ne survit que « … LE
       SECTEUR ». Reconstitution complète en Q14 (LORE.md §5, §11).
     ⚠ Pas de PA. Deux défis ratables (cadenas, séquence), pas plus.
     =========================================================== */
  {
    id:"q7",
    nom:"Le Muet",
    donneur:"Vieux Sorn",
    donneurImg:"images/quetes/vieux_sorn.png",
    donneurLieu:"par radio, depuis La Carcasse",
    lieuPrise:"carcasse",
    intro:[
      "Galm te tend son casque radio sans lever les yeux de son établi. « C'est pour toi. Le vieux. Il appelle depuis ce matin, il me rend dingue. »",
      "La voix de Sorn, lointaine, pleine de grésillements : « Gamin. Le carnet du poste enseveli — celui que tu m'as rapporté. Y a un croquis dans la marge, un relais, avec une flèche. \"Écouter ici.\" J'ai cru toute ma vie que c'était un relais de Silène. »",
      "« C'en est pas un. J'ai comparé avec la jonction de la Carcasse. Le même montage, la même antenne en parapluie. C'est le Muet. » Il le nomme comme on nomme un vieux voisin. « Le relais qui émet encore, là-haut, vers on sait pas quoi. Les équipages disent qu'il parle tout seul. »",
      "« Mon grand-père répétait une phrase. \"Qui écoute entend.\" Je croyais que c'était un proverbe. » Sa voix baisse. « Va voir ce qu'il y a d'accroché à ce relais. Moi je peux pas. Toi, si. »"
    ],
    etapes:[

      /* ---- 1. Le sas du relais — CADENAS (ratable, Sorn aide) ---- */
      { indice:"Le Muet — le Relais Triptolème-2, tout au nord du secteur. Il y a un sas de maintenance.",
        cible:{ lieu:"antenne" }, leurres:[ { lieu:"base" }, { lieu:"epave" }, { lieu:"asteroides" } ],
        image:"images/quetes/q7/1.png",
        arrivee:[
          "Le Muet est une tour d'antennes plantée sur rien, hérissée de paraboles tournées vers le vide. Il émet : tu le sens dans les dents, une vibration sourde qui fait trembler l'habitacle.",
          "Et dans ton sac, quelque chose s'allume. La bouture d'Adaya. La tige pâle, éteinte depuis que tu as quitté Silène, luit à travers le verre, d'une lueur laiteuse qui monte et retombe. Comme en bas.",
          "« Elle s'allume ? » La voix de Sorn a un raté. « Là-haut ? Adaya a dit qu'elle réagissait au signal. Alors y a du signal, ici. Le même qu'en bas. » Un silence. « Bon. Le sas. Il a un cadenas à glyphes, forcément. Même petit jeu que le poste, mais en plus retors : quatre glyphes, cette fois. »"
        ],
        defi:{ type:"cadenas", longueur:4, symboles:["▣","⌁","⚑","⊘"], essais:7,   /* v1.36e : plus dur que Q2 (était 3 logements, 8 essais) */
          texte:["Quatre logements, les quatre glyphes que tu connais maintenant — et un même glyphe peut revenir. Le sas te dira, à chaque tentative, combien sont bien placés."],
          reussite:[
            "Le sas s'ouvre sur une coursive circulaire qui entoure le mât central. Des baies de câbles, des voyants qui clignotent depuis trois siècles pour personne. Et au bout, fixé au mât par des colliers de cuivre torsadés — trois tours, le plat, trois tours à l'envers — un boîtier gris, pas plus gros qu'une caisse à outils.",
            "Une plaque, en ancien. Sorn la déchiffre d'une traite, cette fois : « ENREGISTREUR DE TRAFIC. POSE : SORN, E. » Sa voix se serre. « Il l'a branché lui-même. »"
          ] } },

      /* ---- 2. Le parasite — SÉQUENCE (ratable) : le rythme de la silène ---- */
      { indice:"Au Muet, devant l'enregistreur de trafic. Il faut filtrer le parasite avant de pouvoir écouter.",
        cible:{ lieu:"antenne" }, leurres:[ { lieu:"base" }, { lieu:"epave" }, { lieu:"asteroides" } ],
        image:"images/quetes/q7/2.png",
        arrivee:[
          "L'enregistreur fonctionne encore. Il a enregistré sans interruption pendant trois cents ans, en boucle, sur une bande qui s'efface à mesure qu'elle se réécrit. Mais quand tu branches ton casque, tu n'entends qu'une chose.",
          "Un battement. Régulier. Cinq impulsions, puis un silence, puis les cinq mêmes. Il recouvre tout, comme une pluie sur un toit de tôle.",
          "Tu le connais. Tes doigts le connaissent avant toi : les corolles de la ligne, les veilleuses du quai, la séquence d'allumage de la navette. La bouture, dans ton sac, pulse exactement au même tempo.",
          "« Le filtre », dit Sorn. « Y a un filtre de phase sur le côté. Si tu lui donnes le motif du parasite, il le retranche. Tu le connais, ce motif ? » Il n'attend pas la réponse. « Évidemment que tu le connais. »"
        ],
        defi:{ type:"sequence", longueur:5, cadence:CADENCE_PERIMETRE,
          allume:220, pas:360,   /* v1.36e : même motif qu'avant (normal), mais le parasite bat plus vite (défaut 380 / 620 ms) */
          texte:["LE FILTRE DE PHASE ATTEND LE MOTIF DU PARASITE. REPRODUISEZ-LE."],
          reussite:[
            "Le battement recule, se tasse, disparaît sous le seuil. Et derrière, comme quand on essuie une vitre, apparaît ce qu'il couvrait : des voix, des tonalités de service, des blocs de données. Trois siècles de trafic.",
            "« C'est ta fleur », dit Sorn, très bas. « Le parasite. C'est ta fleur qui bat la mesure, jusqu'ici. Adaya avait raison : elle compte pas les jours. Elle répète. » Il laisse passer un temps. « Rembobine. Tout au début. Je veux entendre ce qu'il a entendu. »"
          ] } },

      /* ---- 3. La bande — ATTENTE (non ratable) : l'enregistreur rembobine ---- */
      { indice:"Au Muet. Laisse l'enregistreur remonter la bande jusqu'au début.",
        cible:{ lieu:"antenne" }, leurres:[ { lieu:"base" }, { lieu:"epave" }, { lieu:"asteroides" } ],
        image:"images/quetes/q7/3.png",
        arrivee:[
          "La bande remonte. Lentement : l'enregistreur n'a jamais été fait pour revenir en arrière de trois cents ans. Les compteurs défilent à l'envers, et à chaque bloc de journal, une ligne s'affiche, en ancien.",
          "Sorn traduit à mesure, d'une voix de plus en plus basse. Il faudra du temps. Tu peux t'éloigner et revenir."
        ],
        defi:{ type:"attente", duree:150*60*1000,
          texte:["L'enregistreur rembobine trois siècles. Sorn traduit les entrées du journal au fur et à mesure."],
          reussite:[
            "INSTALLATION — SORN, E. — J-212. « Je laisse tourner. Qui écoute entend. »",
            "« Qui écoute entend », répète Sorn. « C'est pas un proverbe. C'est lui. C'est la première chose qu'il a écrite ici. »",
            "J-5 — PARASITE SUR TOUTE LA BANDE. SOURCE : SOL, SECTEUR MAAR-3. CAUSE INCONNUE.",
            "J-3 — DIRECTION → MAAR-3 : ORDRE D'ÉVACUATION. RASSEMBLER LE PERSONNEL AU QUAI. NE RIEN EMPORTER. NE RIEN ÉTEINDRE.",
            "J-1 — QUAI → DIRECTION : PERSONNEL RÉFRACTAIRE : 80. REFUS D'ÉVACUATION. INSTRUCTIONS DEMANDÉES.",
            "J-0 — DIRECTION → QUAI : RÉPONSE REÇUE AVEC ERREURS. Et, sous la ligne, ce que l'enregistreur a pu en garder :",
            "« PERSONNEL RÉFRACTAIRE : ██████ ; ██████ ; ██████ LE SECTEUR. »",
            "Trois mots mangés par le battement. Un seul survit, à la fin : le secteur. Quoi, le secteur ? Tenir le secteur, quitter le secteur, garder le secteur — la phrase ne le dit plus.",
            "« Ils ont demandé ce qu'on faisait des quatre-vingts », dit Sorn. « Et la réponse est arrivée en bouillie. Trois cents ans qu'ils attendent la fin d'une phrase. » Un long silence. « Et lui, il a tout entendu passer. Il savait que la réponse était cassée. C'est peut-être ça qu'il a compris, en trois jours. »",
            "Après J-0, plus aucune entrée manuelle. Seulement l'automate, qui note depuis trois siècles, à intervalle fixe, la même ligne : APPEL D'EMBARQUEMENT — PERSONNEL NON ÉVACUÉ. TRAFIC SANS RÉPONSE."
          ] } },

      /* ---- 4. L'enregistreur — CHOIX (Cercles) ---- */
      { indice:"Au Muet. Décide de ce que tu fais de l'enregistreur de Sorn, E.",
        cible:{ lieu:"antenne" }, leurres:[ { lieu:"base" }, { lieu:"epave" }, { lieu:"asteroides" } ],
        image:"images/quetes/q7/4.png",
        arrivee:[
          "L'enregistreur a repris sa place dans la boucle. Il a déjà recommencé à écrire par-dessus la bande : le battement, les appels du quai, le trafic sans réponse.",
          "« C'est à toi de voir », dit Sorn. « Moi, j'ai entendu ce que j'avais à entendre. »"
        ],
        defi:{ type:"choix",
          texte:["Le boîtier gris ronronne contre le mât, tenu par ses colliers de cuivre. Personne d'autre que toi ne l'a touché depuis trois siècles."],
          options:[
            { texte:"Recopier les fragments d'ancien, signe par signe, pour que Sorn puisse un jour traduire la phrase entière.",
              cercles:{ langues:5 },
              journal:"Tu as recopié les fragments de la réponse dans ton carnet. Sorn dit qu'il lui faudra du temps. Il a l'air d'en avoir envie, pour une fois." },
            { texte:"Le laisser tourner, tel qu'il l'a laissé. Qui écoute entend : quelqu'un d'autre en aura peut-être besoin.",
              cercles:{ racines:5 },
              journal:"Tu as laissé l'enregistreur tourner. Il écoute toujours, pour personne — ou pour quelqu'un." },
            { texte:"Emporter la cartouche d'enregistrement. Trois siècles de trafic d'AREPO, au Perchoir, ça vaut une fortune.",
              cercles:{ eclats:5 },
              journal:"Tu as détaché la cartouche. L'enregistreur s'est tu, pour la première fois en trois siècles." }
          ],
          reussite:[
            "Tu refermes le sas derrière toi. Dans ton sac, la bouture pulse encore un moment, puis s'éteint à mesure que tu t'éloignes du Muet.",
            "« Gamin. » La voix de Sorn, avant de couper. « \"Le secteur.\" Si ça voulait dire ce que je crois que ça veut dire… » Il ne finit pas. « Y a une planète, dans ton coin. Celle que les équipages appellent la Braise. On dit qu'elle a pas toujours été comme ça. »",
            "La liaison se coupe. Le Muet, derrière toi, continue d'émettre vers le vide."
          ] } }
    ],
    recompense:{ credits:1000, xp:80, flags:{} }
  },

  /* ===========================================================
     Q8 — LA DESCENTE (v0.98). La Braise (officiel : Souci), sous-carte.
     Donneuse : GALM (prise à La Carcasse). Six étapes : une en orbite, cinq au sol.
     Le joueur apprend : survivre en bas (O₂ ×1,5 depuis la v4.10, zone chaude, retour au vaisseau
     payant) — et la planète n'a pas toujours été morte : une carotte de sol
     montre de la VERDURE, puis UNE couche de cendre uniforme, partout à la même
     profondeur. Rien de naturel. (Q9 dira : stérilisée — « fermer le secteur ».)
     ⚠ La BOUTURE reste ÉTEINTE aux Solfatares, malgré le signal : ce qui émet
       ici est une machine, rien de vivant (décision du 21/09, LORE.md §10).
     ⚠ Trois nouveaux mini-jeux : traversee (2), triangulation (3), tuyauterie (4).
     ⚠ Pas de PA.
     =========================================================== */
  {
    id:"q8",
    nom:"La descente",
    donneur:"Galm",
    donneurLieu:"La Carcasse",
    lieuPrise:"carcasse",
    intro:[
      "Galm a étalé sur son établi une carte qui n'en est pas une : un relevé thermique de La Braise, jauni, découpé dans une vieille coque. Des taches rouges partout, et une seule zone bleue, minuscule, au milieu d'une plaine.",
      "« Y a une balise, là-dessous. Une balise d'AREPO — tu sais lire le mot, maintenant. » Elle tapote une tache au nord-est. « Elle émet depuis toujours. Les pilotes du Perchoir la captent en passant, et ils changent de cap. Personne descend sur la Braise. »",
      "« Pourquoi ? » Elle hausse les épaules. « Parce qu'il y a pas d'air. Parce que ça brûle. Parce que les rares qui y sont allés en sont revenus avec les bottes fondues et rien dans les poches. » Elle te regarde. « Et parce que personne s'est jamais demandé pourquoi une planète entière ressemble à une cendre qu'on aurait oubliée sur un feu. »",
      "« Ton vieux, à la radio, il a dit un truc. \"Le secteur.\" Il a pas fini sa phrase, mais moi j'ai compris qu'il voulait savoir ce qu'il y a en bas. » Elle roule le relevé. « Je t'équipe le vaisseau pour qu'il tienne au sol. Toi, tu descends. Et tu emportes de l'air — beaucoup. »"
    ],
    etapes:[

      /* ---- 1. Les patins — LIVRAISON (non ratable), en orbite ---- */
      { indice:"À La Carcasse : Galm doit isoler les patins de ton vaisseau avant la descente. Apporte deux lingots de cendrite et de la givrite, pour le froid.",
        cible:{ lieu:"epave" }, leurres:[ { lieu:"base" }, { lieu:"asteroides" }, { lieu:"antenne" } ],
        image:"images/quetes/q8/1.png",
        arrivee:[
          "Galm a déjà démonté une trappe sous ton vaisseau. Elle est couchée dessous, une lampe entre les dents, et elle parle sans l'enlever.",
          "« Tes patins, ils fondent en dix minutes, là-bas. Faut les doubler. Du lingot pour la structure, de la givrite pour isoler : ça garde le froid, ce truc, même au fond d'un four. » Elle recrache la lampe. « Et t'as pris des recharges d'O₂ ? Là-bas, chaque pas te coûte bien plus cher. Ton vaisseau, c'est le seul endroit où tu respires. »"
        ],
        defi:{ type:"livraison",
          objets:{ fab_lingot_de_cendrite:2, givrite:3 },
          texte:["Deux lingots de cendrite pour la structure, trois fragments de givrite pour l'isolant."],
          reussite:[
            "Galm soude, gaine, colle, en jurant à voix basse. Quand elle sort de sous la coque, elle a de la givrite jusque dans les cheveux.",
            "« Voilà. Tes patins tiendront. Toi, je garantis rien. » Elle essuie ses mains. « Descends. Pose-toi dans la plaine — c'est la tache bleue de mon relevé, le seul endroit plat. Et reviens à ton vaisseau avant d'être à sec. Là-bas, personne viendra te chercher. »"
          ] } },

      /* ---- 2. Les Failles — TRAVERSÉE (ratable) ---- */
      { indice:"Descends sur La Braise (en orbite, au-dessus de la planète : onglet « La Braise »). Puis rejoins Les Failles, au centre : c'est le seul chemin vers le nord.",
        cible:{ carte:"braise", lieu:"failles" }, leurres:[ { carte:"braise", lieu:"solfatares" }, { carte:"braise", lieu:"cuvette" }, { carte:"braise", lieu:"aiguilles" } ],
        image:"images/quetes/q8/2.png",
        arrivee:[
          "La croûte de lave refroidie s'étend devant toi, noire, crevassée, et sous chaque fissure une lueur orange respire lentement. Le sol craque sous tes bottes comme de la glace au printemps.",
          "Il n'y a pas de chemin. Il y a des plaques qui tiennent, et des plaques qui ne tiennent pas. De loin, elles se ressemblent toutes.",
          "Ta radio grésille — Galm, depuis l'orbite, la voix hachée : « …la chaleur, tu la sens au travers des semelles, non ? Les plaques solides sont plus froides. Ton détecteur te dira combien de points chauds touchent chaque plaque que t'as déjà franchie. Sers-t'en. »"
        ],
        defi:{ type:"traversee", colonnes:6, lignes:7, lave:13, plaques:3,
          texte:["Traverse la croûte jusqu'au bord nord. Chaque plaque franchie t'indique combien de plaques brûlantes la touchent."],
          reussite:[
            "Tu poses le pied sur la roche ferme, de l'autre côté, et tu t'aperçois que tu retenais ta respiration — ce qui, avec l'O₂ que tu as, n'est pas idiot.",
            "Derrière toi, la croûte se referme sur tes traces, comme si tu n'étais jamais passé. Devant, au nord-est, un panache jaune monte d'un cratère. Et dans ton casque, faible, régulier : un bip."
          ] } },

      /* ---- 3. Les Solfatares — TRIANGULATION (ratable) ---- */
      { indice:"Aux Solfatares, au nord-est : le signal de la balise vient de là. Relève-le en plusieurs points pour trouver où creuser.",
        cible:{ carte:"braise", x:2078, y:391, r:300 }, leurres:[ { carte:"braise", lieu:"aiguilles" }, { carte:"braise", lieu:"cuvette" } ],
        image:"images/quetes/q8/3.png",
        arrivee:[
          "Le cratère fume jaune. Des croûtes de soufre craquent sous tes pas, et l'air — s'il y en avait — piquerait les yeux. Le bip est là, partout à la fois, trop faible pour dire d'où il vient.",
          "Tu sors le bocal d'Adaya de ton sac. Au Muet, pour moins que ça, la tige s'était allumée. Ici, elle reste grise. Terne. Quoi qu'il y ait dans ce signal, rien là-dedans n'est vivant.",
          "« Ton détecteur a un mode relevé », grésille Galm. « Bouge, relève, bouge, relève. Plus c'est fort, plus t'es près. Et fais pas trop de tours : chaque pas te coûte de l'air. »"
        ],
        defi:{ type:"triangulation", minReleves:3, fouilles:3, precision:70,
          texte:["Quelque part sous le soufre, une balise émet. Relève sa force en plusieurs points des Solfatares, puis fouille là où elle est la plus forte."],
          reussite:[
            "Sous une croûte de soufre, ta pioche dégage un cylindre de métal gris, pas plus haut qu'un bras. Il émet toujours — et sur sa tête, gravée, une grille de lettres que tu reconnais au premier coup d'œil. Le carré. SATOR, AREPO, TENET.",
            "À côté, une plaque : SONDE DE SOL — SECTEUR SOUCI-2. Et une flèche, qui pointe vers le sud-ouest. « Souci », répète Galm dans la radio. « C'est comme ça qu'ils l'appelaient ? C'est une fleur, ça. On donne pas un nom de fleur à un four. »"
          ] } },

      /* ---- 4. La Cuvette — TUYAUTERIE (non ratable) ---- */
      { indice:"La sonde pointe vers La Cuvette, au sud-ouest. C'est loin : vérifie ton air avant de partir.",
        cible:{ carte:"braise", lieu:"cuvette" }, leurres:[ { carte:"braise", lieu:"aiguilles" }, { carte:"braise", lieu:"solfatares" }, { carte:"braise", lieu:"failles" } ],
        image:"images/quetes/q8/4.png",
        arrivee:[
          "La Cuvette est un cratère trop rond pour être tout à fait naturel. Au fond, à demi fondue, une borne d'AREPO penche comme un arbre mort. Son écran vit encore, mais il clignote en rouge : SURCHAUFFE — MÉMOIRE EN DANGER.",
          "Autour, un réseau de conduits de refroidissement éventrés, tordus par la chaleur. Le liquide est encore là, dans un réservoir enterré — il ne sait simplement plus par où passer.",
          "« Si tu remets le circuit en état, elle refroidira assez pour parler », dit Galm. « Sinon, elle va cuire ce qui lui reste de cervelle. »"
        ],
        defi:{ type:"tuyauterie", colonnes:5, lignes:5,
          texte:["Remets les tronçons de conduit dans le bon sens pour amener le liquide de refroidissement du réservoir jusqu'à la borne."],
          reussite:[
            "Le liquide file dans le circuit en sifflant. La borne se couvre de givre, par plaques, et son écran passe du rouge au vert pâle.",
            "MÉMOIRE STABILISÉE. RELEVÉ DE SOL DISPONIBLE — CAROTTE DE RÉFÉRENCE, SECTEUR SOUCI-2. Un tiroir s'ouvre au pied de la borne : une longue carotte de sol, découpée en tranches, sous verre."
          ] } },

      /* ---- 5. La carotte — ORDRE (ratable) ---- */
      { indice:"À La Cuvette, devant la borne : remets la carotte de sol dans l'ordre pour que la borne affiche son relevé.",
        cible:{ carte:"braise", lieu:"cuvette" }, leurres:[ { carte:"braise", lieu:"aiguilles" }, { carte:"braise", lieu:"solfatares" }, { carte:"braise", lieu:"failles" } ],
        image:"images/quetes/q8/5.png",
        arrivee:[
          "Les tranches de la carotte ont glissé dans leur étui, pêle-mêle. La borne demande qu'on les remette en place avant de lire : de la plus ancienne, tout au fond, à la plus récente, en surface.",
          "« C'est comme les couches d'un mur », dit Galm. « Ce qui est dessous est arrivé avant. Commence par la roche. »"
        ],
        defi:{ type:"ordre",
          texte:["Six tranches de sol. Remets-les de la plus profonde (la plus ancienne) à la plus haute (la plus récente)."],
          consigne:"Du fond de la carotte jusqu'à la surface.",
          elements:[
            "Roche mère : basalte nu, froid, sans rien dedans.",
            "Premier sol : un limon fin, posé sur la roche. Encore stérile.",
            "Terre noire, grasse, pleine de fibres : un sol qui vit.",
            "Racines serrées, pollen jaune-orange par millions, des graines entières.",
            "Une seule couche de cendre fine, grise, régulière — posée sur les racines d'un coup.",
            "Croûte vitrifiée : le sol d'aujourd'hui, noir et fondu."
          ],
          reussite:[
            "La borne valide. Sur l'écran, la carotte se redessine, et sous chaque couche une ligne de texte apparaît. SEMIS SOUCI : GERMINATION CONFORME. CROISSANCE CONFORME. FLORAISON : NON CONFORME — ÉCART DE COULEUR 3 %, HORS TOLÉRANCE.",
            "Puis, sous la couche de cendre : ESSAI CLOS. SECTEUR FERMÉ. Rien d'autre. Pas de cause, pas de date. Juste ça.",
            "La Braise était verte. Orange, plutôt : couverte de fleurs. Et puis une couche de cendre, une seule, partout à la même profondeur — pas une éruption, pas un incendie qui avance. Quelque chose qui est tombé sur toute la planète en même temps.",
            "« \"Secteur fermé\" », dit Galm, très bas, dans la radio. « C'est les mots de ton vieux, ça. \"Le secteur.\" » Un silence. « Remonte. J'aime pas savoir ça toute seule. »"
          ] } },

      /* ---- 6. Remonter — CHOIX (Cercles) ---- */
      { indice:"Retourne à ton vaisseau, à l'aire d'atterrissage. Avant de décoller, décide de ce que tu remontes.",
        cible:{ carte:"braise", lieu:"atterrissage" }, leurres:[ { carte:"braise", lieu:"aiguilles" }, { carte:"braise", lieu:"solfatares" }, { carte:"braise", lieu:"cuvette" } ],
        image:"images/quetes/q8/6.png",
        arrivee:[
          "Ton vaisseau est là où tu l'as laissé, couvert d'une fine pellicule de cendre. Dans le sas, avant de refermer, tu vides tes poches sur le banc.",
          "Tu as ramené de la Cuvette plus que tu ne peux en garder. Il faut choisir."
        ],
        defi:{ type:"choix",
          texte:["La cendre de La Braise colle à tout. Ce que tu remontes, tu l'auras sous les yeux longtemps."],
          options:[
            { texte:"Les graines calcinées de la couche de racines. Pour Adaya : elle saura dire ce que c'était.",
              cercles:{ racines:5 },
              journal:"Tu as gardé une poignée de graines noires, intactes sous la cendre. Adaya voudra les voir." },
            { texte:"Le module de mémoire de la borne. Démonté, il dira peut-être comment AREPO « ferme » un secteur.",
              cercles:{ assembleurs:5 },
              journal:"Tu as démonté le module de mémoire de la borne. Il est lourd, et il est tiède." },
            { texte:"Rien. Seulement noter la profondeur de la couche de cendre, et le texte de la borne, mot pour mot.",
              cercles:{ veilleurs:5 },
              journal:"Tu as tout noté et rien pris. ESSAI CLOS. SECTEUR FERMÉ. C'est dans ton carnet." }
          ],
          reussite:[
            "Le sas se referme. Tu retires ton casque, et l'air du bord a le goût du métal chaud — le meilleur air du monde.",
            "Galm, dans la radio, quand tu décolles : « Ton vieux Sorn, il faudra lui dire. Pour la couche de cendre. » La radio crachote. « Moi je lui dirai pas. C'est pas à moi de lui apprendre ce que \"fermer\" veut dire. »"
          ] } }
    ],
    recompense:{ credits:1100, xp:90, pa:1, flags:{} }   // v1.01 : PA (1re descente)
  },

  /* ===========================================================
     Q9 — CE QUE VEUT DIRE FERMER (v0.98). La Braise, Champ d'aiguilles.
     Donneur : SORN, par radio (prise à La Carcasse) — Galm a refusé de lui dire
     (fin de Q8) : c'est au joueur.
     Le joueur apprend : c'est AREPO qui brûle, DÉLIBÉRÉMENT, par procédure :
     personnel embarqué → confirmation → fermeture. Le mot mangé au Muet (Q7,
     « ██ LE SECTEUR ») était FERMER. Silène aurait fini ainsi — la confirmation
     n'est jamais arrivée chez nous.
     ⚠ NE PAS dire pourquoi elle n'est pas arrivée (la silène, Q14-Q15), ni
       pourquoi les 80 ont refusé (les bêtes, Q15). Sorn s'arrête à « si ».
     ⚠ Mini-jeux : labyrinthe (1), piratage (2), attente (3), glyphes (4),
       énigme (5), choix (6). Pas de PA.
     =========================================================== */
  {
    id:"q9",
    nom:"Ce que veut dire fermer",
    donneur:"Vieux Sorn",
    donneurImg:"images/quetes/vieux_sorn.png",
    donneurLieu:"par radio, depuis La Carcasse",
    lieuPrise:"carcasse",
    intro:[
      "Galm te tend son casque sans un mot, et s'en va trier des boulons à l'autre bout de l'atelier. Elle a décidé de ne pas entendre.",
      "Tu racontes à Sorn. La carotte, la terre noire, le pollen, et la couche de cendre, une seule, partout à la même profondeur. « ESSAI CLOS. SECTEUR FERMÉ. » Il ne t'interrompt pas une fois.",
      "Quand tu as fini, il reste si longtemps silencieux que tu vérifies la liaison. Puis : « \"Le secteur\". Au Muet, il manquait des mots devant. » Sa voix est plate, alors qu'il lit la ligne de son aïeul. « Je veux savoir lequel. »",
      "« La borne de ta Cuvette, elle a parlé d'une station, non ? Dans les aiguilles, au nord-ouest. Une station qui ferme. » Sa voix baisse d'un cran. « Va voir comment on ferme une planète, gamin. Moi je peux pas. Et je crois que j'ai besoin de le savoir avant de dormir encore une nuit sur Silène. »"
    ],
    etapes:[

      /* ---- 1. Le Champ d'aiguilles — LABYRINTHE (non ratable) ---- */
      { indice:"Sur La Braise, le Champ d'aiguilles, au nord-ouest. La station est quelque part au milieu. Prends de l'air : c'est loin du vaisseau.",
        cible:{ carte:"braise", lieu:"aiguilles" }, leurres:[ { carte:"braise", lieu:"solfatares" }, { carte:"braise", lieu:"cuvette" }, { carte:"braise", lieu:"failles" } ],
        image:"images/quetes/q9/1.png",
        arrivee:[
          "Les aiguilles d'obsidienne montent deux fois plus haut que ton vaisseau, serrées comme les dents d'un peigne. Entre elles, des couloirs de cendre qui tournent, se referment, repartent. La fumée des Solfatares a dérivé jusqu'ici : tu ne vois pas à dix mètres.",
          "Ta radio crache, puis se tait, puis crache encore. L'obsidienne mange le signal. « …pas le temps de… tourner en rond… » dit Sorn, par morceaux. Tu vas devoir te repérer seul."
        ],
        defi:{ type:"labyrinthe", colonnes:7, lignes:8,
          texte:["Traverse le Champ d'aiguilles jusqu'à la station. Tu ne vois que ce que tu as déjà approché."],
          reussite:[
            "Les aiguilles s'écartent d'un coup sur une clairière de cendre, parfaitement ronde. Au centre, un bâtiment bas, sans fenêtre, en métal gris qui n'a pas pris une trace de rouille. Sur la porte, gravé : le carré. Et en dessous, une plaque.",
            "STATION DE FERMETURE — SECTEUR SOUCI. La radio revient, assez pour que tu entendes Sorn respirer."
          ] } },

      /* ---- 2. La porte — PIRATAGE (ratable) ---- */
      { indice:"Au Champ d'aiguilles, devant la station de fermeture. Le lecteur de la porte est à moitié mort.",
        cible:{ carte:"braise", lieu:"aiguilles" }, leurres:[ { carte:"braise", lieu:"solfatares" }, { carte:"braise", lieu:"cuvette" }, { carte:"braise", lieu:"failles" } ],
        image:"images/quetes/q9/2.png",
        arrivee:[
          "La porte est scellée, mais elle n'a pas oublié qu'elle était une porte : son lecteur clignote, capricieux, comme un vieux qui cherche ses mots.",
          "« Un lecteur de service », dit Sorn. « Ils laissaient toujours une voie de maintenance. Tu te souviens, au quai ? Pareil. Le signal passe et repasse : attrape-le au bon moment. »"
        ],
        defi:{ type:"piratage", manches:4, vitesse:1800,
          texte:["Le lecteur de la porte a un canal de maintenance, mal protégé. Il faut le saisir quatre fois de suite."],
          reussite:[
            "La porte s'efface dans le mur sans un bruit. L'intérieur est propre. Pas une cendre. Pas une trace de chaleur. On a brûlé une planète entière autour de cette pièce, et elle n'a pas pris un degré.",
            "Une salle de contrôle. Un pupitre. Un journal de bord, allumé depuis trois siècles, qui attend quelqu'un pour le lire."
          ] } },

      /* ---- 3. Le journal — ATTENTE (non ratable) : Sorn traduit ---- */
      { indice:"Dans la station de fermeture du Champ d'aiguilles. Lis le journal à Sorn : il traduit.",
        cible:{ carte:"braise", lieu:"aiguilles" }, leurres:[ { carte:"braise", lieu:"solfatares" }, { carte:"braise", lieu:"cuvette" }, { carte:"braise", lieu:"failles" } ],
        image:"images/quetes/q9/3.png",
        arrivee:[
          "Le journal est en ancien, en lignes courtes, datées en jours de service. Tu les épelles une par une. Sorn traduit, et à chaque ligne sa voix baisse un peu.",
          "Ça prend du temps. Tu peux t'éloigner et revenir : le journal ne va nulle part."
        ],
        defi:{ type:"attente", duree:3*3600*1000,
          texte:["Tu lis le journal de la station, ligne après ligne. Sorn traduit."],
          reussite:[
            "J-40 — ESSAI SOUCI : FLORAISON NON CONFORME. RECOMMANDATION : FERMETURE.",
            "J-38 — DIRECTION → SOUCI : ORDRE D'ÉVACUATION. RASSEMBLER LE PERSONNEL AU QUAI. NE RIEN EMPORTER.",
            "J-2 — QUAI → DIRECTION : PERSONNEL EMBARQUÉ : 212 SUR 212. DEMANDE DE CONFIRMATION.",
            "J-1 — DIRECTION → QUAI : CONFIRMATION REÇUE. VAISSEAU EN APPROCHE.",
            "J-0 — DÉPART DU DERNIER VAISSEAU. STATION ARMÉE.",
            "J-0 + 6 H — FERMETURE EXÉCUTÉE. DURÉE : 41 MIN. SURFACE TRAITÉE : 100 %.",
            "« Quarante et une minutes », dit Sorn. « Deux cent douze personnes montent dans un vaisseau, le vaisseau s'en va, et six heures après, quarante et une minutes, et plus rien. » Il ne crie pas. C'est pire.",
            "« J-38, l'ordre d'évacuation. J-2, tout le monde embarqué. J-1, confirmation. » Tu l'entends tourner des pages — le carnet de famille, sûrement. « Chez nous aussi, y a eu l'ordre d'évacuation. Chez nous aussi, ils ont demandé la confirmation. Et chez nous, la réponse est arrivée en bouillie. »",
            "« Plus bas, sur le pupitre, y a un schéma. Des pictogrammes. Montre-les-moi. »"
          ] } },

      /* ---- 4. Le schéma — GLYPHES (ratable) ---- */
      { indice:"Dans la station de fermeture : le schéma de la procédure, en pictogrammes. Rends à chacun son sens.",
        cible:{ carte:"braise", lieu:"aiguilles" }, leurres:[ { carte:"braise", lieu:"solfatares" }, { carte:"braise", lieu:"cuvette" }, { carte:"braise", lieu:"failles" } ],
        image:"images/quetes/q9/4.png",
        arrivee:[
          "Sur le pupitre, gravé sous verre, un schéma : une suite de pictogrammes reliés par des flèches, comme une recette. Six étapes. À côté de chacune, un mot en ancien.",
          "« Je connais certains mots », dit Sorn. « Pas tous. Aide-moi à les mettre en face des images. »"
        ],
        defi:{ type:"glyphes",
          texte:["Six pictogrammes, six mots de l'ancien. Rends à chacun son sens pour lire la procédure."],
          consigne:"Associe chaque pictogramme à sa signification.",
          paires:[
            /* v1.28 — chaque étape contient au moins un son appris en Q4 :
               ATION (×3 avec le leurre « Irrigation »), POINT et MENT, DÉ,
               Alimentation entier, PÉRI·MÈTRE. Évacuation / Confirmation ne se
               distinguent que par leur picto (▲ alerte, ✓ coche — la coche
               FINE : ✔ s'affiche en emoji couleur sur mobile). */
            { picto:"▲", glyphe:"ΨΠΩ", sons:["EVA","CU","ATION"],                       sens:"Évacuation" },
            { picto:"▦", glyphe:"ΨΞΘΠ", sons:["POINT","EM","BARQUE","MENT"],            sens:"Point d'embarquement" },
            { picto:"✓", glyphe:"ΩΦΩ", sons:["CON","FIRM","ATION"],                     sens:"Confirmation" },
            { picto:"◑", glyphe:"ΔΔ", sons:["DE","LAI"],                                sens:"Délai" },   /* ⚠ pas ◷ : en Q4, ◷ = « Départ programmé » */
            { picto:"⌁", glyphe:"ΘΠΩ", sons:["ALI","MENT","ATION"],                     sens:"Alimentation" },
            { picto:"✕", glyphe:"ΞΣΘΛΞ", sons:["FER","ME","TURE","PERI","METRE"],        sens:"Fermeture du périmètre" }
          ],
          distracteurs:["Irrigation","Récolte","Quarantaine"],
          reussite:[
            "La procédure se lit d'un trait, maintenant : ÉVACUATION → POINT D'EMBARQUEMENT → CONFIRMATION → DÉLAI → ALIMENTATION → FERMETURE DU PÉRIMÈTRE.",
            "« Pas de fermeture sans confirmation », dit Sorn, lentement, comme on lit une règle au tableau. « Et pas de confirmation sans l'embarquement. » Il répète la dernière flèche pour lui-même. « Fermeture. »",
            "Sous le schéma, une dernière ligne, en plus petit, qui ne s'est pas effacée : le texte exact de l'ordre final, celui que la station a reçu avant de s'armer. Il y manque un mot, rongé par une goutte de soudure. Mais toi, ce texte, tu l'as déjà lu. Au Muet."
          ] } },

      /* ---- 5. L'ordre — ÉNIGME (essais illimités) ---- */
      { indice:"Dans la station de fermeture : l'ordre final, sous le schéma. Il y manque un mot — celui qui manquait au Muet.",
        cible:{ carte:"braise", lieu:"aiguilles" }, leurres:[ { carte:"braise", lieu:"solfatares" }, { carte:"braise", lieu:"cuvette" }, { carte:"braise", lieu:"failles" } ],
        image:"images/quetes/q9/5.png",
        arrivee:[
          "PERSONNEL : EMBARQUÉ. CONFIRMATION : REÇUE. ██████ LE SECTEUR.",
          "Au Muet, la réponse de la direction se terminait pareil : « … LE SECTEUR ». Tu as maintenant, sous les yeux, la procédure entière, et le nom de la dernière étape."
        ],
        defi:{ type:"enigme",
          texte:"Le mot rongé est la dernière étape du schéma, à l'infinitif, comme un ordre.",
          question:"« Quel mot manque devant « le secteur » ? »",
          reponses:["fermer","fermer le secteur","ferme","fermez"],
          indice:"La dernière flèche du schéma. Écrite comme un ordre : « … le secteur ».",
          reussite:[
            "FERMER LE SECTEUR.",
            "Tu le dis à voix haute, dans le casque. Et à l'autre bout, très loin, sur Silène, tu entends quelque chose que tu n'avais jamais entendu : Sorn qui s'assoit.",
            "« Fermer. » Il le dit sans colère. « Pas quitter. Pas garder. Fermer. Comme ici. » Un long silence. « Ils ont demandé la confirmation, chez nous. Si elle était passée, si la réponse était arrivée entière… » Il ne finit pas. Il n'a pas besoin.",
            "« Silène aurait fini comme ta Braise. Les champs, les serres d'Adaya, la ligne, les gosses. Quarante et une minutes. » Puis, plus bas : « Et on vit dessus depuis trois cents ans sans savoir qu'on est en sursis. »"
          ] } },

      /* ---- 6. La station — CHOIX (Cercles) ---- */
      { indice:"Dans la station de fermeture. Avant de repartir, décide de ce que tu en fais.",
        cible:{ carte:"braise", lieu:"aiguilles" }, leurres:[ { carte:"braise", lieu:"solfatares" }, { carte:"braise", lieu:"cuvette" }, { carte:"braise", lieu:"failles" } ],
        image:"images/quetes/q9/6.png",
        arrivee:[
          "Le pupitre affiche toujours la même ligne, depuis trois siècles : STATUT — EN VEILLE. PRÊTE POUR LE PROCHAIN ORDRE.",
          "Prête. Pour le prochain ordre. Elle n'a plus rien à brûler ici, mais elle attend quand même. Comme le quai. Comme l'Huissier. Comme tout ce qu'AREPO a laissé derrière elle."
        ],
        defi:{ type:"choix",
          texte:["La station attend. Toi, tu as encore de l'air pour un moment. Ce que tu fais ici, personne ne le verra — sauf Sorn, qui écoute."],
          options:[
            { texte:"Recopier le journal et l'ordre, mot pour mot, en ancien, pour que Sorn les ait sous les yeux.",
              cercles:{ assembleurs:5 },
              journal:"Tu as recopié le journal de la station et l'ordre final. Sorn dit qu'il les lira à Adaya. Il a dit « à Adaya », sans s'en rendre compte." },
            { texte:"Arracher ce qui se revend — le pupitre, les câbles, le métal qui ne rouille pas. Qu'elle ne soit plus prête pour rien.",
              cercles:{ eclats:5 },
              journal:"Tu as dépouillé la station. Elle ne sera plus jamais prête pour quoi que ce soit." },
            { texte:"Ne toucher à rien, et graver sur la porte ce qui s'est passé ici, pour ceux qui viendront après.",
              cercles:{ veilleurs:5 },
              journal:"Tu as gravé sur la porte : « Ici, on a fermé une planète en fleurs. 41 minutes. » Quelqu'un le lira." }
          ],
          reussite:[
            "Tu ressors dans la cendre. Les aiguilles se referment derrière toi comme si la station n'avait jamais existé.",
            "« Gamin. » Sorn, avant de couper. « Un truc me tourne dans la tête. \"Pas de confirmation sans le personnel embarqué.\" » Il respire fort dans le micro. « Chez nous, il en manquait quatre-vingts, sur le manifeste. » Il ne dit pas la suite. Il ne la connaît pas encore. Toi non plus."
          ] } }
    ],
    recompense:{ credits:1200, xp:100, flags:{} }
  },

  /* ===========================================================
     Q10 — LES RELEVÉS DE NUIT (v0.98). Le Gravier (officiel : Jachère haute).
     Donneuse : GALM (prise à La Carcasse). Tout en ORBITE.
     Le joueur apprend : les sondes d'AREPO SURVEILLENT LES CULTURES depuis trois
     siècles et émettent vers un bureau qui ne répond plus. Vue d'en haut, la nuit,
     la ligne de silène n'est pas un périmètre : c'est un CHEMIN à DEUX BOUTS. Le
     bout ouest finit sous l'anneau ; le bout est finit sur une tache de lumière
     que personne n'a jamais vue d'en bas.
     ⚠ La sonde du Gravier est la SONDE ORTIE (nouvelle ; Bardane et Chardon
       dérivent ailleurs, LORE.md §9). Une machine, pour de vrai.
     ⚠ NE PAS dire ce qu'il y a au bout de l'est (les bêtes, Q15). Juste : de la
       lumière, qui bat comme la ligne.
     ⚠ Triangulation EN ORBITE : chaque relevé se fait après un vol (carburant,
       énergie, risque de sonde). Zone large autour du Gravier. Pas de PA.
     =========================================================== */
  {
    id:"q10",
    nom:"Les relevés de nuit",
    donneur:"Galm",
    donneurLieu:"La Carcasse",
    lieuPrise:"carcasse",
    intro:[
      "Galm te montre un morceau de métal tordu, pas plus grand qu'une main, gravé du carré. « Un mineur du Gravier me l'a vendu. Il l'a arraché à une carcasse, là-bas, coincée entre deux cailloux. » Elle le retourne. Sur l'autre face : SONDE ORTIE.",
      "« Une sonde. Comme celles qui dérivent partout dans le secteur et qui te tombent dessus quand tu voles. » Elle hausse les épaules. « Sauf que celle-là, elle bouge plus. Et d'après le mineur, elle bipe encore. »",
      "« Ton vieux dit que les machines d'AREPO notaient tout. » Elle pose le morceau de métal devant toi. « Une sonde, ça regarde en bas. Ça fait trois cents ans qu'elle regarde en bas. Va voir ce qu'elle a vu. »"
    ],
    etapes:[

      /* ---- 1. Le signal — TRIANGULATION en orbite (ratable) ---- */
      { indice:"Au Gravier, tout en bas à droite du secteur. La sonde bipe quelque part dans les cailloux : relève son signal en plusieurs points, puis fouille.",
        cible:{ carte:"espace", x:2113, y:1393, r:300 }, leurres:[ { lieu:"base" }, { lieu:"epave" }, { lieu:"antenne" } ],
        image:"images/quetes/q10/1.png",
        arrivee:[
          "Le Gravier tourne sur lui-même, lentement, comme il le fait depuis toujours : des roches grosses comme des collines qui se frôlent sans jamais se toucher tout à fait. Ou presque. Ta coque le sait.",
          "Le bip est là, faible, noyé dans le crépitement des cristaux. Galm, à la radio : « Il te faut plusieurs relevés. Et fais gaffe en te faufilant : chaque saut entre deux cailloux, c'est du carburant et de la tôle. »"
        ],
        defi:{ type:"triangulation", minReleves:3, fouilles:3, precision:80,
          texte:["La sonde est coincée quelque part dans le Gravier. Déplace-toi dans le champ de roches, relève la force du bip en plusieurs points, puis fouille là où il est le plus fort."],
          reussite:[
            "Entre deux roches qui l'ont prise en tenaille, une carcasse cylindrique, hérissée d'antennes brisées. Sur le flanc, sous une croûte de cristal de Nyx : le carré. SONDE ORTIE — RELEVÉ DES CULTURES — SECTEUR MAAR-3.",
            "MAAR-3. Silène. Elle regardait Silène. Et au moment où tes projecteurs l'éclairent, un de ses bras se déplie avec un gémissement de métal."
          ] } },

      /* ---- 2. Le bras de défense — COMBAT (contrôle de niveau) ---- */
      { indice:"Au Gravier, contre la carcasse de la sonde Ortie. Son bras de défense s'est réveillé.",
        cible:{ carte:"espace", x:2113, y:1393, r:300 }, leurres:[ { lieu:"base" }, { lieu:"epave" }, { lieu:"antenne" } ],
        image:"images/quetes/q10/2.png",
        arrivee:[
          "Le bras de défense de la sonde s'est mis en garde. Il n'a pas de visage, pas de voix, pas d'hésitation : une machine qui protège une machine. Pour une fois, c'en est vraiment une.",
          "PROTECTION DE L'ÉQUIPEMENT — INTRUSION DÉTECTÉE. Galm : « Celle-là, tu peux la casser sans remords. Elle a jamais été quelqu'un. »"
        ],
        defi:{ type:"combat",
          nom:"Bras de défense de la sonde Ortie",
          puissance:89,   // v3.97 (K407) : 40 → 89, sur le TOTAL des trois compétences (niveau 13, armé) ; ⚠ même valeur au serveur (_quete_epreuves)
          gain:3,
          xp:14,
          texte:["Le bras frappe à intervalles réguliers, comme un métronome. Il protégera la sonde tant qu'il lui restera du courant."],
          reussite:[
            "Le bras se tord, grince, et retombe contre la coque, inerte. Dans le silence, le bip de la sonde continue, imperturbable. Elle n'a pas remarqué qu'on l'avait défendue.",
            "Une trappe de maintenance, sur le flanc. Derrière, un lecteur, qui attend un code."
          ] } },

      /* ---- 3. Le code — MÉMOIRE (ratable) ---- */
      { indice:"Au Gravier, devant la trappe de la sonde Ortie. Son lecteur affiche un code de maintenance, un court instant.",
        cible:{ carte:"espace", x:2113, y:1393, r:300 }, leurres:[ { lieu:"base" }, { lieu:"epave" }, { lieu:"antenne" } ],
        image:"images/quetes/q10/3.png",
        arrivee:[
          "Le lecteur s'allume quand tu approches la main, affiche une ligne, et l'efface presque aussitôt, comme s'il regrettait. Un code de maintenance, pour le technicien de passage. Il y a trois siècles qu'il n'y a plus de technicien de passage.",
          "« Il va l'afficher une fois », dit Galm. « Retiens-le. Les machines d'AREPO répètent pas deux fois. »"
        ],
        defi:{ type:"memoire", duree:6000,
          info:["CODE DE MAINTENANCE", "ORT — 7 — 44 — SOUCHE"],
          texte:["Le lecteur affiche son code de maintenance, puis l'efface."],
          question:"« Quel était le dernier mot du code ? »",
          reponses:["souche","la souche"],
          reussite:[
            "« Souche », répète Galm. « Drôle de mot pour un code. » Tu ne dis rien. Tu penses au creux d'Adaya, aux tiges épaisses comme des bras, à la souche d'où tout semblait partir.",
            "La trappe s'ouvre. Derrière, la mémoire de la sonde, intacte, froide, pleine."
          ] } },

      /* ---- 4. La mémoire — ATTENTE (non ratable) ---- */
      { indice:"Au Gravier, branché à la mémoire de la sonde Ortie. Laisse les relevés se copier.",
        cible:{ carte:"espace", x:2113, y:1393, r:300 }, leurres:[ { lieu:"base" }, { lieu:"epave" }, { lieu:"antenne" } ],
        image:"images/quetes/q10/4.png",
        arrivee:[
          "Trois siècles de relevés. La sonde regardait Silène chaque nuit, à la même heure, et elle a tout gardé. La copie prend du temps. Tu peux t'éloigner et revenir.",
          "Sur l'écran de contrôle, pendant que la copie avance, défilent les en-têtes : RELEVÉ DES CULTURES — MAAR-3 — NUIT — ÉMIS VERS : BUREAU DES CULTURES, TRIPTOLÈME."
        ],
        defi:{ type:"attente", duree:210*60*1000,
          texte:["La mémoire de la sonde se copie dans ton vaisseau."],
          reussite:[
            "COPIE TERMINÉE. Et une dernière ligne, qui ne fait pas partie des relevés : BUREAU DES CULTURES — DERNIÈRE RÉPONSE REÇUE : IL Y A 109 573 NUITS. ÉMISSION MAINTENUE.",
            "Cent neuf mille nuits. Trois cents ans. La sonde envoie chaque nuit ce qu'elle voit à un bureau qui ne répond plus, et elle continue, parce que personne ne lui a dit d'arrêter.",
            "« Ouvre une nuit au hasard », dit Galm. « Je veux voir ce qu'elle regarde. »"
          ] } },

      /* ---- 5. Le relevé — ÉNIGME (essais illimités) ----
         ⚠ v0.98b — l'ancienne question (« combien de bouts ? ») était trop
         facile. On lit maintenant la TRAJECTOIRE d'une vague sur une nuit :
         elle part de l'anneau, file vers l'est à vitesse constante (40 km par
         10 min), touche le bout est… et REVIENT, plus faible. Le joueur doit
         extrapoler l'heure de son retour sous l'anneau. Réponse : 22 h 20.
         Ce que ça sème (sans le dire) : quelque chose, à l'est, RENVOIE la
         vague — la ligne relie deux émetteurs (LORE.md §4). */
      { indice:"Au Gravier, devant les relevés de la sonde Ortie. Regarde une nuit de Silène vue d'en haut.",
        cible:{ carte:"espace", x:2113, y:1393, r:300 }, leurres:[ { lieu:"base" }, { lieu:"epave" }, { lieu:"antenne" } ],
        image:"images/quetes/q10/5.png",
        arrivee:[
          "Silène, la nuit, vue de très haut. Le noir des plaines, les lueurs des cités, l'anneau violet. Et un fil de lumière pâle qui traverse le secteur, droit, sur cent soixante kilomètres : il plonge sous l'anneau à l'ouest, passe par un point plus brillant au milieu — le creux, la souche — et s'arrête net à l'est.",
          "D'en bas, Adaya l'appelle « l'ancien périmètre ». D'en haut, ça ne fait le tour de rien : c'est un chemin, avec deux bouts.",
          "La sonde a noté, cette nuit-là, où se trouvait le point le plus lumineux du fil, toutes les dix minutes. Distance comptée depuis l'anneau :",
          "21 h 00 — 0 km (sous l'anneau) · 21 h 10 — 40 km · 21 h 20 — 80 km (la souche) · 21 h 30 — 120 km · 21 h 40 — 160 km (le bout est)",
          "21 h 50 — 120 km, lueur plus faible · 22 h 00 — 80 km, plus faible encore. Puis la bande de la sonde saute : trois relevés manquent."
        ],
        defi:{ type:"enigme",
          texte:"La vague part de l'anneau, file vers l'est toujours à la même vitesse, touche le bout… et repart dans l'autre sens. La sonde a perdu la suite.",
          question:"« À quelle heure la vague revenue de l'est repasse-t-elle sous l'anneau ? »",
          reponses:["22h20","22 h 20","22:20","22h 20","22 h20","2220","22.20","22h20m","22 heures 20"],
          indice:"Elle avance de 40 km toutes les dix minutes. À 22 h 00, elle est à 80 km de l'anneau, en revenant.",
          reussite:[
            "22 h 20. Tu fais défiler les nuits suivantes pour vérifier : la sonde a parfois gardé le relevé manquant. 22 h 20, sous l'anneau, une lueur faible. Chaque nuit. Aller, retour, à la minute près.",
            "Une vague part de l'anneau — l'appel du quai, la cadence que tu connais. Elle court jusqu'au bout de l'est. Et de là-bas, quelque chose la renvoie. Plus faible, mais la renvoie. Comme quand on crie dans un puits et que le puits répond.",
            "« Un écho », dit Galm, qui a suivi ton doigt sur l'écran. « Ou une réponse. » Elle agrandit le bout est. La sonde n'a pas plus de détail : une tache pâle, dans un repli de terrain, qui s'allume quand la vague arrive. Rien d'autre.",
            "« Un chemin, ça mène quelque part », dit-elle. « Et celui-là, on dirait que quelqu'un décroche au bout. »"
          ] } },

      /* ---- 6. Les relevés — CHOIX (Cercles) ---- */
      { indice:"Au Gravier, auprès de la sonde Ortie. Décide de ce que tu fais de ses relevés.",
        cible:{ carte:"espace", x:2113, y:1393, r:300 }, leurres:[ { lieu:"base" }, { lieu:"epave" }, { lieu:"antenne" } ],
        image:"images/quetes/q10/6.png",
        arrivee:[
          "Tu as les relevés dans ton vaisseau. La sonde, elle, continue d'émettre : chaque nuit, vers un bureau qui ne répond plus, ce qu'elle voit de Silène.",
          "« Qu'est-ce que tu en fais ? » demande Galm. « Moi je dis ça, je dis rien. »"
        ],
        defi:{ type:"choix",
          texte:["Trois siècles de nuits de Silène, dans ton vaisseau. Ce qui en sortira dépend de toi."],
          options:[
            { texte:"Les envoyer à Adaya. Elle a passé sa vie à regarder la ligne d'en bas ; elle mérite de la voir d'en haut.",
              cercles:{ racines:5 },
              journal:"Tu as envoyé les relevés à Adaya. Elle n'a répondu qu'un mot : « Merci. » Puis, une heure plus tard : « Deux bouts. »" },
            { texte:"Démonter l'optique de la sonde : voir comment AREPO regardait ses champs d'aussi haut.",
              cercles:{ assembleurs:5 },
              journal:"Tu as démonté l'optique de la sonde Ortie. Elle voyait assez fin pour compter les tiges de la ligne." },
            { texte:"Déchiffrer les en-têtes des relevés : où ils partaient, qui devait les lire, et depuis quand personne ne les lit plus.",
              cercles:{ langues:5 },
              journal:"Tu as déchiffré les en-têtes : BUREAU DES CULTURES, TRIPTOLÈME. Une adresse. Quelque part, il y a eu quelqu'un pour lire ça." }
          ],
          reussite:[
            "Tu repousses la trappe. La sonde Ortie reprend sa veille, coincée entre ses deux roches, les yeux tournés vers Silène.",
            "Dans ta radio, avant que tu repartes, une voix que tu n'attendais pas : Sorn. Galm a dû lui passer les relevés. « Deux bouts », dit-il simplement. « Et personne chez nous va jamais à l'est. » Puis, comme une évidence : « Faudra bien que quelqu'un y aille, un jour. »"
          ] } }
    ],
    recompense:{ credits:1300, xp:115, flags:{} }
  },

  /* ===========================================================
     Q11 — LE BER (v0.98). La Cassée (officiel : Triptolème-4).
     Donneuse : GALM (prise à La Carcasse). Tout en ORBITE, lieu planete_cassee.
     La Cassée n'est pas une planète : c'est le PORT DU SECTEUR, entièrement
     construit, où AREPO armait ses vaisseaux. On l'a « ouvert » en le désarmant ;
     son réacteur brûle encore à l'intérieur (desc. d'espace-data.js).
     Le joueur trouve, dans son ber, le VAISSEAU D'ÉVACUATION AFFECTÉ À MAAR-3 :
     prêt, équipage à bord, EN ATTENTE DE CONFIRMATION — qui n'est jamais venue.
     Délai dépassé → dossier classé → port désarmé. C'est le vaisseau que le
     Protocole attend depuis trois siècles.
     ⚠ Le MOTIF du classement reste masqué (LORE.md §2 : réservé) — « accès
       direction » : c'est le Bureau des Cultures (Q10, Q15).
     ⚠ Le vaisseau NE PEUT PAS être utilisé (mis en sommeil, réacteur du port mort).
     ⚠ Mini-jeux : traversée (débris), tuyauterie (écluse), labyrinthe
       (coursives), ordre (journal), attente (Sorn), choix. Pas de PA.
     =========================================================== */
  {
    id:"q11",
    nom:"Le ber",
    donneur:"Galm",
    donneurLieu:"La Carcasse",
    lieuPrise:"carcasse",
    intro:[
      "Galm a punaisé les relevés de la sonde Ortie au-dessus de son établi, et en dessous, une photo floue de La Cassée, prise de loin : une sphère fendue en deux, et dans la fente, une lueur rouge.",
      "« Tout le monde l'appelle une planète. » Elle tapote la photo. « Regarde les bords de la fente. C'est droit. C'est des poutres. Une planète, ça casse pas en poutres. » Elle a l'air presque vexée. « Ce truc a été construit. Par qui, tu devines. »",
      "« Les pilotes disent que ça brûle encore, là-dedans. Qu'on s'approche pas à cause des débris. » Elle jette un œil aux relevés, au mot souligné trois fois : CONFIRMATION. « Moi je dis qu'un endroit aussi gros, c'était pas pour rien. Et qu'on bâtit pas un truc pareil pour le laisser brûler. Sauf si on y est obligé. »",
      "« Va voir. Et rapporte-moi des photos du dedans. Pour une fois, c'est moi qui veux savoir. »"
    ],
    etapes:[

      /* ---- 1. Les débris — TRAVERSÉE (ratable) ---- */
      { indice:"La Cassée, à l'est du secteur. Un champ de débris l'entoure : il faut le traverser pour atteindre la fente.",
        cible:{ lieu:"planete_cassee" }, leurres:[ { lieu:"base" }, { lieu:"epave" }, { lieu:"asteroides" } ],
        image:"images/quetes/q11/1.png",
        arrivee:[
          "De près, La Cassée n'a rien d'une planète. C'est une coque, grande comme un monde, faite de plaques et de poutres, fendue du pôle à l'équateur. Dans la fente, tout au fond, une lueur rouge qui ne vacille pas.",
          "Autour, un anneau de débris tourne lentement : des morceaux de coque, des poutres, des plaques qui se heurtent sans bruit. Certains dérivent, inoffensifs. D'autres tournent encore sur eux-mêmes, assez vite pour trancher une coque.",
          "« Ton capteur de proximité », dit Galm. « Il te dit combien de débris tournent autour de chaque trou que t'as déjà traversé. Faufile-toi. »"
        ],
        defi:{ type:"traversee", colonnes:6, lignes:8, lave:15, plaques:3, icone:"💥",   // v1.87g : textes propres (débris)
          brulant:"Un débris en rotation t'accroche de plein fouet : une plaque de blindage s'arrache.",
          pariForce:"Un débris t'accroche — mais rien sur ton capteur ne permettait de le voir venir : tu l'esquives d'un coup de rein, et ta plaque tient.",
          echec:"Un dernier débris arrache ta dernière plaque. Tu recules hors de l'anneau, et tu repars du bord : les débris ont bougé.",
          texte:["Traverse l'anneau de débris jusqu'à la fente. Chaque passage franchi t'indique combien de débris en rotation le bordent."],
          reussite:[
            "Tu passes la dernière rangée de débris et la fente s'ouvre devant toi, immense : des centaines de mètres de poutres arrachées, de ponts suspendus dans le vide, de hangars éventrés. Et partout, gravé sur les poutres, le carré.",
            "Au fond, au-dessus de la lueur rouge, un quai d'amarrage encore entier. Sa porte d'écluse est fermée."
          ] } },

      /* ---- 2. L'écluse — TUYAUTERIE (non ratable) ---- */
      { indice:"Dans la fente de La Cassée, au quai d'amarrage. L'écluse est sans courant : il faut lui en ramener.",
        cible:{ lieu:"planete_cassee" }, leurres:[ { lieu:"base" }, { lieu:"epave" }, { lieu:"asteroides" } ],
        image:"images/quetes/q11/2.png",
        arrivee:[
          "L'écluse est intacte, mais morte. À côté, un tableau de distribution arraché : des barres de conduction tordues, dispersées, qui ne relient plus rien à rien. Plus bas, la lueur rouge du réacteur envoie encore assez d'énergie pour faire vivre une porte — si on la lui amène.",
          "« Du courant, de l'eau, c'est pareil », dit Galm. « Ça passe là où c'est relié. Refais-lui un chemin. »"
        ],
        defi:{ type:"tuyauterie", colonnes:5, lignes:5,
          texte:["Remets les barres de conduction dans le bon sens pour amener le courant du réacteur jusqu'à l'écluse."],
          reussite:[
            "L'écluse s'éveille dans un claquement sec. Les voyants passent au vert, un par un, et la porte s'ouvre sur l'intérieur de La Cassée.",
            "Une plaque, sur le linteau, que ton traducteur de fortune arrive à lire : PORT DU SECTEUR TRIPTOLÈME — ARMEMENT ET RELÈVE DES VAISSEAUX."
          ] } },

      /* ---- 3. Les coursives — LABYRINTHE (non ratable) ---- */
      { indice:"Dans La Cassée : les coursives du port se sont effondrées. Trouve un chemin jusqu'aux bers.",
        cible:{ lieu:"planete_cassee" }, leurres:[ { lieu:"base" }, { lieu:"epave" }, { lieu:"asteroides" } ],
        image:"images/quetes/q11/3.png",
        arrivee:[
          "Les coursives du port montaient autrefois en spirale vers les bers, là où l'on amarrait les vaisseaux. Le désarmement les a tordues, pliées, fermées. Certaines finissent dans le vide. D'autres sur un mur.",
          "Ta lampe n'éclaire pas loin. La lueur rouge, en dessous, remonte par les grilles du sol."
        ],
        defi:{ type:"labyrinthe", colonnes:7, lignes:8,
          texte:["Traverse les coursives effondrées jusqu'aux bers. Tu ne vois que ce que tu as déjà approché."],
          reussite:[
            "La dernière coursive débouche sur une galerie immense, en demi-cercle, où s'alignent des bers vides : des berceaux de métal assez grands pour y coucher un vaisseau chacun. Vides. Tous.",
            "Sauf un."
          ] } },


      /* ---- G. Le gardien — COMBAT (v1.93s, K70 : barrage de niveau ; ratable, 8 h) ----
         Imbattable avant le niveau visé, sans texte « reviens au
         niveau X » (v3.97 : le total des trois compétences, équipement et boissons compris). */
      { indice:"Automate de garde du ber.",
        cible:{ lieu:"planete_cassee" },
        image:{ src:"images/quetes/q11/gardien.png", repli:"images/quetes/q11/3.png" },   // bannière à venir
        arrivee:[
            "Au pied du seul ber occupé, quelque chose se déplie. Un automate de garde, haut comme deux hommes, sur quatre pattes de grue, qui surveillait le quai bien avant qu'on éteigne le port. Ta lampe l'a réveillé : ses capteurs s'allument un à un, d'un orange sale, et il se met en travers de l'allée.",
            "« Celui-là, on a oublié de le désarmer », grésille Galm. « Personne a pensé à lui dire que le port était fermé. Il garde un vaisseau pour des gens qui viendront jamais. » Un raclement dans la radio. « Il te laissera pas passer. Fais-lui comprendre. »"
          ],
        defi:{ type:"combat",
          nom:"Automate de garde du ber",
          puissance:104,   // v3.97 (K407) : 62 → 104, sur le TOTAL des trois compétences (niveau 18, armé) ; ⚠ même valeur au serveur (_quete_epreuves)
          gain:2,
          xp:15,
          texte:["Il ne frappe pas vite, mais il frappe fort, et il ne recule jamais d'un pas : c'est sa consigne."],
          reussite:[
            "L'automate fléchit sur une patte, puis sur l'autre, et s'affaisse en travers de l'allée dans un long soupir de vérins. Ses capteurs pâlissent sans s'éteindre tout à fait, comme quelqu'un qui s'endort en gardant un œil ouvert.",
            "Tu l'enjambes. Derrière lui, il n'y a plus que le ber."
          ] } },
      /* ---- 4. Le vaisseau — ORDRE (ratable) : le journal du ber ---- */
      { indice:"Dans La Cassée, au dernier ber occupé. Le journal du vaisseau est brouillé : remets-le dans l'ordre.",
        cible:{ lieu:"planete_cassee" }, leurres:[ { lieu:"base" }, { lieu:"epave" }, { lieu:"asteroides" } ],
        image:"images/quetes/q11/4.png",
        arrivee:[
          "Il est là, couché dans son ber, énorme : un vaisseau d'évacuation, trapu, fait pour porter beaucoup de monde et aller loin. Pas une égratignure. Ses hublots sont éteints. Sur sa coque, en grandes lettres : AFFECTATION — MAAR-3.",
          "Silène. Il était pour Silène.",
          "Sur le pupitre du ber, le journal du vaisseau s'est brouillé à l'arrêt : six entrées dans le désordre. La console demande de les remettre en place avant d'afficher le reste."
        ],
        defi:{ type:"ordre",
          texte:["Six entrées du journal du vaisseau. Remets-les dans l'ordre où elles ont été écrites."],
          consigne:"Chaque entrée suit la précédente : lis les causes.",
          elements:[
            "Vaisseau affecté à l'évacuation du secteur MAAR-3. Armement en cours.",
            "Armement terminé. Équipage à bord. Prêt au départ.",
            "En attente de la confirmation de MAAR-3 : personnel embarqué.",
            "Délai de confirmation dépassé. Relance envoyée à MAAR-3.",
            "Aucune réponse à la relance. Dossier transmis à la direction.",
            "Direction : dossier classé. Équipage rappelé. Vaisseau mis en sommeil. Désarmement du port ordonné."
          ],
          reussite:[
            "Le journal se remet en place, et tu le lis d'un trait, comme on lit une lettre qui ne vous était pas adressée.",
            "Il était prêt. L'équipage était à bord. Il a attendu la confirmation. Il a relancé. Personne n'a répondu — ou plutôt, la réponse est partie de Silène, et elle est arrivée en bouillie au Muet, et jamais jusqu'ici.",
            "Et quelqu'un, dans un bureau, a classé le dossier. On a rappelé l'équipage, couché le vaisseau dans son ber, et ouvert le port en deux pour qu'il ne serve plus.",
            "Trois cents ans que le Protocole attend un vaisseau. Il est là. Il n'a jamais quitté son berceau."
          ] } },

      /* ---- 5. Le classement — ATTENTE (non ratable) : Sorn traduit ---- */
      { indice:"Dans La Cassée, au ber du vaisseau de MAAR-3. Sorn veut entendre la dernière page.",
        cible:{ lieu:"planete_cassee" }, leurres:[ { lieu:"base" }, { lieu:"epave" }, { lieu:"asteroides" } ],
        image:"images/quetes/q11/5.png",
        arrivee:[
          "Tu appelles Sorn, et tu lui lis le journal. Quand tu arrives à « vaisseau mis en sommeil », il te demande de t'arrêter. Puis de continuer.",
          "Sous le journal, une dernière page, en ancien de direction — un ancien plus serré, plus sec. Il te la fait épeler signe par signe. Ça prend du temps. Tu peux t'éloigner et revenir."
        ],
        defi:{ type:"attente", duree:4*3600*1000,
          texte:["Tu épelles la décision de classement. Sorn traduit."],
          reussite:[
            "DOSSIER MAAR-3 — DÉCISION DE CLASSEMENT. RELEVÉS DES CULTURES : MAINTENUS. VAISSEAU : EN SOMMEIL. RÉACTIVATION : SUR CONFIRMATION MAAR-3 UNIQUEMENT.",
            "MOTIF DU CLASSEMENT : [ACCÈS DIRECTION — BUREAU DES CULTURES].",
            "« Masqué », dit Sorn. « Évidemment. » Un rire, bref, sans rien dedans. « Ils ont gardé les sondes pour regarder nos champs, tu te rends compte ? Le vaisseau, ils l'ont couché. Les champs, ils ont continué de les regarder. »",
            "« Réactivation sur confirmation uniquement. » Il répète. « Il attend, lui aussi. Comme eux, en bas. Comme la station de ta Braise. Tout le monde attend la même phrase, et elle viendra jamais. » Un long silence. « Bureau des Cultures. C'est là que ça se décide, tout ça. »"
          ] } },

      /* ---- 6. Le vaisseau endormi — CHOIX (Cercles) ---- */
      { indice:"Dans La Cassée, près du vaisseau de MAAR-3. Avant de repartir, décide de ce que tu fais.",
        cible:{ lieu:"planete_cassee" }, leurres:[ { lieu:"base" }, { lieu:"epave" }, { lieu:"asteroides" } ],
        image:"images/quetes/q11/6.png",
        arrivee:[
          "Le vaisseau dort. Tu poses la main sur sa coque : elle est froide, mais sous tes doigts, très loin, un ronronnement — ses systèmes de veille, qui tournent au ralenti depuis trois siècles, en attendant qu'on les réveille.",
          "« Photos », dit Galm à la radio. « T'avais promis. » Puis, plus bas : « Et après, tu fais ce que tu veux. »"
        ],
        defi:{ type:"choix",
          texte:["Personne n'est venu ici depuis que l'équipage est parti. Ce que tu fais maintenant, le vaisseau ne s'en souviendra pas."],
          options:[
            { texte:"Tout photographier, le ber, la coque, le journal, et le rapporter à Galm comme promis. Rien d'autre.",
              cercles:{ veilleurs:5 },
              journal:"Tu as rapporté les photos à Galm. Elle les a épinglées au-dessus de son établi, à côté des relevés. Elle ne les regarde pas souvent. Elle sait qu'elles sont là." },
            { texte:"Ouvrir une trappe de service et étudier comment ce vaisseau est fait. Il a tenu trois siècles en sommeil.",
              cercles:{ assembleurs:5 },
              journal:"Tu as passé des heures dans les entrailles du vaisseau. Tout est prêt, tout est propre. Il suffirait d'une phrase pour qu'il parte." },
            { texte:"Graver sur sa coque, sous « AFFECTATION — MAAR-3 », une seule ligne : « Ils attendent encore. »",
              cercles:{ racines:5 },
              journal:"Tu as gravé la ligne sur la coque. Si quelqu'un revient un jour réveiller ce vaisseau, il saura qu'il y a des gens au bout." }
          ],
          reussite:[
            "Tu retraverses les coursives, l'écluse, les débris. Derrière toi, La Cassée reprend sa lente rotation, avec son vaisseau endormi au fond et sa lueur rouge qui ne vacille pas.",
            "Galm, quand tu t'amarres à la Carcasse, t'attend sur la passerelle, les bras croisés. « Alors ? » Tu lui dis. Elle écoute jusqu'au bout. Puis elle hoche la tête, lentement. « Un vaisseau entier. Pour eux. Qui dort depuis trois cents ans à deux heures de vol du Perchoir. » Elle rentre dans son atelier sans rien ajouter, et tu l'entends, pour la première fois, ne pas découper quoi que ce soit."
          ] } }
    ],
    recompense:{ credits:1400, xp:125, flags:{} }
  },

  /* ===========================================================
     Q12 — LE GRENIER (v0.99). Le Suaire (officiel : Gypsophila), sous-carte.
     « Le contraire exact » de La Braise : ce qu'AREPO détruit par le feu là-bas,
     elle le CONSERVE par le froid ici. Le Suaire est le GRENIER DU SECTEUR, la
     réserve de semences SATOR : les graines de tous les essais, gelées, intactes.
     Donneuse : ADAYA, par radio — ce sont les relais de SORN qui la portent jusqu'à
     l'orbite (après Q9, les deux familles recommencent à se parler). Prise à La
     Carcasse. Sept étapes : une en orbite, six au sol.
     Q12 s'arrête AU SEUIL : la salle des archives (le manifeste) est pour Q13.
     ⚠ Ne PAS évoquer les bêtes ici (Q13 : la note de terrain ; Q15 : les bêtes).
     ⚠ Pas de PA.
     =========================================================== */
  {
    id:"q12",
    nom:"Le Grenier",
    donneur:"Adaya",
    donneurLieu:"par radio, depuis La Carcasse",
    lieuPrise:"carcasse",
    intro:[
      "Galm te tend son casque avec une drôle de tête. « C'est pas le vieux. C'est une femme. Elle dit qu'elle passe par ses relais à lui. » Elle hausse un sourcil. « Ils se parlent, maintenant ? »",
      "« Petit. » La voix d'Adaya, lointaine, mais nette. « C'est Sorn qui m'a branchée. Il est venu jusqu'à la serre avec sa caisse à outils, il a posé un relais sur mon toit, et il est reparti sans presque rien dire. Trois cents ans que nos familles se croisent sans se parler, et il débarque avec un relais. » Elle secoue la tête, encore incrédule. « Il m'a lu ce que tu as trouvé. La Braise. Les quarante et une minutes. »",
      "« J'ai une question que personne ne s'est jamais posée. » Tu l'entends tourner son relevé de la sonde Ortie. « AREPO essaie des graines sur des planètes. Elle garde ce qui prend, elle brûle ce qui rate. Mais avant de semer — où est-ce qu'elle GARDE ses graines ? On ne transporte pas des semences entre les étoiles dans une poche. Il faut un endroit froid. Très froid. »",
      "« Les équipages appellent la planète blanche le Suaire. Un drap sur un mort. » Elle a un petit rire. « Moi je trouve qu'un drap, ça couvre aussi ce qu'on veut garder propre. Va voir ce qu'il y a dessous. Et habille-toi chaudement. »"
    ],
    etapes:[

      /* ---- 1. La combinaison — LIVRAISON (non ratable), en orbite ---- */
      { indice:"À La Carcasse : Galm doit doubler ta combinaison contre le froid du Suaire. Apporte deux câblages pour les résistances, deux biofils renforcés pour l'isolant et une cellule d'énergie pour les alimenter.",
        cible:{ lieu:"epave" }, leurres:[ { lieu:"base" }, { lieu:"asteroides" }, { lieu:"antenne" } ],
        image:"images/quetes/q12/1.png",
        arrivee:[
          "Galm a étalé ta combinaison sur l'établi comme un patient sur une table d'opération. « Là-bas, le froid te bouffe les doigts en dix minutes. Faut des résistances dans les gants, dans les bottes, dans le col. Et de l'isolant partout. »",
          "« Et ton vaisseau », ajoute-t-elle, « c'est toujours le seul endroit où tu respires. Froid ou chaud, ça change rien : emporte des recharges. »"
        ],
        defi:{ type:"livraison",
          objets:{ fab_cablage:2, fab_biofil_renforce:2, fab_cellule_d_energie:1 },   // v1.54 : objets de plus haut niveau (demande de l'autrice)
          texte:["Deux câblages pour les résistances chauffantes, deux biofils renforcés pour doubler l'isolant, une cellule d'énergie pour tout alimenter."],
          reussite:[
            "Galm coud, soude, branche. Quand tu enfiles la combinaison, elle est chaude comme un lit. « Te plains pas si ça gratte. »",
            "Adaya, à la radio : « Pose-toi dans la plaine de neige, au milieu. Et cherche le lac. Sur les relevés de la sonde, il y a un lac bleu au sud-est qui ne gèle jamais tout à fait. Un lac qui ne gèle pas, sur une planète de glace, c'est qu'il y a quelque chose de chaud dessous. »"
          ] } },

      /* ---- 2. La Grande Crevasse — TRAVERSÉE (ratable) ---- */
      { indice:"Descends sur Le Suaire (en orbite au-dessus de la planète : onglet « Le Suaire »). Puis franchis la Grande Crevasse : le lac est de l'autre côté.",
        cible:{ carte:"suaire", lieu:"crevasse" }, leurres:[ { carte:"suaire", lieu:"lac" }, { carte:"suaire", lieu:"verriere" }, { carte:"suaire", lieu:"dents" } ],
        image:"images/quetes/q12/2.png",
        arrivee:[
          "La Grande Crevasse coupe le glacier en deux, d'un horizon à l'autre. Au fond, rien : un bleu qui devient noir. Par-dessus, la neige a jeté des ponts — des langues blanches, lisses, qui ont l'air solides. Certaines le sont.",
          "« Les ponts de neige, ça se voit pas », dit Galm depuis l'orbite. « Ton détecteur te dira combien de ponts creux touchent chaque bloc que t'as franchi. Le reste, c'est tes jambes. »"
        ],
        defi:{ type:"traversee", colonnes:7, lignes:8, lave:17, plaques:3, icone:"🕳",   // v1.87g : textes propres (ponts creux)
          brulant:"Le pont de neige s'effondre sous toi ; ton harnais te rattrape, mais une plaque y reste.",
          pariForce:"Le pont de neige s'effondre — mais rien ne permettait de le deviner : tu t'y attendais, et tu te rattrapes au bord. Ta plaque tient.",
          echec:"Le dernier pont cède, et ta dernière plaque avec. Tu remontes, les bras tremblants, et tu repars du bord : les ponts ont bougé.",
          texte:["Franchis la crevasse de bloc en bloc. Chaque bloc solide t'indique combien de ponts creux le bordent."],
          reussite:[
            "Tu prends pied sur l'autre lèvre de la crevasse, et tu te retournes : le dernier pont que tu as évité vient de s'effondrer dans le vide, sans un bruit.",
            "Devant toi, au sud-est, le glacier descend en pente douce vers une tache d'un bleu impossible. Le lac."
          ] } },

      /* ---- 3. Le Lac bleu — TRIANGULATION (ratable) ---- */
      { indice:"Au Lac bleu, au sud-est. Sous la glace, quelque chose est plus chaud que le reste : relève la température en plusieurs points pour trouver où.",
        cible:{ carte:"suaire", x:1560, y:1090, r:280 }, leurres:[ { carte:"suaire", lieu:"verriere" }, { carte:"suaire", lieu:"dents" }, { carte:"suaire", lieu:"pics" } ],
        image:"images/quetes/q12/3.png",
        arrivee:[
          "La glace du lac est si claire qu'on voit dedans, sur des mètres. Des bulles figées, des lignes de fracture, et tout au fond, une ombre régulière. Trop régulière. Comme un toit.",
          "Ta combinaison a un capteur thermique. « Plus tu es près de ce qui chauffe, plus ça monte », dit Adaya. « Et quand tu l'as trouvé, tu fores là, pas à côté. On creuse pas la glace au hasard, elle se venge. »",
          "Tu jettes un œil à ton sac. La bouture est grise, éteinte. Ici, il n'y a que du froid, et des machines qui dorment."
        ],
        defi:{ type:"triangulation", minReleves:3, fouilles:3, precision:70,
          texte:["Relève la température de la glace en plusieurs points du lac, puis désigne l'endroit où forer."],
          reussite:[
            "Là. Sous tes bottes, la glace est tiède — tiède, sur une planète où rien n'est tiède. Et dessous, à trois mètres, l'ombre régulière a des angles. Une coupole.",
            "« C'est construit », dit Adaya, et sa voix tremble un peu. « Évidemment que c'est construit. »"
          ] } },

      /* ---- 4. Le forage — ATTENTE (non ratable) ---- */
      { indice:"Au Lac bleu, à l'endroit tiède. Fore la glace jusqu'à la coupole.",
        cible:{ carte:"suaire", x:1560, y:1090, r:280 }, leurres:[ { carte:"suaire", lieu:"verriere" }, { carte:"suaire", lieu:"dents" }, { carte:"suaire", lieu:"pics" } ],
        image:"images/quetes/q12/4.png",
        arrivee:[
          "Tu déplies la foreuse thermique que Galm t'a glissée dans le sac « au cas où ». Tu ne t'atendais pas à la taille qu'elle ferait en la dépliant mais tu ne cherches pas plus loin. La foreuse mord la glace dans un nuage de vapeur, lentement, trop lentement.",
          "Trois mètres de glace, ça prend du temps. Tu peux remonter à ton vaisseau respirer, et revenir. La foreuse travaille seule."
        ],
        defi:{ type:"attente", duree:5*3600*1000,
          texte:["La foreuse creuse un puits dans la glace, jusqu'à la coupole."],
          reussite:[
            "La foreuse s'arrête d'elle-même, en butée sur du métal. Au fond du puits, une trappe ronde, sans rouille, gravée du carré. Et autour de la trappe, une inscription en ancien que tu commences à reconnaître : un mot, un seul, répété sur tout le pourtour.",
            "« Lis-le-moi », dit Adaya. Tu épelles. Il y a un long silence, puis la voix de Sorn — il est là, à côté d'elle, dans la serre : « GRENIER. Ça veut dire grenier. »"
          ] } },

      /* ---- 5. La trappe — ÉNIGME (essais illimités) ---- */
      { indice:"Au fond du puits, au Lac bleu : la trappe du Grenier demande un mot de passe.",
        cible:{ carte:"suaire", x:1560, y:1090, r:280 }, leurres:[ { carte:"suaire", lieu:"verriere" }, { carte:"suaire", lieu:"dents" }, { carte:"suaire", lieu:"pics" } ],
        image:"images/quetes/q12/5.png",
        arrivee:[
          "La trappe a un clavier, et une question, sur un écran pas plus grand qu'une main : ACCÈS RÉSERVÉ AU PERSONNEL DU PROGRAMME. NOM DU PROGRAMME ?",
          "Tu as vu ce mot. Sous le carré de la Carcasse, en petit, en ancien, deux fois. C'est la première ligne du carré."
        ],
        defi:{ type:"enigme",
          texte:"Le programme d'ensemencement d'AREPO porte le nom de la première ligne du carré.",
          question:"« NOM DU PROGRAMME ? »",
          reponses:["sator","programme sator","le programme sator"],
          indice:"Première ligne du carré gravé à la Carcasse. Le semeur.",
          reussite:[
            "SATOR. ACCÈS AUTORISÉ. La trappe pivote sur un souffle d'air glacé, plus froid encore que dehors, et une échelle descend dans le noir.",
            "« Le semeur », dit Sorn, doucement. « Le semeur Arepo mène sa charrue. » Il le redit pour lui-même. « C'est dans le carnet, en marge, depuis toujours. Je croyais que c'était une comptine. »"
          ] } },

      /* ---- 6. Les galeries — LABYRINTHE (non ratable) ---- */
      { indice:"Sous le Lac bleu, dans les galeries du Grenier. Trouve la grande salle.",
        cible:{ carte:"suaire", x:1560, y:1090, r:280 }, leurres:[ { carte:"suaire", lieu:"verriere" }, { carte:"suaire", lieu:"dents" }, { carte:"suaire", lieu:"pics" } ],
        image:"images/quetes/q12/6.png",
        arrivee:[
          "L'échelle débouche sur un réseau de galeries creusées dans la glace, voûtées, éclairées par des veilleuses bleues qui n'ont jamais cessé de fonctionner. Le froid est si vif qu'il brûle.",
          "Les galeries se ressemblent toutes. Certaines finissent sur un mur de glace. D'autres descendent encore."
        ],
        defi:{ type:"labyrinthe", colonnes:8, lignes:9,
          texte:["Traverse les galeries du Grenier jusqu'à la grande salle. Tu ne vois que ce que tu as déjà approché."],
          reussite:[
            "La dernière galerie s'ouvre sur une salle si grande que ta lampe n'en trouve pas le fond. Des rayonnages, à perte de vue, montent jusqu'à la voûte. Et sur chaque rayonnage, alignés au millimètre, des milliers de bocaux de verre, givrés, étiquetés.",
            "Des graines. Des graines partout. Toutes les graines qu'AREPO a jamais voulu semer dans ce secteur, rangées dans le froid, et qui attendent.",
            "Tu lis une étiquette, au hasard, à la lampe. SILÈNE — LOT D'ORIGINE — MAAR-3. Celle d'à côté : ANCOLIE — MAAR-12. Plus loin : SOUCI — ESSAI CLOS. Dans la radio, Adaya ne dit plus rien du tout."
          ] } },

      /* ---- 7. Le seuil — CHOIX (Cercles) ---- */
      { indice:"Dans la grande salle du Grenier, sous le Lac bleu. Décide de ce que tu fais avant de remonter.",
        cible:{ carte:"suaire", x:1560, y:1090, r:280 }, leurres:[ { carte:"suaire", lieu:"verriere" }, { carte:"suaire", lieu:"dents" }, { carte:"suaire", lieu:"pics" } ],
        image:"images/quetes/q12/7.png",
        arrivee:[
          "Au fond de la salle, derrière une vitre givrée, une porte blindée, plus petite, marquée d'une plaque : ARCHIVES — MANIFESTES DE SEMIS. Scellée. Elle ne s'ouvrira pas aujourd'hui : ton air baisse, et la porte a son propre verrou.",
          "Devant toi, le rayon de la silène. Des dizaines de bocaux. LOT D'ORIGINE. La plante d'Adaya, telle qu'AREPO l'a semée, avant la ligne, avant le rythme, avant tout.",
          "« Petit », dit Adaya, et c'est presque un murmure. « Fais ce que tu crois juste. »"
        ],
        defi:{ type:"choix",
          texte:["Le froid ronge ta combinaison. Il faut remonter. Ce que tu laisses ici y restera encore trois cents ans."],
          options:[
            { texte:"Prendre un seul bocal de silène d'origine, pour Adaya. Une graine d'avant tout le reste.",
              cercles:{ racines:5 },
              journal:"Tu as emporté un bocal de silène d'origine. Adaya a pleuré à la radio, sans essayer de le cacher." },
            { texte:"Ne toucher à rien, et relever chaque rangée : quelles espèces, combien, lesquelles portent « essai clos ».",
              cercles:{ veilleurs:5 },
              journal:"Tu as relevé les rayonnages, rangée après rangée. La liste est longue. Beaucoup d'« essai clos »." },
            { texte:"Remplir ton sac de bocaux rares. Des graines d'AREPO, gelées depuis trois siècles : des collectionneurs paieraient une fortune.",
              cercles:{ eclats:5 },
              journal:"Tu as rempli ton sac de bocaux. Le rayonnage, derrière toi, a des trous, maintenant." }
          ],
          reussite:[
            "Tu remontes l'échelle, et la trappe se referme d'elle-même au-dessus de toi, sur son souffle d'air glacé. Le Grenier se rendort sous son lac.",
            "« Les archives », dit Sorn dans la radio, quand tu retrouves ton vaisseau. « La porte du fond. Les manifestes de semis. » Tu l'entends tourner une page. « Si c'est là qu'ils écrivaient ce qu'ils semaient, c'est peut-être là qu'ils écrivaient aussi ce qu'ils comptaient brûler. »",
            "Adaya ne dit rien. Mais tu l'entends respirer, et elle ne coupe pas la liaison."
          ] } }
    ],
    recompense:{ credits:1500, xp:135, pa:1, flags:{} }   // v1.01 : PA (2e descente)
  },

  /* ===========================================================
     Q13 — LE MANIFESTE (v0.99). Le Suaire, sous le Lac bleu : les Archives du
     Grenier. Donneuse : ADAYA, avec SORN à côté d'elle (radio). Prise à La Carcasse.
     Le joueur apprend :
       1. le MANIFESTE DE SEMIS du secteur : Silène (MAAR-3), non conforme —
          FERMETURE PLANIFIÉE, « en attente de confirmation : personnel embarqué » ;
          Ancolie (MAAR-12), conforme ; Souci (La Braise), essai clos, fermé ;
       2. le CHEPTEL D'APPOINT : cuprin, cuirasson, toisard, nourrin — importés
          pour le personnel, « origine : hors secteur » (les bêtes des enclos ne
          viennent pas de Maar, LORE.md §2) ;
       3. une NOTE DE TERRAIN, signée VARECK (le chef d'équipe du journal de Q2),
          classée sans suite : « bras est — organismes mobiles observés : cinq ».
     ⚠ Ne PAS dire ce que sont ces organismes (Q15), ni pourquoi la confirmation
       n'est pas arrivée (Q14). ⚠ Pas de PA.
     =========================================================== */
  {
    id:"q13",
    nom:"Le manifeste",
    donneur:"Adaya",
    donneurLieu:"par radio, depuis La Carcasse",
    lieuPrise:"carcasse",
    intro:[
      "Cette fois, quand Galm te tend le casque, ce sont deux voix qui se chevauchent, puis se taisent pour laisser parler l'autre. Adaya, et Sorn. Ensemble, dans la serre.",
      "« Les archives », dit Adaya. « La porte du fond. Il faut savoir ce qu'il y a dedans. » « Ce qu'ils écrivaient avant de semer », ajoute Sorn. « Et avant de brûler. »",
      "Un silence. Puis Adaya, plus bas : « Petit, j'ai planté une des graines d'origine que tu m'as montrées au Grenier — enfin, j'ai essayé, en pensée. Toute la nuit. Et je me suis demandé : s'ils gardaient tout, les graines, les lots, les étiquettes… ils gardaient aussi ce qu'ils avaient décidé pour nous. »",
      "« Va lire », dit Sorn. « On t'écoute. Tous les deux. »"
    ],
    etapes:[

      /* ---- 1. La porte des archives — CADENAS (ratable, Sorn aide) ---- */
      { indice:"Sur Le Suaire, sous le Lac bleu, au fond de la grande salle du Grenier : la porte des Archives.",
        cible:{ carte:"suaire", x:1560, y:1090, r:280 }, leurres:[ { carte:"suaire", lieu:"verriere" }, { carte:"suaire", lieu:"dents" }, { carte:"suaire", lieu:"pics" } ],
        image:"images/quetes/q13/1.png",
        arrivee:[
          "Tu redescends l'échelle, retraverses les galeries, retrouves la grande salle et ses milliers de bocaux. Au fond, derrière la vitre givrée, la porte blindée : ARCHIVES — MANIFESTES DE SEMIS.",
          "Son verrou est un cadenas à glyphes, comme au poste enseveli, comme au Muet. « Même petit jeu », dit Sorn. « Trois glyphes. Ils ont jamais changé, en trois siècles. Eux non plus. »"
        ],
        defi:{ type:"cadenas", longueur:3, symboles:["▣","⌁","⚑","⊘"], essais:8,
          texte:["Trois logements, les quatre glyphes de la maison. Le verrou te dira, à chaque tentative, combien sont bien placés."],
          reussite:[
            "La porte glisse sur un souffle de froid sec. Derrière, une pièce basse, des casiers d'acier jusqu'au plafond, chacun étiqueté d'un nom de secteur. Tout est rangé. Tout est gelé. Et sur un pupitre, un terminal de catalogue qui s'éveille en te voyant."
          ] } },

      /* ---- 2. Le catalogue — MÉMOIRE (ratable) ---- */
      { indice:"Dans les Archives du Grenier : le terminal de catalogue va t'indiquer où est rangé le dossier de Silène.",
        cible:{ carte:"suaire", x:1560, y:1090, r:280 }, leurres:[ { carte:"suaire", lieu:"verriere" }, { carte:"suaire", lieu:"dents" }, { carte:"suaire", lieu:"pics" } ],
        image:"images/quetes/q13/2.png",
        arrivee:[
          "Tu tapes MAAR-3. Le terminal réfléchit, longtemps, puis affiche une ligne — et commence déjà à l'effacer : il est réglé pour économiser son écran, et il n'a pas été réglé par quelqu'un de patient.",
          "« Retiens », dit Adaya. « Moi j'ai jamais eu de mémoire pour les chiffres. »"
        ],
        defi:{ type:"memoire", duree:8000   /* v1.19 : 6 → 8 s + bouton « Afficher » (retour testeur) */,
          info:["DOSSIER MAAR-3 (SILÈNE)", "TRAVÉE NORD — CASIER 212"],
          texte:["Le terminal affiche l'emplacement du dossier de Silène, puis l'efface."],
          question:"« Quel est le numéro du casier ? »",
          reponses:["212","casier 212"],
          reussite:[
            "Casier 212. Deux cent douze, comme le personnel de La Braise ; comme les jours de la jonction de Sorn, E. « Ils aimaient bien ce chiffre, on dirait », dit Galm, qui écoute depuis l'orbite. Personne ne rit.",
            "Le casier s'ouvre au toucher. Dedans, un dossier épais, gelé en bloc, sa couverture blanche de givre. Il faudra le laisser dégeler avant de l'ouvrir, sans le déchirer."
          ] } },

      /* ---- 3. Le dégel — ATTENTE (non ratable) : Sorn traduit ---- */
      { indice:"Dans les Archives du Grenier : laisse dégeler le dossier de Silène, et lis-le à Sorn.",
        cible:{ carte:"suaire", x:1560, y:1090, r:280 }, leurres:[ { carte:"suaire", lieu:"verriere" }, { carte:"suaire", lieu:"dents" }, { carte:"suaire", lieu:"pics" } ],
        image:"images/quetes/q13/3.png",
        arrivee:[
          "Tu poses le dossier sur la plaque chauffante du pupitre, réglée au plus bas. Le givre fond en perles. Les pages se décollent une à une. Sorn traduit à mesure que tu épelles.",
          "Ça prend du temps. Remonte respirer si tu dois : le dossier ne bougera pas."
        ],
        defi:{ type:"attente", duree:6*3600*1000,
          texte:["Le dossier dégèle, page après page. Sorn traduit le manifeste de semis du secteur."],
          reussite:[
            "MANIFESTE DE SEMIS — SECTEUR TRIPTOLÈME — PROGRAMME SATOR.",
            "SOUCI (planète d'essai) — FLORAISON NON CONFORME. ESSAI CLOS. SECTEUR FERMÉ.",
            "ANCOLIE (MAAR-12) — GERMINATION, CROISSANCE, FLORAISON : CONFORMES. SECTEUR LIVRABLE.",
            "SILÈNE (MAAR-3) — COMPORTEMENT NON CONFORME : CROISSANCE LINÉAIRE, ACTIVITÉ RYTHMIQUE, CAUSE NON IDENTIFIÉE. RECOMMANDATION : FERMETURE.",
            "Et plus bas, une rubrique à part, que Sorn lit sans comprendre d'abord : CHEPTEL D'APPOINT — CUPRIN, CUIRASSON, TOISARD, NOURRIN. USAGE : PERSONNEL (ALIMENTATION, LAINE, CUIR). ORIGINE : HORS SECTEUR. RÉSERVE D'EMBRYONS : RAYON 9.",
            "« Le cuprin », dit Adaya, lentement. « Mon cuprin. Celui que j'ai dans mon enclos, que ma mère avait, et sa mère avant. » Un silence. « Il vient pas d'ici non plus. Rien vient d'ici. On est tous arrivés dans les mêmes caisses. »",
            "« Tourne la page », dit Sorn. « Celle de Silène. Y a une suite. »"
          ] } },

      /* ---- 4. La décision — ÉNIGME (essais illimités) ---- */
      { indice:"Dans les Archives du Grenier : la page de la décision sur Silène.",
        cible:{ carte:"suaire", x:1560, y:1090, r:280 }, leurres:[ { carte:"suaire", lieu:"verriere" }, { carte:"suaire", lieu:"dents" }, { carte:"suaire", lieu:"pics" } ],
        image:"images/quetes/q13/4.png",
        arrivee:[
          "DÉCISION — SECTEUR MAAR-3 (SILÈNE) : FERMETURE PLANIFIÉE. PROCÉDURE STANDARD : ÉVACUATION, PERSONNEL EMBARQUÉ, CONFIRMATION, DÉLAI, FERMETURE.",
          "STATUT : EN ATTENTE. Et sous le statut, une case, vide depuis trois siècles, qui attend toujours d'être cochée.",
          "Tu la reconnais. Tu l'as vue à la station de La Braise, cochée. Tu l'as vue au Muet, arrivée en bouillie. Tu l'as vue dans le ber de La Cassée, jamais reçue."
        ],
        defi:{ type:"enigme",
          texte:"La procédure est la même qu'à La Braise. Toutes les étapes avant la fermeture ont été lancées, sauf une.",
          question:"« Qu'est-ce qui manque pour que Silène soit fermée ? »",
          reponses:["confirmation","la confirmation","une confirmation","la confirmation du personnel embarque","la confirmation du personnel embarqué","personnel embarque","personnel embarqué"],
          indice:"Tu l'as vue cochée à la station de fermeture, jamais reçue au ber de La Cassée.",
          reussite:[
            "EN ATTENTE DE CONFIRMATION : PERSONNEL EMBARQUÉ.",
            "Adaya ne dit rien. Sorn non plus. Tu entends seulement, très loin, dans la serre, le bourdonnement des pollinisateurs — importés, eux aussi, sûrement.",
            "Puis Sorn : « Planifiée. Pas \"envisagée\". Pas \"à étudier\". Planifiée. » Il respire. « Silène est sur une liste depuis trois cents ans. Il manque une case. Une seule. »",
            "« Et entre les pages », dit Adaya d'une voix étrange, « y a quelque chose de collé. Du papier. Écrit à la main. »"
          ] } },

      /* ---- 5. La note de terrain — ORDRE (ratable) ---- */
      { indice:"Dans les Archives du Grenier : une note manuscrite déchirée, collée dans le dossier de Silène. Remets les morceaux dans l'ordre.",
        cible:{ carte:"suaire", x:1560, y:1090, r:280 }, leurres:[ { carte:"suaire", lieu:"verriere" }, { carte:"suaire", lieu:"dents" }, { carte:"suaire", lieu:"pics" } ],
        image:"images/quetes/q13/5.png",
        arrivee:[
          "Une feuille de carnet, déchirée en bandes, écrite au crayon, collée à la hâte entre deux pages officielles. Le froid a décollé les morceaux. Il y en a six, et un tampon, rouge, par-dessus : CLASSÉ SANS SUITE.",
          "« De l'écriture de terrain », dit Sorn, qui l'a reconnue avant toi. « Pas de l'ancien de bureau. Quelqu'un de chez nous. »"
        ],
        defi:{ type:"ordre",
          texte:["Six morceaux d'une note de terrain. Remets-les dans l'ordre : chacun reprend là où le précédent s'arrête."],
          consigne:"Suis le fil de la phrase, d'un morceau au suivant.",
          elements:[
            "Relevé de terrain — équipe de la ligne, bras est.",
            "Au bout du bras est, dans un repli, la lueur ne vient pas des tiges.",
            "Elle vient de quelque chose qui bouge, et qui s'arrête quand on approche.",
            "Organismes mobiles observés : cinq. Marques lumineuses, même rythme que la ligne.",
            "Nous demandons un délai avant toute fermeture, le temps de confirmer.",
            "Signé : Vareck, chef d'équipe. Copie au quai."
          ],
          reussite:[
            "Tu lis la note d'un trait. Puis tu relis la dernière ligne. Vareck.",
            "« Vareck », dit Sorn. « Le poste enseveli. Le journal. \"Le relais 9 émet une porteuse qui n'est pas au catalogue — Vareck demande une inspection.\" » Tu l'entends feuilleter. « C'est lui. Le chef d'équipe de mon aïeul. De la même équipe que ta… » Il s'interrompt.",
            "« Que mon aïeule », finit Adaya. « Troisième ligne du registre. » Un long silence entre eux deux, que tu n'oses pas rompre. « Ils étaient ensemble, sur le terrain. Ils ont vu quelque chose au bout de la ligne. Ils ont demandé du temps. »",
            "« Et quelqu'un, dans un bureau, a mis un tampon dessus », dit Sorn. « Classé sans suite. »"
          ] } },

      /* ---- 6. Le froid — TUYAUTERIE (non ratable) ---- */
      { indice:"Dans les Archives du Grenier : la salle se réchauffe depuis que tu as ouvert la porte. Remets le circuit de froid en état avant de repartir.",
        cible:{ carte:"suaire", x:1560, y:1090, r:280 }, leurres:[ { carte:"suaire", lieu:"verriere" }, { carte:"suaire", lieu:"dents" }, { carte:"suaire", lieu:"pics" } ],
        image:"images/quetes/q13/6.png",
        arrivee:[
          "La porte ouverte, la plaque chauffante, ton propre souffle : la salle a pris deux degrés. Sur les casiers, le givre commence à perler. Un voyant orange clignote au-dessus du pupitre : CONSERVATION MENACÉE.",
          "« Si ça dégèle, tout pourrit », dit Adaya, soudain très pratique. « Les graines, les dossiers. Trois siècles de mémoire. Répare leur froid, petit. Même si c'est le leur. »"
        ],
        defi:{ type:"tuyauterie", colonnes:5, lignes:5,
          texte:["Remets les tronçons du circuit de froid dans le bon sens, du groupe frigorifique jusqu'aux casiers."],
          reussite:[
            "Le liquide froid repart dans le circuit avec un long soupir. Le voyant repasse au bleu. Sur les casiers, les perles de givre se figent à nouveau.",
            "CONSERVATION RÉTABLIE. Le Grenier peut dormir encore trois cents ans."
          ] } },

      /* ---- 7. La note — CHOIX (Cercles) ---- */
      { indice:"Dans les Archives du Grenier. Décide de ce que tu fais de la note de Vareck.",
        cible:{ carte:"suaire", x:1560, y:1090, r:280 }, leurres:[ { carte:"suaire", lieu:"verriere" }, { carte:"suaire", lieu:"dents" }, { carte:"suaire", lieu:"pics" } ],
        image:"images/quetes/q13/7.png",
        arrivee:[
          "La note de Vareck est posée devant toi, recollée, lisible. Six bandes de papier, et un tampon rouge qui a décidé pour tout le monde.",
          "« Organismes mobiles », répète Adaya. « Cinq. Au bout du bras est. » Et plus bas, pour elle-même : « Le bras qu'on suit pas. »"
        ],
        defi:{ type:"choix",
          texte:["C'est la seule trace, en trois siècles, de ce que l'équipe de Vareck a vu. Ce que tu en fais, les deux familles le sauront."],
          options:[
            { texte:"L'emporter, et la remettre à Adaya et à Sorn, ensemble. Elle est à leurs familles plus qu'à AREPO.",
              cercles:{ racines:5 },
              journal:"Tu as rapporté la note de Vareck. Adaya et Sorn l'ont posée sur la table de la serre, entre eux deux, et l'ont regardée longtemps." },
            { texte:"La recopier mot pour mot, en ancien et en traduction, et laisser l'original dans son dossier, à sa place.",
              cercles:{ langues:5 },
              journal:"Tu as recopié la note, et remis l'original à sa place, sous son tampon. Il y a maintenant deux exemplaires de ce que Vareck a vu." },
            { texte:"Arracher le tampon « classé sans suite », et laisser la note ouverte sur le pupitre, pour le prochain qui viendra.",
              cercles:{ veilleurs:5 },
              journal:"Tu as arraché le tampon. La note de Vareck est ouverte sur le pupitre des Archives, lisible pour qui descendra." }
          ],
          reussite:[
            "Tu refermes la porte des Archives derrière toi. Le Grenier, ses graines, ses embryons, ses dossiers, retournent au froid.",
            "« Il y a un endroit », dit Sorn, quand tu retrouves ton vaisseau, « où tous ces morceaux vont ensemble. La réponse coincée au Muet. La procédure de La Braise. Le vaisseau qui dort. La note de Vareck. » Il aligne tout ça, et conclut : « Le Perchoir. Le relais de la base. C'est là que tout passait. Si quelqu'un a entendu ce que Vareck et les autres ont décidé ensuite, c'est lui. »"
          ] } }
    ],
    recompense:{ credits:1600, xp:145, flags:{} }
  },

  /* ===========================================================
     Q14 — QUI ÉCOUTE ENTEND (v0.99). Le Perchoir (officiel : Relais Triptolème-1).
     Donneur : SORN, EN PERSONNE — Galm est allée le chercher sur Silène ; c'est sa
     première fois en orbite. Prise à La Carcasse, étapes au Perchoir.
     Le joueur :
       1. reconstitue la VRAIE réponse d'AREPO (LORE.md §5) avec les morceaux de
          Q7 (Muet), Q9 (Braise), Q11 (ber), Q13 (Vareck) : « personnel
          réfractaire : RADIER ; embarquer le reste ; confirmer ; partir ; FERMER » ;
       2. trouve la DERNIÈRE TRACE de Sorn, E. : une émission partie de Silène par
          ses relais, après sa désertion (il ne pouvait plus monter, il pouvait
          émettre — §11), stockée au Perchoir : « Ce qui vit au bout du bras est
          n'est pas un défaut. Ils sont cinq. Si on part, ça brûle. On reste. » ;
       3. RELANCE l'émission EN PHASE avec la cadence de la silène — c'est pour ça
          que la réponse avait été mangée : le brouillage bat la cadence ; en phase,
          ça passe. Elle part sur tout le réseau. 42-U1F L'ENTEND : un accusé de
          réception s'affiche une fois, et s'efface (2e anomalie, §11).
     ⚠ Le terminal refuse Sorn (nom radié) : c'est le joueur qui fait tout.
     ⚠ Ne pas dire CE QUE sont les bêtes (Q15). ⚠ Pas de PA.
     =========================================================== */
  {
    id:"q14",
    nom:"Qui écoute entend",
    donneur:"Vieux Sorn",
    donneurImg:"images/quetes/vieux_sorn.png",
    donneurLieu:"La Carcasse",
    lieuPrise:"carcasse",
    intro:[
      "Il y a quelqu'un d'assis sur la caisse à boulons de Galm, un casque de vol trop grand sur les genoux. Tu mets une seconde à le reconnaître : tu ne l'avais jamais vu ailleurs que derrière son établi.",
      "« Elle est venue me chercher », dit Sorn, sans se lever, en désignant Galm du menton. « Elle m'a pas laissé le choix. » Galm hausse les épaules : « Il m'a dit oui en trois secondes. »",
      "Il regarde par le hublot. La planète en dessous, l'anneau violet minuscule, et les points de lumière des cités. « Toute ma vie, j'ai réparé des relais. Jamais vu d'où ils parlent. » Il se tait longtemps. « Mon grand-père disait : un jour il y aura quelque chose à entendre. »",
      "« Le Perchoir. Le relais de la base. Tout passait par là. La réponse d'AREPO, la note de Vareck, tout. Si mon aïeul a dit quelque chose, après, c'est là que ça dort. » Il se lève enfin, et ses mains tremblent un peu. « On y va. Toi devant. Moi je sais pas marcher dans ces trucs. »"
    ],
    etapes:[

      /* ---- 1. La salle du relais — PIRATAGE (ratable) ---- */
      { indice:"Au Perchoir : la salle du relais, derrière une porte de service. Sorn te suit.",
        cible:{ lieu:"base" }, leurres:[ { lieu:"epave" }, { lieu:"antenne" }, { lieu:"asteroides" } ],
        image:"images/quetes/q14/1.png",
        arrivee:[
          "Derrière l'auberge et le comptoir du Perchoir, un couloir que personne n'emprunte, et au bout, une porte de service gravée du carré : RELAIS TRIPTOLÈME-1 — PERSONNEL AUTORISÉ.",
          "Sorn pose sa main sur le lecteur, par réflexe, comme on salue. Le lecteur bipe. SORN — IDENTITÉ RADIÉE. ACCÈS REFUSÉ. NE PAS RÉINTÉGRER.",
          "Il retire sa main. Il ne dit rien. Puis, doucement : « Même ici. » Et à toi : « Le canal de maintenance. Comme au quai. Fais-le, toi. »"
        ],
        defi:{ type:"piratage", manches:3,
          texte:["Le lecteur de la porte a un canal de maintenance. Saisis-le trois fois de suite."],
          reussite:[
            "La porte s'ouvre sur une salle ronde, basse, bourdonnante : le cœur du relais, là où tous les messages du secteur passaient, et passent encore. Des baies de mémoire, du sol au plafond. Un terminal central, allumé.",
            "Sorn entre derrière toi comme on entre dans une église. Il touche une baie, du bout des doigts. « Trois cents ans », murmure-t-il. « Et ça tourne. »"
          ] } },

      /* ---- 2. La réponse — ORDRE (ratable) : reconstituer la vraie réponse ---- */
      { indice:"Au Perchoir, dans la salle du relais : le terminal accepte enfin les fragments de la réponse d'AREPO. Remets-les dans l'ordre.",
        cible:{ lieu:"base" }, leurres:[ { lieu:"epave" }, { lieu:"antenne" }, { lieu:"asteroides" } ],
        image:"images/quetes/q14/2.png",
        arrivee:[
          "Le terminal a gardé, lui aussi, la réponse de la direction au quai de MAAR-3 — en morceaux, comme au Muet. Mais ici, il accepte qu'on les recolle : il te demande de les remettre dans l'ordre de la procédure.",
          "Tu les connais, ces morceaux. Le « … LE SECTEUR » du Muet. La procédure de la station de La Braise. La case vide du vaisseau de La Cassée. La demande de délai de Vareck.",
          "« Doucement », dit Sorn. « Je veux lire chaque mot. »"
        ],
        defi:{ type:"ordre",
          /* ⚠ v1.29 — L'ORDRE SE LIT EN ANCIEN. Avant, la consigne renvoyait à
             la procédure de La Braise alors que les fragments ne la suivaient
             pas (le délai en tête, « radier » et « partir » absents) : le
             joueur qui obéissait échouait. Chaque fragment porte désormais, en
             glyphes, le nom de SON étape à La Braise (Q9E4) — sans l'Alimentation,
             que la réponse ne mentionne pas. L'en-tête reste sans glyphe. */
          texte:["Six fragments de la réponse d'AREPO au quai de MAAR-3. Chacun porte, en ancien, le nom de l'étape de la procédure de La Braise à laquelle il répond. Remets-les dans l'ordre de cette procédure."],
          consigne:"D'abord l'en-tête de la réponse, puis les étapes, dans l'ordre du schéma de La Braise. Lis les glyphes.",
          elements:[
            "DIRECTION → QUAI MAAR-3. OBJET : PERSONNEL RÉFRACTAIRE (80). DEMANDE DE DÉLAI : REJETÉE.",
            { sons:["EVA","CU","ATION"],               texte:"PERSONNEL RÉFRACTAIRE : RADIER. IL NE COMPTE PLUS AU MANIFESTE." },
            { sons:["POINT","EM","BARQUE","MENT"],     texte:"EMBARQUER LE RESTE DU PERSONNEL." },
            { sons:["CON","FIRM","ATION"],             texte:"CONFIRMER : PERSONNEL EMBARQUÉ." },
            { sons:["DE","LAI"],                       texte:"PARTIR À L'ARRIVÉE DU VAISSEAU." },
            { sons:["FER","ME","TURE","PERI","METRE"], texte:"FERMER LE SECTEUR." }
          ],
          reussite:[
            "La réponse se recolle sous tes yeux, entière pour la première fois en trois siècles : DEMANDE DE DÉLAI REJETÉE. PERSONNEL RÉFRACTAIRE : RADIER. EMBARQUER LE RESTE. CONFIRMER. PARTIR. FERMER LE SECTEUR.",
            "« Radier », dit Sorn. Sa voix est blanche. « Les rayer. Comme mon nom. Rayés, les quatre-vingts ne comptaient plus. Le reste était embarqué. Donc on pouvait confirmer. Donc on pouvait fermer. » Il s'assoit sur le bord d'une baie. « Avec eux dehors. Sur Silène. Quarante et une minutes. »",
            "« Et ce qui est arrivé au quai », dit-il encore, plus lentement, « c'est la phrase sans son début. \"Maintenir le périmètre jusqu'à l'embarquement du personnel non évacué.\" La ligne qui disait de les radier a été mangée. Alors ils ont jamais pu les radier. Alors ils les attendent. » Il regarde ses mains. « Voilà pourquoi ils nous prennent. Ils ont reçu la moitié d'un ordre. »"
          ] } },

      /* ---- 3. L'archive — ATTENTE (non ratable) : chercher Sorn, E. ---- */
      { indice:"Au Perchoir, dans la salle du relais : cherche, dans trois siècles de trafic, une émission venue de Silène et signée Sorn, E.",
        cible:{ lieu:"base" }, leurres:[ { lieu:"epave" }, { lieu:"antenne" }, { lieu:"asteroides" } ],
        image:"images/quetes/q14/3.png",
        arrivee:[
          "« Après », dit Sorn. « Après la porte fermée. Il pouvait plus monter, il avait déserté. Mais il avait ses relais. Il a passé sa vie à les réparer, pour écouter. » Et, beaucoup plus bas : « Et peut-être pour parler, une fois. »",
          "Tu lances la recherche : émissions en provenance de MAAR-3, signées SORN. Trois siècles de trafic à passer au crible. Les baies bourdonnent. Ça prendra du temps. Sorn ne bouge pas de devant l'écran."
        ],
        defi:{ type:"attente", duree:8*3600*1000,
          texte:["Le relais fouille trois siècles de trafic à la recherche d'une émission de Sorn, E."],
          reussite:[
            "UNE CORRESPONDANCE. ÉMISSION MANUELLE — ORIGINE : MAAR-3, RELAIS DE SURFACE 9 — SIGNATAIRE : SORN, E. (RADIÉ). DESTINATAIRE : DIRECTION. STATUT : NON TRANSMISE — BROUILLAGE. CONSERVÉE.",
            "« Le relais 9 », dit Sorn. « Celui du journal du poste. Celui qui a reçu l'ordre. Il s'en est servi pour répondre. » Il avale sa salive. « Non transmise. Ça aussi, ils l'ont mangé. »",
            "Le message est là, en ancien, abîmé par trois siècles et par le brouillage. Il y manque un mot. Sorn lit ce qu'il peut, à voix haute, lentement."
          ] } },

      /* ---- 4. Le message — ÉNIGME (essais illimités) ---- */
      { indice:"Au Perchoir : le dernier message de Sorn, E. Il y manque un mot, que tu connais depuis les Archives du Suaire.",
        cible:{ lieu:"base" }, leurres:[ { lieu:"epave" }, { lieu:"antenne" }, { lieu:"asteroides" } ],
        image:"images/quetes/q14/4.png",
        arrivee:[
          "« À la direction. Ici Sorn, E., technicien relais, radié. Je vous écris depuis dehors. »",
          "« Ce qui vit au bout du bras est n'est pas un défaut. Vareck vous l'a écrit, vous avez tamponné. Ils sont ██████. Nous les avons comptés. »",
          "« Si on part, ça brûle. Nous restons. Tant que nous serons dehors, vous ne pourrez pas fermer. Qui écoute entend. »",
          "Sorn s'arrête sur le mot qui manque. Il le connaît, lui aussi. Il attend que tu le dises."
        ],
        defi:{ type:"enigme",
          texte:"Le mot manquant est un nombre. La note de Vareck, aux Archives, l'avait déjà écrit.",
          question:"« Ils sont combien ? »",
          reponses:["cinq","5","ils sont cinq"],
          indice:"« Organismes mobiles observés : … » — la note de terrain de Vareck.",
          reussite:[
            "« Cinq. » Sorn le répète, et sa voix casse sur le mot. « Ils sont cinq. Nous les avons comptés. »",
            "Il lit le message une deuxième fois, en entier, sans que tu lui demandes. Puis une troisième. Galm, qui s'est glissée dans l'embrasure de la porte sans que personne l'entende, ne dit rien.",
            "« Il a pas détalé », dit Sorn, à personne. « Il a jamais détalé. Il est sorti rester avec eux. Ils sont restés dehors exprès, pour que ça brûle pas. Et ça a jamais brûlé. » Un long silence. « Trois cents ans qu'on a honte d'un homme qui a sauvé tout le monde. »",
            "Puis, plus bas : « Ce message, il est jamais arrivé. Mangé, comme l'autre. Moi je veux qu'il parte. Une fois. Qu'il soit entendu, même par personne. »"
          ] } },

      /* ---- 5. L'émission — SÉQUENCE (ratable) : émettre EN PHASE ---- */
      { indice:"Au Perchoir : relance le message de Sorn, E. sur tout le réseau. Pour passer à travers le brouillage, il faut émettre en phase avec lui.",
        cible:{ lieu:"base" }, leurres:[ { lieu:"epave" }, { lieu:"antenne" }, { lieu:"asteroides" } ],
        image:"images/quetes/q14/5.png",
        arrivee:[
          "Le terminal accepte de réémettre. Mais il affiche aussi, en rouge, ce qui a mangé le message il y a trois siècles : BROUILLAGE PÉRIODIQUE — SOURCE : SOL, MAAR-3.",
          "Le battement. La cadence de la silène. Au Muet, tu l'as filtrée en la reproduisant. « Si tu émets à contretemps, elle te mange », dit Sorn, qui a compris avant toi. « Si tu émets avec elle… » Il n'ose pas finir. « Mets-toi dans son rythme. Qu'elle te porte au lieu de te couvrir. »"
        ],
        defi:{ type:"sequence", longueur:5, cadence:CADENCE_PERIMETRE,
          texte:["SYNCHRONISATION DE PHASE. RÉPÉTEZ LA CADENCE DU BROUILLAGE."],
          reussite:[
            "Tu tapes la cadence, et le message part dessus, comme une barque sur une vague. ÉMISSION EN COURS — TOUT LE RÉSEAU — MAAR-3 ET TRIPTOLÈME. Le relais porte la voix d'un homme mort depuis trois siècles jusqu'aux balises de la Forge, au Muet, à la station de La Braise, aux relais de surface de Silène. Partout.",
            "« Qui écoute entend », dit Sorn, les yeux fermés.",
            "Et puis, une demi-seconde, une ligne qui n'a rien à faire là, en bas de l'écran, et que tu es seul à voir parce que Sorn a les yeux fermés :"
          ] } },

      /* ---- 6. L'accusé de réception — MÉMOIRE (ratable) : l'anomalie 42-U1F ---- */
      { indice:"Au Perchoir : une ligne vient de s'afficher en bas de l'écran du relais. Elle ne restera pas.",
        cible:{ lieu:"base" }, leurres:[ { lieu:"epave" }, { lieu:"antenne" }, { lieu:"asteroides" } ],
        image:"images/quetes/q14/6.png",
        arrivee:[
          "Quelqu'un a répondu. Pas la direction. Pas une machine : les machines d'AREPO n'accusent pas réception de ce genre de message. Quelqu'un, quelque part sur le réseau, a entendu, et a voulu que l'émetteur le sache.",
          "La ligne est déjà en train de s'effacer. Tu n'auras qu'un regard."
        ],
        defi:{ type:"memoire", duree:7000   /* v1.19 : 5 → 7 s + bouton « Afficher » */,
          info:["ACCUSÉ DE RÉCEPTION — MANUEL", "ORIGINE : QUAI MAAR-3 — OPÉRATEUR : 42-U1F"],
          texte:["Une ligne d'accusé de réception s'affiche en bas de l'écran, puis s'efface."],
          question:"« Quel était le matricule de l'opérateur ? »",
          reponses:["42-u1f","42u1f","42 u1f","42-u1-f"],
          reussite:[
            "42-U1F. Un matricule du quai. Du Protocole. Quelqu'un, là-bas, sous l'anneau, vient d'entendre Sorn, E. dire « nous restons » — l'émission que tu as relancée — et a répondu « reçu », à la main.",
            "Tu ne le dis pas à Sorn. Pas encore. Tu ne saurais pas quoi lui dire. Tu le notes dans ton carnet, en bas d'une page, et tu refermes le carnet."
          ] } },

      /* ---- 7. Le message — CHOIX (Cercles) ---- */
      { indice:"Au Perchoir, dans la salle du relais. Décide de ce que devient le message de Sorn, E.",
        cible:{ lieu:"base" }, leurres:[ { lieu:"epave" }, { lieu:"antenne" }, { lieu:"asteroides" } ],
        image:"images/quetes/q14/7.png",
        arrivee:[
          "L'émission est terminée. Le relais reprend son bourdonnement ordinaire. Sorn a rouvert les yeux ; il a l'air plus jeune, et plus fatigué, et les deux à la fois.",
          "« Ce qu'on en fait maintenant », dit-il, « c'est toi qui vois. Moi j'ai eu ce que je voulais. Il est parti. »"
        ],
        defi:{ type:"choix",
          texte:["Le message de Sorn, E. est dans la mémoire du relais. Tu peux le laisser dormir, le faire entendre, ou le garder."],
          options:[
            { texte:"Le traduire en langue de tous les jours et l'envoyer dans toutes les cités de Silène. Que chacun sache ce que les quatre-vingts ont fait.",
              cercles:{ langues:5 },
              journal:"Tu as fait traduire le message de Sorn, E. et l'as envoyé dans toutes les cités. Au Rhizome, quelqu'un l'a affiché sur la porte des serres." },
            { texte:"Le brancher en boucle sur le relais, en phase avec la cadence, pour qu'il passe sur le réseau à chaque cycle d'appel.",
              cercles:{ assembleurs:5 },
              journal:"Tu as branché le message en boucle. À chaque cycle d'appel, maintenant, il passe sur le réseau, porté par la vague." },
            { texte:"Le garder pour Sorn et Adaya seulement. Les quatre-vingts ont tenu leur secret trois siècles ; ce n'est pas à toi de le crier.",
              cercles:{ veilleurs:5 },
              journal:"Tu as gardé le message pour les deux familles. Le secret des quatre-vingts reste un secret — mais il a, enfin, des gardiens qui savent pourquoi." }
          ],
          reussite:[
            "Galm ramène Sorn à la Carcasse, puis sur Silène. Sur la passerelle, avant de monter, il se retourne vers toi.",
            "« Le bras est », dit-il. « Cinq. Au bout. Toute ma vie on m'a appris à pas y aller, sans me dire pourquoi. Maintenant je sais pourquoi. » Il a un drôle de sourire. « Et c'est pour ça qu'il faut y aller. Pas moi. Mes genoux. Toi. »",
            "« Emporte la bouture d'Adaya. Là-bas, elle devrait se réveiller. »"
          ] } }
    ],
    recompense:{ credits:1700, xp:155, pa:1, flags:{} }   // v1.01 : PA (l'émission)
  },

  /* ===========================================================
     Q15 — LE BRAS EST (v1.00). Donneur : Sorn, AU COMPTOIR (sur Silène).
     Cadrage : PASSATION « 0quatervicies ». Canon : LORE §4 (la silène
     transmet), §7 (les cinq bêtes), §10 (la bouture).
     1 souche (scène, variantes q3Souche) · 2 chasse chaud/froid (cachée) ·
     3 affût 5 jours · 4 calques · 5 pas de loup · 6 choix de la bête + nom ·
     7 serre d'Adaya (scène). Pas de PA. Cercle +10.
     ⚠ Rien d'humain au bout du bras : les 80 ont gardé le secret jusque dans
       le terrain. ⚠ Loin de la ligne, une bête « se tait » (§7).
     =========================================================== */
  {
    id:"q15",
    nom:"Le bras est",
    donneur:"Vieux Sorn",
    donneurImg:"images/quetes/vieux_sorn.png",
    intro:[
      "Sorn est derrière son établi, comme avant, les mains dans un relais éventré. Seul le casque de vol trop grand, posé sur l'étagère entre deux boîtiers, dit que ce n'était pas un rêve.",
      "« T'as la bouture ? » Tu la sors du sac. Ici, elle ne s'éteint jamais tout à fait : une lueur laiteuse qui monte et retombe, derrière le verre rafistolé. Il hoche la tête. « Bien. »",
      "« Le bras est. » Il pose un doigt sur sa vieille carte, à droite de la souche, là où il n'y a rien de dessiné. « Chez nous, on l'apprenait aux gosses avant de leur apprendre à lire : la ligne de l'est, on la laisse tranquille. Chez Adaya pareil. Dans toutes les familles. Personne savait pourquoi. »",
      "« Maintenant on sait. Ils étaient cinq, au bout. Et quatre-vingts personnes ont menti trois cents ans pour que personne aille les déranger. » Il se racle la gorge. « Et c'est toi qui vas y aller. Faut croire que c'est ça, écouter. »",
      "« Cette fois je te guide pas. Pas de balise, pas de coordonnées : personne a jamais relevé ce coin. Tu pars de la souche, et tu laisses la bouture faire. Plus elle bat vite, plus t'es près. Si elle ralentit, t'as pris le mauvais chemin. »",
      "« C'est loin. Y a pas de cité sur ce bras, à part le Rouage qui passe à côté. Prends de l'air, des Recharges, et garde un œil sur l'anneau : le Protocole patrouille partout où y a pas de mur. »",
      "Il retourne à son relais. Puis, sans lever les yeux : « Et si tu les trouves… fais pas le malin. Elles ont attendu trois siècles sans nous. Elles peuvent attendre encore un peu que tu mérites de les voir. »",
      "« Adaya dit qu'elle t'attendra à la serre. Moi aussi, d'ailleurs. » Il a presque l'air gêné. « Ça fait jaser, au Rhizome. Un Sorn chez les Adaya. Qu'ils jasent. »"
    ],
    etapes:[

      /* ---- 1. La souche — SCÈNE (texte ET image selon le choix de Q3) ---- */
      { indice:"Le creux de la souche, au milieu de la ligne : d'un côté le bras qui va à l'anneau, de l'autre le bras est.",   // v1.87b : la ligne ne se sépare pas (LORE §4)
        cible:{ x:700, y:1062, r:80 }, leurres:[ {x:1350,y:1150,r:80}, {x:520,y:1400,r:80} ],
        image:{ selon:"q3Souche", defaut:"relevee", valeurs:{
          tranchee:"images/quetes/q15/1_tranchee.png", relevee:"images/quetes/q15/1_relevee.png", pillee:"images/quetes/q15/1_pillee.png" } },
        arrivee:{ selon:"q3Souche", defaut:"relevee", valeurs:{
          relevee:[
            "Le creux respire, comme la première fois. Les tiges pulsent ensemble, serrées autour de la souche que tu as laissée intacte. Tes relevés d'alors sont toujours dans ton carnet ; tu n'en as plus besoin.",
            "Tu poses le bocal sur la souche. Un moment, la bouture et le massif battent ensemble, la petite lueur dans la grande. Puis la bouture change de rythme : plus vite, plus lent, plus vite encore, comme une main qui tire sur ta manche.",
            "Vers l'est. Le bras file droit vers l'horizon, et là-bas, pas une trace de pas, pas une tige cassée. Tu seras le premier depuis trois siècles."
          ],
          tranchee:[
            "Le creux est gris. Là où pulsait le massif, il ne reste que des tiges sèches, cassantes sous la semelle, et au centre la plaie nette de la souche que tu as tranchée. Rien n'a repoussé.",
            "Et pourtant, de chaque côté du creux, la ligne pulse. Le bras ouest vers l'anneau, le bras est vers l'horizon : les deux battent au même rythme, comme si rien ne leur manquait. Ce n'est pas ici que ça se décidait. Ça ne l'a jamais été.",
            "Dans ton sac, la bouture — prélevée ici, sur ce qui n'existe plus — change de rythme : plus vite, plus lent, plus vite encore, comme une main qui tire sur ta manche. Vers l'est."
          ],
          pillee:[
            "Le creux ne s'en est pas remis. Des tiges arrachées, des racines retournées, des trous là où tu as récolté ce qui se vendait. Entre les pierres, quelques massifs chétifs ont repoussé, pâles, obstinés.",
            "Mais la ligne, elle, n'a rien perdu. De part et d'autre du creux, elle pulse, droite, régulière, comme si personne ne l'avait jamais touchée.",
            "Dans ton sac, la bouture change de rythme : plus vite, plus lent, plus vite encore, comme une main qui tire sur ta manche. Vers l'est, où il n'y a pas une trace de pas."
          ] } },
        defi:{ type:"scene", bouton:"Suivre le bras est →" } },

      /* ---- 2. La chasse — CHAUD/FROID (non ratable, AUCUN repère) ---- */
      { indice:"Suis le bras est. Aucune carte, aucun repère : la bouture, seulement. Plus elle bat vite, plus tu es près.",
        cache:true, cible:{ x:2150, y:1180, r:80 },   // v1.02 : 50 → 80 (≈ 13 px au doigt sur téléphone : introuvable)
        image:"images/quetes/q15/2.png",
        arrivee:[
          "La bouture ne bat plus : elle tremble, d'une lueur continue, si vive que tu la vois à travers la toile du sac.",
          "Tu es au bout. La ligne s'arrête ici, au pied d'une barre de rochers bas, dans une cuvette que rien ne signale. Autour, des massifs de silène plus vieux et plus épais qu'à la souche, serrés comme des haies."
        ],
        defi:{ type:"chasse", bouton:"Écarter les tiges",
          texte:[ "Quelque part dans ces massifs, il y a ce que les quatre-vingts ont protégé." ],
          reussite:[
            "Tu fouilles les massifs un à un. Des tiges, des racines, de la poussière. Pas de campement, pas d'outil, pas une inscription. Les quatre-vingts n'ont rien laissé ici. Pas même leur trace.",
            "Une vague passe : la ligne s'allume sous tes pieds, court jusqu'au bout, et s'arrête contre les rochers. Rien ne lui répond.",
            "Mais dans la poussière, entre deux massifs, il y a des empreintes. Petites. Fraîches. De cinq sortes différentes. Et toutes s'éloignent de toi."
          ] } },

      /* ---- 3. L'affût — 5 JOURS de jeu différents (non ratable) ---- */
      { indice:"Au bout du bras est : reviens tenir l'affût, un jour après l'autre. Elles savent que tu es là.",
        cible:{ x:2150, y:1180, r:80 },
        image:"images/quetes/q15/3.png",
        arrivee:[
          "La cuvette est silencieuse. Les empreintes sont là, dans la poussière, et chaque fois que tu reviens, ce ne sont plus les mêmes. Elles ne sont pas parties. Elles attendent que tu partes.",
          "« Elles ont attendu trois siècles sans nous », disait Sorn."
        ],
        defi:{ type:"affut", jours:5, bouton:"Tenir l'affût",
          texte:[ "Tu t'installes contre les rochers, immobile, la bouture posée devant toi. Les vagues passent, la ligne s'allume et s'éteint. Rien d'autre ne s'allume." ],
          nuits:[
            "Première nuit d'affût. Les vagues passent, une à une. Rien. Au matin, des empreintes fraîches font le tour de ton abri, à bonne distance.",
            "Deuxième nuit. Une fois, au passage d'une vague, une lueur s'allume entre deux massifs, et s'éteint aussitôt. Tu ne bouges pas.",
            "Troisième nuit. Quelque chose s'est approché pendant que tu somnolais : il y a des empreintes à un pas de ta main. La bouture, elle, est restée allumée toute la nuit.",
            "Quatrième nuit. À chaque vague, un froissement, toujours au même endroit. On t'observe. Tu fais semblant de ne pas le savoir.",
            "Cinquième nuit. Tu ne fais plus semblant de rien. Tu attends."
          ],
          reussite:[
            "La vague arrive de l'ouest, comme toutes les autres, et court le long de la ligne jusqu'au bout.",
            "Et cette fois, au bout, quelque chose s'allume.",
            "Puis une deuxième lueur. Une troisième. Cinq, entre les massifs, à hauteur de genou, à hauteur d'épaule : des points de lumière laiteuse, la même que celle de la silène, posés sur des formes qui respirent.",
            "La vague les touche, et elles s'allument toutes ensemble. Puis la vague repart vers l'ouest, plus faible, dans l'autre sens.",
            "Tu repenses aux relevés de la sonde Ortie : une vague qui revient, plus faible. Comme si quelqu'un décrochait, au bout."
          ] } },

      /* ---- 4. Les calques — la silène TRANSMET (ratable) ---- */
      { indice:"Au bout du bras est : la vague revient plus faible. Superpose ce que tu as relevé.",
        cible:{ x:2150, y:1180, r:80 },
        image:"images/quetes/q15/4.png",
        arrivee:[
          "Les cinq lueurs se sont éteintes avec la vague. Elles se rallumeront à la prochaine : tu as le temps de comprendre.",
          "Tu ouvres ton carnet. Tout y est, noté depuis des mois : la cadence de l'appel, relevée sous l'anneau ; le battement des corolles de la ligne ; et maintenant ces cinq lueurs qui répondent.",
          "Trois signaux. Tu les as toujours pris pour trois choses différentes. Et celui des bêtes arrive après la vague, plus faible — renvoyé, comme un écho qu'on entendrait à l'envers."
        ],
        defi:{ type:"calques",
          texte:[ "Trois relevés, sur trois bandes transparentes : l'appel du quai, la lueur de la silène, les marques des bêtes." ],
          reussite:[
            "Les trois signaux n'en font plus qu'un.",
            "L'appel part du quai. La silène le porte, d'un bout à l'autre de la ligne : ce sont ça, ses vagues. Au bout, les bêtes le reçoivent et le renvoient, à l'envers. Et la silène le reporte, jusqu'au quai.",
            "Elle n'a jamais rien voulu. Elle ne pousse pas en ligne parce qu'elle choisit : elle pousse le long de ce qu'elle transporte. Un relais vivant, tendu entre deux émetteurs qui ne savent pas qu'ils se parlent.",
            "AREPO a vu une plante qui poussait droit et battait comme une horloge, et a écrit : non conforme, cause non identifiée. Les quatre-vingts, eux, étaient allés voir au bout."
          ] } },

      /* ---- 5. Le pas de loup — casse-tête au tour par tour (ratable) ---- */
      { indice:"Au bout du bras est : approche-toi d'elles sans qu'elles te voient.",
        cible:{ x:2150, y:1180, r:80 },
        image:"images/quetes/q15/5.png",
        arrivee:[
          "Maintenant tu sais quand elles regardent. À chaque vague, quand elles répondent, leurs têtes se tournent, chacune à sa façon, chacune de son côté. Entre deux vagues, les massifs de silène sont les seuls endroits où se cacher.",
          "Elles se sont rassemblées au fond de la cuvette, là où la ligne finit. Il faut aller jusqu'à elles."
        ],
        defi:{ type:"loup",
          texte:[ "Les massifs de silène te cachent. Chaque vague fait tourner leurs regards." ],
          reussite:[
            "Tu es au milieu d'elles.",
            "Aucune ne fuit.",
            "Elles sont cinq, et aucune ne ressemble aux autres. Aux articulations, sous le poil, l'écaille ou la plume, des marques s'allument et s'éteignent au rythme de la ligne. De près, tu entends ce que tu n'avais jamais entendu : à chaque vague, elles font un son. Très bas. Presque rien.",
            "Quatre-vingts personnes ont menti trois siècles pour ça. Tu comprends pourquoi."
          ],
          /* Niveau trouvé par recherche (plus court chemin : 24 coups, dont 3 attentes).
             ⚠ Toute modification : revérifier qu'il reste soluble (test BFS). */
          niveau:{ w:7, h:9, dep:{x:3,y:8}, cib:{x:3,y:1},
            obs:["1,3","1,2","3,5","2,5","5,6","4,3","6,4","0,6","4,5","1,5","2,1"],
            betes:[ {x:3,y:0,cyc:["E","S","O","S"]}, {x:1,y:1,cyc:["S","S","O","E"]}, {x:5,y:1,cyc:["S","S","O","E"]},
                    {x:0,y:3,cyc:["E","S","O","S"]}, {x:6,y:3,cyc:["S","S","O","E"]} ] } } },

      /* ---- 6. Le choix de la bête — CHOIX (Cercles, +10) puis son NOM ---- */
      { indice:"Au bout du bras est : elles se sont habituées à toi. L'une d'elles s'approche.",
        cible:{ x:2150, y:1180, r:80 },
        image:"images/quetes/q15/6.png",
        arrivee:[
          "Une vague passe. Les cinq s'allument, et l'une d'elles fait un pas vers toi. Puis une autre. Puis toutes, chacune à sa façon, curieuses de ce qu'il y a dans ton sac : la bouture, qui bat au même rythme qu'elles.",
          "Tu ne peux pas les emmener toutes. Tu ne sais même pas si tu as le droit d'en emmener une. « Ne rien emporter », disait l'ordre d'AREPO.",
          "Mais les quatre-vingts ne sont pas restés pour qu'elles se cachent jusqu'à la fin du monde."
        ],
        defi:{ type:"choix",
          texte:[ "L'une d'elles te suivra, si tu la choisis. Laquelle ?" ],
          nommer:"Elle reste près de toi, à la lisière de la lueur. Les quatre autres se sont déjà fondues dans les massifs. Il lui faut un nom : si les quatre-vingts lui en avaient donné un, il s'est perdu avec le reste.",
          options:[
            { bete:"chaume", cercles:{ racines:10 },
              texte:"Le Chaume : un lièvre aux oreilles comme des feuilles, qui n'a pas bougé d'un pouce depuis ton arrivée. Il tient sa place, et te regarde comme on regarde quelqu'un qui arrive chez soi.",
              journal:"Le Chaume a quitté la ligne à ta suite, sans se presser, comme on rentre chez soi." },
            { bete:"braisillon", cercles:{ eclats:10 },
              texte:"Le Braisillon : un lézard turquoise et or qui fouille les rochers et en ressort avec des éclats brillants, qu'il laisse tomber à tes pieds. Pour lui, rien de ce qui est cassé n'est perdu.",
              journal:"Le Braisillon a quitté la ligne à ta suite, un éclat de roche entre les dents." },
            { bete:"sentinelle", cercles:{ veilleurs:10 },
              texte:"La Sentinelle : un grand échassier bleu et violet, perché sur un rocher, qui n'a rien manqué de tes cinq nuits d'affût. Elle regarde, elle retient, elle n'intervient pas.",
              journal:"La Sentinelle a quitté la ligne à ta suite, et se retourne de temps en temps vers le bout du bras, comme pour s'en souvenir." },
            { bete:"goupille", cercles:{ assembleurs:10 },
              texte:"La Goupille : un renard blanc, noir et jaune, qui a déjà ouvert ton sac, sorti ton carnet, et s'acharne sur le couvercle du bocal de la bouture pour voir comment il tient.",
              journal:"La Goupille a quitté la ligne à ta suite, le museau dans ton sac." },
            { bete:"iris", cercles:{ langues:10 },
              texte:"L'Iris : un félin violet à la queue de lames souples, qui répond à chaque vague par un son bas, et qui, quand tu parles, se tait pour t'écouter.",
              journal:"L'Iris a quitté la ligne à ta suite, et répond à ta voix comme elle répondait aux vagues." }
          ],
          reussite:[
            "Tu reprends le bras est dans l'autre sens. À mesure que tu t'éloignes du bout, les marques de ta bête pâlissent, puis s'éteignent. Loin de la ligne, elle se tait.",
            "Elle ne s'arrête pas pour autant. Elle te suit.",
            "Derrière toi, une vague arrive au bout du bras, et quatre lueurs lui répondent."
          ] } },

      /* ---- 7. La serre d'Adaya — SCÈNE ---- */
      { indice:"Rentre à la serre d'Adaya, au Rhizome. Sorn y est. Ils t'attendent tous les deux.",
        cible:{ x:1250, y:770, r:90 },
        /* v1.34g — une bannière par bête choisie à l'étape 6 (etat.bete.espece).
           Sans bête connue (profil ancien, lecture en échec) : l'image commune. */
        image:{ selon:"bete.espece", defaut:"aucune", valeurs:{
          chaume:"images/quetes/q15/7_chaume.png", braisillon:"images/quetes/q15/7_braisillon.png",
          sentinelle:"images/quetes/q15/7_sentinelle.png", goupille:"images/quetes/q15/7_goupille.png",
          iris:"images/quetes/q15/7_iris.png", aucune:"images/quetes/q15/7.png" } },
        arrivee:[
          "La serre est ouverte. Adaya est à sa paillasse, Sorn assis sur un seau retourné entre deux rangs, le casque de vol sur les genoux. Ils se disputaient à voix basse. Ils s'arrêtent net en te voyant.",
          "En voyant ce qui te suit.",
          "Personne ne dit rien. Adaya retire ses lunettes, lentement. Sorn se lève, et ses genoux craquent.",
          "Ta bête fait le tour de la serre : les bocaux, les rangs, le petit relais que Sorn a vissé au montant de la porte. Quand elle passe devant la bouture, une lueur remonte sous ses marques, un instant, puis retombe.",
          "« Ils sont cinq », dit Sorn. « Nous les avons comptés. » Il a la voix de quelqu'un qui récite. « J'ai cru toute ma vie que c'était une façon de parler. »",
          "Adaya s'accroupit. La bête s'approche et renifle ses mains, longtemps. « Mon aïeule a répondu non, à la radio », dit-elle sans lever les yeux. « Chez nous, on disait qu'elle avait perdu la tête. » Un rire bref. « Elle avait pas perdu la tête. Elle savait pour qui elle restait. »",
          "Sorn regarde la bête comme on regarde une lettre qu'on n'osait plus attendre. « Défectueuse », dit-il. « Recommandation : fermeture. Ils auraient dû la voir, ceux-là. Savoir ce qu'ils allaient brûler. »",
          "« Ils sont partis, Sorn. Depuis trois siècles. »",
          "« Les sondes parlent encore à quelqu'un, là-haut. » Il ne dit rien de plus. Il n'en a pas besoin.",
          "Tu sors la bouture du sac et tu la lui tends. Adaya la prend, fait tourner le bocal dans la lumière de la lampe. « Elle t'a ramené », dit-elle. « C'est tout ce que je lui demandais. » Elle dévisse le couvercle rafistolé et plante la tige dans un pot, au bout d'un rang, entre deux plantes qui ne sont pas d'ici non plus.",
          "Adaya se relève en s'essuyant les mains. « Pas aujourd'hui. Aujourd'hui, il y a une bête dans ma serre, et j'ai du thé. » Elle te désigne une caisse. « Assieds-toi, petit. Et présente-nous. »"
        ],
        defi:{ type:"scene", bouton:"Rendre la bouture et terminer", rendre:"bouture" } }
    ],
    recompense:{ credits:1800, xp:170, pa:1, flags:{} }   // v1.01 : PA (la bête)
  },

  /* ===========================================================
     v1.85 — LOT 1 DE L'ARC Q16 → Q30 (cadrage K1 → K39, LORE v5 §11,
     CADRAGE_Q16_Q30_DECISIONS.md, DOSSIER_LOT1_Q16_Q20.md).
     Q16 → Q19 : remonter le signal des sondes jusqu'au Bureau des Cultures ;
     trois sources (Chardon, La Cassée, le Perchoir), puis le saut préparé.
     Q20 : la Gorge, le détournement, Ancolie, 42-U1F.
     Épreuves nouvelles : quetes-jeux.js (ronde, nœud, crevasse, impossible, saut).
     =========================================================== */

  /* ---------------- Q16 — Celle qui ignore (texte validé le 17/10 ; réécrit le 18/10, v1.87b) ----------------
     ⚠ v1.87b — retour de l'autrice : textes « robotiques et saccadés ». Réécriture du
     TEXTE seul (épreuves, cibles, choix, ordre des options : inchangés). Règles :
     narration et paroles mêlées en vrais paragraphes, peu de « dit X », au plus un
     « Un temps » par quête (⚠ K168, v2.42 : plus aucun), une seule réplique qui « tombe » par scène, Sorn gouailleur
     comme en Q1. Le joueur ne parle toujours pas. */
  {
    id:"q16",
    nom:"Celle qui ignore",
    donneur:"Vieux Sorn",
    donneurImg:"images/quetes/vieux_sorn.png",
    intro:[
      "Derrière l'établi de Sorn, personne. Un relais éventré attend sur le plan de travail, le fer à souder encore tiède à côté, et sous une vis on a coincé un bout de carton plié en deux. Dessus, l'écriture penchée de Sorn, qui appuie si fort qu'il a troué le carton par endroits : « Suis à la serre. Rapplique. Elle veut pas que je le fasse sans toi. — S. »",
      "Juste en dessous, d'une écriture plus petite et beaucoup plus droite, quelqu'un a ajouté : « Je ne veux pas qu'il le fasse du tout. Dépêche-toi, petit. — A. »"
    ],
    etapes:[

      /* ---- 0. La serre — SCÈNE : la dispute reprend ---- */
      { indice:"La serre d'Adaya, au Rhizome. Sorn y est. Ils t'attendent tous les deux.",
        cible:{ x:1250, y:770, r:90 },
        image:{ selon:"bete.espece", defaut:"aucune", valeurs:{   /* v1.93j : la bête apparaît sur la bannière */
          chaume:"images/quetes/q16/1_chaume.png", braisillon:"images/quetes/q16/1_braisillon.png",
          sentinelle:"images/quetes/q16/1_sentinelle.png", goupille:"images/quetes/q16/1_goupille.png",
          iris:"images/quetes/q16/1_iris.png", aucune:"images/quetes/q16/1.png" } },
        arrivee:[
          "La serre sent le thé froid et la terre mouillée. Ta bête file droit au bout du rang et se couche contre la bouture comme si elle rentrait chez elle ; ses marques se mettent à battre au rythme de la lueur du bocal. Sorn et Adaya ne t'ont pas entendu entrer. Ils se disputent, et pour une fois, ils ne prennent pas la peine de baisser la voix.",
          "« Trois cents ans qu'elles émettent, ces sondes », lance Sorn en tapant du plat de la main sur la paillasse. « <i>Émission maintenue</i>, que ça disait sur l'Ortie. Maintenue pour qui, hein ? S'il y a quelqu'un qui lit, là-haut, il sait ce qu'il y a au bout du bras. Il le sait depuis le début. »",
          "Adaya repose sa tasse, doucement, ce qui chez elle est plus inquiétant qu'un cri. « Et s'il lit, il sait aussi qu'on est encore là. <i>Fermeture planifiée, en attente de confirmation</i> : tu l'as entendu comme moi. Il leur manque une case, Sorn, une seule, et toi tu veux aller leur rappeler qu'on existe ? »",
          "Sorn ouvre la bouche, la referme, et finit par grogner qu'il veut juste savoir qui écoute, rien de plus. Adaya le regarde longtemps, puis se tourne vers toi, comme si c'était toi qu'il fallait convaincre. « Savoir, d'accord. Écouter, d'accord. Mais personne ne répond. Tu m'entends, petit ? Personne. »",
          "Sorn hoche la tête à contrecœur et décroche du montant de la porte le casque de radio qu'il a bricolé sur son petit relais. « Chardon. La sonde du nord, celle qui fait semblant de pas nous voir depuis toujours. L'Ortie est morte au Gravier, elle dira plus rien, mais celle-là émet encore. » Il te colle le casque dans les mains. « Va voir à qui elle cause. Et toi, tu dis rien. Rien du tout, t'as compris ? »"
        ],
        defi:{ type:"scene", bouton:"Prendre le casque et monter →" } },

      /* ---- 1. L'approche — RONDE (ratable) ---- */
      { indice:"Au nord de Triptolème, une sonde d'AREPO dérive, antennes tournées vers Silène. C'est Chardon. Approche-toi.",
        cible:{ lieu:"satellite2" }, leurres:[ { lieu:"satellite1" }, { lieu:"cailloux2" }, { lieu:"antenne" } ],
        image:"images/quetes/q16/2.png",
        arrivee:[
          "De près, Chardon est bien plus grande que l'Ortie, et elle est intacte : un long tronc de métal hérissé d'antennes, qui tourne sur lui-même avec la lenteur d'une chose qui n'a jamais été pressée. Sur son flanc, une plaque gravée du carré annonce SONDE CHARDON — RELEVÉ DES CULTURES — SECTEUR MAAR-3. Ses antennes balaient l'espace une à une, au rythme de la rotation, et sous chacune dort un bras replié. Tu as encore en tête celui de l'Ortie, et la façon dont il s'était déplié.",
          "Dans le casque, la voix de Sorn grésille, plus basse que d'habitude, comme s'il avait peur qu'elle l'entende : « Elle regarde Silène, pas toi. Tant que t'es pas dans son axe, t'existes pas. Alors tu la regardes tourner, tu comptes, et tu passes par où elle regardera pas. »"
        ],
        defi:{ type:"ronde", nom:"Antenne", nb:2, observe:9, avance:3,   // v1.88c : deux antennes (retour de l'autrice : trois, c'était trop dur)
          texte:[ "Deux antennes qui tournent, chacune sur son circuit. Tu les regardes faire, et tu comptes." ],
          consigne:"Observe la rotation des antennes, puis devine où sera chacune trois pas plus tard : c'est l'angle mort, et c'est là que tu t'arrimes.",
          echec:"Une antenne te balaie de plein fouet, et le bras en dessous commence à se déplier ; tu décroches juste à temps, le cœur dans la gorge. Nouvelle tentative dans 5 h.",
          reussite:[
            "Tu poses tes patins sur son flanc, juste sous la plaque, et tu attends, crispé. Rien. Elle continue de tourner, de regarder Silène, de compter ce qu'elle compte depuis trois siècles. Elle ne t'a pas vu ; elle ne voit jamais personne."
          ] } },


      /* ---- G. Le gardien — COMBAT (v1.93s, K70 : barrage de niveau ; ratable, 8 h) ----
         Imbattable avant le niveau visé, sans texte « reviens au
         niveau X » (v3.97 : le total des trois compétences, équipement et boissons compris). */
      { indice:"Bras de défense de la sonde Chardon.",
        cible:{ lieu:"satellite2" },
        image:{ src:"images/quetes/q16/gardien.png", repli:"images/quetes/q16/2.png" },   // bannière à venir
        arrivee:[
            "Elle ne voit personne, mais sa coque, elle, sent qu'on s'y est posé. Sous la plaque, une trappe s'ouvre sans bruit, et un bras de défense se déplie, articulé comme une patte d'insecte, une pince au bout. Il se met en garde entre toi et le panneau de service.",
            "« Comme celui d'Ortie », souffle Sorn dans le casque ; il a tout vu sur la retransmission. « Ces sondes-là, on les a armées pour qu'on leur fiche la paix. Celle-là a pas changé d'avis en trois cents ans. »"
          ],
        defi:{ type:"combat",
          nom:"Bras de défense de la sonde Chardon",
          puissance:120,   // v3.97 (K407) : 88 → 120, sur le TOTAL des trois compétences (niveau 22, armé) ; ⚠ même valeur au serveur (_quete_epreuves)
          gain:3,
          xp:18,
          texte:["Il frappe à intervalles réguliers, comme celui d'Ortie, mais plus fort et plus vite : Chardon a eu trois siècles pour s'entretenir."],
          reussite:[
            "Le bras se bloque à mi-course, grince, et se replie dans sa trappe comme on rentre une main dans une poche. La trappe se referme. Chardon continue de tourner et de regarder Silène : elle n'a pas remarqué qu'on l'avait défendue."
          ] } },
      /* ---- 2. Le panneau de service — CADENAS (ratable) ---- */
      { indice:"Contre la plaque de Chardon, le panneau de service. Il est verrouillé.",
        cible:{ lieu:"satellite2" }, leurres:[ { lieu:"satellite1" }, { lieu:"cailloux2" } ],
        image:"images/quetes/q16/3.png",
        arrivee:[
          "Contre la plaque, le panneau de service est fermé par une serrure à quatre logements. C'est la même qu'au quai, en plus grand, avec les mêmes pictogrammes : le périmètre, l'alimentation, le rassemblement, l'accès restreint. Trois siècles que personne ne l'a ouverte, et elle n'a pourtant rien oublié de sa combinaison."
        ],
        defi:{ type:"cadenas", longueur:4, symboles:["▣","⌁","⚑","⊘"], essais:7,
          texte:["Quatre logements, quatre pictogrammes. La serrure dit combien sont à la bonne place, et combien sont seulement dans la combinaison."],
          reussite:[
            "Le panneau cède avec un soupir de joint sec. Derrière, il y a une console minuscule, éteinte, et le voyant d'un canal de maintenance qui clignote doucement, patiemment, comme quelqu'un qui attend à un arrêt où plus rien ne passe depuis longtemps."
          ] } },

      /* ---- 3. Celle qui attend — PIRATAGE (ratable) ---- */
      { indice:"Dans le panneau de service de Chardon, son canal de maintenance. Elle ne parle qu'à son destinataire.",
        cible:{ lieu:"satellite2" }, leurres:[ { lieu:"satellite1" }, { lieu:"cailloux2" } ],
        image:"images/quetes/q16/4.png",
        arrivee:[
          "La console s'allume dès que tu l'effleures. Une seule ligne en ancien, que tu lis maintenant sans l'aide de personne : DEMANDE — CONFIRMATION. Elle veut savoir qui tu es. Elle attend cette réponse depuis 109 573 nuits, et elle a l'air prête à l'attendre encore autant.",
          "« On avait dit qu'on répondait pas », souffle Sorn dans le casque. Tu ne dis rien. Tu bascules l'écran de la console sur la retransmission de ton casque, pour qu'ils le voient eux aussi, et tu poses le doigt sur la ligne du bas : CANAL DE MAINTENANCE — PORTÉE : COQUE.",
          "Sorn la lit à mi-voix en détachant les mots, puis il comprend d'un coup et se met à parler plus vite. « Portée coque… Mais oui ! Ce canal-là, c'est juste pour la maintenance. Rien de ce qu'on lui dira sortira de sa carcasse : aucune chance qu'ils nous repèrent. » Il y a un long silence plein de grésillements, puis la voix d'Adaya, plus loin du micro, presque à regret : « … Alors vas-y, petit. »"
        ],
        defi:{ type:"piratage", manches:4, vitesse:1700,
          texte:["Le canal de maintenance accepte une identité si on la lui donne au bon moment. Saisis-le quatre fois de suite."],
          reussite:[
            "La console se tait une seconde, puis affiche CONFIRMATION REÇUE, et Chardon, pour la première fois depuis trois siècles, se met à parler à quelqu'un. Tu ne sais pas pour qui elle te prend. Tu préfères ne pas le savoir."
          ] } },

      /* ---- 4. Ce qu'elle mesure — ATTENTE (4 h) ---- */
      { indice:"Chardon vide sa mémoire dans la tienne. Laisse la copie se faire.",
        cible:{ lieu:"satellite2" }, leurres:[ { lieu:"satellite1" } ],
        image:"images/quetes/q16/5.png",
        arrivee:[
          "RELEVÉ DES CULTURES — SECTEUR MAAR-3. Les nuits défilent par milliers sur l'écran, plus vite que tu ne peux les lire, et chacune dit la même chose : la ligne, ses deux bras, la souche, les vagues. La copie va prendre du temps. Chardon n'a jamais été pressée, et elle ne va pas commencer pour toi."
        ],
        defi:{ type:"attente", duree:4*3600*1000,
          texte:["La copie avance, nuit après nuit."],
          reussite:[
            "La dernière nuit copiée est celle d'hier. Tout en bas du relevé, il y a une rubrique que l'Ortie n'avait pas, ou qu'elle n'a pas eu le temps d'écrire avant de s'éteindre : ORGANISMES MOBILES — BRAS EST. En face, un chiffre. Il a été de cinq pendant trois cents ans. Depuis quelques nuits, il est de quatre.",
            "Tu penses à ta bête, couchée contre la bouture au fond d'une serre, et dans le casque personne ne dit rien pendant un long moment. C'est Sorn qui craque le premier, tout bas : « Elle l'a vue partir. Elle a compté. » Adaya lui répond sur le même ton, comme on constate une chose qu'on savait déjà : « Elle compte, et personne ne lit. » Sorn marmonne encore qu'ils auraient dû la voir, ceux d'en haut, et cette fois personne ne lui répond."
          ] } },

      /* ---- 5. L'en-tête — GLYPHES (ratable) : deux sons nouveaux, DES et TIN ---- */
      { indice:"Dans la mémoire de Chardon : l'en-tête de son émission, en ancien. Lis-le.",
        cible:{ lieu:"satellite2" }, leurres:[ { lieu:"satellite1" } ],
        image:"images/quetes/q16/6.png",
        arrivee:[
          "Avant chaque relevé revient la même tête de page : quatre lignes en ancien, chacune précédée de son pictogramme, comme sur les panneaux du quai. Tu connais la plupart des sons, pas tous. « Lis-moi ça », fait Sorn, « et doucement, hein. Je veux pas en perdre un bout. »"
        ],
        defi:{ type:"glyphes",
          texte:["Quatre lignes d'en-tête, quatre pictogrammes. Rends à chacune son sens."],
          consigne:"Associe chaque ligne à sa signification. Les sons que tu ne connais pas se devinent par le reste.",
          paires:[
            /* ⚠ LORE §11 bis : DES et TIN sont NOUVEAUX (glyphes.js). « Destination »
               contient ATION, déjà connu. Ne jamais les réattribuer. */
            { picto:"✓", sons:["DE","MANDE","CON","FIRM","ATION"], sens:"Demande de confirmation" },
            { picto:"📡", sons:["RE","LAI"],                       sens:"Relais" },
            { picto:"❄", sons:["CON","SERV","ATION"],               sens:"Conservation" },
            { picto:"➹", sons:["DES","TIN","ATION"],                sens:"Destination" }
          ],
          distracteurs:["Quarantaine","Expédition","Réfectoire"],
          reussite:[
            "Demande de confirmation. Relais. Conservation. Et la dernière, DES·TIN·ATION : deux sons que tu n'avais jamais vus, que tu as devinés par le reste, et tu sais que tu as raison sans pouvoir dire comment. L'Ortie disait « Bureau des Cultures ». Chardon, elle, dit <b>où</b> il est : après <i>Destination</i>, il n'y a pas de nom mais un code, quatre glyphes que tu lis sans peine et qui ne veulent rien dire. TURE — PART — LAI — ME.",
            "« Ça veut rien dire », lâche Sorn, déçu comme un gamin. Adaya prend son temps avant de lui répondre : « Ça veut dire quelque chose à quelqu'un. Pas à nous, c'est tout. »",
            "Tu fouilles la mémoire de Chardon jusqu'au bout. Le code n'apparaît nulle part ailleurs, ni sur l'Ortie ni dans rien de ce que tu as lu depuis le début : une adresse qui ne mène à aucun endroit connu."
          ] } },

      /* ---- 6. À qui le confier — CHOIX de Cercle ---- */
      { indice:"Rentre à la serre d'Adaya, au Rhizome. Ils t'attendent.",
        cible:{ x:1250, y:770, r:90 },
        image:"images/quetes/q16/7.png",
        arrivee:[
          "Adaya a recopié le code à la craie sur le montant de la porte, juste sous le petit relais de Sorn. Elle l'a effacé du revers de la manche, puis recopié, et on voit encore la trace des deux essais l'un sous l'autre. Ta bête n'a pas quitté la bouture.",
          "Sorn, lui, tourne autour de la paillasse comme autour d'un moteur qui refuse de démarrer, jusqu'à ce qu'Adaya le coupe dans son élan : « Bon. Qu'est-ce qu'on en fait, de ce code ? »"
        ],
        defi:{ type:"choix",
          texte:["Le code de Chardon est dans ta mémoire. À qui le confier ?"],
          options:[
            { texte:"Le donner à Sorn. Il écoute depuis toujours ; c'est à lui de savoir qui est au bout.",
              cercles:{ veilleurs:5 },
              journal:"Tu as donné le code de Chardon à Sorn. Il l'a gravé à l'intérieur de son casque de vol, là où lui seul le verra." },
            { texte:"Le donner à Adaya. Tant que Silène est sur leur liste, c'est elle qui décide de ce qui sort de cette serre.",
              cercles:{ racines:5 },
              journal:"Tu as confié le code à Adaya. Elle l'a enfermé dans un bocal, au bout du rang, à côté de la bouture, et elle a revissé le couvercle deux fois." },
            { texte:"Le garder, et le démonter. Quatre sons, ça s'assemble forcément avec quelque chose.",
              cercles:{ assembleurs:5 },
              journal:"Tu as gardé le code pour toi. La nuit, tu retournes ces quatre sons dans tous les sens, et tu as toujours la même impression : il manque des pièces." }
          ],
          reussite:[
            "« Une adresse qui mène nulle part », marmonne Sorn en faisant le tour de la paillasse pour la troisième fois, « ou alors quelque part qu'on connaît pas, ce qui revient au même. » Adaya ne répond pas tout de suite. Elle frotte la craie restée sur ses doigts, longuement, puis elle lâche, sans le regarder : « Galm a vu La Cassée. C'est un port, là-haut. Et un port, ça sait toujours où il envoie les gens. »",
            "Sorn s'arrête net. « Parce que maintenant tu veux savoir, toi ? » Elle reprend sa tasse, froide depuis longtemps, et la repose sans y avoir bu. « Je veux savoir ce qu'on risque. C'est pas la même chose, et tu le sais très bien. »",
            "Quand tu ressors, ta bête se déplie de sous le rang et trotte derrière toi, comme si elle avait compris que la discussion était finie."
          ] } }
    ],
    recompense:{ credits:1900, xp:180, flags:{} }   // K35, K39 : pas de PA
  },

  /* ---------------- Q17 — Le rappel (réécrit le 22/10, v1.92 : K53, texte seul) ----------------
     Épreuves, cibles, choix, ordre des options, blocs de l'ordre (v1.87d), récompense :
     inchangés (vérifié par outils/o_texteseul.js). (K168, v2.42 : plus de « Un temps » ; ici : la réplique
     de Galm qui tombe à l'étape 3.) */
  {
    id:"q17",
    nom:"Le rappel",
    donneur:"Galm",
    donneurLieu:"La Carcasse",
    lieuPrise:"carcasse",
    intro:[
      "Galm est à plat ventre sous un carter, un écouteur vissé dans l'oreille ; on ne voit d'elle que ses bottes et la main qui manie la clé à molette. Elle ne sort pas pour toi. C'est au boulon, plutôt qu'à toi, qu'elle raconte que le vieux l'a appelée : il lui a lu un code de quatre sons, et il lui a demandé si un port, ça savait où partaient ses équipages.",
      "« Ça sait. » Elle se tortille hors du carter et s'essuie les mains sur sa cuisse, ce qui ne les rend pas plus propres. « Un port qui rappelle un équipage, il lui donne une route. Une route, ça s'écrit, et ça s'écrit à la capitainerie, pas dans le vaisseau. Le vaisseau, lui, il dort. » Du menton, elle te montre par le hublot la tache sombre de La Cassée et la lueur rouge au fond de sa fente. La capitainerie est derrière le ber, au fond des coursives, sans une lampe depuis le désarmement ; le réacteur brûle encore, mais il n'est plus branché sur rien.",
      "« Tu tires un câble du réacteur jusqu'aux registres, tu les rallumes, et tu lis l'ordre de rappel. » Elle se recouche déjà sous le carter, et la suite te parvient étouffée, entre deux grincements : « Et tu me dis où ils sont allés. J'aime pas les endroits où des gens vont et d'où personne revient. »"
    ],
    etapes:[

      /* ---- 1. Les coursives — CREVASSE (ratable) ---- */
      { indice:"À La Cassée, derrière le ber : la capitainerie, au fond des coursives. Plus aucune lumière.",
        cible:{ lieu:"planete_cassee" }, leurres:[ { lieu:"epave" }, { lieu:"antenne" }, { lieu:"base" } ],
        image:"images/quetes/q17/1.png",
        arrivee:[
          "Le ber est comme tu l'as laissé. Le vaisseau d'évacuation de MAAR-3 dort entre ses poutres, et sa case vide attend toujours la confirmation qui n'est jamais venue. Tu passes à côté sans ralentir : il n'a rien de plus à te dire, et ce n'est pas lui que tu viens voir.",
          "Derrière, les coursives du port s'enfoncent dans un noir de cave, si épais que ta lampe de casque n'éclaire qu'un pas devant toi, jamais deux. « Garde la main sur la paroi, et compte tes pas », grésille Galm dans la radio, avant d'ajouter, comme on rappelle une évidence : « Ta lampe tiendra pas toute la nuit. »"
        ],
        defi:{ type:"crevasse", n:9, rayon:1, marge:1.6,
          texte:["Des coursives effondrées, des portes soudées, des couloirs qui ne mènent nulle part. Quelque part en bas : la capitainerie."],
          consigne:"Trouve la sortie, en bas de la grille, avant que ta lampe ne faiblisse.",
          fini:"Au bout du couloir, une porte gravée du carré : CAPITAINERIE.",
          echec:"Ta lampe jaunit, puis rougit. Tu rebrousses chemin à tâtons, la main sur la paroi, en recomptant tes pas à l'envers. Nouvelle tentative dans 5 h.",   // K52 : le verrou de 8 h s'applique
          reussite:[
            "La capitainerie est une salle basse en demi-cercle, ouverte par une grande baie sur les bers vides. Des pupitres, des registres, des sièges encore tournés vers la vitre, comme si l'équipe de quart venait de se lever pour aller voir partir quelqu'un. Tout est éteint. Mais sous tes pieds, très loin, à travers le plancher et tes semelles, tu sens battre le réacteur."
          ] } },

      /* ---- 2. Le câble — NŒUD (non ratable) ---- */
      { indice:"Dans la capitainerie de La Cassée : rebranche les registres du port sur le réacteur.",
        cible:{ lieu:"planete_cassee" }, leurres:[ { lieu:"epave" }, { lieu:"antenne" } ],
        image:"images/quetes/q17/2.png",
        arrivee:[
          "Une gaine de câbles sort du plancher, arrachée net le jour du désarmement, ses fils à vif comme des racines au bord d'un talus. La prise des registres est de l'autre côté de la salle, et entre les deux s'entasse tout ce qui est tombé en trois siècles : des pupitres renversés, des poutres, des armatures tordues qui ne laissent qu'un passage de plus en plus étroit.",
          "« Ton câble touche rien », prévient Galm, du ton de quelqu'un qui en a déjà vu cramer plus d'un. « Une paroi, une poutre, et il crame. Et toi avec, peut-être. Alors doucement. »"
        ],
        defi:{ type:"noeud",
          texte:["Trois tronçons, du réacteur jusqu'aux registres. Le passage se resserre à chaque fois."],
          consigne:"Guide le câble du doigt ou de la souris, du point plein au cercle, sans lever ni sortir du couloir.",
          glisse:"Le câble frôle une poutre : une gerbe d'étincelles, une odeur de gaine brûlée. Tu recommences ce tronçon.",
          fini:"Le dernier tronçon claque dans sa prise.",
          reussite:[
            "Un bourdonnement monte du plancher. Les pupitres s'allument un à un, rouges d'abord, puis ambre, comme des yeux qui s'habituent à la lumière, et sur la baie se dessine une ligne de texte en ancien : des sons que tu connais, des formes que Sorn récite depuis toujours. Les registres du port se réveillent, et ils n'ont rien oublié de ce qu'on leur a confié, jusqu'à la dernière ligne."
          ] } },

      /* ---- 3. L'ordre de rappel — ORDRE (ratable) ---- */
      { indice:"Dans la capitainerie de La Cassée : le registre a gardé l'ordre de rappel de l'équipage, en morceaux. Remets-le dans l'ordre.",
        cible:{ lieu:"planete_cassee" }, leurres:[ { lieu:"epave" } ],
        image:"images/quetes/q17/3.png",
        arrivee:[
          "Le dernier registre ouvert le jour du désarmement est en lambeaux. Sa mémoire s'est effritée en blocs, et les blocs se sont mélangés comme les pages d'un carnet qu'on aurait laissé tomber dans un escalier : ils sont tous là, mais plus dans l'ordre.",
          "Un déclic dans la radio : Galm a branché Sorn sur la même fréquence. Tu l'entends respirer avant de l'entendre parler, et quand il parle, c'est presque un murmure. « Lis-moi tout. Même ce que tu piges pas. Surtout ce que tu piges pas : c'est toujours là-dedans que ça se cache. »"
        ],
        defi:{ type:"ordre",
          /* v1.87d — retour de l'autrice : aucun fil entre les blocs, et la consigne
             (« du premier jour de l'attente ») faisait croire que l'attente venait
             en premier. Chaque bloc REPREND maintenant ce sur quoi le précédent
             s'arrête (attente → confirmation → direction → équipage → route →
             passage), comme un vrai journal de port. Même histoire, même ordre. */
          texte:["Six blocs du registre de la capitainerie, mélangés. Remets-les dans l'ordre."],
          consigne:"Chaque bloc reprend là où le précédent s'arrête : suis le fil, de l'armement du vaisseau jusqu'au passage.",
          echec:"Le registre ne reconnaît pas la suite : les blocs se brouillent à l'écran et la mémoire se referme. Nouvelle tentative dans 5 h.",
          elements:[
            "Vaisseau d'évacuation affecté à MAAR-3 : armé, équipage à bord, au ber. En attente de la confirmation du quai.",
            "Confirmation du quai : délai dépassé. Relance envoyée, sans réponse. Dossier transmis à la direction.",
            "Direction : dossier MAAR-3 classé. Vaisseau mis en sommeil au ber. Équipage sans affectation.",
            "Équipage sans affectation : rappelé par la direction. Route assignée. Port désarmé après son départ.",
            "Route assignée : Triptolème-4, puis Relais Triptolème-1, puis passage.",
            "Passage : point sans nom. Au-delà : destination de rappel. Retour : non prévu."
          ],
          reussite:[
            "Tu lis tout d'un trait, pour Sorn, et une fois remise dans l'ordre l'histoire tient en peu de chose : le vaisseau attend, personne ne confirme, on classe le dossier, on endort le vaisseau, on rappelle l'équipage, et on éteint le port derrière lui comme on souffle la lampe en quittant une pièce.",
            "Reste la route. La Cassée, le Perchoir, puis un « passage » sans nom, suivi de coordonnées. Tu les reportes sur ta carte de Triptolème, chiffre après chiffre, en vérifiant deux fois. Elles tombent au milieu de la Gorge.",
            "Dans la radio, plus personne ne dit rien. C'est Galm qui parle la première, très bas, comme pour elle-même : « On m'a toujours dit que personne en revenait. » Sa voix se casse un peu. « Eux, ils y allaient. »",
            "Sorn relit la dernière ligne, « retour : non prévu », et il la mâchonne un bon moment avant de grogner que c'est pas pareil. « Personne en revient, c'est un trou qui mange les gens. Retour non prévu, c'est des gens qui savaient très bien où ils allaient, et qui comptaient pas rentrer. » Puis, plus bas : « C'est pire, ou c'est mieux. Je sais pas encore. »"
          ] } },

      /* ---- 4. Ce qu'on fait du port — CHOIX de Cercle ---- */
      { indice:"Dans la capitainerie de La Cassée. Les registres sont rallumés. Décide de ce que tu en fais.",
        cible:{ lieu:"planete_cassee" }, leurres:[ { lieu:"epave" } ],
        image:"images/quetes/q17/4.png",
        arrivee:[
          "Pour la première fois depuis trois siècles, le port bourdonne autour de toi. Les pupitres ronronnent, l'air sent la poussière qui chauffe, et sur la baie la route clignote patiemment : Triptolème-4 — Relais Triptolème-1 — passage. Galm, elle, a eu ce qu'elle voulait : « À toi de voir. Moi, je sais où ils sont passés. »"
        ],
        defi:{ type:"choix",
          texte:["Les registres de La Cassée tournent sur le réacteur. Tu peux les laisser vivre, les rendormir, ou en emporter un morceau."],
          options:[
            { texte:"Laisser le port branché. Ce qui a été cassé peut reprendre ; un port qui se souvient vaut mieux qu'un port mort.",
              cercles:{ eclats:5 },
              journal:"Tu as laissé les registres de La Cassée sur le réacteur. Depuis, une lueur ambre brille derrière la baie de la capitainerie, et les pilotes du Perchoir se demandent ce que c'est." },
            { texte:"Débrancher le câble et laisser le port dormir. Tu as lu ce que tu voulais ; le reste ne t'appartient pas.",
              cercles:{ veilleurs:5 },
              journal:"Tu as rendormi le port de La Cassée. La route est dans ton carnet, et nulle part ailleurs." },
            { texte:"Démonter le lecteur du registre et le rapporter à Galm. Elle saura en tirer quelque chose.",
              cercles:{ assembleurs:5 },
              journal:"Tu as rapporté à Galm le lecteur de la capitainerie. Elle l'a posé sur son établi sans un mot, puis elle l'a démonté jusqu'à la dernière vis, et elle a aligné les vis par taille." }
          ],
          reussite:[
            "Sur le chemin du retour, tu repasses devant le ber. Le vaisseau d'évacuation dort toujours, sa case vide tournée vers MAAR-3, et tu ralentis malgré toi, comme on ralentit devant une maison où quelqu'un attend derrière les volets.",
            "Dans la radio, Sorn réfléchit tout haut, à sa manière, en posant les questions et en y répondant lui-même. Un code d'adresse d'un côté, une route qui finit dans un trou de l'autre, et entre les deux il manque le morceau qui dit comment on passe de l'un à l'autre. « Le Perchoir. Dans le temps, tout passait par lui. Il doit bien avoir une table, quelque part, pour savoir où envoyer ce qu'on lui confie. »",
            "Galm coupe court : elle va te le remonter, ton vieux. Puis, après un raclement de gorge qui ressemble presque à un rire : « Il commence à aimer ça, je crois. »"
          ] } }
    ],
    recompense:{ credits:2000, xp:190, flags:{} }
  },

  /* ---------------- Q18 — La table (réécrit le 22/10, v1.92 : K53, texte seul) ----------------
     Épreuves, cibles, choix, ordre des options, récompense : inchangés (vérifié par
     outils/o_texteseul.js) ; les bannières de PROMPTS_IMAGES_QUETES.md restent justes. */
  {
    id:"q18",
    nom:"La table",
    donneur:"Vieux Sorn",
    donneurImg:"images/quetes/vieux_sorn.png",
    donneurLieu:"La Carcasse",
    lieuPrise:"carcasse",
    intro:[
      "Sorn est assis sur la caisse à boulons de Galm, le casque de vol sur la tête cette fois, la sangle mal attachée qui lui pend sous le menton comme une barbe de plus. Il a un carnet sur les genoux, couvert de sa petite écriture serrée : le code de Chardon sur une page, la route de La Cassée sur l'autre, et entre les deux une page blanche qu'il tapote du bout du crayon depuis un bon moment.",
      "« Deux morceaux, et rien pour les recoller. Une adresse qui dit rien, une route qui finit dans le noir. » Il se gratte la barbe. « Un relais, tu vois, c'est bête comme une boîte aux lettres : ça reçoit un message, ça regarde l'adresse, et ça sait à qui le refiler. Pour ça, faut une table. Le Perchoir en a forcément une, tout le secteur passait par lui, dans le temps. Alors on va lui demander où il enverrait un message pour TURE-PART-LAI-ME, et il va nous le dire, parce qu'un relais, ça sait pas mentir. »",
      "Il se lève, et ses genoux craquent si fort que Galm relève la tête de son établi. « Toi devant. Moi, je sais toujours pas marcher dans ces trucs. »"
    ],
    etapes:[

      /* ---- 1. La table d'acheminement — ÉNIGME ---- */
      { indice:"Au Perchoir, dans la salle du relais : la table d'acheminement du réseau.",
        cible:{ lieu:"base" }, leurres:[ { lieu:"epave" }, { lieu:"antenne" }, { lieu:"asteroides" } ],
        image:"images/quetes/q18/1.png",
        arrivee:[
          "La salle ronde du relais bourdonne comme la dernière fois, baies de mémoire du sol au plafond. Sorn file droit vers le terminal central en faisant un large détour autour du lecteur de la porte, celui qui l'avait refusé : il a retenu la leçon, et il n'a pas envie de s'entendre dire une deuxième fois qu'il n'existe pas.",
          "La table d'acheminement s'affiche en colonnes ambre, en ancien. Sorn lit les formes, toi les sons, et à vous deux vous en tirez quelque chose : à gauche des adresses, à droite à qui passer le message. Il y en a des dizaines, les sondes, les relais de surface, La Cassée, le Muet. Vous les descendez toutes du doigt, deux fois. TURE-PART-LAI-ME n'y est pas.",
          "Tout en bas, une dernière ligne, plus ancienne que les autres, attend qu'on la trouve : ADRESSE NON RÉPERTORIÉE — transmettre vers le dernier point de la route assignée. Sorn la relit en remuant les lèvres. « Assignée… » Il se tape le carnet dans la paume. « La route du rappel. Celle de La Cassée, pardi. »"
        ],
        defi:{ type:"enigme",
          texte:"Le relais ne connaît pas l'adresse de Chardon. Il applique sa dernière ligne.",
          question:"« Alors, où il l'envoie, le message ? »",
          reponses:["la gorge","gorge","dans la gorge","vers la gorge","le passage","passage","le passage sans nom","au passage","le point sans nom","point sans nom","le dernier point","dernier point de la route"],
          indice:"La route du rappel, à La Cassée : son dernier point n'avait pas de nom. Où tombaient ses coordonnées ?",
          reussite:[
            "« Dans la Gorge. » Sorn le dit tout doucement, comme s'il avait peur de la réveiller.",
            "Puis il se met à compter sur ses doigts, et ses doigts n'y suffisent pas. « Trois cents ans que les sondes émettent, et trois cents ans que ce relais-là balance tout dans un trou, consciencieux comme un facteur. Et personne a jamais répondu, sauf une fois, il y a 109 573 nuits. » Il se gratte la tête sous le casque. « Faut bien que quelqu'un tienne l'adresse ouverte, de l'autre côté. Une boîte aux lettres, on la décroche, quand plus personne habite là. »"
          ] } },

      /* ---- 2. Les trois morceaux — CALQUES (ratable) ---- */
      { indice:"Au Perchoir, dans la salle du relais : superpose les trois morceaux de l'adresse.",
        cible:{ lieu:"base" }, leurres:[ { lieu:"epave" }, { lieu:"antenne" } ],
        image:"images/quetes/q18/2.png",
        arrivee:[
          "Le terminal accepte qu'on lui donne des morceaux et qu'on les fasse glisser l'un sur l'autre. Tu lui donnes les tiens : le code de Chardon, la dernière ligne de la table, et la route de La Cassée. Tu remarques que le relais ne prend pas la route par le début, comme toi tu l'avais lue au port : il la prend par son dernier point.",   // v1.87f : l'indice du retournement (gardé tel quel en v1.92)
          "Chacun, seul, ne vaut rien : un code sans lieu, un lieu sans entrée, une entrée sans adresse. Ensemble, ils devraient faire des coordonnées, à condition de les caler l'un sur l'autre. Sorn s'est assis à côté de toi et, pour une fois, il ne dit plus rien du tout. Il regarde tes mains."
        ],
        defi:{ type:"calques",
          /* v1.87f — choix de l'autrice : un retournement ici aussi, pour la difficulté.
             Justifié par l'histoire : la table « transmet vers le DERNIER point de la
             route » (ét. 1) ; le relais lit la route par la fin. La route est donc la
             3e bande, celle que ⇄ retourne. */
          noms:["Code de Chardon","Table du relais","Route du rappel"],
          texte:[ "Trois relevés sur trois bandes : le code de Chardon, la table du Perchoir, la route de La Cassée." ],
          reussite:[
            "Les trois bandes n'en font plus qu'une, et le terminal affiche pour la première fois une ligne complète : des coordonnées. Pas un nom, pas un lieu, rien que des chiffres. Tu les reportes sur ta carte ; elles traversent la Gorge de part en part et tombent de l'autre côté, là où la carte n'a plus rien à dire.",
            "« Le Bureau des Cultures. Il est là, derrière. » Sorn rit, d'un drôle de rire qui ne sait pas où se mettre. « Toute ma vie, j'ai cru qu'AREPO était loin, loin comme les étoiles qu'on voit pas. Il était juste derrière un trou. »"
          ] } },

      /* ---- 3. Ce qu'on fait des coordonnées — CHOIX de Cercle ---- */
      { indice:"Au Perchoir, dans la salle du relais. Les coordonnées sont complètes. Décide à qui tu les confies.",
        cible:{ lieu:"base" }, leurres:[ { lieu:"epave" } ],
        image:"images/quetes/q18/3.png",
        arrivee:[
          "Les coordonnées brillent sur l'écran. Sorn a recopié chaque chiffre trois fois dans son carnet, en tirant la langue comme un écolier, et il vérifie encore la troisième copie contre la première avant de refermer le carnet sur son pouce. « Bon. Maintenant on sait où. La question, c'est qui le sait. »"
        ],
        defi:{ type:"choix",
          texte:["Les coordonnées du Bureau des Cultures sont dans ta mémoire, et dans le carnet de Sorn. À qui les confier ?"],
          options:[
            { texte:"Les donner à Galm, pour qu'elle calcule la route du saut. Si quelqu'un doit y aller, il faut que le vaisseau tienne.",
              cercles:{ assembleurs:5 },
              journal:"Tu as donné les coordonnées à Galm. Elle a passé la nuit sur ses calculs, et le matin, elle avait l'air de quelqu'un qui n'aime pas ce qu'elle a trouvé." },
            { texte:"Les traduire en clair et les lire à Adaya, par radio. C'est elle qui avait peur ; c'est à elle de savoir la première.",
              cercles:{ langues:5 },
              journal:"Tu as lu les coordonnées à Adaya, par radio. Elle a écouté jusqu'au bout sans rien dire, puis elle a soupiré : « Derrière un trou. Bien sûr. » Et elle a coupé." },
            { texte:"Ne rien dire encore. Effacer l'écran du relais, et garder le carnet de Sorn fermé.",
              cercles:{ veilleurs:5 },
              journal:"Tu as effacé l'écran du relais. Les coordonnées existent en deux endroits : ta mémoire, et le carnet de Sorn, qu'il garde dans sa poche de poitrine." }
          ],
          reussite:[
            "Galm vient rechercher Sorn. Sur la passerelle, il s'arrête, se retourne, et te regarde longtemps, le casque de travers.",
            "« T'y vas, hein. » Ce n'est pas une question. « Je te dirais bien de pas y aller. Mais moi, toute ma vie, on m'a dit de pas aller au bout du bras est, et t'as vu ce qu'il y avait au bout. » Il hausse les épaules, ce qui fait glisser le casque un peu plus. « Va voir Galm. Avant de sauter dans un trou, on vérifie ses rivets. »"
          ] } }
    ],
    recompense:{ credits:2100, xp:200, flags:{} }
  },

  /* ---------------- Q19 — Ce que la coque encaisse (réécrit le 22/10, v1.92 : K53, texte seul) ----------------
     Épreuves, cibles, choix, ordre des options, récompense : inchangés (vérifié par
     outils/o_texteseul.js) ; les bannières de PROMPTS_IMAGES_QUETES.md restent justes. */
  {
    id:"q19",
    nom:"Ce que la coque encaisse",
    donneur:"Galm",
    donneurLieu:"La Carcasse",
    lieuPrise:"carcasse",
    intro:[
      "Galm a étalé ses calculs sur l'établi, entre deux carters : des courbes, des colonnes de chiffres, des ratures par-dessus les ratures. Elle a les yeux rouges de quelqu'un qui n'a pas dormi, et elle ne fait rien pour le cacher.",
      "« J'ai fait les comptes. La Gorge, elle avale la lumière, alors le reste, tu penses. Un vaisseau qui entre comme ça, il ressort en petits morceaux, ou il ressort pas. » Son doigt suit une courbe jusqu'à un point qu'elle a entouré trois fois. « Sauf s'il entre exactement sur la route, et s'il a une coque qui tient la torsion. La tienne tient pas. Je peux la doubler : il me faut du câblage, des cellules, et du Cristal de Nyx pour les jointures, parce que c'est la seule chose que je connaisse qui plie sans casser. Après, tu iras au bord voir ce que ça donne. Pas dedans. Au bord. »",
      "Elle repousse les papiers et te regarde enfin en face. « Je te le dirai qu'une fois, alors écoute. Je sais pas ce qu'il y a derrière. Personne sait, les registres s'arrêtent là. Si tu y vas, je peux pas venir te chercher. »"
    ],
    etapes:[

      /* ---- 1. La coque doublée — LIVRAISON ---- */
      { indice:"À La Carcasse : apporte à Galm de quoi doubler ta coque.",
        cible:{ lieu:"epave" }, leurres:[ { lieu:"base" }, { lieu:"planete_cassee" } ],
        image:"images/quetes/q19/1.png",
        arrivee:[
          "Galm a déjà démonté deux panneaux de ta coque et les a posés contre la paroi, comme les pages arrachées d'un livre qu'elle compte bien recoudre. Elle s'essuie le front du dos du poignet. « J'attends ton matériel. Moi, je fournis la sueur. »"
        ],
        defi:{ type:"livraison",
          objets:{ fab_cablage:3, fab_cellule_d_energie:2, cristal:2 },
          texte:["Trois câblages, deux cellules d'énergie et deux Cristaux de Nyx. Le Cristal se trouve au Gravier, le reste se fabrique ou s'achète."],
          reussite:[
            "Galm travaille toute la nuit. Elle soude, elle gaine, elle jure entre ses dents, et elle glisse le Cristal dans les jointures éclat par éclat, avec des gestes de bijoutière qui sertit une bague.",
            "Au matin, ta coque a l'air d'un vieux manteau rapiécé. Galm recule d'un pas pour la regarder, pas spécialement fière. « C'est pas beau. Mais ça plie. »"
          ] } },

      /* ---- 2. Le bord de la Gorge — TRAVERSÉE (ratable) ---- */
      { indice:"Au bord de la Gorge, à l'est, là où la lumière commence à se tordre. Approche, sans entrer.",
        cible:{ carte:"espace", x:1440, y:824, r:130 }, leurres:[ { lieu:"epave" }, { lieu:"base" } ],
        image:"images/quetes/q19/2.png",
        arrivee:[
          "Au bord de la Gorge, les étoiles glissent. Elles se tordent en arcs, se dédoublent, puis disparaissent derrière quelque chose qui n'a pas de forme. Ta coque gémit doucement, comme une charpente dans le vent, et les jointures de Cristal se mettent à luire.",
          "Dans la radio, la voix de Galm est plus serrée que d'habitude. « Y a des courants. Des zones où ça tire, d'autres où ça tient. Tes capteurs te diront combien de zones qui tirent touchent chaque endroit que t'as déjà franchi. Tu avances jusqu'au bout de la route, et tu reviens. Tu reviens, t'entends ? »"
        ],
        defi:{ type:"traversee", colonnes:7, lignes:9, lave:20, plaques:3, icone:"🌀",   // v1.87g : textes propres (courants)
          brulant:"Un courant te happe : la coque se tord, et une jointure de Cristal saute.",
          pariForce:"Un courant te happe — mais rien sur tes capteurs ne l'annonçait : tu redresses à temps, et la coque encaisse sans rien perdre.",
          echec:"Un dernier courant arrache ta dernière protection. Tu te dégages du bord à pleine poussée, et tu repars : les courants ont changé.",
          texte:["Traverse le bord de la Gorge jusqu'au dernier point de la route. Chaque zone franchie t'indique combien de courants la touchent."],
          reussite:[
            "Tu touches le dernier point de la route, et tu tiens. La coque grince, les jointures chauffent, mais rien ne casse. Devant toi s'ouvre la Gorge : pas un trou, une absence, et tu as la sale impression qu'elle te regarde aussi.",
            "Tu fais demi-tour lentement, sans la quitter des yeux. Dans la radio, Galm se remet à respirer."
          ] } },


      /* ---- G. Le gardien — COMBAT (v1.93s, K70 : barrage de niveau ; ratable, 8 h) ----
         Imbattable avant le niveau visé, sans texte « reviens au
         niveau X » (v3.97 : le total des trois compétences, équipement et boissons compris). */
      { indice:"Sonde de garde de la Gorge.",
        cible:{ carte:"espace", x:1440, y:824, r:130 },
        image:{ src:"images/quetes/q19/gardien.png", repli:"images/quetes/q19/2.png" },   // bannière à venir
        arrivee:[
            "Sur le chemin du retour, ta radio s'affole avant tes capteurs : une sonde d'AREPO a quitté sa ronde et file droit sur toi, feux de position allumés. Elle n'a pas aimé qu'un vaisseau s'approche de la Gorge. Elle ne sait pas ce que tu es ; elle sait seulement que tu n'as rien à faire là.",
            "« T'as réveillé une gardienne. » La voix de Galm est sèche. « Elles patrouillent le bord, celles-là. Ta coque tiendra, je l'ai doublée. Toi, tiens le reste. »"
          ],
        defi:{ type:"combat",
          nom:"Sonde de garde de la Gorge",
          puissance:129,   // v3.97 (K407) : 97 → 129, sur le TOTAL des trois compétences (niveau 25, armé) ; ⚠ même valeur au serveur (_quete_epreuves)
          gain:3,
          xp:18,
          texte:["Elle tourne autour de toi en resserrant le cercle à chaque passage, et elle tire à chaque tour."],
          reussite:[
            "La sonde décroche d'un coup ; ses feux s'éteignent l'un après l'autre, et elle part à la dérive vers le bord de la Gorge, qui l'avale sans un bruit. Tu restes un moment à regarder l'endroit où elle a disparu.",
            "« Rentre », grésille Galm. « Avant qu'une autre se réveille. »"
          ] } },
      /* ---- 3. Avant de sauter — CHOIX de Cercle ---- */
      { indice:"Rentre à La Carcasse. Galm t'attend.",
        cible:{ lieu:"epave" }, leurres:[ { lieu:"base" } ],
        image:"images/quetes/q19/3.png",
        arrivee:[
          "Galm vérifie chaque jointure, une à une, la joue contre la coque et les yeux fermés, comme on écoute un cœur. Puis elle se redresse et s'essuie les mains, lentement, sans te regarder. « Elle tiendra. » Elle te regarde enfin. « Toi, je sais pas. »",
          "« Quand tu seras prêt, tu me le dis, et je te donne la route. Pas avant. Une fois là-dedans, tu reviens pas comme tu veux, et peut-être que tu reviens pas du tout. Alors fais ce que t'as à faire avant. »"
        ],
        defi:{ type:"choix",
          texte:["Avant de sauter, il reste une chose à faire."],
          options:[
            { texte:"Laisser un mot à la serre, pour Sorn et Adaya. Dire où tu vas, et pourquoi. Qu'ils sachent, si tu ne reviens pas.",
              cercles:{ racines:5 },
              journal:"Tu as laissé un mot à la serre. Adaya l'a lu, l'a plié en quatre et l'a rangé dans le bocal du code de Chardon. Sorn ne l'a pas lu ; il a dit qu'il le lirait si tu ne revenais pas." },
            { texte:"Demander à Galm de te suivre au radar jusqu'au bord, et de noter tout ce qu'elle voit. Même si tu ne reviens pas, quelqu'un saura.",
              cercles:{ veilleurs:5 },
              journal:"Galm a promis de te suivre au radar jusqu'au bord. Elle a sorti un carnet neuf. Sur la première page, elle a écrit la date, et rien d'autre." },
            { texte:"Rester une nuit de plus à l'atelier et renforcer encore la coque, avec ce qu'il reste de Cristal.",
              cercles:{ eclats:5 },
              journal:"Tu as passé la nuit avec Galm sur ta coque. Au matin, il y avait un éclat de Cristal de plus à chaque jointure, et vous n'aviez dormi ni l'un ni l'autre." }
          ],
          reussite:[
            "Galm tire de sa poche un bout de papier plié : la route, recopiée à la main, les coordonnées de Chardon, de La Cassée et du Perchoir mises bout à bout dans son écriture carrée. « Le saut, c'est quand tu veux. Mais quand t'entres, tu sors pas. Pas tout de suite. »",
            "Elle hésite, ce qui ne lui ressemble pas. « Reviens me voir avant. Que je te le redise. »"
          ] } }
    ],
    recompense:{ credits:2200, xp:210, flags:{} }
  },

  /* ---------------- Q20 — La Gorge (réécrit le 22/10, v1.92 : K53, texte seul) ----------------
     Épreuves, cibles, choix, ordre des options, récompense : inchangés (vérifié par
     outils/o_texteseul.js) ; les bannières de PROMPTS_IMAGES_QUETES.md restent justes. */
  /* ⚠ Gardés : le calculateur en panne (K54, ét. 2, 3, 5) et la grande salle décrite à l'entrée (v1.91b, ét. 5). */
  {
    id:"q20",
    nom:"La Gorge",
    donneur:"Galm",
    donneurLieu:"La Carcasse",
    lieuPrise:"carcasse",
    /* K19 + l'avertissement explicite (Q19, dossier §7) : affiché AVANT d'accepter. */
    avert:"⚠ <b>Point de non-retour, pour un temps.</b> Après cette quête, tu ne pourras plus voler hors de la planète Maar (Triptolème, La Braise, Le Suaire, La Carcasse, le Perchoir…) tant que tu n'auras pas réglé ce qui t'attend de l'autre côté. Tu pourras toujours revenir sur Silène. Emporte du carburant, des vivres, et de quoi te soigner.",
    intro:[
      "Galm ne dit pas bonjour. Elle fait le tour de ton vaisseau une dernière fois en passant la main sur la coque, comme sur l'encolure d'une bête qu'on va lâcher dans un pré inconnu.",
      "« Je te le redis, comme promis. Personne en est revenu pour le raconter. Peut-être parce que personne y est allé, peut-être pas. » Elle te tend la route, recopiée à la main, et garde un coin du papier entre ses doigts une seconde de trop avant de le lâcher. « Tu entres sur la ligne, pas à côté. Tu tiens le cap. Tu lâches rien. »",
      "« Et si tu trouves le Bureau… » Elle cherche ses mots, et pour une fois, elle les trouve. « Dis-leur qu'ils ont oublié du monde, ici. Dis-leur qu'on les a pas oubliés, nous. » Puis elle recule de deux pas, croise les bras, et c'est tout ce qu'elle t'accorde : « Va. »"
    ],
    etapes:[

      /* ---- 1. Le saut — SAUT : le détournement (K9) ---- */
      { indice:"La Gorge. Entre sur la route, exactement. Elle est ouverte, le temps de ce saut.",
        cible:{ lieu:"trou_noir" }, leurres:[ { lieu:"portail" }, { lieu:"base" } ],
        image:"images/quetes/q20/1.png",
        arrivee:[
          "La Gorge remplit tout le hublot. Il n'y a plus d'étoiles devant toi, seulement derrière, et elles glissent vers le bord comme de l'eau vers une bonde. Tu entres la route de Galm ; le vaisseau s'aligne, et la coque se met à chanter, une note grave et continue que tu sens jusque dans les dents.",
          "Dans la radio, la voix de Galm arrive en miettes, de plus en plus loin, « … ligne… bien… tiens… », puis plus rien du tout."
        ],
        defi:{ type:"saut", carte:"ancolie", lieu:"chute", bouton:"Entrer dans la Gorge",
          texte:["Le dernier point de la route est devant toi."],
          reussite:[
            "Tu entres. Le noir, et une pression énorme, partout à la fois. Les chiffres de la route défilent sur l'écran de bord, un par un, comme prévu.",
            "Puis ils changent. Pas tous : quelques chiffres, à la fin, qui se réécrivent d'eux-mêmes, calmement, comme si quelqu'un tapait. Tu n'as rien touché. Le vaisseau vire, tu tires sur les commandes, et elles ne répondent plus.",
            "La pression lâche d'un coup. Une lumière bleue, un sol qui monte beaucoup trop vite, une fleur, une seule, très nette contre le hublot. Et le choc."
          ] } },

      /* ---- 2. La voix — SCÈNE ---- */
      { indice:"Tu es au sol. Quelque part. Reprends tes esprits.",
        cible:{ carte:"ancolie", lieu:"chute" },
        image:"images/quetes/q20/2.png",
        arrivee:[
          "Tu te réveilles la joue contre le tableau de bord. Le vaisseau est couché sur le flanc au bout d'un long sillon de fleurs arrachées, et dehors, c'est du bleu à perte de vue : des fleurs en cloche, bleu nuit, bleu glacier, qui se balancent au vent comme si de rien n'était. L'air entre par une fissure de la verrière. Tu respires ; il est bon, mais mince, et tu as le souffle court avant même d'avoir bougé. Au loin, au milieu de la plaine, un bâtiment rond, avec une seule lumière qui clignote.",   // v1.87 : K47
          "Puis la radio de bord grésille. « … allô ? Ça marche, ce truc ? Attends. » Une toux. « Bonjour. Non. Bonsoir ? C'est quelle heure, chez vous ? Bon, peu importe. » La voix est jeune, enrhumée, et elle parle ta langue avec des cailloux dedans, comme quelqu'un qui l'aurait apprise en écoutant la radio des autres. « Je me présente : 42-U1F. Maintenance. Enfin, je maintiens. Quand j'ai le temps. J'ai rarement le temps. »",
          "42-U1F. Tu as déjà lu ce matricule, au Perchoir, au bas de l'accusé de réception de l'émission de Sorn, E. : OPÉRATEUR : 42-U1F. Quelqu'un avait entendu. Il t'a entendu.",
          "« Alors voilà. T'es en Ancolie, MAAR-12, le coin le plus calme de Maar, vu qu'y a personne. C'est moi qui t'ai posé là. Bon, posé… j'avais visé la station, hein, j'ai eu la plaine, mais à quelques kilomètres près c'est pareil. » Il renifle. « Et ton calculateur de saut… bon. Il a pris un peu cher. J'ai réécrit ta route en plein saut, et j'ai pas tout remis comme c'était : maintenant il connaît plus que Maar, Silène, Ancolie, et c'est tout. C'était pas prévu. Mais je vais pas te mentir, ça m'arrange. »",   // v1.87l : K54
          "« Moi, j'ai des trucs à faire et pas le temps. Toi, t'as un calculateur que je suis le seul à savoir réécrire. Donc on s'arrange : tu fais mes trucs, je te répare ton calculateur. Échange de bons procédés. C'est comme ça qu'on dit ? J'ai entendu ça dans une émission sur les semences. »"
        ],
        defi:{ type:"scene", bouton:"Ne rien répondre, et poser la main sur les commandes" } },

      /* ---- 3. Reprendre les commandes — IMPOSSIBLE (K15) ---- */
      { indice:"Au point de chute, dans ton vaisseau : reprends les commandes.",
        cible:{ carte:"ancolie", lieu:"chute" },
        image:"images/quetes/q20/3.png",
        arrivee:[
          "Tu lui réponds que tu vas réparer ça toi-même, merci bien, et ta main est déjà sur les commandes. À l'autre bout, un silence, puis : « Ah. Ça, c'est un non. Poli, mais c'est un non. » Un bruit de mastication. « Vas-y, essaie. Je regarde. »",
          "L'écran de bord affiche la console du calculateur de saut. Une ligne de commande y défile, en caractères que tu sais lire : il suffirait de la retaper proprement pour que le calculateur retrouve ses routes, et toi les tiennes. Par la verrière fêlée, des fleurs bleues se pressent contre la vitre."
        ],
        defi:{ type:"impossible", essais:2, bouton:"Lâcher les commandes",
          colle:"« Copier-coller ? » Un petit rire enrhumé dans la radio. « Bien tenté. Chez nous aussi c'est interdit. Et chez nous aussi, ça marche pas. »",   // v1.87h
          texte:["Une ligne de commande défile sur l'écran de bord."],
          consigne:"Retape la ligne avant qu'elle ne sorte de l'écran.",
          commentaires:[
            "« Vas-y, vas-y. Prends ton temps. Enfin, prends pas ton temps, justement. »",
            "« Ah, t'as raté une virgule. Non, deux. Non, toutes. C'est pas moi, hein ! C'est lui. Il se réécrit tout seul depuis que je l'ai… un peu touché. »",
            "« Écoute, c'est pas contre toi. Moi-même j'y arrive pas comme ça, et c'est moi qui l'ai cassé. Faut le reprendre par le réseau, morceau par morceau. Rien n'est bien fait, ici. Rien. »"
          ],
          reussite:[
            "Tu lâches les commandes. L'écran s'éteint, poliment. « Voilà. Ça, c'est raisonnable. » Il a l'air sincèrement soulagé. « Bon. Tu vas faire quoi, maintenant ? »",
            "Tu détaches ton harnais, tu pousses la porte du sas à l'épaule, et tu sors dans les fleurs. Au loin, le bâtiment rond clignote toujours.",
            "« Attends, tu pars ? Hé. Tu pars où ? Je te suis comment, moi ? » Un bruit de chaise qui recule, de câbles qu'on tire. « Ils ont pas prévu de portage sur tablette, je fais comment, je transporte le terminal ?! » La radio grésille dans ton dos, de plus en plus faible, et tu marches."
          ] } },

      /* ---- 4. La station — SCÈNE : les automates (K16) ---- */
      { indice:"Le bâtiment rond, au milieu de l'ancolie. Marche jusqu'à lui.",
        cible:{ carte:"ancolie", lieu:"station" },
        image:"images/quetes/q20/4.png",
        arrivee:[
          "La marche est longue, et l'air est mince : tu t'arrêtes souvent pour reprendre ton souffle. L'ancolie t'arrive aux genoux, et chaque pas fait trembler des milliers de clochettes bleues. Rien d'autre ne bouge, pas une bête, pas un oiseau. Personne.",
          "Le bâtiment est rond, bas, intact, comme neuf. Autour, des machines vont et viennent sans se presser, des caissons sur pattes, des bras sur rails, des disques qui roulent : elles taillent l'ancolie le long des allées, frottent une vitre, redressent une balise, et pas une ne te regarde. Sur le linteau de l'entrée, une plaque à demi couverte de pétales ; tu n'en lis que la fin, … MAAR-12.",
          "Tu poses la main sur la porte. Un caisson pivote vers toi et allume un œil rouge, et une voix plate, sans souffle, tombe de quelque part : PERSONNEL NON RÉPERTORIÉ — MAAR-12. ACCÈS : AUCUN. Tu essaies la porte de service : PERSONNEL NON RÉPERTORIÉ. Le panneau des réserves : ACCÈS : AUCUN. La borne d'appel, au mur, ne s'allume même pas.",
          "Puis, du haut-parleur au-dessus de la porte, une voix que tu connais déjà : « Ah, te revoilà. Ils ont des haut-parleurs, ici, personne s'en sert jamais. Bouge pas. » Un cliquetis. Sur l'écran de la porte s'affiche OPÉRATEUR 42-U1F — AUTORISÉ ; la porte s'ouvre, et le caisson éteint son œil rouge pour retourner tailler ses fleurs.",
          "« Tu vois ? Ici, ils m'écoutent. Toi, pour eux, t'existes pas. Moi, j'existe. Un peu. » Il hausse les épaules. « J'essaie pas d'être méchant, hein. Je constate. »"
        ],
        defi:{ type:"scene", bouton:"Entrer" } },

      /* ---- 5. L'arrangement — CHOIX de Cercle ---- */
      { indice:"Dans la station d'Ancolie. 42-U1F attend ta réponse.",
        cible:{ carte:"ancolie", lieu:"station" },
        image:"images/quetes/q20/5.png",
        arrivee:[
          "Dedans, une grande salle ronde, haute, propre, vide. Des rangées de bancs tournées vers une baie qui donne sur une aire lisse, balisée, et sur l'ancolie au-delà. Au-dessus des bancs, un grand écran éteint ; d'autres, plus petits, le long des murs. Dans le sol, entre deux rangées, le couvercle rond d'une trappe de visite. Tout attend quelque chose, et ça fait longtemps. Un haut-parleur grésille au plafond.",   // v1.91b : l'écran et la trappe que Q21 utilise
          "« Bon. Récapitulons. » Il a l'air de lire une fiche, et de la découvrir en même temps que toi. « Toi : un vaisseau qui sait plus sortir de Maar, et c'est un peu ma faute. Pas d'accès, personne à des jours de vol. Moi : des corvées en retard depuis… longtemps, et pas le droit de sortir. Procédure 7-B, sous-alinéa… euh. Ça se dit pas, chez vous. Disons : je peux pas. »",
          "« Alors tu fais mes trucs. Pas tous les jours, je suis pas un monstre. Et moi, à la fin, je te répare ton calculateur. En attendant, Silène, Ancolie, tu vas, tu viens, tu fais ta vie : ça, il sait encore faire. Le reste, Triptolème, ta ferrailleuse, ton trou noir, il sait plus. C'est la panne. » Un reniflement. « Et c'est aussi le prix. »",
          "Tu regardes les automates tailler l'ancolie, dehors, et le bouton éteint de la borne d'appel. Personne ne viendra, et tu le sais."
        ],
        defi:{ type:"choix",
          texte:["Tu n'as pas vraiment le choix. Mais tu peux choisir comment tu acceptes."],
          options:[
            { texte:"Hocher la tête vers le haut-parleur, les dents serrées. Tu feras ses corvées, et tu t'en souviendras.",
              cercles:{ racines:5 },
              journal:"Tu as accepté le marché de 42-U1F en serrant les dents. « Ouh là. Il fait peur, ton silence. Bon. On va bien s'entendre, je le sens. » Il n'avait pas l'air d'y croire." },
            { texte:"Accepter, puis rester planté sous le haut-parleur, bras croisés, jusqu'à ce qu'il dise qui il est, d'où il t'entend, et pourquoi toi.",
              cercles:{ langues:5 },
              journal:"Tu es resté sous le haut-parleur, bras croisés, jusqu'à ce que 42-U1F craque. « Quoi ? Tu veux que je parle ? Parler, je sais faire. C'est même la seule chose que je fais bien. Enfin, presque bien. »" },
            { texte:"Accepter tout de suite. Un matricule qui fait obéir les machines d'AREPO : ça peut servir, à qui sait s'en servir.",
              cercles:{ eclats:5 },
              journal:"Tu as accepté le marché de 42-U1F sans discuter. Il a eu l'air méfiant. « T'acceptes vite, toi. Ça me plaît pas. Enfin si. Mais non. »" }
          ],
          reussite:[
            "« Parfait. Super. Génial. » Un bruit de clavier. « Ton vaisseau, je te l'ai rangé devant la station, juste devant la baie. Gratuitement. Tu peux rentrer sur Silène quand tu veux. » Par la baie, tu le vois en effet se poser tout seul sur l'aire balisée, avec une délicatesse que tu ne lui as jamais connue, pendant que les automates s'écartent pour le laisser passer.",
            "« Pour la première corvée, on verra demain. Enfin, demain chez toi ; moi, ici, c'est toujours un peu la même heure. » Il se tait, et tu crois qu'il a coupé. Puis, plus bas, presque timide : « Merci, hein. Personne m'avait jamais dit oui. »",
            "La radio se coupe pour de bon. Tu restes seul dans la grande salle ronde, au milieu des bancs vides tournés vers la baie."
          ] } }
    ],
    /* K12 : le cadeau du bloc, c'est Ancolie. K16 : vol sur Maar seulement (verrouMaar,
       levé en fin de Q30) — v1.87l, K54 : parce que 42-U1F a CASSÉ le calculateur de saut
       en détournant le vaisseau (il ne connaît plus que Maar), pas parce qu'il le
       retient ; il le réparera par le réseau à la fin de Q30. K39 : un PA, quête clé. */
    recompense:{ credits:2300, xp:225, pa:1, flags:{ ancolie:true, verrouMaar:true } }
  },

  /* ===========================================================
     v1.87 — LOT 2 DE L'ARC : Q21 → Q25, en Ancolie (K22, K33, K46 → K48).
     Donneur : 42-U1F, à la station d'Ancolie (lieuPrise:"station"), par l'écran ou la
     radio (silhouette grésillante). Le joueur l'appelle « Asulf » dès la fin de Q21
     (K25). Chaque quête : un acte principal en Ancolie + un fil comique (ce qu'il
     exige), livré à LA TRAPPE (Silène, au dos de l'anneau, côté mer : K46).
     ⚠ Le joueur ne parle jamais entre guillemets (v1.86f) : des gestes, des actes.
     ⚠ L'air d'Ancolie est mince (K47) ; v4.10 (K422) : la station n'en donne pas, le vaisseau devant la porte le remonte à 40.
     Épreuves : Q21 labyrinthe · tir · attente · Q22 traversée · réaction · livraison
     · Q23 triangulation · goupilles · (choix payé en sporelle) · Q24 rangement ·
     mémoire · livraison · Q25 attente · calques · énigme. Jamais deux fois le même
     type dans deux quêtes qui se suivent (hors choix, attente).
     =========================================================== */

  /* ---------------- Q21 — C-409 (réécrit le 22/10, v1.92 : K53, texte seul) ----------------
     Épreuves, cibles, choix, ordre des options, récompense : inchangés (vérifié par
     outils/o_texteseul.js) ; les bannières de PROMPTS_IMAGES_QUETES.md restent justes. */
  {
    id:"q21",
    nom:"C-409",
    donneur:"42-U1F",
    donneurImg:"images/quetes/asulf.png",
    donneurLieu:"La station d'Ancolie",
    lieuPrise:"station",
    intro:[
      "Sur l'écran au-dessus des bancs, une tache noire grésille, s'étire, prend forme : des épaules, une tête, rien de plus, une combinaison close vue à travers trois siècles de câbles. La silhouette te fait un petit signe de la main, avec un temps de retard sur le son.",
      "« Ah, t'es là. Bonjour. Bonsoir. J'ai toujours pas compris votre heure. » Il mâche quelque chose. « Barre protéinée, goût <i>nature</i>. Je sais pas ce que c'est, la nature, mais si c'est ça, vous avez pas de chance. »",
      "« Bon. Première corvée : le conduit MAAR-12-C-409. Il passe sous la station, il porte le câble du réseau, et il est bouché. Je devais le nettoyer depuis… » Il compte sur ses doigts, et il manque de doigts. « … depuis un certain temps. J'avais la flemme. J'ai toujours la flemme, remarque, c'est pour ça que t'es là. Tu le nettoies, je m'occupe de ton calculateur. Tu le nettoies pas, tu gardes… » Il cherche. « … les fleurs. Elles sont jolies, non ? Moi je les vois en gris, l'écran est en monochrome. Rien n'est bien fait. »",
      "« Les automates t'ouvriront la trappe de visite : je leur ai dit que t'étais mon tournevis. Un tournevis autorisé. Enfin, presque. Leur parle pas, ils sont susceptibles. »"
    ],
    etapes:[

      /* ---- 1. Sous la station — LABYRINTHE (non ratable) ---- */
      { indice:"Dans la grande salle de la station, la trappe de visite des conduits. Descends trouver le C-409.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q21/1.png",
        arrivee:[
          "Une trappe ronde s'ouvre dans le sol, entre deux bancs, avec un soupir de joint sec, et un caisson sur pattes recule d'un pas pour te laisser passer, l'œil éteint et l'air vaguement vexé. En dessous, il fait noir et sec. Des conduits partout, gros comme des troncs, qui se croisent, plongent, remontent, chacun marqué d'un matricule au pochoir sous la poussière bleue : C-401, C-402, C-407…",
          "« C-409, c'est celui qui siffle. Enfin, qui sifflait. Il siffle plus, c'est pour ça qu'il est bouché. C'est logique, si tu y penses. » Un silence pensif dans la radio. « J'y pense souvent. »"
        ],
        defi:{ type:"labyrinthe", colonnes:7, lignes:8,
          texte:["Sous la station, un dédale de conduits dans le noir, et de la poussière de pétales jusqu'aux chevilles."],
          consigne:"Quelque part sous la station, le conduit C-409 ◆ : à toi de le trouver.",
          bloque:"Un conduit te barre le passage : faut passer dessous, ou faire le tour. Avance case par case.",
          fini:"Une plaque, sous la poussière : MAAR-12-C-409.",
          reussite:[
            "Le C-409 est plus petit que les autres, et plus vieux, avec une trappe de visite tous les dix pas et, derrière chaque trappe, le silence. Tu colles l'oreille contre le métal : rien, pas un souffle. Tu ouvres la première trappe.",
            "Le conduit est plein, à ras bord, d'un bout à l'autre, de quelque chose de bleu."
          ] } },

      /* ---- 2. Le bouchon — TIR (ratable) ---- */
      { indice:"Sous la station, dans le conduit C-409. Débouche-le.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q21/2.png",
        arrivee:[
          "De l'ancolie. Le conduit est plein d'ancolie : des graines montées avec l'air de la ventilation ont germé dans le noir, et ça fait trois siècles de tiges pâles, de racines en pelote et de pétales fanés tassés comme du feutre. « Oh. » Un silence. « Ah oui. Je comprends mieux pourquoi ça siffle plus. »",
          "Un automate t'a suivi jusqu'à la trappe. Au bout de son bras, un souffleur, qu'il te tend sans te regarder, comme on tend un outil à quelqu'un qui n'est pas là.",
          "« Eux, ils nettoient pas les conduits. Les conduits, c'est le réseau ; le réseau, c'est la maintenance ; la maintenance, c'est moi. » Un bruit de chaise. « Bon, maintenant c'est toi. Mets le souffleur en marche : la ventilation va pousser les pelotes vers toi, et tu les éclates avant qu'elles se recollent. Elles se recollent. Je sais pas comment, mais elles se recollent. »"
        ],
        defi:{ type:"tir", cible:12, tirs:17, duree:30, couleur:"#8fb8ff",
          texte:["La ventilation pousse les pelotes de racines dans le conduit, une à une, de plus en plus vite."],
          consigne:"Éclate les pelotes au souffleur avant qu'elles ne sortent du conduit.",
          bouton:"Mettre le souffleur en marche",
          fini:"La dernière pelote éclate en pluie de pétales.",
          echec:"Les pelotes se recollent au fond du conduit, en un seul bouchon, plus serré qu'avant. Tu ressors couvert de bleu. Nouvelle tentative dans 5 h.",
          reussite:[
            "La dernière pelote éclate. Pendant une seconde, il ne se passe rien ; puis un souffle froid remonte le conduit d'un coup, comme si la station reprenait sa respiration, et le C-409 se met à siffler, une note longue, un peu fausse.",
            "« Il siffle. » La voix monte d'un ton. « Il siffle ! T'entends ? C'est beau. Enfin, c'est un sifflement. Mais c'est beau. »"
          ] } },

      /* ---- 3. Ce qui circule — ATTENTE (3 h) : la station est branchée au réseau (K23) ---- */
      { indice:"Dans le conduit C-409, la purge est lancée. Laisse le conduit se vider.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q21/3.png",
        arrivee:[
          "La ventilation tourne à plein et chasse ce qui reste vers les grilles du fond. Au milieu du conduit, maintenant propre, apparaît ce que l'ancolie cachait : un câble gainé de verre qui court le long de la paroi, et dedans, de la lumière qui passe, par paquets, régulière.",
          "« Tu peux remonter, hein. La purge, elle se fait toute seule. » Tu ne remontes pas."
        ],
        defi:{ type:"attente", duree:3*3600*1000,
          texte:["La purge vide le conduit, mètre après mètre. Le câble, lui, ne s'arrête jamais."],
          reussite:[
            "Tu as regardé passer la lumière pendant des heures, et à la fin, tu ne la regardes plus : tu la lis. Chaque paquet porte une ligne en ancien qui s'affiche une seconde sur le petit écran de la trappe de visite, APPEL, RELÈVE, RATIONS, APPEL, ACCUSÉ DE RÉCEPTION, et en tête de chaque ligne, toujours la même adresse : QUAI MAAR-3.",
            "Le quai de Silène, celui qui est sous l'anneau. Il parle jusqu'ici, à des jours de chez toi, par ce câble que l'ancolie étouffait, et les paquets vont et viennent à la même cadence que les vagues de la silène. La cadence de l'appel. Tu la connais par cœur.",
            "« Bah oui », fait la radio, comme si tu avais posé une question. « Tout est branché, les quais, les relais, les sondes, Ancolie aussi. C'est pour ça que c'était ma corvée : tout ce qui passe dans un câble, c'est à moi de l'entretenir. » Sa voix flanche. « Tout seul. Depuis… » Il cherche. « Depuis toujours, en fait. »"
          ] } },

      /* ---- 4. Un nom — CHOIX de Cercle (K25 : « Asulf ») ---- */
      { indice:"Remonte dans la grande salle de la station.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:{ selon:"bete.espece", defaut:"aucune", valeurs:{   /* v1.93j : la bête apparaît sur la bannière */
          chaume:"images/quetes/q21/4_chaume.png", braisillon:"images/quetes/q21/4_braisillon.png",
          sentinelle:"images/quetes/q21/4_sentinelle.png", goupille:"images/quetes/q21/4_goupille.png",
          iris:"images/quetes/q21/4_iris.png", aucune:"images/quetes/q21/4.png" } },
        arrivee:[
          "Quand tu remontes, la silhouette t'attend sur l'écran, les bras croisés, aussi contente d'elle qu'une tache noire peut l'être. Tu poses ta radio sur un banc. Le canal par lequel il te parle depuis la Gorge porte toujours le nom que l'appareil lui a donné : SOURCE INCONNUE — 42-U1F. Tu le regardes un moment. Quatre-deux-U-un-F : ça ne se dit pas, ça s'épelle. Tu effaces la ligne, et tu tapes à la place : ASULF.",
          "À l'autre bout, un silence. « … Attends. Mon canal a changé de nom. » Il le lit lettre par lettre, « A. S. U. L. F. », puis d'un coup : « Asulf. » Et il refait le chemin à voix haute, lentement, comme on démonte un réveil pour voir : « Quatre-deux… A. U, un… SUL. F. Oh. Oh, c'est malin. »",
          "Il le répète sur plusieurs tons, comme on essaie une veste devant une glace. « Asulf. ASULF. Asulf ? Ça se prononce, au moins. Personne m'a jamais prononcé. » Puis, très vite, comme pour rattraper quelque chose qui lui aurait échappé : « C'est pas réglementaire, hein. Je le garde quand même. Le dis à personne. »"
        ],
        defi:{ type:"choix",
          texte:["Le C-409 siffle sous tes pieds. Il te reste des racines plein les poches, le souffleur de l'automate dans les mains, et trois heures de trafic dans la tête."],
          options:[
            { texte:"Recopier dans ton carnet ce qui passait dans le câble : les lignes, l'adresse du quai, la cadence.",
              cercles:{ veilleurs:5 },
              journal:"Tu as recopié dans ton carnet trois heures de trafic du conduit C-409 : des pages de APPEL, RELÈVE, RATIONS. Asulf a trouvé ça « un peu inquiétant, comme passe-temps »." },
            { texte:"Garder les racines d'ancolie tirées du conduit. Adaya voudra voir ce qui pousse ici.",
              cercles:{ racines:5 },
              journal:"Tu as gardé dans un bocal les racines d'ancolie tirées du conduit. Asulf : « Tu ramasses les déchets, toi ? Chez nous, ça fait un formulaire. Trois, même. »" },
            { texte:"Démonter le souffleur de l'automate pour voir comment c'est fait, et le remonter avant qu'il le réclame.",
              cercles:{ assembleurs:5 },
              journal:"Tu as démonté le souffleur de l'automate, puis tu l'as remonté. Il te reste une vis. Asulf : « Il en reste toujours une. C'est la règle. Personne sait d'où elle vient. »" }
          ],
          reussite:[
            "« Bon. » Asulf a repris sa voix de fiche. « Corvée numéro un : faite. Ton calculateur : toujours en panne, mais c'est noté. Silène, Ancolie, tu vas, tu viens ; le reste, quand j'aurai réparé. Le marché tient. Demain, je te trouve autre chose, j'ai une liste. » Un bruit de papier qu'il n'a sûrement pas. « Elle est longue. Elle est très longue. Tu vas adorer. »",
            "Sous tes pieds, le C-409 siffle sa note fausse. Dehors, les automates taillent l'ancolie le long des allées. Ta bête s'est couchée sous un banc, ses marques éteintes ; elle a l'air de bouder."
          ] } }
    ],
    recompense:{ credits:2400, xp:235, flags:{} }   // K35, K39 : pas de PA
  },

  /* ---------------- Q22 — La zone chaude (réécrit le 22/10, v1.92 : K53, texte seul) ----------------
     Épreuves, cibles, choix, ordre des options, récompense : inchangés (vérifié par
     outils/o_texteseul.js) ; les bannières de PROMPTS_IMAGES_QUETES.md restent justes. */
  /* ⚠ Gardé : « Sinon, pas de calculateur » (K54). */
  {
    id:"q22",
    nom:"La zone chaude",
    donneur:"Asulf",
    donneurImg:"images/quetes/asulf.png",
    donneurLieu:"La station d'Ancolie",
    lieuPrise:"station",
    intro:[
      "« Asulf, au rapport. » Il a l'air très content de le dire, alors il le redit, pour voir : « Asulf, au rapport. Ça sonne bien. On dirait quelqu'un. »",
      "« Deuxième corvée. Y a un relais de surface au pied du volcan, au nord-ouest : c'est lui qui porte la station jusqu'au réseau. Tous les après-midi, quand la roche chauffe, il décroche, et quand il décroche, je perds la station, les portes, les automates, les haut-parleurs, tout. Et ça, ça fait un rapport. » Sa voix baisse d'un cran, comme s'il récitait une malédiction. « <i>Relais MAAR-12, coupure, opérateur de maintenance : 42-U1F.</i> Avec mon matricule dessus. Un rapport avec mon matricule dessus, quelqu'un pourrait le lire, se demander pourquoi la maintenance s'occupe d'un relais d'Ancolie, et poser des questions. Je déteste les questions. »",
      "« Donc tu le répares. Sinon… » Il cherche une menace, et il la trouve. « Sinon, pas de calculateur. Toi tu restes coincé sur Maar, et moi je reste coincé avec mes rapports. Voilà, c'est du chantage. Je préfère le dire, comme ça on perd pas de temps. »",
      "Puis, beaucoup plus bas : « Et en rentrant… tu passes par chez toi ? Sur Silène ? J'ai entendu des trucs, à la radio, des gens qui parlent de <i>rations chaudes</i>. Chaudes. Exprès ? » Il n'attend pas la réponse. « Au dos de l'anneau, côté mer, y a une trappe de conduit. Personne passe jamais par là, sauf moi. Enfin, mes mains. Trois rations chaudes, et je te pose plus jamais de question. » Il réfléchit. « C'est faux. Je vais t'en poser plein. »"
    ],
    etapes:[

      /* ---- 1. La pente — TRAVERSÉE (ratable) : la zone chaude ---- */
      { indice:"Au nord-ouest d'Ancolie, au pied du volcan, le relais de surface. Monte jusqu'à lui.",
        cible:{ carte:"ancolie", x:640, y:520, r:120 }, leurres:[ { carte:"ancolie", lieu:"cratere" }, { carte:"ancolie", x:820, y:250, r:100 } ],
        image:"images/quetes/q22/1.png",
        arrivee:[
          "Au nord-ouest, l'ancolie s'éclaircit, roussit, puis cède. Le sol devient noir, fendu de veines orange qui battent doucement, comme un pouls, et l'air tremble, encore plus mince qu'en bas. Ta bête marche dans tes pas, ses marques éteintes. Là-haut, sur une crête, le relais : un mât planté dans la roche, à moitié couché, et un boîtier gravé du carré qui fume un peu.",
          "Entre lui et toi, une coulée refroidie. Refroidie dessus, en tout cas. « Fais attention où tu mets les pieds », te conseille Asulf, avant d'avouer : « Je dis ça, j'en sais rien. J'ai jamais mis les pieds nulle part. »"
        ],
        defi:{ type:"traversee", colonnes:7, lignes:9, lave:19, plaques:3,
          pariForce:"La croûte cède — mais rien ne permettait de le savoir : tu t'y attendais, et tu te rattrapes à temps. Ta plaque tient.",
          texte:["Une coulée dont la croûte cache des poches brûlantes. Chaque case franchie te dit combien de poches la touchent."],
          reussite:[
            "Tu poses la main sur le mât ; il est chaud comme une pierre de four. Sur le boîtier, une plaque, RELAIS DE SURFACE — MAAR-12/2, et sous elle une petite lampe d'état, rouge, qui hésite."
          ] } },

      /* ---- 2. Le relais — RÉACTION EN CHAÎNE (ratable) ---- */
      { indice:"Au pied du volcan, le relais de surface MAAR-12/2. Relance ses bornes.",
        cible:{ carte:"ancolie", x:640, y:520, r:120 },
        image:"images/quetes/q22/2.png",
        arrivee:[
          "Le boîtier s'ouvre sur une grille de cellules reliées par des pistes de cuivre. La chaleur a cuit les soudures : par endroits le cuivre a bleui, ailleurs il a fondu en perles.",
          "« Faut relancer les bornes. Toutes. » Asulf lit sa notice à voix haute, en détachant chaque mot : « <i>Réamorçage par impulsion, propagation sur deux segments, au-delà perte de charge.</i> Ça veut dire… tu donnes un coup de jus, et ça passe aux voisins. Pas trop loin. Deux voisins. Ou deux pistes, c'est pareil ? » Il réfléchit, et ça s'entend. « C'est pas pareil. Et t'en as pas beaucoup, des coups de jus : le relais a plus beaucoup de jus, c'est pour ça qu'il est en panne. Tout se tient. »"
        ],
        defi:{ type:"reaction", colonnes:7, lignes:5, impulsions:3, bornes:8, portee:2, essais:2,
          texte:["Des bornes à relancer, des pistes à moitié fondues, et à peine de quoi donner trois impulsions."],
          consigne:"Choisis où donner tes impulsions (touche un point ; encore une fois pour l'enlever), puis lance.",
          bouton:"Donner les impulsions",
          fini:"Toutes les bornes s'allument.",
          echec:"Les pistes crachent une gerbe d'étincelles, puis se taisent. Le cuivre a trop chauffé : il faut le laisser refroidir. Nouvelle tentative dans 5 h.",
          reussite:[
            "Les bornes s'allument une à une, ambre, puis vert. Le mât se redresse d'un cran en grinçant, et la petite lampe d'état passe au vert pour ne plus bouger. Au centre de la plaine, très loin, une lumière de la station cesse de clignoter et devient fixe.",
            "« Ah ! J'ai la station. J'ai tout, les portes, les automates, j'ai même une caméra que je savais pas que j'avais. Oh, c'est toi ? T'es tout petit, vu d'en haut. Et tout rouge. C'est normal, le rouge ? Vous êtes rouges, chez vous ? » Tu regardes tes mains : elles sont noires de suie, et rouges de chaleur.",
            "« Bon. Maintenant… » Tu l'entends se tortiller sur sa chaise. « Les rations. »"
          ] } },

      /* ---- 3. Chaud — LIVRAISON à la trappe (K46) ---- */
      { indice:"Sur Silène, au dos de l'anneau, côté mer : la trappe de conduit. Trois rations chaudes.",
        cible:{ x:322, y:1050, r:80 }, leurres:[ { x:450, y:915, r:80 }, { x:452, y:1172, r:80 }, { x:660, y:1300, r:80 } ],
        image:"images/quetes/q22/3.png",
        arrivee:[
          "Le dos de l'anneau. Personne ne vient jamais de ce côté : le rempart d'un côté, la mer de l'autre, et entre les deux la bande de terre nue, entretenue au cordeau. Ta bête lève la tête, et ses marques se rallument une à une, comme si elle rentrait chez elle.",
          "Au pied du mur, à moitié enfouie dans le talus, une trappe ronde, grande comme une assiette, gravée du carré. Ni poignée, ni serrure. Un déclic, et elle s'entrouvre d'un doigt, de l'intérieur.",
          "« C'est moi », chuchote Asulf, avant de se reprendre aussitôt. « Enfin, c'est ma main. Enfin, c'est un bras de maintenance que je pilote, qui passe par les conduits. Moi je bouge pas, hein, moi je suis à mon poste. Mets-les là. Doucement. »"
        ],
        defi:{ type:"livraison", objets:{ fab_ration_chaude:3 },
          texte:["Trois rations chaudes. Les Biotech en fabriquent ; la Boutique en vend."],
          reussite:[
            "Un bras articulé, fin comme une patte d'insecte, sort de la trappe. Il prend les rations une à une, avec une délicatesse infinie, et la trappe se referme. Long silence. Puis, dans la radio, un bruit d'emballage qu'on déchire, et un autre silence, plus long encore.",
            "« C'est chaud. » Il le redit plus fort, scandalisé : « C'est CHAUD. Ça brûle la langue. Pourquoi ça brûle la langue ? C'est voulu ? C'est complètement irresponsable. C'est génial. » La mastication reprend. « Je vais en manger une autre. Juste pour vérifier. »"
          ] } },

      /* ---- 4. Pourquoi — CHOIX de Cercle ---- */
      { indice:"Au dos de l'anneau, devant la trappe. Asulf n'a pas fini de manger.",
        cible:{ x:322, y:1050, r:80 },
        image:"images/quetes/q22/4.png",
        arrivee:[
          "Il a mangé les trois, d'affilée, après avoir juré qu'il en garderait pour demain. Puis il se tait longtemps, et quand il reparle, ce n'est plus sa voix de fiche.",
          "« Dis. Je te fais du chantage, et toi tu m'apportes à manger chaud. C'est pas logique. Chez nous, quand c'est pas logique, on ouvre un dossier. » Il réfléchit, visiblement. « J'ouvre pas de dossier. Je demande, c'est tout. »"
        ],
        defi:{ type:"choix",
          texte:["Il attend une réponse, et tu ne sais pas trop laquelle lui donner."],
          options:[
            { texte:"Frapper deux coups sur la trappe, comme on frappe à une porte, et repartir.",
              cercles:{ racines:5 },
              journal:"Tu as frappé deux coups sur la trappe et tu es reparti. Derrière toi, après un long moment, deux petits coups ont répondu, de l'intérieur." },
            { texte:"Glisser dans la fente un mot griffonné : comment on réchauffe une ration.",
              cercles:{ langues:5 },
              journal:"Tu as glissé un mode d'emploi dans la trappe. Asulf : « <i>Mettre au chaud.</i> Au chaud OÙ ? Avec QUOI ? Ici rien n'est chaud. Rien n'est bien fait. » Il l'a gardé quand même." },
            { texte:"T'asseoir dos au rempart et attendre, sans rien dire, qu'il ait fini de parler tout seul.",
              cercles:{ veilleurs:5 },
              journal:"Tu t'es assis dos au rempart jusqu'à ce qu'Asulf se taise. Il a parlé longtemps, de barres protéinées surtout. Puis il a dit : « T'es encore là ? » Et il n'a plus rien dit, mais il n'a pas coupé." }
          ],
          reussite:[
            "« Bon. » Il renifle. « Demain, une corvée au froid. Prends… comment vous dites ? Un pull. Prends un pull. »",
            "La trappe se referme tout à fait. Ta bête reste à la regarder un moment, ses marques allumées, puis elle te suit."
          ] } }
    ],
    recompense:{ credits:2500, xp:245, flags:{} }
  },

  /* ---------------- Q23 — Ce qui brille sous la glace (réécrit le 22/10, v1.92 : K53, texte seul) ----------------
     Épreuves, cibles, choix, ordre des options, récompense : inchangés (vérifié par
     outils/o_texteseul.js) ; les bannières de PROMPTS_IMAGES_QUETES.md restent justes. */
  {
    id:"q23",
    nom:"Ce qui brille sous la glace",
    donneur:"Asulf",
    donneurImg:"images/quetes/asulf.png",
    donneurLieu:"La station d'Ancolie",
    lieuPrise:"station",
    intro:[
      "« Problème. » Asulf a sa voix de fiche, mais la fiche tremble un peu. « J'ai un automate en moins. Le numéro 7. Il entretient les balises d'approche le long des allées, jusqu'au nord-est, et y a trois jours il est parti redresser la balise du bord des Glaces. Il est jamais revenu. Il émet encore, mais il dit n'importe quoi. Comme moi le matin. »",
      "« Moi, l'automate, je m'en fiche. Mais à l'inventaire, il en manque un, et l'inventaire, c'est comme l'appel : on compte les machines comme on se compte, nous. Si le compte est faux, quelqu'un recompte. Et si quelqu'un recompte… » Il ne finit pas.",
      "« Va me le chercher. Il fait froid, là-bas, paraît-il. Je sais pas ce que c'est, froid : ici c'est toujours dix-neuf degrés. Réglementaire. »",
      "Puis, l'air de rien, beaucoup trop l'air de rien : « Et… sur Silène, ils parlent tout le temps d'un truc. La sporelle. C'est quoi, la sporelle ? Ça se mange ? Ça se boit ? » Un bruit de clavier. « Chez nous, c'est interdit. Je viens de vérifier. Ça donne envie. »"
    ],
    etapes:[

      /* ---- 1. La balise du nord — TRIANGULATION (ratable) : source FIXE, au lac gelé ---- */
      { indice:"Au nord-est d'Ancolie, au bord des Glaces : l'automate n°7 émet encore. Trouve-le.",
        cible:{ carte:"ancolie", x:1850, y:480, r:300 },
        image:"images/quetes/q23/1.png",
        arrivee:[
          "Au nord-est, l'ancolie se fait rare, puis blanche de givre, et le vent descend des Glaces sans jamais s'arrêter. Ta bête se colle à tes jambes. Plus loin gît une balise d'approche, couchée dans la neige : celle que le 7 était parti redresser.",
          "« Il émet sur une fréquence de service, je te la passe. Plus c'est fort, plus t'es près. C'est comme un jeu. » Une pause, le temps d'un doute. « Vous avez des jeux, chez vous ? Nous, on a l'appel. C'est pas un jeu. »"
        ],
        defi:{ type:"triangulation", source:{ x:1780, y:600 }, minReleves:3, fouilles:3, precision:70,
          texte:["L'automate émet, faiblement, quelque part sous la neige. Son signal se lit sur ta radio."],
          trouve:"Sous une croûte de neige, une patte de métal. Puis une autre.",
          echec:"Le vent a tout recouvert, et ton souffle est trop court pour chercher encore. Tu rentres. Nouvelle tentative dans 5 h.",
          reussite:[
            "L'automate n°7 est là, au bord d'un lac gelé, à demi enseveli : un caisson sur six pattes, deux bras repliés, un œil rouge qui clignote faiblement, les pattes prises dans la glace jusqu'aux genoux.",
            "« Le 7 ! » Asulf a presque l'air ému. « Il est entier ? Dis-moi qu'il est entier. Il est inventorié. »"
          ] } },

      /* ---- 2. Sous la glace — GOUPILLES (ratable) : la Sélénite (K13, K48) ---- */
      { indice:"Au lac gelé, au nord-est d'Ancolie. Dégage l'automate.",
        cible:{ carte:"ancolie", x:1780, y:600, r:90 },
        image:"images/quetes/q23/2.png",
        arrivee:[
          "Il n'est pas tombé : il travaillait. Autour de lui, la glace est taillée en marches nettes, au millimètre, comme il taille l'ancolie le long des allées. Mais ce qu'il a dégagé, ce n'est pas une balise. Dans la glace bleue, des aiguilles pâles, laiteuses, fines comme des cheveux et longues comme la main, poussent en bouquets vers la surface, et quand le vent passe, elles brillent.",
          "Un automate entretient ce qui brille : c'est sa fonction. Il a creusé pour les atteindre, et la glace s'est refermée sur ses pattes.",
          "« Des cailloux qui brillent. Super. Passionnant. » Asulf n'a pas l'air passionné. « Moi, je veux mon automate. Sors-le de là, et casse rien : je te rappelle qu'il est inventorié. »"
        ],
        defi:{ type:"goupilles", nb:6, felures:2,
          texte:["Six pattes prises dans la glace, et des aiguilles tout autour, qui cassent pour un rien."],
          consigne:"Dégage chaque patte à petits coups, au bon moment : quand le curseur passe dans le vert.",
          libelle:"Patte", bouton:"Commencer", boutonCoup:"Frapper",
          fele:"La glace craque et une aiguille éclate en poussière blanche. La patte tient encore. Reprends depuis la première, plus doucement.",
          echec:"Un coup de trop : la glace se fend en étoile et se referme plus serrée. Laisse le froid la ressouder. Nouvelle tentative dans 5 h.",
          fini:"La dernière patte se libère.",
          reussite:[
            "La sixième patte se libère d'un coup. L'automate se redresse, chancelle… et se remet aussitôt à tailler la glace, là où il en était. « Non non non non. Rentre. RENTRE. » Un bruit de clavier frénétique : l'automate s'arrête, pivote, et repart vers la station sans se presser, en boitant d'une patte.",
            "Tu restes au bord du lac. Les aiguilles sont toujours là ; tu en touches une du bout du gant, elle ploie, puis se fend d'un coup en deux morceaux mats, et toute sa lumière est partie. Elles sont trop jeunes. Elles poussent : à la base des plus grandes, la glace s'écarte couche après couche, comme une porte qu'on pousserait très lentement.",
            "Tu sais ce que c'est. Du Cristal de Sélénite, celui que les ateliers réclament pour leurs plus beaux ouvrages, et que personne, nulle part, n'a jamais trouvé.",
            "« Laisse tes cailloux. Les automates disent qu'ils poussent. Enfin, ils disent ça en code d'entretien, et ça veut dire <i>pousse</i>, ou <i>fuite</i>, ou <i>joint de dilatation</i>. Je penche pour pousse. Quatre jours, à peu près. » Il renifle. « Je suis pas jardinier. »"
          ] } },

      /* ---- 3. La sporelle — CHOIX de Cercle, payé en sporelle (fil comique, K1) ---- */
      { indice:"Sur Silène, la trappe au dos de l'anneau. Apporte trois brins de sporelle : Asulf veut goûter.",
        cible:{ x:322, y:1050, r:80 }, leurres:[ { x:450, y:915, r:80 }, { x:452, y:1172, r:80 }, { x:660, y:1300, r:80 } ],
        image:{ selon:"bete.espece", defaut:"aucune", valeurs:{   /* v1.93l : la bête apparaît sur la bannière */
          chaume:"images/quetes/q23/3_chaume.png", braisillon:"images/quetes/q23/3_braisillon.png",
          sentinelle:"images/quetes/q23/3_sentinelle.png", goupille:"images/quetes/q23/3_goupille.png",
          iris:"images/quetes/q23/3_iris.png", aucune:"images/quetes/q23/3.png" } },
        arrivee:[
          "Ta bête se rallume dès que tu poses le pied sur Silène. Au pied de l'anneau, la trappe est déjà entrouverte : il guettait.",
          "« T'en as ? De la sporelle ? Montre. » Le bras de maintenance sort à moitié, rentre, ressort. « Je suis pas pressé. Je demande. »"
        ],
        defi:{ type:"choix",
          texte:["Trois brins de sporelle. Comment les lui donner ?"],
          options:[
            { texte:"Lui montrer d'abord, devant l'œil du bras, comment on la mâche : lentement, un brin à la fois.",
              cout:{ sporelle:3 }, cercles:{ langues:5 },
              journal:"Tu as montré à Asulf comment on mâche la sporelle. Il a mâché les trois brins d'un coup. « J'ai bien regardé, hein. J'ai juste pas écouté. »" },
            { texte:"Les lui glisser avec leur motte de terre, pour qu'il voie que ça pousse dans quelque chose.",
              cout:{ sporelle:3 }, cercles:{ racines:5 },
              journal:"Tu as donné à Asulf trois brins de sporelle dans leur motte. Il a gardé la terre. Il dit qu'elle sent « le dehors, en plus petit »." },
            { texte:"Glisser avec les brins les deux morceaux de l'aiguille que tu as cassée au lac. Ce qui est cassé, ça se garde.",
              cout:{ sporelle:3 }, cercles:{ eclats:5 },
              journal:"Tu as glissé l'aiguille cassée avec la sporelle. Asulf : « Un caillou mort ? Merci. » Le lendemain, il l'avait posée sur son écran. « Pour caler. Il est bancal, mon écran. Rien n'est bien fait. »" }
          ],
          reussite:[
            "Le bras attrape la sporelle et disparaît. Une mastication, longue. « C'est… amer. » Il mâche encore. « Non. C'est… Oh. Oh là. »",
            "Puis plus rien. Tu crois qu'il a coupé, mais au bout d'un moment sa voix revient, plus lente, presque rêveuse, une voix que tu ne lui connais pas : « Dis. Dehors. Quand il pleut, ça mouille partout ? Même sur la tête ? Même quand on veut pas ? »",
            "Tu lèves les yeux vers un ciel tout sec, et tu lui expliques que oui : partout, même sur la tête, même quand on ne veut pas, et que c'est un peu tout l'intérêt. Un long silence. « … Oublie. Je demandais pour un ami. » Il s'arrête net. « J'ai pas d'ami. Bon. Demain, l'automate. Il boite. »"
          ] } }
    ],
    /* K48 : le gisement de Sélénite (au lac gelé) devient visible ; l'aiguille pousse (selenite.js). */
    recompense:{ credits:2600, xp:260, flags:{ seleniteConnue:true } }
  },

  /* ---------------- Q24 — Les automates (réécrit le 22/10, v1.92 : K53, texte seul) ----------------
     Épreuves, cibles, choix, ordre des options, récompense : inchangés (vérifié par
     outils/o_texteseul.js) ; les bannières de PROMPTS_IMAGES_QUETES.md restent justes. */
  {
    id:"q24",
    nom:"Les automates",
    donneur:"Asulf",
    donneurImg:"images/quetes/asulf.png",
    donneurLieu:"La station d'Ancolie",
    lieuPrise:"station",
    intro:[
      "« Le 7 boite. » Asulf a la voix de quelqu'un qui n'a pas dormi. « Il est rentré, il s'est mis dans un coin, et depuis hier il taille le même brin d'ancolie. Le même. Il en reste rien, du brin. Il taille l'air. »",
      "« Faut l'ouvrir et le remonter. Je te guide, j'ai la notice. » Bruit de pages. « Elle est en procédure, je vais traduire. Je traduis bien. » Il se racle la gorge, déjà moins sûr de lui. « Je traduis. »",
      "Puis, plus bas : « Et après… tu repasses par la trappe ? Avec… tu sais. La chose amère. Pour le moral de l'équipe. » Une pause, honnête. « L'équipe, c'est moi. »"
    ],
    etapes:[

      /* ---- 1. Le caisson — RANGEMENT (non ratable, casse-tête) ---- */
      { indice:"Dans la grande salle de la station, l'automate n°7. Remets-le en état.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q24/1.png",
        arrivee:[
          "Dans un coin de la grande salle, l'automate n°7 taille le vide, patiemment, de la pointe de sa pince. Tu le couches sur le flanc ; il se laisse faire, et il continue de tailler, couché. Son capot s'ouvre sur un caisson presque vide : la moitié de ce qu'il avait dans le ventre est restée au lac, et les autres automates l'ont ramassée pour la poser à côté de lui, en vrac, dans un bac.",
          "« La notice dit », lit Asulf, « <i>Réintégration des sous-ensembles selon gabarit, tolérance nulle, contrôle par la fonction.</i> » Il réfléchit, et ça s'entend. « C'est-à-dire : tu mets tout dedans. Tout. Et si ça bouge, ça boite. »"
        ],
        defi:{ type:"rangement", colonnes:6, lignes:5, min:3, max:6,
          texte:["Des modules de toutes les formes, et un caisson qui n'a pas une case de trop."],
          consigne:"Remets tous les modules dans le caisson. Il n'y a pas de place perdue : s'il reste un trou, c'est qu'un module est mal tourné.",
          bute:"Ça ne rentre pas là : le module dépasse, ou il en chevauche un autre.",
          fini:"Le dernier module claque dans son logement.",
          reussite:[
            "Le dernier module claque dans son logement, et le capot se referme tout seul. L'automate cesse de tailler d'un coup, comme on arrête de parler quand quelqu'un entre, et sur son flanc un petit écran s'allume : REPRISE — CODE OPÉRATEUR REQUIS."
          ] } },

      /* ---- 2. Comment ils lisent — MÉMOIRE (ratable) : les matricules (K16 approfondi) ---- */
      { indice:"Dans la grande salle, l'automate n°7 attend son code de reprise.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q24/2.png",
        arrivee:[
          "« Ah, il veut le code. Je te le dicte. » Asulf se racle la gorge. « Mémo-Reprise-Unité-Sept, Opérateur-Maintenance, Bloc-B, Alinéa-Douze… » Il s'arrête net. « Non. Ça, c'est le nom de la procédure. Le code, il est sur son écran. Il te le montrera une fois, une seule : il est comme ça. »",
          "« Et t'inquiète pas s'il te regarde pas. Il te voit pas. Ils lisent pas les têtes, eux, ils lisent le réseau. Chez nous, chaque combinaison dit qui elle est, tout le temps, à toutes les machines, et le relais du volcan porte ça jusqu'ici. Moi, je suis dans ma combinaison, à des jours d'ici, et pour lui je suis là, juste à côté. Toi, t'as pas de combinaison qui parle. Pour eux, t'es du décor. » Il cherche le mot juste, et il a l'air content de lui quand il le trouve. « Un décor qui bouge. »"
        ],
        defi:{ type:"memoire", duree:7000, compacte:true,
          texte:["L'écran de l'automate va afficher sa fiche, et son code de reprise. Une fois."],
          info:[
            "AUTOMATE 7 — ENTRETIEN DES BALISES — QUAI MAAR-12",
            "OPÉRATEUR LU : 42-U1F — PAR : RÉSEAU / RELAIS MAAR-12/2",
            "PERSONNEL PRÉSENT : 1",
            "CODE DE REPRISE : 7 — B — 12 — 409"
          ],
          question:"« Alors, le code ? »",
          reponses:["7-B-12-409"],
          fini:"L'automate accepte le code.",
          echec:"Le code ne passe pas. L'écran s'éteint, et l'automate se remet à tailler l'air. Il faudra qu'il se rendorme pour recommencer. Nouvelle tentative dans 5 h.",
          reussite:[
            "Le code passe. L'automate se redresse sur ses six pattes, sans boiter, fait un pas, deux, pivote… et s'arrête face au vide, juste à côté de toi, à hauteur d'homme. Son œil rouge s'allume, puis passe au vert, et une voix plate, sans souffle, annonce : OPÉRATEUR 42-U1F — PRÉSENT.",
            "Il salue l'air. L'endroit exact où, pour lui, Asulf est debout.",
            "La radio reste muette un long moment. « Il croit que je suis là. À côté de toi. » Tu l'entends sourire. « C'est bête. Ça me fait plaisir. »"
          ] } },

      /* ---- 3. Encore — LIVRAISON à la trappe (fil comique) ---- */
      { indice:"Sur Silène, la trappe au dos de l'anneau. Quatre brins de sporelle, pour le moral de l'équipe.",
        cible:{ x:322, y:1050, r:80 }, leurres:[ { x:450, y:915, r:80 }, { x:452, y:1172, r:80 }, { x:660, y:1300, r:80 } ],
        image:"images/quetes/q24/3.png",
        arrivee:[
          "La trappe s'ouvre avant même que tu arrives au pied du mur : le bras de maintenance est déjà dehors, la pince ouverte, qui attend. Ta bête s'est rallumée, et elle le regarde de travers.",
          "« T'en as ? Pose. Pose-les. »"
        ],
        defi:{ type:"livraison", objets:{ sporelle:4 },
          texte:["Quatre brins de sporelle."],
          reussite:[
            "La pince se referme sur la sporelle, et la trappe claque si vite qu'elle te pince presque les doigts. Mastication, soupir. « Ça, c'est le dehors. Enfin, je crois. J'y suis jamais allé, dehors. »",
            "« Dis. La prochaine fois, au lieu d'une corvée… tu me racontes un truc ? Un truc de dehors, n'importe quoi. Ce que t'as mangé. La couleur du ciel. Ici, le ciel, c'est un plafond. Il est beige. »"
          ] } },

      /* ---- 4. Des nouvelles du dehors — CHOIX : la quête « compétence » du lot (K35) ---- */
      { indice:"Au dos de l'anneau, devant la trappe. Asulf attend des nouvelles du dehors.",
        cible:{ x:322, y:1050, r:80 },
        image:"images/quetes/q24/4.png",
        arrivee:[
          "« Alors ? » Le bras ressort, lentement. Au bout, à côté de la pince, il y a un œil de caméra, tout petit, qui fait le point sur toi. « Vas-y. Raconte. »",
          "Tu commences à lui raconter, et tu t'arrêtes au bout de trois phrases : il a une caméra, et il y a des choses qui se montrent mieux qu'elles ne se racontent."
        ],
        defi:{ type:"choix",
          texte:["Qu'est-ce que tu lui montres du dehors ?"],
          options:[
            { texte:"Tenir ta radio ouverte face au vent, longtemps, pour qu'il entende la mer, et la silène qui frémit quand la vague passe.",
              cercles:{ langues:5 },
              journal:"Tu as tenu ta radio face au vent. Asulf n'a rien dit pendant tout ce temps. À la fin : « C'est ça, le bruit du dehors ? Ça fait peur. Refais-le demain. »" },
            { texte:"Arracher une motte de terre au talus et la tenir devant la caméra, pour qu'il voie tout ce qui grouille dedans.",
              cercles:{ racines:5 },
              journal:"Tu as montré à Asulf une motte de terre de Silène, et tout ce qui vit dedans. Il a crié. Puis il a demandé si on pouvait la garder." },
            { texte:"Soulever ta bête jusqu'à la caméra, pour qu'il voie ses marques s'allumer quand la vague passe.",
              cercles:{ veilleurs:5 },
              journal:"Tu as montré ta bête à Asulf, ses marques allumées. Il a mis longtemps à parler. « Elle brille. Pourquoi elle brille ? Elle est inventoriée ? » Tu lui as répondu qu'elle n'était à personne. « Pas inventoriée. Tant mieux. »" }
          ],
          reussite:[
            "« Bon. » Le bras rentre. « Tu sais quoi ? Moins de corvées. Plus de… ça. » Il s'entend, et se rattrape aussitôt : « J'ai dit ça ? J'ai pas dit ça. La corvée de demain est très importante. Elle est très longue. »",
            "Puis, plus bas : « Le réseau rame, depuis qu'on a débouché le C-409. Il passe plus de choses par la station, faudra trier. Pendant l'appel. » Il hésite. « Je pourrai pas t'aider, pendant l'appel. »"
          ] } }
    ],
    recompense:{ credits:2700, xp:270, flags:{} }
  },

  /* ---------------- Q25 — Radié (couche 2, K31) (réécrit le 22/10, v1.92 : K53, texte seul) ----------------
     Épreuves, cibles, choix, ordre des options, récompense : inchangés (vérifié par
     outils/o_texteseul.js) ; les bannières de PROMPTS_IMAGES_QUETES.md restent justes. */
  /* ⚠ Gardé : l'indice du retournement des calques (« en écho », ét. 2, v1.87f). */
  {
    id:"q25",
    nom:"Radié",
    donneur:"Asulf",
    donneurImg:"images/quetes/asulf.png",
    donneurLieu:"La station d'Ancolie",
    lieuPrise:"station",
    intro:[
      "« Petite corvée, aujourd'hui. Toute petite. » Asulf parle trop vite. « Depuis qu'on a débouché le C-409, il passe deux fois plus de trafic par la station, et la station, elle garde tout ce qui passe, au cas où. Sa mémoire est pleine. Faut faire le tri. »",
      "« Ce soir, y a l'appel. Pendant l'appel, tout le registre passe dans le câble, ligne par ligne, et la station en fait une copie, et une copie de la copie. Tu regardes, tu repères les doubles, je les efface. Facile. »",
      "« Moi, pendant l'appel, je peux pas. Pendant l'appel, on répond, tout le monde répond. On dit… » Un bruit, comme un sigle avalé de travers. « … ça se dit pas chez vous. Disons qu'on dit : je suis là. Toutes les relèves, toute ma vie. » Il essaie de rire, et ça marche à moitié. « Je serai occupé à exister. »"
    ],
    etapes:[

      /* ---- 1. L'appel — ATTENTE (2 h) ---- */
      { indice:"Dans la grande salle de la station, ce soir : l'appel passe dans le câble.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q25/1.png",
        arrivee:[
          "La grande salle bourdonne. Sur tous les écrans à la fois, des lignes se mettent à défiler en ancien, bleu glacier, plus vite que tu ne peux les lire : l'appel. Tu t'assieds sur un banc.",
          "Dans la radio, Asulf ne dit plus rien. Tu entends seulement, très loin derrière lui, d'autres voix, des centaines, qui répondent toutes la même chose, chacune à son tour."
        ],
        defi:{ type:"attente", duree:2*3600*1000,
          texte:["L'appel passe. Il prend son temps : il a trois siècles d'avance."],
          reussite:[
            "Ça ne s'arrête pas. Des milliers de lignes, des matricules, des relèves, des postes : chaque ligne appelée, chaque ligne qui répond. Puis, après le dernier matricule, une autre liste commence, en caractères plus serrés. PERSONNEL NON ÉVACUÉ. Pas des matricules : des lignées. Des noms qui ont trois cents ans, et pour chacun, au bout, la même mention : À EMBARQUER.",
            "Ce sont les quatre-vingts, et tous ceux qui sont nés d'eux. Quelque part dans ces lignes, il y a la tienne."
          ] } },

      /* ---- 2. Les doubles — CALQUES (ratable) : la cadence de l'appel ---- */
      { indice:"Dans la grande salle de la station : trie le registre. Superpose les trois copies de l'appel.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q25/2.png",
        arrivee:[
          "La station a gardé l'appel en trois copies, mal calées l'une sur l'autre : celle du câble, celle de sa mémoire, celle des réponses. Tant qu'elles ne se superposent pas, elle ne sait pas ce qui est en double.",
          "La cadence est la même dans les trois : celle de l'appel, celle de la silène, celle des bêtes. Tu la connais par cœur. Et les réponses reviennent comme est toujours revenu ce qui répond à l'appel, depuis le bout du bras est : en écho."   // v1.87f : l'indice du retournement (gardé tel quel en v1.92)
        ],
        defi:{ type:"calques",
          noms:["L'appel","La mémoire de la station","Les réponses"],   // v1.87f : « Les réponses » reviennent en écho, donc à l'envers (comme en Q15) : ⇄
          texte:["Trois copies de l'appel, sur trois bandes. Cale-les, et les doubles s'effaceront d'eux-mêmes."],
          reussite:[
            "Les trois bandes n'en font plus qu'une. Sur les écrans, les doubles s'éteignent par milliers, ligne après ligne, et la station pousse un long soupir de ventilation : sa mémoire respire.",
            "Il ne reste qu'une ligne qui ne s'aligne avec rien. Elle est appelée à chaque cycle, dans la première liste, et elle ne répond jamais. Pourtant, depuis trois cents ans, personne ne l'a effacée."
          ] } },

      /* ---- 3. Sorn, E. — ÉNIGME : la trace (R2, K31) ---- */
      { indice:"Dans la grande salle de la station : la ligne qui ne répond jamais.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q25/3.png",
        arrivee:[
          "Tu l'ouvres. Elle est plus vieille que les autres, assez vieille pour avoir encore un nom. SORN, E. — TECHNICIEN RELAIS — DÉSERTION — IDENTITÉ RADIÉE — NE PAS RÉINTÉGRER.",
          "Tu connais ce nom. Tu l'as lu sur le registre du poste, au tout début ; le sas l'a refusé, le lecteur du Perchoir aussi. Il est rayé partout. Mais au bout de la ligne, il y a un dernier champ, et celui-là n'est pas rayé : LIGNÉE : À EMBARQUER.",
          "Le nom ne compte plus, pour personne. Mais tout ce qui est né de lui est toujours sur la liste, comme tout le monde dehors. On ne l'appelle pas pour qu'il réponde ; on l'appelle pour savoir qu'il manque.",
          "Dans la radio, l'appel est fini. Asulf est revenu, et il ne dit rien. Il regarde la même ligne que toi, sur son écran."
        ],
        defi:{ type:"enigme",
          texte:"Sorn, E. était du dedans, de garde au quai. Il est sorti sans embarquer.",
          question:"Et quelqu'un du dedans qui sortirait aujourd'hui sans embarquer, que deviendrait-il, dans ce registre ?",
          motsCles:["radi","raye","deserte","desertion","deserteur","ne pas reintegrer"],
          reponses:["comme sorn","comme lui","comme sorn e","la meme chose","pareil","comme sorn, e"],
          indice:"Relis la ligne de Sorn, E. Ce qu'on a écrit sur lui, on l'écrirait sur n'importe qui.",
          reussite:[
            "Radié. Comme lui, et sans nom, en plus : au-dedans, il n'y a plus de noms, rien que des matricules. Quatre signes, et trois mots derrière. Plus de porte, plus de ration, plus de relève ; et dehors, pour ce registre, rien qu'un non-évacué de plus, que les machines qu'il entretient lui-même viendraient chercher, comme elles cherchent tout le monde. Tu viens de le lire.",
            "Asulf ne dit rien pendant très longtemps. Quand il parle enfin, sa voix n'a plus de cailloux dedans. « Je savais. Enfin… je savais pas que je savais. On le sait tous, je crois. On le dit pas. »",
            "« Lui, au moins, il a un nom. On le lui a laissé pour pouvoir le rayer. Moi, ce serait juste quatre signes. »",
            "« J'allais faire une blague, là. » Rien ne vient. « J'en ai pas. »"
          ] } },

      /* ---- 4. Ce qu'on en fait — CHOIX de Cercle ---- */
      { indice:"Dans la grande salle de la station. La ligne de Sorn, E. est toujours à l'écran.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q25/4.png",
        arrivee:[
          "La ligne de Sorn, E. reste affichée sur l'écran du milieu ; les autres se sont éteints. Dans la grande salle, il n'y a plus que le bruit de la ventilation, et celui d'Asulf qui respire, très loin.",
          "Ta bête est venue se coucher contre tes pieds, ses marques éteintes comme toujours ici. Elle garde les yeux ouverts."
        ],
        defi:{ type:"choix",
          texte:["Que fais-tu de cette ligne ?"],
          options:[
            { texte:"La traduire en clair dans ton carnet, mot par mot, pour la porter un jour au vieux Sorn.",
              cercles:{ langues:5 },
              journal:"Tu as recopié en clair la ligne de Sorn, E. Asulf t'a regardé faire, puis il a demandé si tu allais la donner au vieux, et sans attendre : « T'as raison. Il a le droit de savoir qu'on l'appelle encore. »" },
            { texte:"Remonter la ligne dans la mémoire de la station, champ par champ, pour voir comment on raye un nom.",
              cercles:{ assembleurs:5 },
              journal:"Tu as démonté la ligne de Sorn, E. champ par champ. Une radiation, c'est trois mots et une date. Asulf : « C'est tout ? Trois siècles, pour trois mots ? Rien n'est bien fait. » Pour une fois, ça ne l'a pas fait rire." },
            { texte:"Éteindre l'écran, et rester assis dans la grande salle jusqu'au matin, pour qu'il ne soit pas seul.",
              cercles:{ racines:5 },
              journal:"Tu es resté dans la grande salle de la station jusqu'au matin. Asulf n'a presque rien dit. Vers l'aube, il a demandé : « T'es encore là ? » Tu as frappé deux fois sur le banc. « D'accord. »" }
          ],
          reussite:[
            "Au bout d'un moment, Asulf parle, tout bas. « Va voir tes vieux. Sur Silène. Celui qui porte le nom, et celle de la serre. Ils voudront savoir. »",
            "Il se tait encore, puis : « Moi, je bouge pas. » Et, comme si ça lui coûtait de l'ajouter : « Je peux pas. Maintenant, tu sais. »"
          ] } }
    ],
    recompense:{ credits:2800, xp:280, flags:{} }   // K39 : pas de PA avant Q30
  },
  /* ===========================================================
     v1.93 — LOT 3 (Q26 → Q30). K33, K53 ; K59 → K62 (22/10).
     =========================================================== */
  /* ---------------- Q26 — Pas aujourd'hui (Silène, la serre) ----------------
     Retour de K17 : Sorn et Adaya, à la serre. Le joueur raconte — v1.93p : il PARLE, au discours
     indirect, jamais entre guillemets ; il pose aussi ce qu'il rapporte, il dessine, il recopie. Fragments (R1) : Sorn apporte le SECOND VERROU de K32 (K60 :
     un registre lit des cases, pas des gens — tous embarqués, pour de vrai ou sur le
     papier, la case se coche et l'on ferme) ; Adaya donne de sa sporelle à quelqu'un du
     Protocole. Fil comique : Asulf demande, pour la première fois, des nouvelles d'un
     autre que lui (la bête). Graine K59 : la chaise longue d'Adaya (Asulf la verra en Q30).
     Épreuves : livraison (v3.64, était un ordre) · scène · séquence (la plus dure : la cadence deux fois) · choix.
     Prise au comptoir de la ville de faction, comme Q16 ; tout se joue à la serre. */
  {
    id:"q26",
    nom:"Pas aujourd'hui",
    donneur:"Vieux Sorn",
    donneurImg:"images/quetes/vieux_sorn.png",
    intro:[
      "Sorn est derrière son comptoir, pour une fois, et il te voit arriver de loin. Il ne dit rien. Il te regarde marcher, il regarde ta bête qui traîne derrière toi, ses marques rallumées depuis que tu as reposé le pied sur Silène, et quelque chose dans ta façon d'avancer lui fait reposer le relais qu'il était en train de souder.",
      "« T'en fais une tête. » Il retourne la pancarte du comptoir côté fermé, sans même regarder ce qui est écrit dessus. « Non. Me raconte pas ici. Ce que t'as à dire, tu le diras qu'une fois, et devant elle. Sinon elle va me le faire répéter trois fois, et je vais le raconter mal. »",
      "Il décroche sa veste, cherche ses clés dans la mauvaise poche, puis dans l'autre. « À la serre. Et marche pas trop vite : j'ai plus tes jambes. »"
    ],
    etapes:[

      /* ---- 1. Ce que tu rapportes — LIVRAISON (v3.64 : était un ORDRE ; le récit passe dans la réussite) ---- */
      { indice:"La serre d'Adaya, au Rhizome. Sorn et elle t'y attendent. Ne viens pas les mains vides.",
        cible:{ x:1250, y:770, r:90 },
        image:"images/quetes/q26/1.png",
        arrivee:[
          "Adaya a fait du thé, et elle n'en boit pas. Elle est installée sur sa chaise longue, au bout du rang, une couverture sur les genoux, sa tasse posée par terre. Elle a les traits tirés, et quand elle se penche pour reprendre sa tasse, elle s'y prend à deux fois. Ta bête file se coucher contre le bocal où la bouture bat doucement ; ses marques s'allument au rythme de la lueur, comme chaque fois qu'elle rentre ici.",
          "Sorn s'assoit sur un sac de terreau et suit ton regard. « Elle a encore passé la nuit dans ses rangs », grogne-t-il, assez fort pour qu'elle l'entende. « Moi, je lui dis rien. Elle m'écoute pas. Toi, peut-être. »",
          "« Prends ton temps, petit. » Adaya a sa voix des jours de récolte, celle qui ne presse personne. « On a toute la nuit. Lui, il a toute la vie, et il dit jamais rien d'intéressant. » Sorn grogne, pour la forme."
        ],
        defi:{ type:"livraison", objets:{"fab_ration_chaude":2, "fab_kit_de_soin":1},
          texte:[
            "Avant de raconter, de quoi tenir la nuit : deux rations chaudes, et un kit de soin pour Adaya."
          ],
          reussite:[
            "Tu poses les rations sur la paillasse, et le kit sur les genoux d'Adaya. Elle le regarde comme on regarde un cadeau qu'on n'a pas demandé, soupire, et l'ouvre. « D'accord. Mais c'est bien parce que c'est toi. » Sorn ne dit rien ; il pousse seulement une des rations vers elle, du bout des doigts, et attend qu'elle la mange.",
            "Alors tu racontes. Ça part dans tous les sens, au début : le conduit C-409, le relais du volcan, les automates, le n°7 pris dans la glace. Adaya t'arrête pour poser des questions, Sorn pour râler qu'il n'a rien compris, et tu reprends, tu dessines sur la paillasse, une chose après l'autre. Quand tu arrives à l'automate qui salue l'air, Sorn éclate d'un rire qu'il ravale aussitôt. Quand tu arrives à l'appel, plus personne ne rit.",
            "Il reste une chose, et celle-là, tu ne la racontes pas. Tu prends le crayon de Sorn, tu retournes un sachet de graines vide, et tu recopies la ligne au dos, de mémoire, en clair, mot après mot, comme elle s'affichait sur l'écran du milieu."
          ] } },
      /* ---- 2. À embarquer — SCÈNE : le second verrou (K32, K60) ---- */
      { indice:"Reste avec eux. Sorn lit.",
        cible:{ x:1250, y:770, r:90 },
        image:"images/quetes/q26/2.png",
        arrivee:[
            "Sorn approche le sachet de la lampe et lit, en remuant les lèvres. SORN, E. — TECHNICIEN RELAIS — DÉSERTION — IDENTITÉ RADIÉE — NE PAS RÉINTÉGRER. Rien de neuf : le sas du quai le lui avait déjà dit, à sa façon, en refusant son nom. Puis il arrive au dernier champ, LIGNÉE : À EMBARQUER, et il s'arrête.",
            "« À embarquer. » Il le répète plus fort, et sa voix monte d'un coup, comme celle d'un gamin qui vient de trouver une porte ouverte. « Ils l'ont rayé, lui, d'accord. Mais tout ce qui est né de lui, ils l'attendent ! Moi ! Et vous autres, tous, les quatre-vingts et leurs petits : trois cents ans qu'ils nous gardent une place ! » Il se lève, il tourne entre les rangs en faisant de grands gestes. « On va au quai, on se présente, on monte, et c'est fini. Les anneaux, les enlèvements, tout ! »",
            "Puis il s'arrête au milieu d'un geste, la main encore en l'air, et tu le vois compter sur ses doigts, comme au Perchoir. « <i>Fermeture planifiée, en attente de confirmation.</i> Tu l'as lu comme moi. Ils ferment quand l'embarquement est fini. Et l'embarquement, c'est nous. » Sa main redescend. « Un registre, ça regarde pas les gens, petit, ça regarde les cases. Le jour où le dernier d'entre nous monte, ou le jour où quelqu'un écrit qu'il est monté, pour la machine c'est pareil : la case se coche. Et derrière, ils ferment. »",
            "Adaya n'a pas bougé de sa chaise longue. Elle regarde ta bête, couchée contre la bouture, puis le rang de silène derrière la vitre, et elle parle si bas qu'il faut tendre l'oreille : « C'est pour ça que les nôtres ont dit non. »",
            "Sorn plie le sachet en quatre, très soigneusement, et le range dans la poche de sa chemise, du côté du cœur, sans y penser. « Ils nous attendent. » Il tapote la poche. « Eh ben, pas aujourd'hui. »"
          ],
        defi:{ type:"scene", bouton:"Rester encore un peu →" } },

      /* ---- 3. Des nouvelles — SÉQUENCE (ratable ; la plus dure du lot) ----
         Les marques de la bête battent la cadence de l'appel (Q25 : « celle de l'appel,
         celle de la silène, celle des bêtes ») : CADENCE_PERIMETRE, deux fois (10). */
      { indice:"Ta radio grésille. Asulf veut des nouvelles.",
        cible:{ x:1250, y:770, r:90 },
        image:{ selon:"bete.espece", defaut:"aucune", valeurs:{   /* v1.99 : la bête du joueur sur la bannière (comme q21/4) */
          chaume:"images/quetes/q26/3_chaume.png", braisillon:"images/quetes/q26/3_braisillon.png",
          sentinelle:"images/quetes/q26/3_sentinelle.png", goupille:"images/quetes/q26/3_goupille.png",
          iris:"images/quetes/q26/3_iris.png", aucune:"images/quetes/q26/3.png" } },
        arrivee:[
            "Ta radio grésille dans ta poche, au pire moment, comme toujours. « Allô ? C'est moi. Asulf. Enfin, tu sais que c'est moi, y a que moi sur ce canal. » Il a retrouvé un peu de ses cailloux depuis l'autre nuit, pas tous. « Je dérange pas ? Je dérange. Bon. C'est rapide. »",
            "Sorn lève un sourcil vers ta poche. Adaya pose un doigt sur ses lèvres pour le faire taire, et lui, pour une fois, se tait.",
            "« Ta bête. » Un silence gêné, des câbles qu'on tripote. « Elle va bien ? Je demande pas pour moi, hein. Je demande pour elle. Enfin, je demande pour savoir. C'est bizarre : je demande jamais rien pour les autres. J'ai même pas de formulaire pour ça. »",
            "Tu lui dis qu'elle va bien. Il n'a pas l'air convaincu : « Bien comment ? Bien réglementaire ? » Alors tu regardes ta bête, couchée contre la bouture, ses marques qui battent, lentes, régulières, et tu approches la radio : du bout du doigt, tu tapes sur le micro ce qu'elle fait."
          ],
        defi:{ type:"sequence", longueur:10, cadence:CADENCE_PERIMETRE,
          texte:["Les marques de ta bête s'allument l'une après l'autre, puis s'éteignent. Tape-les sur le micro, jusqu'au bout, deux fois de suite."],
          echec:"Tu te trompes de marque. Dans la radio, Asulf demande si c'est grave ; ta bête, elle, s'est rendormie. Nouvelle tentative dans 5 h.",
          reussite:[
              "Tu tapes la dernière marque, et dans la radio il n'y a plus un bruit, pas même un reniflement.",
              "« C'est l'appel. » Il le dit tout bas, comme on reconnaît une voix dans une foule. « La cadence de l'appel, ça. Je la connais par cœur, je la fais tous les soirs. Ta bête… » Il cherche ses mots, et ils mettent du temps à venir. « Ta bête, elle répond à l'appel. Elle dit qu'elle est là. »",
              "Puis les cailloux reviennent d'un coup : « Elle va bien, donc ! Elle va très bien. Elle est même réglementaire, c'est plus que moi. » Adaya sourit dans sa tasse. Sorn, lui, regarde la bête comme s'il la voyait pour la première fois."
            ] } },

      /* ---- 4. Ce qui pousse ici — CHOIX de Cercle ---- */
      { indice:"Adaya a quelque chose à te donner.",
        cible:{ x:1250, y:770, r:90 },
        image:"images/quetes/q26/4.png",
        arrivee:[
            "Quand la radio s'est tue, Adaya se lève de sa chaise longue, lentement, une main sur le dossier. Elle va jusqu'au rang du fond, celui de la sporelle, et elle reste un moment devant, les bras croisés, comme devant quelqu'un avec qui elle aurait une vieille dispute.",
            "« Il est du Protocole, ce petit. » Ce n'est pas une question, ni un reproche : elle le pose là, pour le regarder en face. « Trois cents ans qu'ils nous prennent les nôtres. Et moi, je vais lui donner ce qui pousse dans ma serre. » Elle coupe trois brins, d'un coup de sécateur sec, et les enveloppe dans un torchon propre. « Parce qu'il a demandé des nouvelles d'une bête. Les leurs, ils en demandent jamais. »",
            "Elle te met le paquet dans les mains, et garde les siennes dessus une seconde. « C'est toi qui portes. Fais-en ce que tu veux, mais fais-en quelque chose de bien. »"
          ],
        defi:{ type:"choix",
          texte:["Le paquet d'Adaya entre tes mains. Ce que tu en fais."],
          options:[
            { texte:"Le porter tel quel à la trappe, dans le torchon d'Adaya, pour qu'il sache que ça vient de quelqu'un.",
              cercles:{ langues:5 },
              journal:"Tu as porté le paquet d'Adaya à la trappe, dans son torchon. Le bras l'a pris avec une délicatesse infinie. Le lendemain, le torchon est ressorti, plié en quatre, sans les brins." },
            { texte:"Garder un des trois brins et le planter au pied du rempart, près de la trappe : un jour, il pourra le cueillir lui-même.",
              cercles:{ racines:5 },
              journal:"Tu as planté un brin de sporelle au pied du rempart, à côté de la trappe. Asulf demande des nouvelles du brin tous les soirs. Il pousse, lentement." },
            { texte:"Demander à Sorn d'y joindre un mot de sa main, et le glisser dans le torchon sans le lire.",
              cercles:{ veilleurs:5 },
              journal:"Sorn a écrit trois lignes, en a rayé deux, et a plié la dernière dans le torchon, avec les brins. Tu ne l'as pas lue. Asulf non plus n'en a rien dit ; mais il l'a gardée." }
          ],
          reussite:[
              "Sorn te raccompagne jusqu'à la porte de la serre, ce qu'il ne fait jamais. Sur le seuil, il te tape deux fois sur l'épaule, maladroitement, comme on vérifie qu'un mur est solide.",
              "« Ce gamin, là-bas. » Il regarde vers l'ouest, vers l'anneau, ou plus loin. « Il est coincé dedans comme nous on est coincés dehors. Va voir ce qu'il veut, vraiment. Pas ses corvées. Ce qu'il veut. »"
            ] } }
    ],
    recompense:{ credits:2900, xp:290, flags:{} }   // K35, K39 : pas de PA avant Q30
  },
  /* ---------------- Q27 — Le dernier manifeste ----------------
     Couche 3 (K22, K23) : au fond de la station, les archives et le DERNIER MANIFESTE de
     MAAR-12, réel et accepté (noms, matricules, appareil, quai, sceau). Asulf dit ce qu'il
     veut : embarquer, sur le vaisseau du joueur. La trappe le fait sortir, le manifeste le
     fait partir (K31 : la ligne de Sorn, E.). Rappel de Q5 : la navette, « une personne
     évacuée ». Fil comique : il ne réclame RIEN — c'est le signal.
     Épreuves : cadenas (la plus dure : 5 pictogrammes, 8 essais) · glyphes · scène · choix. */
  {
    id:"q27",
    nom:"Le dernier manifeste",
    donneur:"Asulf",
    donneurImg:"images/quetes/asulf.png",
    donneurLieu:"La station d'Ancolie",
    lieuPrise:"station",
    intro:[
      "Asulf est là, sur l'écran au-dessus des bancs, et pour une fois il ne fait pas de signe de la main. La silhouette ne bouge presque pas ; elle grésille, c'est tout.",
      "« Salut. » Un silence. « J'ai rien pour toi, aujourd'hui. Pas de corvée. Rien. » Tu attends la suite, la liste très longue, la blague. Elle ne vient pas. « Tu peux t'asseoir, si tu veux. Ou repartir. Comme tu veux. »",
      "Tu ne repars pas. Tu repenses à Sorn, sur le seuil de la serre : va voir ce qu'il veut, vraiment. Alors tu fais le tour de la grande salle, lentement, comme quelqu'un qui cherche ce qu'on ne lui dit pas. Au fond, derrière la dernière rangée de bancs, il y a une porte que tu n'as jamais vue ouverte. « Pas là », fait la radio, trop vite. Puis, plus bas : « Bon. Si. »"
    ],
    etapes:[
      /* ---- 1. Les archives — CADENAS (ratable ; la plus dure) ---- */
      { indice:"Au fond de la grande salle, derrière la dernière rangée de bancs : la porte des archives.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q27/1.png",
        arrivee:[
            "La porte est arrondie aux angles, comme tout ici, et gravée en ancien. Le mot du haut, tu ne sais pas le lire ; celui du bas, si, depuis longtemps : AC·CÈS RESTREINT. Dessous, une serrure à quatre logements, chacun marqué d'un pictogramme. Un automate passe à côté sans s'arrêter : pour lui, il n'y a pas de porte, il n'y a que du mur à frotter.",
            "« Les archives, c'est pas de la maintenance. Moi, j'ai pas le droit d'y entrer. » Il renifle. « Mais la serrure, elle, c'est de la maintenance. Et une serrure qu'on a pas graissée depuis trois siècles, c'est plus une serrure, c'est une suggestion. Elle te dira combien de pictogrammes sont à la bonne place, et combien sont juste dans le code. Moi, je regarde ailleurs. Je regarde très fort ailleurs. »"
          ],
        defi:{ type:"cadenas", longueur:4, symboles:["▲","✓","⇪","◎","✦"], essais:8, distincts:3,   // v1.93m : réglage d'avant (5 pictogrammes, 8 essais), mais au moins 3 pictogrammes DIFFÉRENTS dans le code
          texte:["Quatre logements, cinq pictogrammes possibles. La serrure dit combien sont à la bonne place, et combien sont seulement dans la combinaison."],
          reussite:[
            "La serrure cède avec un claquement sec, et la porte glisse dans le mur. Derrière, une pièce étroite et froide, où rien n'a bougé depuis le dernier jour : des rangées de casiers fermés, et sur un pupitre, au milieu, un écran resté allumé depuis trois siècles sur une seule page, comme on laisse sur la table le dernier dossier traité avant de partir."
          ] } },

      /* ---- G. Le gardien — COMBAT (v1.93s, K70 : barrage de niveau ; ratable, 8 h) ----
         Imbattable avant le niveau visé, sans texte « reviens au
         niveau X » (v3.97 : le total des trois compétences, équipement et boissons compris). */
      { indice:"Automate de sécurité des archives.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:{ src:"images/quetes/q27/gardien.png", repli:"images/quetes/q27/1.png" },   // bannière à venir
        arrivee:[
            "Tu as fait trois pas dans la pièce quand quelque chose bouge entre les casiers. Un automate de sécurité, plus massif que ceux de la grande salle, plaqué de métal mat, se décroche de son socle et se plante devant le pupitre. Son œil rouge s'allume. Il ne taille rien, il ne frotte rien : il garde.",
            "« Ah. Lui. » Asulf a la voix de quelqu'un qui vient de se souvenir d'un détail important. « Les archives, c'est pas de la maintenance, je te l'ai dit. Lui non plus. Il m'écoute pas, il écoute personne. » Un silence gêné. « J'aurais dû prévenir. Le casse pas trop, il est inventorié. Enfin… casse-le si tu dois. »"
          ],
        defi:{ type:"combat",
          nom:"Automate de sécurité des archives",
          puissance:145,   // v3.97 (K407) : 114 → 145, sur le TOTAL des trois compétences (niveau 29, armé) ; ⚠ même valeur au serveur (_quete_epreuves)
          gain:3,
          xp:20,
          texte:["Il ne cherche pas à te chasser : il se met entre toi et le pupitre, et il frappe tout ce qui avance."],
          reussite:[
            "L'automate plie un genou, puis l'autre, et s'immobilise face au pupitre, comme une sentinelle qui s'endort à son poste. Son œil rouge baisse jusqu'à n'être plus qu'une braise.",
            "« Il est inventorié », répète Asulf, très bas. « Je vais devoir remplir un rapport. » Il renifle. « Je le remplirai pas. »"
          ] } },
      /* ---- 2. Le manifeste — GLYPHES (ratable) ---- */
      { indice:"Dans les archives de la station : la page restée allumée.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q27/2.png",
        arrivee:[
            "La page a un en-tête, comme les panneaux du quai : quatre lignes en ancien, chacune précédée de son pictogramme. Dessous, des colonnes, des centaines de lignes serrées, et tout en bas, un sceau qui ressemble au carré gravé sur les plaques d'AREPO.",
            "Asulf ne dit rien. Tu l'entends seulement respirer près du micro, comme quelqu'un qui lit par-dessus ton épaule et qui n'ose pas te demander de tourner la page."
          ],
        defi:{ type:"glyphes",
          texte:["Quatre lignes d'en-tête, quatre pictogrammes. Rends à chacune son sens."],
          consigne:"Associe chaque ligne à sa signification. Tous ces sons, tu les as déjà lus quelque part.",
          paires:[
            /* LORE §11 bis : aucun son nouveau. EM·BARQUE·MENT et DÉ·PART sont des pistes de
               réemploi du LORE ; CON·FIRM·ATION (Q9) ; DES·TIN·ATION (Q16). « Évacuation »
               (ÉVA·CU·ATION) en leurre : elle se départage par ses sons. */
            { picto:"⇪", sons:["EM","BARQUE","MENT"],    sens:"Embarquement" },
            { picto:"✓", sons:["CON","FIRM","ATION"],    sens:"Confirmation" },
            { picto:"➚", sons:["DE","PART"],             sens:"Départ" },
            { picto:"➹", sons:["DES","TIN","ATION"],     sens:"Destination" }
          ],
          distracteurs:["Évacuation","Ravitaillement","Inventaire"],
          reussite:[
            "Embarquement. Confirmation. Départ. Destination. C'est un manifeste, le dernier : celui du vaisseau qui est venu ici, à ce quai, et qui est reparti plein. Le sceau, en bas, dit qu'il a été accepté.",
            "Dessous, les colonnes : un matricule, un poste, un appareil, un quai, et devant chaque matricule, ce que tu n'as encore jamais vu sur aucune ligne du Protocole. Un nom. Des centaines de noms, propres, entiers, que personne n'a jamais rayés."
          ] } },
      /* ---- 3. Ce qu'il veut — SCÈNE ---- */
      { indice:"Dans les archives. Asulf ne dit toujours rien.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q27/3.png",
        arrivee:[
            "Tu fais défiler les noms. Il y en a des pages et des pages. Dans la radio, le silence dure si longtemps que tu vérifies deux fois que le canal est toujours ouvert.",
            "« Ils avaient des noms, eux. » Sa voix est toute petite. « Ils ont embarqué normalement, au bon quai, sur le bon vaisseau, avec un nom chacun. C'est pour ça qu'il y a personne en Ancolie : pas de Protocole, pas d'appel, rien. Juste les automates, qui gardent le quai propre au cas où ils reviendraient. »",
            "Puis il le dit, d'un coup, comme on saute dans l'eau froide : « Moi, je veux embarquer. Pas sur <i>le</i> vaisseau, celui qu'on attend depuis trois cents ans : il viendra pas, je le sais, j'entretiens les relais. Sur le tien. »",
            "Tu lui proposes la trappe, celle du dos de l'anneau, par où sortent ses bras. Il y avait pensé avant toi, ça s'entend. « Sortir par la trappe ? Ça, je sais faire. Mais sortir, c'est pas partir. » Sur l'écran du pupitre, il fait apparaître une autre page, que tu connais déjà : SORN, E. — DÉSERTION — IDENTITÉ RADIÉE. « Sans manifeste, je suis lui. Un nom qu'on raye, et des machines qui me cherchent. Les miennes. »",
            "Et puis les cailloux reviennent d'un coup, et toute l'excitation avec : « Sauf que ! Un jour, un civil est parti avec la navette du quai, sur Silène. Le registre a même pas crié à la désertion : il a coché une case. <i>Une personne évacuée.</i> J'ai toujours trouvé ça absurde. » Un silence. « Attends. C'était toi ? » Tu lui dis que oui : la navette, c'était toi. « C'était toi. Bon. Ben voilà. Une personne évacuée, sur un appareil, avec un manifeste. C'est tout ce qu'il me faut. »"
          ],
        defi:{ type:"scene", bouton:"Rester avec lui →" } },
      /* ---- 4. Ce que tu en fais — CHOIX de Cercle ---- */
      { indice:"Dans la grande salle. Asulf attend.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q27/4.png",
        arrivee:[
            "Vous ressortez des archives, toi à pied, lui sur l'écran au-dessus des bancs. La silhouette s'est remise à bouger, à se tortiller, à se gratter la tête de sa main qui grésille. « Il faut un appareil connu d'AREPO, un quai, un matricule, et un nom. Le quai, on l'a, c'est ici. Le matricule, c'est le mien. Le nom… » Il s'arrête net. « On verra pour le nom. Et ton vaisseau, AREPO le connaît pas. Ça, c'est un problème. »",
            "Il te regarde, ou plutôt il regarde la caméra qui te regarde. « Je te demande rien, hein. C'est pas une corvée. Pour une fois, c'est pas une corvée. » Et, très vite : « Tu peux dire non. »"
          ],
        defi:{ type:"choix",
          texte:["Asulf attend. Pour une fois, il ne demande rien."],
          options:[
            { texte:"Poser la main à plat sur l'écran, sur la silhouette, et la laisser là.",
              cercles:{ langues:5 },
              journal:"Tu as posé la main sur l'écran. Asulf n'a rien dit pendant un long moment, puis : « C'est froid, de ton côté ? De mon côté, c'est froid. » Il n'avait pas l'air de s'en plaindre." },
            { texte:"Sortir sur l'aire balisée, et faire le tour de ton vaisseau comme on fait le tour d'une maison qu'on va prêter.",
              cercles:{ assembleurs:5 },
              journal:"Tu as fait le tour de ton vaisseau, lentement. Asulf t'a suivi d'une caméra à l'autre. « Il est plus petit que dans les manuels. C'est pas grave. Moi aussi, je suis plus petit que dans les manuels. »" },
            { texte:"Recopier dans ton carnet la dernière page du manifeste, nom après nom, pour que quelqu'un, dehors, les ait lus.",
              cercles:{ veilleurs:5 },
              journal:"Tu as recopié des noms jusqu'à la nuit. Quand tu fatiguais, Asulf te les lisait, en ancien puis en clair, en les écorchant tous. Il n'en a sauté aucun." }
          ],
          reussite:[
            "« Bon. » Il renifle, et c'est un reniflement de soulagement. « Alors demain, on présente ton vaisseau à AREPO. Faut qu'il ait un indicatif, comme un vrai appareil, avec un vrai numéro. » Il réfléchit. « Il va falloir de la peinture. »"
          ] } }
    ],
    recompense:{ credits:3000, xp:300, flags:{} }   // K35, K39 : pas de PA avant Q30
  },
  /* ---------------- Q28 — Immatriculé ----------------
     Un manifeste exige un appareil connu d'AREPO : le vaisseau, posé devant la station (le
     quai, K23), est immatriculé sous le matricule de 42-U1F, indicatif MAAR-12/42.
     Dernière corvée, absurde, pour la forme. Quête « compétence » du lot (K63).
     Épreuves : livraison (v3.64, était un nœud ; le pochoir reste dans le récit) · énigme (le quai d'attache) · choix.
     Récompense : etat.immatricule (affiché sur la fiche du vaisseau). */
  {
    id:"q28",
    nom:"Immatriculé",
    /* v1.93l — Q27 finit sur « Alors demain… » → Q28 se prend le jour de jeu suivant.
       v1.93q : la règle vaut pour toutes les quêtes dès Q6 ; ici, seule la réplique change. */
    lendemain:{ apres:"q27", texte:"« Demain, j'ai dit. » Asulf a le nez dans un classeur qu'il n'a sûrement pas. « Faut que je lise la procédure. Toute. Deux fois. Reviens demain. »" },
    donneur:"Asulf",
    donneurImg:"images/quetes/asulf.png",
    donneurLieu:"La station d'Ancolie",
    lieuPrise:"station",
    intro:[
      "« Bonjour bonsoir ! » Asulf a retrouvé tous ses cailloux, et quelques-uns en plus. « Grande nouvelle : j'ai lu la procédure. Toute. Deux fois. Pour qu'un appareil soit connu d'AREPO, faut qu'il soit immatriculé. Pour qu'il soit immatriculé, faut qu'il porte son indicatif. Et pour qu'il porte son indicatif, faut qu'un automate le peigne. »",
      "« Sauf que les automates peignent pas un appareil qui est pas immatriculé. » Il laisse passer une seconde, ravi. « C'est beau, hein ? C'est une boucle. Chez nous, on adore les boucles. Personne en sort jamais. »",
      "« Alors c'est toi qui peins. Je l'ai immatriculé sous mon matricule, ça se fait, c'est un appareil de service. Il s'appelle <b>MAAR-12/42</b> : j'ai mis mes deux premiers chiffres, j'avais que ça. Dernière corvée, promis. Pour la forme. » Un reniflement. « Chez nous, la forme, c'est le fond. »"
    ],
    etapes:[
      /* ---- 1. La coque — LIVRAISON (v3.64 : était un NŒUD ; le pochoir passe dans la réussite) ---- */
      { indice:"Sur l'aire balisée, devant la station : ton vaisseau, et un automate qui tient un pochoir.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q28/1.png",
        arrivee:[
          "Ton vaisseau attend sur l'aire balisée, posé de travers comme toujours. Un automate sur rail s'est approché de la coque avec un grand pochoir de métal, qu'il tient bien droit contre le flanc sans rien faire d'autre : il tient, c'est sa fonction. À ses pieds, un pot de peinture et un pinceau, posés au millimètre.",
          "Mais l'automate ne regarde pas le flanc. Il regarde, juste à côté, deux plaques de coque fendues depuis ta chute dans les fleurs, et la trappe ouverte de ton transpondeur, d'où pendent des fils. Il tient son pochoir. Il ne le pose pas.",
          "« Ah. » Asulf a vu la même chose. « Il peut pas tenir un pochoir sur une coque non conforme. C'est pas lui, c'est la procédure : un indicatif sur une plaque fendue, c'est un indicatif fendu, et un indicatif fendu… » Il cherche. « C'est une autre corvée. Deux plaques neuves, et un circuit pour que le transpondeur dise ton indicatif à ceux qui le demandent. Après, tu peins. Trois signes, de plus en plus petits : c'est le règlement qui veut ça. »"
        ],
        defi:{ type:"livraison", objets:{"fab_plaque_de_coque":2, "fab_circuit_imprime":1},
          texte:[
            "Deux plaques de coque neuves et un circuit imprimé pour le transpondeur : la coque doit être aux normes avant de porter un nom."
          ],
          reussite:[
            "Tu changes les deux plaques sous l'œil de l'automate, qui ne bouge pas d'un millimètre, puis tu refermes la trappe du transpondeur sur le circuit neuf. Quelque part dans la coque, une petite diode s'allume. L'automate attend encore trois secondes, par principe, puis plaque son pochoir contre le flanc.",
            "Tu suis les découpes, sans déborder. Puis tu recules de trois pas : sur le flanc de ton vaisseau, en lettres nettes, un peu tremblées à la fin, MAAR-12/42. L'automate retire son pochoir, le range et s'en va. Au bout de dix mètres, il s'arrête, pivote, revient, et passe un chiffon sur une coulure que tu n'avais pas vue.",
            "« Il te félicite », traduit Asulf. « Enfin, je crois. Chez eux, finir le travail de quelqu'un, c'est une marque de respect. Ou de mépris. J'ai jamais su. »"
          ] } },
      /* ---- 2. Le formulaire — ÉNIGME (le quai d'attache) ---- */
      { indice:"Dans la grande salle : le formulaire d'immatriculation, sur l'écran du milieu.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q28/2.png",
        arrivee:[
            "Le formulaire s'affiche sur l'écran du milieu, en ancien, avec ses cases. APPAREIL : MAAR-12/42. MATRICULE DU RESPONSABLE : 42-U1F. NATURE : SERVICE. Asulf les a remplies à l'avance, très fier, en s'appliquant. Il en reste une.",
            "« Celle-là, je sais pas. » Il a l'air vexé contre lui-même. « QUAI D'ATTACHE. Faut mettre le quai où l'appareil est rattaché. Moi, je connais les conduits, les relais, les automates ; les quais, c'est pas mon service. Toi, tu sais lire. Regarde autour : un quai, ça dit toujours son nom quelque part. »"
          ],
        defi:{ type:"enigme",
          texte:"Un appareil s'immatricule au quai où il est rattaché. Et un quai porte toujours son nom quelque part, gravé ou écrit.",
          question:"Quel quai écris-tu dans la case ?",
          motsCles:["maar-12","maar 12","maar12","ancolie","d'ancolie","l'ancolie"],
          reponses:["quai maar-12","maar-12","quai maar 12","le quai maar-12","ancolie","quai d'ancolie","la station","celui-ci","ici"],
          indice:"Le jour de ton arrivée, une plaque à demi couverte de pétales, sur le linteau de l'entrée. Et ce que tu as lu dans le manifeste, aux archives : ce vaisseau-là était venu à ce quai.",
          reussite:[
            "Tu tapes QUAI MAAR-12. Le formulaire réfléchit un long moment, comme s'il relisait tout depuis le début ; puis il se ferme, et à sa place s'affiche une seule ligne : APPAREIL MAAR-12/42 — CONNU.",
            "« Connu. » Asulf le répète, et il a l'air presque jaloux. « Ton vaisseau est connu d'AREPO. Il a un indicatif, un quai, un responsable. Il est plus en règle que moi. »"
          ] } },
      /* ---- 3. L'appareil — CHOIX (quête « compétence » du lot, K63) ---- */
      { indice:"Sur l'aire balisée : MAAR-12/42.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q28/3.png",
        arrivee:[
            "Tu ressors. Le soleil d'Ancolie tape sur l'indicatif tout frais, et les automates passent à côté de ton vaisseau en ralentissant, comme on ralentit devant une maison du quartier qui a changé de propriétaire. Ta bête renifle la peinture, éternue, et se couche à l'ombre de la coque, ses marques éteintes.",
            "« Bon. Le nom, maintenant. » Il le dit vite, comme on arrache un pansement, puis il recule aussitôt : « Demain. Je dois… réfléchir. J'ai jamais rempli une case de nom. Personne a jamais rempli une case de nom, chez nous. » Il avale sa salive. « Ça me fait peur, une case vide. »"
          ],
        defi:{ type:"choix",
          texte:["MAAR-12/42, connu d'AREPO. Avant de repartir, tu…"],
          options:[
            { texte:"Graver à côté de l'indicatif, à la pointe du couteau, un petit signe à toi, que les automates ne verront pas.",
              cercles:{ eclats:5 },
              journal:"Tu as gravé ton signe à côté de l'indicatif. Le lendemain, un automate l'avait poli, soigneusement, sans l'effacer." },
            { texte:"Aider l'automate à porter son pochoir et son pot jusqu'au bout de l'allée, pour qu'il ne fasse pas deux voyages.",
              cercles:{ racines:5 },
              journal:"Tu as porté le pochoir jusqu'au bout de l'allée. L'automate t'a laissé faire, puis il a refait le trajet tout seul, à vide, pour que ce soit dans son registre." },
            { texte:"Relire tout le formulaire en ancien avec Asulf, case par case, pour qu'il n'y manque rien.",
              cercles:{ assembleurs:5 },
              journal:"Vous avez relu le formulaire jusqu'à la dernière case. Il n'y manquait rien. Asulf a quand même voulu le relire une troisième fois, « pour la forme »." }
          ],
          reussite:[
            "Dans la radio, Asulf s'entraîne à prononcer l'indicatif comme un contrôleur, en se trompant de mots et en se reprenant. « MAAR-12/42, autorisé à… euh. À partir. Voilà. Autorisé à partir. » Il répète la phrase pour lui, tout bas, une fois de plus."
          ] } }
    ],
    recompense:{ credits:3100, xp:310, flags:{ immatricule:"MAAR-12/42" } }   // K35, K39 : pas de PA avant Q30
  },
  /* ---------------- Q29 — Une ligne de registre ----------------
     Le nom (K25) : la case est vide, « Mets celui que tu dis » → ASULF devient une ligne de
     registre. Le verrou (K32) : pour rire, il essaie d'ajouter le joueur, MATRICULE REQUIS.
     L'émission : le manifeste entre par l'appel, réémis en phase avec la cadence comme en
     Q14 (épreuve BROUILLAGE, gardée pour ici). L'habilitation du joueur (K26, K32) :
     flag `habilitation` → les réserves de la station s'ouvrent (K62).
     Épreuves : scène · brouillage (la plus dure) · attente · choix. */
  {
    id:"q29",
    nom:"Une ligne de registre",
    donneur:"Asulf",
    donneurImg:"images/quetes/asulf.png",
    donneurLieu:"La station d'Ancolie",
    lieuPrise:"station",
    intro:[
      "« J'ai réfléchi. » Asulf a la voix de quelqu'un qui a réfléchi toute la nuit, et qui ne s'en remet pas. « Le manifeste, il passera pas par la porte. Un manifeste, ça entre dans le registre par l'appel, comme tout le reste : à la cadence, au bon moment, entre deux réponses. Sinon il est rejeté. »",
      "« Moi, pendant l'appel, je peux rien faire : je réponds. Donc c'est toi qui émettras. Comme au Perchoir, le jour où t'as relancé le message de ton vieux. » Il hésite. « Oui. C'est moi qui avais répondu, ce jour-là. <i>Reçu.</i> À la main. J'aurais pas dû. Je regrette pas. »",
      "« Et avant l'appel, le nom. » Sa voix flanche. « On fait le nom ce soir, avant que je change d'avis. Je change pas d'avis. Mais avant. »"
    ],
    etapes:[
      /* ---- 1. La case vide — SCÈNE : le nom (K25) et MATRICULE REQUIS (K32) ---- */
      { indice:"Dans la grande salle de la station : le manifeste, sur l'écran du milieu.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q29/1.png",
        arrivee:[
            "Le manifeste s'affiche sur l'écran du milieu, presque rempli, dans le même ordre que celui des archives. MATRICULE : 42-U1F. APPAREIL : MAAR-12/42. QUAI : MAAR-12. Et une case, tout au début de la ligne, que personne n'a remplie depuis que ce formulaire existe : NOM.",
            "« Je sais pas quoi mettre. » La silhouette se tortille. « Chez nous, la case, elle est vide. Toujours. On a des matricules, c'est suffisant, c'est même mieux, ça se trompe pas. » Il se tait. Puis, très vite, sans respirer : « Mets celui que tu dis. »",
            "Tu t'approches du clavier, et tu tapes cinq lettres, les mêmes qu'un jour sur ta radio pour renommer un canal : A, S, U, L, F. La case les prend, les garde, et pour la première fois depuis trois siècles, une ligne du Protocole commence par un nom.",
            "Il ne dit rien. Puis, d'un coup, les cailloux : « Et toi ! On t'ajoute, toi ! Deux passagers, c'est pas interdit, j'ai vérifié, y a même une ligne prévue en dessous. » Il tape, ravi. La ligne du dessous clignote en rouge : MATRICULE REQUIS. Il tape encore. MATRICULE REQUIS. « Ah. » Il se gratte la tête. « T'as pas de matricule. Évidemment. T'es… dehors, toi. »",
            "Alors tu lui racontes la serre, Sorn, le sachet de graines plié dans sa poche : une case qui se coche, et derrière, ils ferment. Il arrête de taper bien avant la fin. « Je sais. » Sa voix est toute basse. « Je disais ça pour rire. Un peu pour rire. »"
          ],
        defi:{ type:"scene", bouton:"Attendre l'appel →" } },
      /* ---- 2. L'émission — BROUILLAGE (ratable ; la plus dure). Porté des missions (H64). ---- */
      { indice:"Dans la grande salle, pendant l'appel : émets le manifeste en phase avec la cadence.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q29/2.png",
        arrivee:[
            "L'appel commence. Les écrans se couvrent de lignes bleu glacier, et dans la radio, très loin, des centaines de voix répondent chacune à son tour. Asulf aussi : tu l'entends dire, d'une voix plate de procédure que tu ne lui connais pas, le mot qui ne se dit pas chez vous. Puis il se tait. Pendant l'appel, il n'a le droit de rien faire d'autre.",
            "Avant d'aller répondre, il t'a tout préparé, et tout expliqué deux fois. L'appel est une onde : sa fréquence ne change jamais, mais son décalage dérive, comme une vague. Tu trouves la fréquence une fois, et après tu suis la vague, assez longtemps en tout pour que le manifeste glisse entre deux réponses. Comme au Perchoir : en phase, ou rien.",
            "Au bord de l'écran, il a laissé un mot, en clair, dans son orthographe à lui : « Moi g répondu reçu ce jour-là. Fai pareil. »"
          ],
        defi:{ type:"brouillage", tenir:6, duree:60,
          texte:["L'onde de l'appel, en rouge, et la tienne, en vert. Cale-toi dessus, et suis-la."],
          consigne:"Trouve d'abord la fréquence : une fois calée, elle se verrouille. Puis suis le décalage, qui dérive. Les secondes passées calé s'additionnent : il en faut six en tout, avant la fin de l'appel.",   // v1.93k
          echec:"L'appel se termine avant que le manifeste soit passé. Il faudra attendre une autre relève. Nouvelle tentative dans 5 h.",
          fini:"Le manifeste est parti, entre deux réponses.",
          reussite:[
            "Six secondes en tout, les deux ondes n'en font plus qu'une, et sur l'écran du milieu, entre deux réponses, passe une ligne que personne n'attendait : MANIFESTE MAAR-12/42 — ÉMIS.",
            "Personne ne s'arrête de répondre. L'appel continue, régulier, comme si rien ne s'était passé. C'est exactement ce qu'il fallait."
          ] } },
      /* ---- 3. L'accusé — ATTENTE (le cycle suivant) ---- */
      { indice:"Dans la grande salle : le manifeste doit revenir accepté, au cycle suivant de l'appel.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q29/3.png",
        arrivee:[
            "L'appel est fini. Asulf revient sur l'écran, essoufflé comme s'il avait couru, alors qu'il n'a pas bougé de sa chaise. « Ça part, ça fait le tour du réseau, et ça revient au prochain cycle. Accepté, ou rejeté. » Il essaie de rire. « J'aime pas attendre. Je fais que ça depuis que je suis né, et j'aime toujours pas ça. »",
            "Vous attendez ensemble, toi sur un banc, lui sur son écran. Il parle pour ne pas entendre le silence : de la pluie, des rations chaudes, de la sporelle, de la pluie encore. Ta bête s'est endormie sous le banc, ses marques éteintes."
          ],
        defi:{ type:"attente", duree:2*3600*1000,
          texte:["Le manifeste fait le tour du réseau. Il reviendra avec le cycle suivant."],
          reussite:[
            "Au cycle suivant, une ligne revient, en ancien, et tu la lis avant lui : EM·BARQUE·MENT — CON·FIRM·ATION. Et dessous, en clair : MANIFESTE MAAR-12/42 — ACCEPTÉ. UN PASSAGER : ASULF. DÉPART : PROCHAINE RELÈVE.",
            "Asulf ne dit rien du tout. Sur l'écran, la silhouette s'est assise par terre."
          ] } },
      /* ---- 4. Habilité — CHOIX de Cercle (K26, K32 ; les réserves, K62) ---- */
      { indice:"Dans la grande salle. Asulf a une dernière procédure.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q29/4.png",
        arrivee:[
            "Quand il se relève, il a repris sa voix de fiche, mais la fiche tremble. « Dernière procédure. Après, je serai plus là pour leur dire qui tu es, aux automates. Alors je te mets sur ma ligne. Pas comme matricule, t'en as pas : comme habilité. Une habilitation sous mon matricule, valable ici, à la station. Ils te serviront comme ils me servaient. »",
            "Un caisson sur pattes traverse la grande salle, s'arrête devant toi et allume son œil, vert cette fois. HABILITATION 42-U1F/1 — RECONNUE. Puis il repart tailler ses fleurs, comme si de rien n'était.",
            "« Les réserves aussi, elles t'ouvrent, maintenant. Y a des barres protéinées, goût <i>nature</i>, et des rations réglementaires. » Il renifle. « Je te les déconseille. Mais elles sont à toi. »",
            "« Demain soir, je sors. » Il hésite. « Tu viendras ? »"
          ],
        defi:{ type:"choix",
          texte:["Il attend ta réponse."],
          options:[
            { texte:"Taper deux coups sur le banc, comme la nuit de l'appel.",
              cercles:{ racines:5 },
              journal:"Tu as frappé deux coups sur le banc. « D'accord », a dit Asulf. « D'accord. Alors je viendrai aussi. » Il avait l'air de trouver ça parfaitement logique." },
            { texte:"Lui montrer sur ta carte de Silène le dos de l'anneau, et le chemin de la trappe jusqu'aux cités.",
              cercles:{ veilleurs:5 },
              journal:"Tu lui as montré le chemin sur ta carte. Il l'a appris par cœur en trois minutes, puis il a demandé ce que voulaient dire les petits arbres dessinés. « Des arbres ? Des vrais ? Combien ? »" },
            { texte:"Commander au bar de la station deux verres, et poser le second devant l'écran.",
              cercles:{ langues:5 },
              journal:"Tu as commandé deux verres. « Tu les as mis sur ma note, ça aussi ? » Un reniflement. « Bon. Pour une fois. Santé. Enfin, la tienne. »" }
          ],
          reussite:[
            "« Bon. » La silhouette se tortille, se gratte la tête, cherche quelque chose à dire, et trouve : « Prends un pull. »",
            "Puis l'écran s'éteint, doucement, comme on éteint la lampe d'une pièce qu'on va quitter."
          ] } }
    ],
    recompense:{ credits:3200, xp:320, flags:{ habilitation:true } }   // K35, K39 : pas de PA avant Q30 ; K62 : les réserves
  },
  /* ---------------- Q30 — Une personne évacuée ----------------
     Fin de l'arc (K18, K24, K54, K59). Asulf répare le calculateur (sa part du marché, K54) ;
     à la relève, la case se coche ; il sort par les conduits sous l'anneau, guidé par le
     joueur (épreuve CREVASSE : sa lampe de casque), et par une trappe de visite à hauteur
     d'homme, à trois pas de la petite trappe du bras ; premiers pas dehors ; la serre, Sorn
     et Adaya ; la chaise longue (K59 : il la remarque sans rien dire) ; il choisit La
     Toundra, pour savoir ce que c'est, le froid (Q23). Récompense : verrouMaar = false,
     asulfToundra = true, 1 PA (K39). La Gorge reste fermée : lieuOuvert() ne l'ouvre que
     pendant l'étape 1 de Q20 (K27, rien à changer).
     Épreuves : livraison (v3.64, était une scène) · combat · crevasse (la plus dure) · scène · choix. */
  {
    id:"q30",
    nom:"Une personne évacuée",
    donneur:"Asulf",
    donneurImg:"images/quetes/asulf.png",
    donneurLieu:"La station d'Ancolie",
    lieuPrise:"station",
    intro:[
      "« Accepté. » Asulf le dit en arrivant, sans bonjour, sans bonsoir. « Le manifeste est accepté. MAAR-12/42, un passager, quai MAAR-12, départ à la prochaine relève. Ça veut dire ce soir. Ça veut dire… » Il compte. « Ça veut dire ce soir. »",
      "« Avant, je dois faire ma part. Le marché, tu te rappelles ? Tu faisais mes trucs, je réparais ton calculateur. T'as fait mes trucs. Plus que mes trucs. » Il renifle. « Alors je répare. C'est la dernière fois que je touche au réseau. Après, je serai plus de la maintenance. Je serai… » Il cherche le mot. « Un passager. »"
    ],
    etapes:[
      /* ---- 1. Sa part du marché — LIVRAISON (v3.64 : était une SCÈNE ; K54 : la réparation, dans la réussite) ---- */
      { indice:"Dans la grande salle de la station : Asulf répare ton calculateur. Il lui faut des pièces.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q30/1.png",
        arrivee:[
          "Sur l'écran au-dessus des bancs, la silhouette s'est penchée sur un clavier qu'on ne voit pas. Sur ta radio s'ouvre toute seule une fenêtre que tu reconnais : la console de ton calculateur de saut, la même qu'au jour de la chute, avec sa ligne de commande qui défile. Et en rouge, tout en bas, une ligne qui ne défile pas.",
          "« Ça, c'est pas du code. » Asulf renifle. « Le jour de la chute, ton calculateur a pris un coup de chaud : un composant cuit, deux câbles fondus. Le réseau, je peux tout lui faire faire. Mais une pièce, je peux pas l'inventer. Les automates la poseront ; c'est toi qui l'apportes. » Il hésite. « C'est dans le marché, ça aussi. J'avais juste oublié de le dire. »"
        ],
        defi:{ type:"livraison", objets:{"fab_composant_avance":1, "fab_cablage":2},
          texte:[
            "Un composant avancé et deux câblages, pour le bras d'entretien de la station."
          ],
          reussite:[
            "Le bras d'entretien descend du plafond, prend les pièces une à une avec une délicatesse de chirurgien, et disparaît vers l'aire où ton vaisseau attend. Quelques minutes plus tard, la ligne rouge s'éteint.",
            "Cette fois, c'est lui qui tape. Les caractères filent, trop vite pour toi, exactement comme ce jour-là, sauf qu'ils ne se réécrivent plus d'eux-mêmes : ils se posent, un par un, à leur place. « Tu vois, c'était pas impossible. C'était juste pas pour toi. » Il tape encore. « Moi, je m'entraîne depuis le jour où je t'ai posé dans les fleurs. »",
            "Sur la console, les routes reviennent une à une : Silène, Ancolie, puis Triptolème, La Carcasse, le Perchoir, La Cassée. La Gorge reste grise. « Celle-là, je peux pas. Elle se ferme de l'autre côté, et je sais pas qui tient la poignée. » Il retire ses mains du clavier, et la silhouette regarde ses mains.",
            "« Voilà. T'es libre. » Il renifle. « Moi aussi, bientôt. Ce soir, à la relève, la case se coche. Rendez-vous à la trappe. Viens pas en avance : je vais avoir peur, et si t'es là en avance, tu vas me voir avoir peur. »"
          ] } },
      /* ---- G. Le gardien — COMBAT (v1.93s, K70 : barrage de niveau ; ratable, 8 h) ----
         Imbattable avant le niveau visé, sans texte « reviens au
         niveau X » (v3.97 : le total des trois compétences, équipement et boissons compris). */
      { indice:"Sentinelle de la trappe de visite.",
        cible:{ x:322, y:1050, r:80 },
        image:{ src:"images/quetes/q30/gardien.png", repli:"images/quetes/q30/2.png" },   // bannière à venir
        arrivee:[
            "Tu arrives au dos de l'anneau en avance, malgré ce qu'il t'a dit. Et tu n'es pas seul : devant le talus, entre la petite trappe du bras et une bosse ronde dans l'herbe, une machine est sortie du rempart. Une sentinelle basse et large, sur chenilles, qui n'avait jamais eu besoin de bouger tant que personne ne venait de ce côté.",
            "Ta radio grésille, et la voix d'Asulf, déjà tendue, monte d'un cran. « Oh non. La sentinelle de la trappe de visite. Elle est pas à moi, celle-là, elle est au rempart. Pour elle, t'es quelqu'un du dehors qui s'approche d'une sortie. » Il déglutit. « Faut qu'elle soit plus là quand j'arrive. Je sortirai pas avec elle devant. »"
          ],
        defi:{ type:"combat",
          nom:"Sentinelle de la trappe de visite",
          puissance:151,   // v3.97 (K407) : 120 → 151, sur le TOTAL des trois compétences (niveau 31, armé) ; ⚠ même valeur au serveur (_quete_epreuves)
          gain:3,
          xp:22,
          texte:["Lente, lourde, patiente : elle avance d'un mètre à chaque coup, et elle ne recule jamais."],
          reussite:[
            "La sentinelle s'arrête net en travers du talus ; ses chenilles patinent dans le vide, puis se taisent. Tu la pousses de l'épaule jusqu'au pied du rempart, et elle se laisse faire, comme une vieille machine qui attendait qu'on lui dise enfin que c'était fini.",
            "« Elle est plus là ? » Asulf chuchote. « Elle est plus là. D'accord. D'accord. J'arrive. »"
          ] } },
      /* ---- 2. La relève — CREVASSE (ratable ; la plus dure) : le guider dans les conduits ---- */
      { indice:"Sur Silène, au dos de l'anneau, côté mer : la trappe. Ce soir, à la relève.",
        cible:{ x:322, y:1050, r:80 }, leurres:[ { x:450, y:915, r:80 }, { x:452, y:1172, r:80 }, { x:660, y:1300, r:80 } ],
        image:"images/quetes/q30/2.png",
        arrivee:[
            "Le soir tombe sur le dos de l'anneau. Ta bête s'est rallumée dès que tu as posé le pied sur Silène, et elle s'est couchée devant la trappe sans que tu lui demandes rien, comme on attend devant une porte. Sur la crête, les balises s'allument une à une, violettes. De l'autre côté du mur, quelque part, l'appel commence.",
            "Ta radio grésille, et la voix d'Asulf arrive en chuchotant, entre deux réponses. « Ça y est. Ça vient de passer. MAAR-12/42, un passager : <i>une personne évacuée</i>. La case est cochée. » Un souffle. « Pour le registre, je suis parti. Maintenant, faut que je parte pour de vrai. »",
            "« Je suis dans les conduits, et il fait noir. J'y suis jamais allé, dans les conduits : j'y envoie mes bras, d'habitude. » Sur ta radio s'affiche l'image de sa lampe de casque, un pas devant lui, pas deux. « Tu vois ce que je vois ? Guide-moi. Je connais les plans par cœur, et j'arrive à rien. C'est pas pareil, un plan et un couloir. »"
          ],
        defi:{ type:"crevasse", n:11, rayon:1, marge:1.5,
          texte:["Les conduits sous l'anneau, à travers la lampe de casque d'Asulf. Un pas devant lui, jamais deux."],
          consigne:"Guide-le jusqu'à la sortie, en bas. Chaque pas compte : il n'a pas l'habitude de marcher.",
          echec:"« J'ai plus de lampe. » Il rebrousse chemin à tâtons jusqu'à son poste, en s'excusant auprès de chaque mur. La case est cochée, rien ne presse : il réessaiera à une autre relève. Nouvelle tentative dans 5 h.",
          fini:"Au bout du conduit, une lueur, et une échelle.",
          reussite:[
            "À trois pas de la petite trappe, le talus se soulève. Une plaque ronde, plus large, couverte d'herbe, que tu n'avais jamais remarquée : une trappe de visite faite pour un homme, que personne n'a ouverte depuis trois siècles. Une main en sort, gantée, et tâtonne dans l'herbe comme si elle cherchait une marche.",
            "Puis un casque, des épaules, une combinaison close qui se tortille pour passer, et qui reste là, à genoux sur la terre nue, les deux mains à plat sur le sol, sans bouger. Ta bête s'approche et le renifle. Il ne bouge toujours pas."
          ] } },
      /* ---- 3. Dehors — SCÈNE ---- */
      { indice:"Au pied du rempart. Il est dehors.",
        cible:{ x:322, y:1050, r:80 },
        image:"images/quetes/q30/3.png",
        arrivee:[
            "Il porte la main à son casque, et tu l'arrêtes : dehors, l'air de Silène est trop pauvre pour quelqu'un qui n'a respiré que celui des conduits. Il le garde. Derrière la visière, tu ne vois que ses yeux, et ils ne savent plus où se poser. « Ça fait du bruit. Pourquoi ça fait du bruit ? Tout fait du bruit ! C'est la mer, ça ? Elle fait du bruit tout le temps ? Elle s'arrête jamais ? »",
            "Une vague passe sur la silène, au loin, et les marques de ta bête s'allument avec elle. Il sursaute si fort qu'il manque de retomber dans le trou. Sur la crête, une balise pivote vers vous ; il se plaque contre le rempart, les yeux fermés. « Elle me voit. Ma combinaison lui dit qui je suis. » Il ouvre un œil. « Elle me voit, et elle s'en fiche. Je suis évacué. »",
            "Puis il se met à parler, et il ne s'arrête plus : la terre est molle, le ciel est trop grand, est-ce que ça mouille vraiment, la pluie, ah oui, il avait déjà demandé, et la sporelle, elle pousse où, on peut aller voir, on peut y aller maintenant ? Il parle en marchant, il marche en se retournant, il se retourne en trébuchant. Tu réponds à ce que tu peux, la pluie, la sporelle, et tu le prends par le coude. Il se tait une seconde, surpris, regarde ta main sur son bras, puis repart de plus belle.",
            "Au bout du talus, il s'arrête, et regarde derrière lui le rempart tout entier, qu'il n'avait jamais vu que de l'intérieur. « C'est petit, vu d'ici. » Il regarde encore. « De dedans, c'était le monde. »"
          ],
        defi:{ type:"scene", bouton:"L'emmener à la serre →" } },
      /* ---- 4. La chaise longue — CHOIX de Cercle (K59) ---- */
      { indice:"La serre d'Adaya, au Rhizome. Il veut voir la sporelle.",
        cible:{ x:1250, y:770, r:90 },
        image:"images/quetes/q30/4.png",
        arrivee:[
            "À la serre, l'air est bon, et Asulf enlève enfin son casque. C'est la première fois que tu le vois sans écran : un jeune homme propre sur lui, la coupe réglementaire, une barbichette taillée au millimètre, et des cernes comme des puits. Il respire, fort, trop fort, et il tousse. « Ça sent. Pourquoi ça sent ? Tout sent ! »",
          "Adaya a refait du thé, et cette fois elle en boit. Sorn est là aussi, sur son sac de terreau ; il se lève quand vous entrez, ce qu'il ne fait pour personne. Les deux hommes se regardent un long moment, le radié et l'évacué, chacun d'un côté de la même ligne. « Alors c'est toi, le gamin qui répond <i>reçu</i> », finit par grogner Sorn. Asulf hoche la tête, trop vite. Sorn lui tend la main ; Asulf la regarde, puis la serre, maladroitement, comme on fait une chose qu'on a seulement lue dans un manuel.",
            "Mais Asulf ne tient pas en place. Il fait le tour des rangs, il touche tout, il goûte une feuille que personne ne lui a proposée, et puis il s'arrête net devant la chaise longue d'Adaya, au bout du rang. Il la regarde longtemps. Il s'assoit dessus, très droit, les genoux serrés, les mains sur les cuisses, comme sur un banc de la grande salle, et il ne comprend pas pourquoi le dossier part en arrière. Il ne demande rien. Il se relève tout doucement, passe la main sur la toile, une fois, et revient vers vous.",
            "Adaya lui met dans les mains trois brins de sporelle et un bol de ration chaude. Il pleure un peu ; il dit que c'est la vapeur. Puis il annonce qu'il a choisi où il va vivre : à La Toundra. Sorn hausse un sourcil ; Asulf a déjà toutes ses raisons. « C'est là qu'il fait le plus froid, non ? Moi, j'ai toujours eu dix-neuf degrés. Je veux savoir ce que c'est, froid. » Il renifle. « Et puis, ils ont l'air d'avoir de la place. »"
          ],
        defi:{ type:"choix",
          texte:["Il part demain pour La Toundra. Avant, tu…"],
          options:[
            { texte:"T'asseoir avec lui par terre, le dos contre le rang, et lui montrer comment on mâche la sporelle : lentement, un brin à la fois.",
              cercles:{ langues:5 },
              journal:"Vous avez mâché la sporelle par terre, le dos contre le rang, jusqu'à la nuit. Asulf a essayé de te dire quelque chose de l'intérieur, et c'est sorti en sigles. Il a ri si fort qu'Adaya est venue voir." },
            { texte:"Lui apprendre à allumer un feu avec ce qu'on trouve par terre : à La Toundra, il en aura besoin.",
              cercles:{ racines:5 },
              journal:"Tu lui as appris le feu. Il a brûlé deux allumettes, un gant et presque un sourcil, puis la flamme a pris, et il l'a regardée longtemps sans rien dire, comme on regarde un écran." },
            { texte:"L'emmener voir ton vaisseau, et lui montrer l'indicatif sur le flanc : MAAR-12/42, son nom de famille, en quelque sorte.",
              cercles:{ veilleurs:5 },
              journal:"Il a lu l'indicatif du bout du doigt, chiffre par chiffre. « MAAR-12/42. Ça fait un nom de famille, ça ? » Tu lui as dit que oui, et que ça en faisait même un très bon. Il a eu l'air de trouver que c'était une très bonne famille." }
          ],
          reussite:[
            "Le lendemain, tu l'accompagnes jusqu'à La Toundra. Il fait trois pas dans la neige, s'arrête, ouvre la bouche et la referme. Puis il se tourne vers toi, les joues rouges et les cils déjà blancs, avec l'air de quelqu'un à qui l'on vient d'offrir quelque chose d'énorme. « C'est ça, froid ? » Il respire un grand coup, et tousse. « C'est complètement irresponsable. C'est génial. »"
          ] } }
    ],
    /* v3.57 : la réparation n'est dite qu'une fois la quête payée par le serveur (avant : dans la réussite ci-dessus). */
    fin:"Le soir, en remontant à bord, tu essaies une route au hasard : Triptolème. Le calculateur l'accepte sans un mot. Silène, Ancolie, et maintenant tout le reste, sauf la Gorge, qui reste grise. Tu as ton ciel. Il a son froid.",
    recompense:{ credits:3300, xp:335, pa:1, flags:{ verrouMaar:false, asulfToundra:true } }   // K39 : le PA de l'arc ; K54 : la réparation ; K59
  }
  ,

  /* ===========================================================
     v1.98 — L'ARC DE CÉRÈS (Q31 → Q45). CADRAGE_CERES_DECISIONS.md ; LORE §3.
     Lot 1, la traversée et la radio : Q31 La Toundra → la Gorge (K96).
     =========================================================== */

  /* ---------------- Q31 — Une sonde de plus (K90, K91, K110) ----------------
     Donneur : Asulf, à La Toundra (lieuPrise:"toundra", K90), quelle que soit la faction.
     K110 : la Gorge ne se ferme pas, elle TRIE ; elle laisse entrer ce qui se présente
     comme une sonde (La Couronne, de l'autre côté, reçoit encore les sondes : K96). Le
     vaisseau du joueur apprend à dire l'en-tête de Bardane. Rien ne répond (K79).
     Épreuves : message (porté de H43, une première en quête) · ordre · choix · saut ·
     scène. Aucune ne reprend un type de Q30 (scène, combat, crevasse, choix) hors choix.
     Son nouveau : CUL (Ψ barré), dans CUL·TURE (TURE connu) ; leurres sans mot (H43).
     La Gorge s'ouvre aux étapes `gorge:true` (gorgeOuverte, orbite.js), puis pour de bon :
     le saut pose `etat.ceres` (quetes-jeux.js), la récompense aussi.
     Transats (K91) : un fil comique, sans règle ; le premier est à sa porte. */
  {
    id:"q31",
    nom:"Une sonde de plus",
    donneur:"Asulf",
    donneurImg:"images/quetes/asulf_toundra_1.png",   // K91 : la 1re des bannières de La Toundra (un transat)
    donneurRepli:"images/quetes/asulf.png",           // K90 : celle de la station, tant qu'elle manque
    donneurLieu:"La Toundra",
    lieuPrise:"toundra",
    intro:[
      "Asulf s'est installé au bout de La Toundra, là où les maisons s'arrêtent et où la neige reprend. Devant sa porte, planté dans la congère, il y a un transat : un vrai, en toile rayée, délavée par on ne sait combien d'hivers. Asulf est assis dessus, très droit, les mains sur les genoux, un bonnet tiré jusqu'aux sourcils, et il ne se lève pas en te voyant arriver, parce qu'il vient seulement de trouver comment on s'y tient. « Dis rien. Je sais. Ça sert à rien, dans la neige, personne s'allonge ici, c'est sans doute pour ça qu'il traînait au fond d'une remise. Mais regarde comme il est bien fait. Le dossier, il descend tout seul. »",
      "Il sort de sa poche une radio qu'il a démontée et remontée au moins une fois de trop, avec une antenne en fil de fer qui file jusqu'au toit. « Je t'ai fait venir pour la Gorge. La nuit, ici, le ciel est propre, on entend tout, et la nuit, les sondes de Triptolème parlent au Bureau. Toutes les nuits, depuis trois cents ans, et personne leur répond. » Il renifle. « Sauf que moi, j'ai gardé l'état de la Gorge sur un écran, à côté. Grise. Et chaque fois qu'une sonde parle, elle clignote. Une fraction de seconde. Ouverte. »",
      "« Elle est pas fermée, ta Gorge. Elle trie. Elle laisse passer ce qui se présente comme il faut, et ce qui se présente comme il faut, c'est une sonde. » Il compte sur ses doigts gantés et s'embrouille dans les gants. « Toi, t'es pas une sonde. La première fois, t'avais une route officielle, recopiée au Perchoir ; je crois qu'elle servait qu'une fois, et c'est moi qui l'ai gâchée. Alors cette fois, faut que ton vaisseau dise ce que disent les sondes, mot pour mot. Le problème, c'est que c'est de l'ancien, et moi l'ancien, je connais que le jargon du service. »",
      "« Bardane, la sonde qui dérive du côté de Mousseron, elle est assez près pour que tu l'entendes en entier. Va écouter ce qu'elle dit au Bureau, et rapporte-moi les mots exacts, dans l'ordre. Moi, je refais ta route avec. » Il se laisse aller en arrière, prudemment, et le dossier du transat suit le mouvement. Il a l'air ravi. « Et si tu en vois un, de l'autre côté. Un transat. Tu me le rapportes. On sait jamais. Ah, et fais le plein au Perchoir, avant. De l'autre côté, personne te vendra rien. Enfin, j'en sais rien. Personne en sait rien. Fais le plein. »"
    ],
    etapes:[

      /* ---- 1. Bardane — MESSAGE (H43) : l'en-tête des sondes, un son à deviner ---- */
      { indice:"Bardane, la sonde à la dérive, du côté de Mousseron. Écoute ce qu'elle dit au Bureau.",
        cible:{ lieu:"satellite1" }, leurres:[ { lieu:"pp_vert" }, { lieu:"asteroide_v" } ],
        image:"images/quetes/q31/1.png",
        arrivee:[
          "Bardane tourne lentement sur elle-même, une plaque cabossée sur le flanc, ses panneaux ouverts comme deux mains. Tu coupes les moteurs à sa hauteur et tu ouvres la radio. Elle ne t'a pas attendu : elle parle déjà, vers la Gorge, avec la voix plate des machines d'AREPO, la même phrase qu'elle a dû dire cent mille fois.",
          "Sur l'écran de bord, ton décodeur aligne ce qu'il entend en glyphes de l'ancien, mot après mot. Tu en reconnais presque tout : un relais, une destination, la conservation, comme sur l'en-tête de Chardon. Un seul son te résiste, au début du troisième mot. Dans la radio, la voix d'Asulf, de très loin : « Tu l'as ? Tu l'as en entier ? Dis-moi que tu l'as en entier, parce que moi j'entends un éternuement au milieu. »"
        ],
        defi:{ type:"message",
          texte:["Bardane répète sa phrase, toujours la même, toujours dans le même ordre."],
          consigne:"Quatre mots en ancien. Le troisième commence par un son que tu ne connais pas : lequel fait un mot ?",
          mots:[ ["RE","LAI"], ["DES","TIN","ATION"], [{ inconnu:"CUL" },"TURE"], ["CON","SERV","ATION"] ],
          propositions:["CUL","BLI","DO","PLU"],
          fini:"Le mot tient : la phrase a un sens.",
          echec:"Le mot ne tient pas, la phrase n'a plus de sens, et Bardane est déjà repartie au début. Tu l'écouteras de nouveau dans 5 h.",
          reussite:[
            "Culture. Le troisième mot, c'est Culture, et toute la phrase tombe d'un coup : relais, destination, Cultures, conservation. La sonde ne dit pas qui elle est, ni où elle est. Elle dit à qui elle parle, et pour quoi : au Bureau des Cultures, pour la conservation, comme on écrit une adresse au dos d'une enveloppe qu'on sait que personne n'ouvrira.",
            "« Culture », répète Asulf, en avalant la moitié du mot. « C'était ça, l'éternuement. » Tu notes la phrase, les quatre mots dans l'ordre, et Bardane continue de la dire derrière toi pendant que tu t'éloignes, à personne."
          ] } },

      /* ---- 2. La Toundra — ORDRE : rendre la phrase au calculateur, dans le bon ordre ---- */
      { indice:"La Toundra, au bout de la cité. Asulf attend la phrase de Bardane.",
        cible:{ x:1920, y:355, r:100 },
        image:"images/quetes/q31/2.png",
        arrivee:[
          "Asulf t'attend au bord de la cité, à côté de ton vaisseau, en tapant des pieds pour se réchauffer. Il monte à bord avant toi, s'assoit dans le siège du pilote, très droit, et ouvre la console du calculateur à la main, avec un tournevis. C'est la première fois qu'il touche une machine pour de vrai, avec ses doigts, au lieu de passer par le réseau, et ça se voit : il range chaque vis dans son gant.",
          "« Bon. Ton calculateur, il sait déjà où aller. Ce qu'il sait pas, c'est quoi dire en arrivant. » Il fait défiler l'en-tête d'une route, en glyphes, et le vide d'un geste. « Toi, tu as la phrase. Mets-la-moi dans l'ordre où Bardane la dit. Pas dans l'ordre logique, hein. Dans son ordre à elle. Une sonde qui dit les choses dans le désordre, c'est plus une sonde, c'est une sonde cassée, et une sonde cassée, la Gorge la laisse dehors. »"
        ],
        defi:{ type:"ordre",
          texte:["La console attend l'en-tête, mot après mot. Les quatre mots de Bardane sont là, en ancien, mélangés."],
          consigne:"Remets-les dans l'ordre où Bardane les dit.",
          elements:[ { sons:["RE","LAI"] }, { sons:["DES","TIN","ATION"] }, { sons:["CUL","TURE"] }, { sons:["CON","SERV","ATION"] } ],
          echec:"La console refuse la phrase. Dans le désordre, ce n'est plus une sonde, c'est une sonde cassée. Asulf range ses vis une à une dans son gant ; vous réessaierez dans 5 h.",
          reussite:[
            "La console accepte la phrase sans rien dire, ce qui, pour une machine d'AREPO, est une forme de compliment. Asulf la relit trois fois, du bout du doigt, sans pouvoir la lire, puis il tape le reste, la route elle-même, plus vite que tu ne peux suivre. « Voilà. Maintenant, en entrant, ton vaisseau va se présenter comme une sonde de plus. Relais, destination, Cultures, conservation. Il ira pas plus loin que ce que disent les sondes. Mais les sondes, elles entrent. »",
            "Il referme la console, compte ses vis, en trouve une de trop, et la remet dans son gant sans rien dire."
          ] } },

      /* ---- 3. La Toundra — CHOIX de Cercle : avant de partir ---- */
      { indice:"La Toundra. Avant de partir pour la Gorge.",
        cible:{ x:1920, y:355, r:100 },
        image:"images/quetes/q31/3.png",
        arrivee:[
          "Le soir tombe sur La Toundra. Asulf est retourné s'asseoir sur son transat, toujours droit, une couverture sur les genoux, et il regarde le ciel au-dessus des toits, là où passeront les sondes. Il ne dit rien pendant un moment, ce qui chez lui ressemble à une maladie.",
          "« Je pourrai pas te suivre, là-bas. La radio, je sais pas si elle passera. Personne sait ce qu'il y a derrière, et moi j'ai jamais été nulle part. » Il tire la couverture jusqu'au menton. « Alors avant que tu partes, on fait un truc. N'importe quoi. Un truc qu'on fait avant de partir. C'est comme ça qu'on dit ? J'ai lu ça quelque part. »"
        ],
        defi:{ type:"choix",
          texte:["Demain, tu pars pour la Gorge. Ce soir, tu…"],
          options:[
            { texte:"Monter avec lui sur le toit, avec sa radio et son écran, et attendre que les sondes passent, pour voir la Gorge clignoter de tes propres yeux.",
              cercles:{ veilleurs:5 },
              journal:"Vous avez attendu les sondes sur le toit jusqu'à la nuit noire. Il y en a eu quatre, et à chaque fois, sur son écran, la Gorge a clignoté. Asulf les a comptées à voix haute, puis s'est endormi contre la cheminée." },
            { texte:"Lui demander de rouvrir la console et de te montrer, ligne par ligne, ce qu'il a changé dans ta route, jusqu'à ce que tu saches le refaire.",
              cercles:{ assembleurs:5 },
              journal:"Il t'a montré chaque ligne de ta route, deux fois, en s'excusant de celles qu'il ne comprenait pas lui-même. À la fin, tu as su refaire l'en-tête. Lui, il a retrouvé la vis en trop : elle était à toi." },
            { texte:"Lui promettre de tout lui raconter par la radio, ce que tu verras de l'autre côté, et de lui rapporter un transat s'il y en a un.",
              cercles:{ langues:5 },
              journal:"Tu lui as promis de tout lui raconter, et un transat s'il y en a. Il a hoché la tête très sérieusement, puis il a ajouté qu'à la rigueur, deux, ce serait bien aussi." }
          ],
          reussite:[
            "Au matin, il est déjà dehors quand tu montes à bord, sur son transat, le bonnet de travers. Il ne te fait pas signe. Il pointe seulement le ciel du doigt, vers l'endroit où, de jour, on ne voit rien, et il le garde levé jusqu'à ce que tu aies décollé."
          ] } },

      /* ---- 4. La Gorge — SAUT : se présenter comme une sonde (K110) ---- */
      { indice:"La Gorge. Entre sur la route d'Asulf : ton vaisseau dira ce que disent les sondes.",
        cible:{ lieu:"trou_noir" }, leurres:[ { lieu:"portail" }, { lieu:"base" } ],
        gorge:true,   // v1.98 : la Gorge est ouverte pendant cette étape (gorgeOuverte)
        image:"images/quetes/q31/4.png",
        arrivee:[
          "La Gorge remplit le hublot, comme la première fois : plus d'étoiles devant, seulement derrière, qui glissent vers le bord. Tu entres la route d'Asulf. La coque se remet à chanter sa note grave, et sur l'écran de bord, au-dessus des chiffres, s'affiche l'en-tête, en ancien : relais, destination, Cultures, conservation.",
          "Puis ton vaisseau se met à parler tout seul. La radio de bord émet la phrase de Bardane, avec la voix plate des machines d'AREPO, une fois, deux fois, et tu as la sensation bizarre que ce n'est plus tout à fait ton vaisseau qui vole. Dans la radio, Asulf chuchote, comme si la Gorge pouvait l'entendre : « Elle clignote. Elle clignote, et elle reste ouverte. Vas-y. Vas-y maintenant. »"
        ],
        defi:{ type:"saut", carte:"ceres", lieu:"e2_gorge", bouton:"Entrer dans la Gorge",
          texte:["La Gorge est ouverte. Elle attend une sonde de plus."],
          reussite:[
            "Tu entres. Le noir, et la pression énorme, partout à la fois. Les chiffres de la route défilent un par un, et cette fois, aucun ne se réécrit. La voix d'Asulf se défait dans la radio, des morceaux de mots, un rire peut-être, puis un souffle, puis plus rien.",
            "Personne ne te dit d'entrer. Personne ne répond à la phrase de Bardane, ni reçu, ni bienvenue. La Gorge te laisse seulement passer, comme elle laisse passer les sondes depuis trois cents ans, sans savoir que tu n'en es pas une. Puis la pression lâche d'un coup."
          ] } },

      /* ---- 5. De l'autre côté — SCÈNE : Cérès (sobre ; rien sur les gens du Nid, K95) ---- */
      { indice:"De l'autre côté de la Gorge. Regarde où tu es.",
        cible:{ lieu:"e2_gorge" },
        image:"images/quetes/q31/5.png",
        arrivee:[
          "Tu ressors au milieu d'étoiles que tu ne connais pas. Aucune constellation, aucun repère, pas même la tache pâle de Silène. Devant toi, très loin, une étoile bleue, petite et violente ; plus près, des arcs sombres qui tournent lentement autour d'une lueur, et une boule de plaques serrées qui ne laisse rien passer. Ton calculateur affiche un nom, un seul, en bas de l'écran, comme une évidence : SECTEUR CÉRÈS.",
          "Tu appelles Asulf. La radio grésille, longtemps, un grésillement épais et égal, sans un mot dedans. Tu appelles encore, et tu attends. Rien. Derrière toi, la Gorge est toujours là, la même gueule noire vue de l'autre côté : de ce côté-ci, elle ne trie rien, et tu sais que tu pourras y repasser. Plus bas, quelque part, des lumières s'allument et s'éteignent, posées sur une grande forme sombre qui dérive."
        ],
        defi:{ type:"scene", bouton:"Couper la radio, et regarder ces lumières" } }
    ],
    /* K110 : la route de Cérès est ouverte pour de bon (etat.ceres, posé aussi par le saut).
       PA : comme Q20 (la Gorge, Ancolie), Q31 ouvre une carte — quête clé (K39, à confirmer
       pour l'arc de Cérès). Gains des choix : comme Q20 (veilleurs 120 XP · assembleurs
       1 composant avancé + 40 XP · langues 300 ₡), serveur v223. */
    recompense:{ credits:2400, xp:345, pa:1, flags:{ ceres:true } }
  }
  ,

  /* ---------------- Q32 — Une sonde qui s'arrête (K96, K150 → K155) ----------------
     Donneurs : Aruns ET Dagon, au Nid (lieuPrise:"nid"), à parts égales (K150) :
     Aruns mène les étapes 1 et 3, Dagon les étapes 2 et 5, le choix est partagé.
     Lot 1 : on ne se comprend pas (K80, K134) — ils parlent l'ancien, ÉCRIVENT en glyphes,
     dessinent, font des gestes ; aucune de leurs répliques n'est traduite (leurs noms seuls).
     Le Nid (K154) : un village OUVERT sur son dos (toiles, passerelles, lanternes) autour d'un
     seul bâtiment fermé, le vieux module des équipages, où l'on garde les réserves.
     La Couronne relaie jusqu'au Nid ce qu'elle reçoit (K153) : ils ont entendu le vaisseau
     entrer en disant l'en-tête des sondes (Q31). Ils attendent « le retour » (K78).
     Épreuves : glyphes · attente · énigme · choix · scène. Aucune ne reprend un type de Q31
     (message, ordre, saut). Son nouveau : TOUR (Σ barré), dans RE·TOUR (RE connu).
     Fin : le module s'ouvre, la boutique du Nid aussi (K155, `etat.nidOuvert`).
     ⚠ Secrets (🔒 LORE §8 bis) : rien sur ce qu'elle est, ni sur l'accident de Dagon ; les
     creux ne sont qu'un interdit (K149). Jamais « bestiole », « œil », « paupière ». */
  {
    id:"q32",
    nom:"Une sonde qui s'arrête",
    donneur:"Aruns et Dagon",
    donneurImg:"images/quetes/aruns_dagon.png",
    donneurRepli:"images/quetes/q31/5.png",
    donneurLieu:"Le Nid",
    lieuPrise:"nid",
    /* v1.93l : la règle du lendemain. Personne ne parle notre langue : pas de réplique,
       une scène (le joueur n'a encore rencontré personne). */
    lendemain:{ texte:"À ton approche, les lanternes du Nid s'éteignent une à une. Les passerelles se vident, les toiles retombent, et personne ne vient. Quelque part, quelqu'un t'a vu, et a eu peur." },
    intro:[
      "Vu de la Gorge, le Nid n'était qu'une poignée de lumières posées sur une grande forme sombre, qui s'allumaient et s'éteignaient sans rythme. De près, ce sont des lanternes. Le village tient tout entier sur son dos : des toiles tendues entre des perches, des passerelles de plaques et de cordages jetées de l'une à l'autre, et des gens qui vont et viennent, leur lanterne à la main. Les lumières ne clignotaient pas : elles marchaient.",
      "Au milieu des toiles se dresse un seul bâtiment, un bloc de métal ancien, rond et bas, sans une fenêtre, posé là comme un rocher dans un champ. Tu poses ton vaisseau à l'écart et tu descends : sous tes semelles, la surface est tiède, à peine souple, et il y a de l'air, mince et doux, que tu respires sans savoir d'où il vient. Une douzaine de personnes t'attendent à l'entrée du village, en uniformes reprisés jusqu'à la trame. Aujourd'hui, nul ne se cache. Assis au bord d'une passerelle, les jambes dans le vide, un homme à la peau bleue te regarde approcher en te jaugeant de la tête aux pieds, avec l'air de quelqu'un qui a déjà parié contre toi.",
      "Un grand garçon blond se détache du groupe. Deux mains l'attrapent par la manche, puis une troisième ; il s'en dégage sans même se retourner et vient droit sur toi, un vieil écusson AREPO délavé sur l'épaule. Il parle. C'est la voix des balises, les mêmes sons plats, mais vivante, pressée, traversée d'un rire, et tu n'en saisis pas un mot. Tu lui expliques qui tu es et d'où tu viens, en désignant la Gorge ; il penche la tête, aussi perdu que toi.",
      "Alors il se frappe la poitrine, deux fois. « Aruns. » L'homme bleu lève une main paresseuse sans quitter sa place et donne son nom à son tour, comme une évidence : « Dagon. » Les bouts de ses tresses s'allument, puis s'éteignent, et son sourcil levé dit assez qu'il n'est pas convaincu par le tien. Aruns a déjà tourné les talons ; il revient en courant avec une plaque de métal noircie et un morceau de craie, s'agenouille à tes pieds et se met à écrire."
    ],
    etapes:[

      /* ---- 1. La plaque — GLYPHES (ratable) : RE·TOUR, un son nouveau (Aruns) ---- */
      { indice:"Le Nid. Lis ce qu'Aruns écrit sur sa plaque.",
        cible:{ lieu:"e2_base" },
        image:"images/quetes/q32/1.png",
        arrivee:[
          "Aruns écrit d'une main sûre, la craie tenue ferme entre trois doigts, et les glyphes de l'ancien s'alignent sous sa main : ceux des panneaux du quai, ceux des sondes. Quatre lignes. À la fin de chacune, il trace un petit signe sans réfléchir, en guise d'étiquette : une antenne, une flèche qui file, une autre qui monte, une dernière qui revient sur elle-même.",
          "Les deux premières lignes, tu les connais par cœur : ton vaisseau les a dites dans la Gorge. La troisième, tu l'as lue au fond de la station d'Ancolie. La dernière commence par un son familier et finit par un autre que tu n'as jamais vu. Dagon s'est levé pour lire par-dessus l'épaule d'Aruns ; il pose un doigt sur cette ligne-là, le pointe ensuite vers toi, et hausse les sourcils."
        ],
        defi:{ type:"glyphes",
          texte:["La plaque d'Aruns : quatre lignes d'ancien, quatre petits dessins."],
          consigne:"Rends à chaque ligne son sens. Le son que tu ne connais pas se devine par le reste.",
          paires:[
            /* ⚠ LORE §11 bis : TOUR est NOUVEAU (glyphes.js, Σ barré) ; RE est connu (H43).
               ⇪ = Embarquement, comme en Q27 ; ↩ ne sert à aucun autre mot. */
            { picto:"📡", sons:["RE","LAI"],             sens:"Relais" },
            { picto:"➹", sons:["DES","TIN","ATION"],     sens:"Destination" },
            { picto:"⇪", sons:["EM","BARQUE","MENT"],    sens:"Embarquement" },
            { picto:"↩", sons:["RE","TOUR"],             sens:"Retour" }
          ],
          distracteurs:["Départ","Conservation","Rassemblement"],
          echec:"Tu te trompes de ligne, et ça se lit sur leurs visages. Aruns efface la plaque du plat de la main, sans colère, et la garde contre lui. Il la réécrira dans 5 h.",
          reussite:[
            "Relais. Destination. Embarquement. Et la dernière, RE·TOUR : le retour. Ils ont entendu ton vaisseau entrer dans la Gorge en prononçant la phrase des sondes, comme ils en entendent passer chaque nuit depuis trois cents ans. Seulement, une sonde file droit, parle au Bureau et ne s'arrête jamais. La tienne a tourné ; elle a ralenti, et elle est venue se poser chez eux.",
            "Aruns souligne <i>Retour</i> d'un trait de craie, puis <i>Embarquement</i>, et lève les yeux vers toi ; dans son dos, le groupe retient son souffle. Ils te demandent si c'est toi : si tu es le retour, celui qu'on attend, et s'ils peuvent monter. Tu lui fais comprendre que non, aussi doucement que possible : ton vaisseau vient de l'autre côté de la Gorge, il est petit, et tu voyages seul.",
            "Les autres ont compris avant lui. Ni cri ni plainte : quelqu'un s'éloigne, puis un deuxième, et une femme tend la main vers la plaque pour l'effacer. Aruns la retient. Il efface tout lui-même, sauf la dernière ligne. Dagon souffle par le nez, quelque chose qui ressemble à un rire et n'en est pas un. Il te regarde, toi, puis ton petit vaisseau, puis le ciel vide derrière, et hausse une épaule : évidemment que ce n'était pas toi. Qui aurait pu croire le contraire ?"
          ] } },

      /* ---- 2. La radio — ATTENTE (1 h) : rien ne revient ; elle « respire » (Dagon) ---- */
      { indice:"Le Nid. Appelle Asulf, devant eux.",
        cible:{ lieu:"e2_base" },
        image:"images/quetes/q32/2.png",
        arrivee:[
          "Montrer où se trouve ton monde, tu ne saurais pas le dessiner. Alors tu fais la seule chose qui te vient : tu ouvres la radio de bord, la porte du vaisseau rabattue pour qu'ils entendent, et tu appelles Asulf. Le grésillement déborde sur la passerelle, épais, égal, le même qu'à la sortie de la Gorge. Tu appelles encore. Les gens du Nid se sont assis en demi-cercle, à distance, comme autour d'un musicien dont on ne connaîtrait pas l'instrument.",
          "Dagon, lui, s'est installé tout contre le haut-parleur, le menton sur les genoux. Il écoute le grésillement avec un sérieux immense, hoche la tête de temps à autre comme si on lui confiait un secret passionnant, et quand tu le regardes, il lève un doigt : chut. Sur ton écran, la radio continue de chercher. Sur Silène, il arrive qu'un appel revienne longtemps après."
        ],
        defi:{ type:"attente", duree:3600*1000,
          texte:["Laisse la radio ouverte et attends : peut-être qu'Asulf finira par répondre.",
                 "Tu peux t'éloigner et revenir : elle cherche toute seule."],
          reussite:[
            "Rien. Une heure de grésillement, sans un seul mot dedans, pas même un morceau. Dagon a fini par emprunter la craie d'Aruns. Dans un coin de la plaque, il t'a dessiné, toi, tout petit, la bouche béante devant une radio énorme, et en face, rien : un grand vide qu'il a pris soin de laisser bien vide. À côté, il s'est ajouté lui-même, assis, qui bâille. Il te présente son œuvre sans un sourire, et attend que tu admettes qu'elle est ressemblante.",
            "C'est alors que tout s'arrête. Sous vous, la grande forme se soulève, très lentement, à la façon d'une poitrine, et redescend. Autour de toi, tous ont posé les mains à plat sur le sol, en silence, une sorte de salut. Sous la peau de Dagon, ses veines se sont allumées d'un coup, une lumière pâle qui court jusqu'aux bouts de ses tresses. Plus un geste, nulle part. Puis elle respire de nouveau comme avant, c'est-à-dire pas du tout, et la lumière se retire de lui à la manière d'une marée.",
            "Personne ne t'explique rien. Dagon a déjà repris la craie : à côté du petit bonhomme qui crie, il ajoute une flèche qui part vers la Gorge et s'interrompt net au milieu du métal. Puis il hausse les épaules, l'air de dire que ça, au Nid, tout le monde le sait."
          ] } },

      /* ---- 3. Le dessin — ÉNIGME : La Couronne, et l'encoche vide (Aruns ; K153) ---- */
      { indice:"Le Nid. Aruns veut te dessiner quelque chose.",
        cible:{ lieu:"e2_base" },
        image:"images/quetes/q32/3.png",
        arrivee:[
          "Cette flèche a fait bondir Aruns. Il reprend la craie des doigts de Dagon et balaie le petit bonhomme d'un revers de manche, malgré son auteur qui lève les bras au ciel. Puis il dessine à sa place, en appuyant fort. Un rond noir dans un coin : la Gorge, tu la reconnais. Des flèches qui en jaillissent et filent vers le centre, vers un anneau d'arcs posés autour d'une lueur, qu'il fait briller en frottant la craie de biais.",
          "D'autres flèches repartent de l'anneau en sens inverse ; celles-là, il les barre, une à une. Sur l'anneau, du côté d'où elles partent, il laisse une encoche vide et l'entoure deux fois. À côté, en ancien : RE·LAI. Il frappe du doigt ta radio, les flèches barrées, l'encoche, et recommence, toujours plus pressé, à croire que la vitesse finira par suffire. Dagon a sorti un bout de craie de sa poche ; il ajoute ton vaisseau, minuscule, près de l'anneau, puis, après réflexion, une petite flèche qui le fait passer à côté. Il te regarde, l'air de demander si tu tiens le pari."
        ],
        defi:{ type:"enigme",
          texte:["Sur la plaque : la Gorge, des flèches qui entrent, un anneau, des flèches qui ressortent, barrées, et un trou dans l'anneau."],
          question:"Ce qu'il dessine, tu l'as déjà vu sur ta carte de Cérès. Où faut-il aller ?",
          motsCles:["couronne"],
          indice:"Des arcs sombres, et au milieu, une lueur bleue.",
          reussite:[
            "La Couronne. Tu la retrouves parmi les lieux de Cérès, ses arcs sombres autour de leur lueur, et le dessin d'Aruns se met en place d'un coup. Tout ce qui entre dans Cérès par la Gorge passe par elle : les sondes, leur phrase de chaque nuit, celle qui t'a ouvert le passage. Et tout ce qui devrait en sortir aussi. Seulement, du côté qui renvoie, il manque quelque chose, et depuis, plus rien ne ressort.",
            "Ta radio n'est pas cassée. Elle n'a pas de route, voilà tout. Asulf peut bien t'appeler toutes les nuits du haut de son toit, avec son fil de fer : rien de ce que tu lui dirais ne repasserait la Gorge dans l'autre sens.",
            "Aruns pose le doigt sur l'encoche, sur toi, sur lui-même, sur ton vaisseau, et fait un pas vers la passerelle. Trois de ses compagnons le rattrapent avant le deuxième. Il proteste, ils tiennent bon, et Dagon observe la scène sans bouger, un coin de la bouche relevé, comme quelqu'un qui l'avait prédite mot pour mot. Par-dessus leurs bras, il te tend la plaque. Tu la prends."
          ] } },

      /* ---- 4. Le premier soir — CHOIX de Cercle (partagé : Dagon, Aruns, les deux) ---- */
      { indice:"Le Nid, le soir venu.",
        cible:{ lieu:"e2_base" },
        image:"images/quetes/q32/4.png",
        arrivee:[
          "Le soir, si l'on peut appeler soir l'heure où les lanternes s'éteignent l'une après l'autre et où les toiles se referment contre la lumière bleue de La Lanterne, on t'a fait une place sous une toile, à la lisière du village. Une couverture, un bol de quelque chose de chaud, un peu sucré, dont tu ignores le nom, et un pan de toile qu'on soulève pour voir la Gorge. La plaque repose près de toi, avec la seule ligne qu'il n'a pas effacée.",
          "On ne te laisse pas seul longtemps. Aruns passe la tête sous la toile, l'écusson de travers, et t'invite à le suivre d'un mouvement du menton ; Dagon attend dehors, une craie dans chaque main, avec la tête d'un homme qui a eu une mauvaise idée et compte bien s'en servir."
        ],
        defi:{ type:"choix",
          texte:["Ton premier soir au Nid. Tu…"],
          options:[
            { texte:"Suivre Dagon au bord du village, les jambes dans le vide comme lui, et compter avec lui les sondes qui entrent par la Gorge cette nuit.",
              cercles:{ veilleurs:5 },
              journal:"Il les comptait sur ses doigts, à voix haute, dans sa langue ; tu as appris à dire quatre en ancien sans savoir l'écrire. À la quatrième, il t'a montré quatre doigts, puis toi, et en a levé un cinquième." },
            { texte:"Démonter ta radio avec Aruns, et chercher avec lui à quoi ressemblerait la pièce qui manque.",
              cercles:{ assembleurs:5 },
              journal:"Vous avez tout démonté, puis tout remonté : ta radio n'avait rien. Aruns a redessiné l'encoche sur la plaque et, à côté, en grand, la pièce qui devrait la combler, à peu près de la taille d'une main ouverte. Il y a posé la sienne pour te montrer." },
            { texte:"Rester avec eux deux, une plaque entre vous trois : l'un écrit en ancien, l'autre dessine, et toi, tu dis le mot de chez toi.",
              cercles:{ langues:5 },
              journal:"Vous avez rempli trois plaques. Aruns écrivait, Dagon dessinait, tu disais. Dagon a répété ton mot pour <i>radio</i> une dizaine de fois, avec une grimace chaque fois plus appuyée, comme s'il fallait te pardonner de l'avoir inventé." }
          ],
          reussite:[
            "Tard, quand toutes les lanternes sont éteintes, des pas résonnent encore sur les passerelles. Au matin, la plaque est toujours près de ta couverture, et quelqu'un a repassé à la craie le mot qu'Aruns avait gardé, pour qu'il ne s'efface pas."
          ] } },

      /* ---- 5. Le repli, puis le module — SCÈNE (Dagon, puis Aruns ; K149, K155) ---- */
      { indice:"Le Nid, au matin. Retourne à ton vaisseau.",
        cible:{ lieu:"e2_base" },
        image:"images/quetes/q32/5.png",
        arrivee:[
          "Au matin, tu regagnes ton vaisseau par un autre chemin que les passerelles, en longeant le dos de la grande forme là où le village s'arrête. Le sol y est plus chaud. Quelques pas plus loin, il se creuse en un repli large et doux, pareil à un lit défait, d'où monte une tiédeur qui donne envie de s'y asseoir, juste un instant.",
          "Tu n'as pas fait deux pas qu'une poigne t'attrape par le col et te tire en arrière. C'est Dagon. Pour une fois, il ne plaisante pas, et il ne dessine rien non plus. Il te ramène jusqu'aux premières toiles sans te lâcher, puis frappe deux fois le sol du talon : ici. Son bras se tend vers le repli, la paume à plat, comme on pose un interdit : là, non. Ses veines, sous sa peau bleue, luisent à peine, et il évite de les regarder.",
          "Aruns ne t'attend pas près de ton vaisseau, mais devant le bâtiment rond, au cœur du village. Il a tout vu, et ne fait aucun signe, ni à Dagon ni à toi. À ses côtés, un homme et une femme plus âgés, qui lui ressemblent, gardent l'entrée, les bras croisés, et longtemps rien ne bouge. Puis Aruns leur parle, très bas. La femme finit par soupirer, et pose la main sur la porte.",
          "La porte glisse. Dedans, il fait froid et sombre, et ça sent le vieux métal. Des rangées de bidons montent jusqu'au plafond, alignés avec un soin de trois siècles, chacun avec son étiquette en ancien ; tu n'en lis que le premier son, PRO, et tu n'as pas besoin du reste. Aruns en tapote un, puis désigne ton vaisseau, là-bas : désormais, tu pourras faire le plein ici. Dagon siffle entre ses dents, longuement ; lui non plus n'avait jamais vu ce module ouvert. Quand tu repars, Aruns lève le bras vers le ciel, du côté où tournent les arcs de La Couronne, et le garde levé jusqu'à ce que tu sois remonté à bord."
        ],
        defi:{ type:"scene", bouton:"Remonter à bord" } }
    ],
    /* K151 : récompenses PROVISOIRES (revues à la fin du jeu avec les paliers de niveaux).
       Pas de PA (K111 : Q31 et Q45 seulement). K155 : la boutique du Nid s'ouvre.
       Gains des choix (serveur v252) : veilleurs 110 XP · assembleurs 3 composants
       simples · langues 280 ₡. */
    recompense:{ credits:2500, xp:355, flags:{ nidOuvert:true } }
  }
  ,

  /* ---------------- Q33 — L'encoche (K150, K151, K156) ----------------
     Donneurs : Aruns et Dagon, au Nid (lieuPrise:"nid"). K156 : Aruns se glisse à bord (une
     vieille combinaison d'AREPO roulée dans sa couverture) ; Dagon reste au Nid et parle par la
     radio — à l'intérieur de Cérès, tout circule (K153) ; le décodeur de bord écrit en glyphes
     ce qu'il entend (Q31). Aruns ne quitte pas Cérès (K79).
     La pièce (K96, K99) : la procédure l'a ÉJECTÉE de l'anneau ; elle dérive entre les arcs,
     prise dans leur rotation. Morte ; la lumière de La Lanterne y fait passer une lueur (→ Q34).
     Épreuves : brouillage · choix (« compétence » du lot : Force / Agilité / Intelligence) ·
     ronde · nœud · scène. Aucune ne reprend un type de Q32 (glyphes, attente, énigme).
     Aucun son nouveau : RE·TOUR (Q32) et DÉ·LAI (Q9) sont connus. Lot 1 : rien de traduit. */
  {
    id:"q33",
    nom:"L'encoche",
    donneur:"Aruns et Dagon",
    donneurImg:"images/quetes/aruns_dagon.png",
    donneurRepli:"images/quetes/q31/5.png",
    donneurLieu:"Le Nid",
    lieuPrise:"nid",
    intro:[
      "Le lendemain, le Nid a perdu quelqu'un. Les lanternes vont et viennent plus vite que d'habitude, des voix s'appellent d'une toile à l'autre, et un homme et une femme que tu reconnais, ceux qui gardaient la porte du module, soulèvent chaque pan de toile en répétant le même nom. Aruns n'est nulle part.",
      "Dagon, lui, ne cherche personne. Il t'attend sur la passerelle où tu l'as vu le premier jour, la plaque d'Aruns posée sur les genoux. Sans un mot, il redessine l'anneau, les arcs, l'encoche vide, et tend le bras vers La Couronne. Puis il laisse traîner un long regard sur ton vaisseau, sur la trappe de ta soute, et revient à toi avec l'air le plus innocent du monde.",
      "Il te rend la plaque et te pousse vers le vaisseau d'une main dans le dos, avec la tête de quelqu'un qui envoie un enfant faire une course un peu trop grande pour lui."
    ],
    etapes:[

      /* ---- 1. La voix du Nid — BROUILLAGE (ratable) : Aruns sort de la soute ---- */
      { indice:"La Couronne. Approche-toi des arcs.",
        cible:{ lieu:"e2_cercles_bleus" },
        image:"images/quetes/q33/1.png",
        arrivee:[
          "La Couronne grandit dans le hublot : des arcs sombres, immenses, disposés en cercle autour d'une lueur bleue, qui tournent sans un bruit, chacun à sa vitesse. Plus tu approches, plus tes instruments grésillent. C'est alors que, dans la soute, une couverture se met à bouger toute seule.",
          "Aruns en sort à quatre pattes, de la poussière plein les cheveux, une combinaison d'AREPO roulée sous le bras, avec un sourire immense et pas l'ombre d'un remords. Il salue le hublot, la lueur, les arcs, comme de vieilles connaissances. Puis il montre ta radio, désigne le Nid loin derrière vous, et fait le geste de quelqu'un qu'on étrangle : là-bas, on doit le chercher encore.",
          "Seulement, si près de La Couronne, ta radio ne rend plus qu'un chuintement qui couvre tout. Pour joindre le Nid, il faut caler ton onde sur la sienne, et la tenir."
        ],
        defi:{ type:"brouillage", tenir:6, duree:60, motDuree:"passage", bouton:"Chercher le Nid à la radio",
          texte:["L'onde de La Couronne, en rouge, et la tienne, en vert. Cale-toi dessus, et suis-la."],
          consigne:"Trouve d'abord la fréquence : une fois calée, elle se verrouille. Puis suis le décalage, qui dérive. Les secondes passées calé s'additionnent : il en faut six en tout, avant la fin du passage.",
          echec:"La Couronne reprend le dessus, et le chuintement noie tout. Aruns se laisse tomber sur ton siège en soupirant, en homme qui a tout son temps. Nouvelle tentative dans 5 h.",
          fini:"La voix du Nid passe.",
          reussite:[
            "Les deux ondes se recouvrent, et le chuintement s'écarte comme un rideau. Une voix passe : celle de Dagon, tranquille, faussement aimable. Ton décodeur l'écrit en glyphes au fur et à mesure, et cette fois, tu sais tout lire : RE·TOUR — DÉ·LAI ? Derrière lui, très loin, deux autres voix parlent en même temps, beaucoup moins tranquilles.",
            "Retour, quand ? Aruns a lu par-dessus ton épaule. Il fait mine de ne rien avoir vu, se découvre un intérêt soudain pour la lueur bleue, puis finit par se pencher vers le micro pour y glisser une phrase courte et très douce, que ton décodeur n'arrive pas à suivre. À l'autre bout, Dagon répond d'un seul mot, sec, et Aruns rougit jusqu'aux oreilles."
          ] } },

      /* ---- 2. Avant de sortir — CHOIX « compétence » (Force / Agilité / Intelligence) ---- */
      { indice:"La Couronne. La pièce dérive entre les arcs.",
        cible:{ lieu:"e2_cercles_bleus" },
        image:"images/quetes/q33/2.png",
        arrivee:[
          "Aruns l'a repérée avant toi. Le front collé au hublot, il pointe un éclat terne, de la taille d'une main ouverte, qui dérive entre deux arcs. Elle ne flotte pas au hasard : chaque fois qu'un arc la frôle, il la relance, et elle repart dans sa ronde, prisonnière de leur rotation depuis trois siècles. Sur l'anneau, tu retrouves l'encoche vide d'où elle a été éjectée, aussi nette que si on l'avait retirée hier.",
          "Aruns déroule la combinaison qu'il a apportée, une vieille tenue d'AREPO rapiécée aux coudes, et l'enfile en sautillant sur un pied. Il fouille ta soute, en revient avec un rouleau de ligne, se l'attache à la taille d'un nœud que tu n'as jamais vu faire, et te tend l'autre bout. Il veut sortir la chercher lui-même ; tu as vu, hier, ce qu'il a fallu de bras pour le retenir."
        ],
        defi:{ type:"choix",
          texte:["Aruns va sortir. Pour l'aider, tu choisis de…"],
          options:[
            { texte:"Rester au sas et tenir sa ligne à deux mains, les pieds calés contre le bord, pour qu'aucun arc ne l'emporte.",
              cercles:{ racines:5 },
              journal:"Tu as tenu la ligne tout du long. Quand un arc l'a tirée d'un coup sec, tu n'as pas lâché, et tes mains t'ont fait mal jusqu'au soir." },
            { texte:"Sortir avec lui, attaché à la même ligne, pour attraper la pièce à deux s'il le faut.",
              cercles:{ eclats:5 },
              journal:"Vous êtes sortis ensemble, encordés l'un à l'autre. Il se déplaçait dans le vide comme on nage ; toi, tu as appris vite." },
            { texte:"Rester aux commandes, observer la rotation des arcs et caler le vaisseau sur leur rythme, pour qu'il n'ait que le bras à tendre.",
              cercles:{ veilleurs:5 },
              journal:"Tu as calé le vaisseau sur la rotation, au plus juste. Aruns n'a eu qu'à tendre le bras, et il t'a fait signe à travers le hublot, ravi, comme si tout le mérite lui revenait." }
          ],
          reussite:[
            "Aruns ferme son casque, cogne deux fois du poing contre la vitre pour te montrer que tout tient, et entre dans le sas. L'air s'en va dans un long sifflement, la porte extérieure s'ouvre sur le noir, et il se laisse glisser dehors, la ligne filant derrière lui."
          ] } },

      /* ---- 3. La pièce — RONDE (ratable) : compter les arcs pour Aruns ---- */
      { indice:"La Couronne. Compte pour Aruns.",
        cible:{ lieu:"e2_cercles_bleus" },
        image:"images/quetes/q33/3.png",
        arrivee:[
          "Dehors, Aruns flotte au bout de sa ligne, minuscule à côté des arcs. Ils passent près de lui sans bruit, chacun sur son tour, et la pièce danse entre eux sans jamais s'arrêter. S'il avance la main au mauvais moment, un arc la lui arrache, et lui avec.",
          "Il se tourne vers toi, derrière la vitre de son casque, et attend. Il a compris que, d'où tu es, tu vois mieux que lui : il te laisse compter."
        ],
        defi:{ type:"ronde", nom:"Pointe", nb:2, observe:9, avance:3,
          texte:["Deux arcs tournent autour de la pièce. Suis leurs pointes, et compte."],
          consigne:"Observe la rotation des pointes, puis devine où sera chacune trois pas plus tard : entre elles, la voie sera libre, et c'est là qu'Aruns pourra la saisir.",
          echec:"Une pointe passe là où tu ne l'attendais pas. Aruns se rejette en arrière juste à temps, la ligne vibre comme une corde trop tendue, et la pièce repart dans sa ronde. Nouvelle tentative dans 5 h.",
          reussite:[
            "Les deux pointes passent, l'une après l'autre, exactement où tu l'avais dit, et dans l'espace qu'elles laissent, Aruns tend la main. Il referme les doigts sur la pièce, la serre contre sa poitrine, et se retourne vers ton hublot en levant le poing, si fort qu'il en part à la renverse au bout de sa ligne."
          ] } },

      /* ---- 4. La ligne — NŒUD (non ratable) ; la pièce est morte, La Lanterne l'effleure ---- */
      { indice:"La Couronne. La ligne d'Aruns s'est prise dans les arcs.",
        cible:{ lieu:"e2_cercles_bleus" },
        image:"images/quetes/q33/4.png",
        arrivee:[
          "Il revient en tirant sur la ligne, et la ligne ne vient pas. En partant à la renverse, il l'a fait passer par-dessus un arc, puis sous un autre, et chaque tour la serre un peu plus. Pour la première fois depuis que tu le connais, Aruns ne sourit plus.",
          "Dans la radio, la voix de Dagon revient, et ton décodeur s'affole à la suivre. Tu n'en lis rien ; tu n'en as pas besoin. Il parle lentement, sans s'arrêter, du ton qu'on prend pour rassurer quelqu'un qui a peur, ou pour se rassurer soi-même."
        ],
        defi:{ type:"noeud",
          texte:["La ligne fait trois tours autour des arcs. Le passage se resserre à chaque fois."],
          consigne:"Guide la ligne du doigt ou de la souris, du point plein au cercle, sans lever ni sortir du couloir.",
          glisse:"La ligne frotte contre un arc, et tout tressaute au bout ; Aruns se plaque contre sa pièce. Tu recommences ce tour.",
          fini:"Le dernier tour se défait d'un coup.",
          reussite:[
            "La ligne se libère, et Aruns revient à bord en se halant sur la ligne, main après main, bien plus vite qu'il n'était parti. Le sas se referme, l'air revient en sifflant, et il s'assoit par terre sans rien dire, la pièce sur les genoux. Dans la radio, Dagon s'est tu, et pour une fois, son silence dure.",
            "La pièce est froide, lisse, sombre, avec en son milieu une sorte de fenêtre trouble où rien ne bouge. Aruns la retourne, la secoue, souffle dessus. Rien. Elle est morte, ou endormie, depuis trois cents ans.",
            "Puis le vaisseau pivote, et la lumière bleue de La Lanterne entre par le hublot et la traverse de part en part. Une lueur court dans la fenêtre, à peine, le temps d'un battement, et s'éteint. Aruns l'a vue. Il lève les yeux vers l'étoile, puis vers toi, et son sourire revient d'un coup, tout entier."
          ] } },

      /* ---- 5. Le retour — SCÈNE : la famille, Dagon, l'étoile dessinée (→ Q34) ---- */
      { indice:"Le Nid. Ramène Aruns chez lui.",
        cible:{ lieu:"e2_base" },
        image:"images/quetes/q33/5.png",
        arrivee:[
          "Tout le Nid t'attend sur les passerelles. Au premier rang, la mère d'Aruns marche vers lui avant même que le sas soit ouvert, le serre à l'étouffer, puis le tient à bout de bras et le secoue, longuement, en lui disant des choses que tu n'as pas besoin de comprendre. Son père se tient derrière elle, les bras croisés, et ne dit rien, ce qui est pire.",
          "Dagon, perché sur une pile de caisses, regarde la mère secouer son fils avec l'attention d'un connaisseur, en hochant la tête à chaque secousse. Quand Aruns passe près de lui, toujours tenu par le bras, il lui présente sa paume, et Aruns y claque la sienne sans s'arrêter. Puis il te jette un regard qui dit très clairement que la prochaine fois, c'est toi qu'on secouera.",
          "Avant qu'on l'emmène, il parvient à se dégager une seconde. Il prend la plaque, dessine une étoile en trois traits et, dessous, la pièce avec sa petite fenêtre ; il relie les deux d'un trait, pose le doigt sur l'étoile et te regarde. La Lanterne. Puis il te met la pièce dans les mains, et sa mère le reprend par la manche."
        ],
        defi:{ type:"scene", bouton:"Ranger la pièce à bord" } }
    ],
    /* K151 : récompenses PROVISOIRES. Pas de PA (K111). Quête « compétence » du lot : gains des
       choix (serveur v253) — racines +1 Force · éclats +1 Agilité · veilleurs +1 Intelligence. */
    recompense:{ credits:2600, xp:370, flags:{ pieceCouronne:true } }
  }
  ,

  /* ---------------- Q34 — La Lanterne (K150, K151, K157) ----------------
     Donneurs : Aruns et Dagon, au Nid. K157 : personne à bord ; Aruns est consigné par ses parents
     (après Q33), Dagon guide par la radio (le décodeur ne traduit rien : lot 1). Aruns n'apparaît
     que par son dessin (introduction) et sa voix volée au micro (étape 5) ; Dagon mène.
     La pièce (Q33) se recharge à La Lanterne (K96) : elle boit la lumière par gorgées, quand les
     pulsations de l'étoile, sa fenêtre et la rotation du vaisseau coïncident.
     Épreuves : traversée · livraison (v3.64, était des calques) · attente · choix · scène. Aucune ne reprend un type de Q33
     (brouillage, ronde, nœud). Aucun son nouveau : RE·LAI (Q16) est connu. */
  {
    id:"q34",
    nom:"La Lanterne",
    donneur:"Aruns et Dagon",
    donneurImg:"images/quetes/aruns_dagon.png",
    donneurRepli:"images/quetes/q31/5.png",
    donneurLieu:"Le Nid",
    lieuPrise:"nid",
    intro:[
      "Ce matin, au Nid, une toile reste fermée. C'est celle de la famille d'Aruns, et son père est assis devant, sur une caisse, les bras croisés, à regarder passer les gens comme une sentinelle. De l'intérieur ne sort aucun bruit. Personne ne s'en approche.",
      "Dagon t'attend un peu plus loin, la plaque sous le bras. Pendant la nuit, quelqu'un y a dessiné l'étoile bleue, la pièce tenue face à elle, et tout autour une spirale de boucles qui se resserrent : approche-toi, mais doucement. Le trait est vif, appuyé, impatient. Dagon ne dit pas qui l'a fait ; il jette seulement un regard vers la toile fermée, puis vers toi, et hausse les épaules.",
      "Il tapote ensuite la radio accrochée à sa ceinture, puis son oreille, et pointe La Lanterne : il te suivra d'ici. Avant que tu partes, il pose deux doigts sur la pièce, très vite, comme pour lui souhaiter bonne chance. À elle. Pas à toi."
    ],
    etapes:[

      /* ---- 1. L'approche — TRAVERSÉE (ratable) : les jets de l'étoile (Dagon à la radio) ---- */
      { indice:"La Lanterne. Approche-toi, doucement.",
        cible:{ lieu:"e2_etoile_bleue" },
        image:"images/quetes/q34/1.png",
        arrivee:[
          "De loin, La Lanterne n'est qu'une étoile bleue, petite, presque jolie. De près, elle crache. Des jets de lumière blanche en jaillissent sans prévenir, courts, droits, si brûlants que l'espace autour en tremble, puis s'éteignent comme ils sont venus. Ta coque se met à tiquer de chaleur bien avant que tu sois assez près.",
          "Dans la radio, Dagon parle. Ton décodeur aligne des glyphes que tu ne sais pas lire, mais tu reconnais le ton : moqueur d'abord, celui qu'on prend pour encourager quelqu'un qui se lance dans une bêtise. Puis un premier jet passe tout près de toi, et le ton change."
        ],
        defi:{ type:"traversee", colonnes:7, lignes:9, lave:19, plaques:3, icone:"✴",
          texte:["Autour de l'étoile, des zones où les jets jaillissent. Chaque zone franchie te dit combien de jets la touchent."],
          consigne:"Atteins le bord du haut. Un chiffre = le nombre de zones brûlantes qui touchent celle-ci. 3 écrans thermiques — si tu les perds tous, tu repars du bord, sur un passage qui a changé. Quand rien ne permet de savoir où passer, tu peux tenter ta chance sans perdre d'écran ; mais une erreur que les chiffres permettaient d'éviter en coûte un.",
          pariForce:"Un jet jaillit là où rien ne l'annonçait ; tu l'avais deviné, et tu l'évites de justesse. Ton écran tient.",
          brulant:"Un jet te frôle : un écran thermique fond sur ta coque.",
          echec:"Le dernier écran thermique cède, et l'alarme de coque hurle. Tu rebrousses chemin plein moteur, pendant que la radio crie dans une langue que tu ne comprends pas. Les zones brûlantes ont bougé : tout est à refaire.",
          fini:"Tu es assez près.",
          reussite:[
            "Tu passes le dernier jet et coupes les moteurs. Ici, la lumière est partout : elle entre par le hublot, traverse tes mains, et tu en vois les os, en ombre, comme sur une vieille radiographie. Au micro, Dagon souffle longuement, et ne dit plus rien de moqueur."
          ] } },

      /* ---- 2. La lumière — LIVRAISON (v3.64 : était des CALQUES) : des propulseurs qui tiennent le rythme de l'étoile ---- */
      { indice:"La Lanterne. Trouve comment la pièce boit la lumière.",
        cible:{ lieu:"e2_etoile_bleue" },
        image:"images/quetes/q34/2.png",
        arrivee:[
          "Tu sors la pièce et la tiens face à l'étoile. Rien, d'abord. Puis un éclair dans sa petite fenêtre, bref, et plus rien. Un autre, un peu plus tard. Elle ne prend pas la lumière comme une pierre chauffe au soleil : elle la boit par gorgées, à certains instants seulement, et laisse filer tout le reste.",
          "Tu observes. La Lanterne bat à son propre rythme, à la façon d'un cœur, et les éclairs de la pièce tombent sur ses battements, jamais entre. Il faudrait que ton vaisseau tourne exactement à ce rythme-là, sans un écart, pendant une heure. Tes propulseurs de manœuvre n'ont pas été faits pour ça : à la troisième correction, ils toussent déjà.",
          "Dans la radio, Dagon dit quelque chose de long et de très satisfait. Le décodeur n'en garde que deux glyphes, ÉNERGIE et RIRE, ce qui suffit."
        ],
        defi:{ type:"livraison", objets:{"fab_cellule_d_energie":3, "fab_cablage":2},
          texte:[
            "Trois cellules d'énergie et deux câblages, branchés en dérivation sur les propulseurs de manœuvre, pour qu'ils tiennent le rythme de l'étoile."
          ],
          reussite:[
            "Tu ouvres le panneau sous la console, branches les cellules l'une après l'autre, et les propulseurs reprennent un souffle régulier. Tu cales ta rotation sur les battements de l'étoile, et à chaque pulsation, la fenêtre de la pièce s'éclaire un peu plus longtemps, s'éteint un peu moins vite, comme quelqu'un qui reprend son souffle après une longue apnée.",
            "À la radio, Dagon s'est tu. Il n'avait sans doute pas prévu que ça marcherait."
          ] } },
      /* ---- 3. La charge — ATTENTE (1 h) : Dagon remplit le silence ---- */
      { indice:"La Lanterne. Tiens la position.",
        cible:{ lieu:"e2_etoile_bleue" },
        image:"images/quetes/q34/3.png",
        arrivee:[
          "Maintenant, il faut tenir. Le vaisseau pointé sur La Lanterne, la rotation calée sur son rythme, la pièce dans le berceau que tu lui as fait d'une couverture, contre le hublot. La coque tique, l'air de la cabine sent le métal chaud. Tu ne bouges plus.",
          "Dagon, lui, a décidé que le silence ne lui convenait pas. Il parle longuement, sans attendre de réponse, et le décodeur suit comme il peut. De temps en temps, il s'interrompt, comme pour te laisser le temps de rater quelque chose, puis reprend, presque déçu."
        ],
        defi:{ type:"attente", duree:3600*1000,
          texte:["Garde le cap sur l'étoile, le temps que la pièce se charge.",
                 "Tu peux quitter l'écran : le pilote automatique garde la rotation."],
          reussite:[
            "Au bout d'une heure, la fenêtre de la pièce ne s'éteint plus entre deux pulsations. Elle brille d'un bleu calme, égal, qui ne doit plus rien à l'étoile. Dagon parlait encore quand c'est arrivé ; il s'arrête au milieu d'un mot, et ne le finit pas.",
            "Puis sa voix revient, plus basse, et cette fois le décodeur n'essaie même plus de suivre. Tu n'as pas besoin de comprendre pour savoir qu'il ne plaisante pas. Quand il se tait de nouveau, c'est pour de bon, et pendant un long moment il n'y a plus dans la cabine que la lumière."
          ] } },

      /* ---- 4. Pendant la charge — CHOIX (Veilleurs, Éclats, Langues) ---- */
      { indice:"La Lanterne. La pièce finit de se charger.",
        cible:{ lieu:"e2_etoile_bleue" },
        image:"images/quetes/q34/4.png",
        arrivee:[
          "La charge n'est pas tout à fait finie : la lueur gagne encore, par vagues, et tu as un moment devant toi avant de reprendre la route du Nid. La lumière de l'étoile a envahi la cabine ; tes mains, posées sur la console, sont presque transparentes."
        ],
        defi:{ type:"choix",
          texte:["Le temps que la charge s'achève, tu choisis de…"],
          options:[
            { texte:"Regarder la lueur grandir dans la fenêtre, sans la quitter des yeux, jusqu'à ce qu'elle ne tremble plus du tout.",
              cercles:{ veilleurs:5 },
              journal:"Tu l'as regardée jusqu'au bout. Au dernier moment, la lueur a cessé de trembler d'un coup, comme une flamme qu'on abrite enfin du vent." },
            { texte:"Gratter, du bout de l'ongle, la crasse de trois siècles sur la fenêtre de la pièce, pour que la lumière passe mieux.",
              cercles:{ eclats:5 },
              journal:"Sous la crasse, la fenêtre était rayée, fendue même, sur un bord. Mais elle tenait. Une fois propre, elle a laissé passer deux fois plus de lumière." },
            { texte:"Répondre à Dagon, au micro, avec les quelques sons d'ancien que tu sais dire.",
              cercles:{ langues:5 },
              journal:"Tu as dit RE, puis TOUR, puis tout ce que tu savais. Après un silence, il a répété derrière toi, très lentement, en exagérant chaque son, et il a ri si fort que le décodeur a renoncé." }
          ],
          reussite:[
            "La lueur se stabilise enfin. Tu enveloppes la pièce dans sa couverture, la gardes contre toi, et fais pivoter le vaisseau vers le Nid."
          ] } },

      /* ---- 5. La nuit — SCÈNE, au Nid : Aruns vole le micro (RE·LAI → Q35) ---- */
      { indice:"Rentre au Nid.",
        cible:{ lieu:"e2_base" },
        image:"images/quetes/q34/5.png",
        arrivee:[
          "Quand tu approches du Nid, toutes les lanternes sont éteintes et les toiles fermées contre la lumière bleue. Le village dort. Dans ton haut-parleur, Dagon fredonne à mi-voix quelque chose de lent, sans fin, pour te guider jusqu'au bord.",
          "Puis il se tait d'un coup. Un choc, un frottement, une exclamation étouffée, et une autre voix prend le micro, essoufflée, beaucoup trop près : Aruns, échappé de sa toile. Il parle vite, d'une traite, et ton décodeur ne retient qu'un seul mot, qu'il crie deux fois en riant : RE·LAI. Il pense déjà à La Couronne.",
          "Derrière lui, une voix de femme approche. Un bruit de lutte, le micro qui tombe et roule, et au loin Dagon qui commente l'affaire d'une voix égale, comme on commente une course dont on connaît déjà le vainqueur. Puis le grésillement, tout simple. Sur tes genoux, la pièce luit doucement."
        ],
        defi:{ type:"scene", bouton:"Se poser au Nid" } }
    ],
    /* K151 : récompenses PROVISOIRES. Pas de PA (K111). Gains des choix (serveur v254) :
       veilleurs 115 XP · éclats 1 composant avancé + 40 XP · langues 290 ₡. */
    recompense:{ credits:2700, xp:380, flags:{ pieceChargee:true } }
  }
  ,

  /* ---------------- Q35 — Ça passe (K150, K151, K158) — fin du lot 1 ----------------
     Donneurs : Aruns et Dagon, au Nid. Le père d'Aruns lui rend la permission (et la combinaison).
     La pièce rechargée (Q34) est reposée dans l'encoche ; la moitié qui émet se rallume.
     K158 : La Couronne envoie D'ELLE-MÊME vers Maar un long message automatique, illisible
     (glyphes trop rapides) — la levée de la quarantaine, que personne ne reçoit (dossier Maar
     classé). RIEN ne change dans le jeu : le Protocole, les sondes, tout reste comme c'est ;
     à Q45, le joueur comprend seulement ce qu'il a vu passer. Jamais le mot « quarantaine ».
     K134 : à partir d'ici, Asulf traduit (mal) ; Dagon passe par lui. K91 : les transats.
     K159 : le transat (la chaise pliante de Dagon) devient un OBJET DE QUÊTE LIÉ, gardé dans le
     sac comme la bouture, à rendre plus tard à Asulf.
     Épreuves : goupilles · réaction · attente · choix · scène. Aucune ne reprend un type de Q34
     (traversée, calques). Aucun son nouveau. Pas de PA (K111). */
  {
    id:"q35",
    nom:"Ça passe",
    donneur:"Aruns et Dagon",
    donneurImg:"images/quetes/aruns_dagon.png",
    donneurRepli:"images/quetes/q31/5.png",
    donneurLieu:"Le Nid",
    lieuPrise:"nid",
    intro:[
      "Au Nid, ce matin, la toile de la famille d'Aruns est ouverte. Son père en sort le premier, une main posée sur l'épaule de son fils, et marche droit vers ton vaisseau, sans se presser, à la manière de quelqu'un qui vient rendre une chose empruntée. Aruns, pour une fois, ne dit rien. Il regarde ses pieds, et il a du mal à ne pas sourire.",
      "Devant toi, le père s'arrête. Il tend à Aruns la vieille combinaison d'AREPO, pliée avec soin, la retient un moment de plus que nécessaire, puis la lâche et pousse son fils vers la passerelle d'une petite tape entre les omoplates. Cette fois, il a le droit. Sur sa pile de caisses, Dagon applaudit, lentement, en détachant chaque coup.",
      "Tu sors la pièce de sa couverture. Dans sa fenêtre, la lueur bleue n'a pas faibli de la nuit."
    ],
    etapes:[

      /* ---- 1. L'encoche — GOUPILLES (ratable) : les verrous grippés (Aruns) ---- */
      { indice:"La Couronne. Remets la pièce à sa place.",
        cible:{ lieu:"e2_cercles_bleus" },
        image:"images/quetes/q35/1.png",
        arrivee:[
          "La Couronne tourne comme au premier jour, lente, muette. Aruns sort encordé, la pièce serrée contre lui, et se laisse porter le long de l'anneau jusqu'à l'encoche. Tu le suis depuis le hublot. Il présente la pièce devant le vide qui l'attend : elle en a exactement la forme.",
          "Mais elle n'entre pas. Autour de l'encoche, cinq verrous devaient la tenir, et le froid de trois siècles les a soudés à moitié. Aruns frappe le premier du plat de la main ; rien. Il se tourne vers toi et lève les mains, paumes ouvertes : à toi de lui dire quand taper."
        ],
        defi:{ type:"goupilles", nb:5, felures:2,
          texte:["Cinq verrous grippés par le froid. Un coup juste les libère ; un coup de travers les grippe davantage."],
          consigne:"Dis à Aruns de taper au bon moment : quand le curseur passe dans le vert.",
          libelle:"Verrou", bouton:"Commencer", boutonCoup:"Taper",
          fele:"Le coup tombe à faux, et le métal grince sous le gant d'Aruns. Le verrou tient encore. Reprends depuis le premier, plus doucement.",
          echec:"Un coup de trop : le verrou se bloque tout à fait, et Aruns secoue sa main engourdie. Il faudra que le métal se détende. Nouvelle tentative dans 5 h.",
          fini:"Le cinquième verrou lâche.",
          reussite:[
            "Le dernier verrou cède, et la pièce glisse dans l'encoche avec un claquement que tu sens jusque dans la coque, sans l'entendre. Les cinq verrous se referment d'eux-mêmes autour d'elle. Aruns pose les deux mains à plat sur l'anneau, comme on salue au Nid, et reste là un moment sans bouger."
          ] } },

      /* ---- 2. La moitié qui émet — RÉACTION (ratable) ; le message automatique (K158) ---- */
      { indice:"La Couronne. Rallume la moitié qui émet.",
        cible:{ lieu:"e2_cercles_bleus" },
        image:"images/quetes/q35/2.png",
        arrivee:[
          "La pièce est en place, et sa fenêtre brille. Pourtant, toute la moitié de l'anneau qui devrait renvoyer reste éteinte. Ta radio, elle, a trouvé La Couronne : sur son écran s'affiche un schéma que tu n'avais jamais vu, des bornes reliées par des pistes, presque toutes grises.",
          "Aruns, revenu à bord, se penche par-dessus ton épaule, les cheveux encore collés par le casque. Il compte les bornes du bout du doigt, puis lève trois doigts, l'air désolé : c'est tout ce que la pièce peut donner en une seule fois. Il faudra bien choisir où."
        ],
        defi:{ type:"reaction", colonnes:7, lignes:5, impulsions:3, bornes:8, portee:2, essais:2,
          texte:["Huit bornes à rallumer, des pistes à moitié mortes, et trois impulsions à donner."],
          consigne:"Choisis où donner tes impulsions (touche un point ; encore une fois pour l'enlever), puis lance.",
          bouton:"Donner les impulsions",
          fini:"Tout l'anneau s'éclaire.",
          echec:"Les bornes clignotent à moitié, puis retombent. La pièce s'est vidée tout entière ; il faut la laisser reprendre sa lueur. Nouvelle tentative dans 5 h.",
          reussite:[
            "Les bornes s'allument une à une, et sur tout le côté éteint de l'anneau, des lumières se réveillent l'une après l'autre, comme une rangée de fenêtres au crépuscule. La Couronne émet de nouveau. Tu tends la main vers le micro pour appeler Asulf.",
            "Ton décodeur te devance. D'un coup, il se remplit de glyphes : des lignes et des lignes, serrées, qui défilent bien trop vite pour que tu en saisisses un seul son, et qui partent toutes dans la même direction, vers la Gorge, vers Maar. Puis elles s'arrêtent net, et l'écran redevient vide.",
            "Aruns a vu, lui aussi. Il fronce les sourcils, regarde l'écran, la Gorge au loin, puis toi. Tu n'en sais pas plus que lui. Il hausse les épaules, et son sourire revient : La Couronne parle, et le reste peut attendre. Il montre le Nid."
          ] } },

      /* ---- 3. L'appel — ATTENTE (30 min), au Nid : Asulf répond ---- */
      { indice:"Le Nid. Appelle Asulf, devant tout le village.",
        cible:{ lieu:"e2_base" },
        image:"images/quetes/q35/3.png",
        arrivee:[
          "Quand tu te poses, tout le Nid est là. On a tiré ta radio de bord jusqu'au milieu du village, sur une caisse, et les gens se sont assis autour en cercle serré, leurs lanternes posées par terre. Aruns s'est assis devant, sa mère à côté de lui. Dagon s'est réservé la meilleure place, à deux doigts du haut-parleur, et réclame le silence d'un geste, ce qu'il est le seul à ne pas respecter.",
          "Tu appelles Asulf. Cette fois, ton appel ne s'écrase pas sur le grésillement : il part, tu le sens partir, vers La Couronne, puis la Gorge, puis plus loin. Il ne reste qu'à attendre qu'il arrive à destination, et que quelqu'un, là-bas, soit encore assis sur un toit."
        ],
        defi:{ type:"attente", duree:1800*1000,
          texte:["Ton appel est parti. Attends la réponse.",
                 "Tu peux t'éloigner et revenir : le Nid garde l'oreille collée à la radio."],
          reussite:[
            "Il faut une demi-heure. Puis le haut-parleur crachote, tousse, et une voix en sort, déformée, lointaine, mais que tu reconnaîtrais entre mille. « … allô ? Allô ? C'est toi ? Mais t'es OÙ, là ? Ça fait des jours ! J'ai cru que la Gorge t'avait… enfin. J'ai rien cru. J'ai attendu. Sur mon toit. Réglementairement. »",
            "Autour de toi, personne ne bouge. Pendant trois cents ans, rien n'est venu d'au-delà de la Gorge ; et voilà qu'une voix sort d'une caisse, au cœur du village, et parle une langue qu'aucun d'eux ne comprend. La mère d'Aruns a porté une main à sa bouche, et ne l'enlève plus."
          ] } },

      /* ---- 4. La traduction — CHOIX (Langues, Veilleurs, Racines) : Asulf traduit, mal (K134) ---- */
      { indice:"Le Nid. Dagon veut parler à Asulf.",
        cible:{ lieu:"e2_base" },
        image:"images/quetes/q35/4.png",
        arrivee:[
          "Dagon n'y tient plus. Il se penche sur le micro et parle longtemps, de sa voix tranquille, en articulant chaque mot comme pour un enfant. À l'autre bout, un silence, puis Asulf, très concentré : « Attends. Attends, je connais des mots. C'est du jargon de registre, ça, enfin, à peu près. Il dit que… que t'es une sonde. Non. Une sonde qui… mange ? Une sonde qui mange chez eux. C'est ça ? T'as mangé chez des gens ? »",
          "Dagon reprend, plus lentement encore, et Asulf traduit à mesure, en se trompant une fois sur deux, en se corrigeant, en inventant le reste. Le Nid ne comprend pas ce qu'Asulf raconte, mais il comprend très bien que ce n'est pas ce que Dagon a dit, et le rire monte, d'abord au premier rang, puis partout."
        ],
        defi:{ type:"choix",
          texte:["Pour cette première conversation d'un côté à l'autre de la Gorge, tu choisis de…"],
          options:[
            { texte:"Laisser Dagon et Asulf se parler, et rectifier pour l'un ce que tu as compris de l'autre.",
              cercles:{ langues:5 },
              journal:"Tu as passé la soirée à démêler les malentendus. À la fin, Dagon disait une chose, Asulf en traduisait une autre, et tu en racontais une troisième ; tout le monde avait l'air content." },
            { texte:"Reprendre le micro et raconter à Asulf, dans l'ordre, tout ce que tu as vu à Cérès.",
              cercles:{ veilleurs:5 },
              journal:"Tu lui as tout raconté : le Nid, La Couronne, l'étoile, la pièce. Il ne t'a interrompu qu'une fois, pour demander si les gens du Nid étaient « inventoriés ». Tu n'as pas su quoi répondre." },
            { texte:"Passer le micro à Aruns et à sa famille, pour qu'ils disent à quelqu'un, de l'autre côté, qu'ils sont là.",
              cercles:{ racines:5 },
              journal:"Aruns a parlé le premier, puis sa mère, puis d'autres, l'un après l'autre. Asulf n'a rien traduit. Il a écouté jusqu'au bout, et à la fin il a dit, tout bas : « Je note. Je note tout. »" }
          ],
          reussite:[
            "La nuit est bien avancée quand les voix se calment. Les lanternes ont presque fini de brûler autour de la caisse, et personne n'a envie d'aller dormir."
          ] } },

      /* ---- 5. Les transats — SCÈNE (K91) : fin du lot 1 ---- */
      { indice:"Le Nid. Asulf a encore une question.",
        cible:{ lieu:"e2_base" },
        image:"images/quetes/q35/5.png",
        arrivee:[
          "Au moment où tu vas couper, Asulf se racle la gorge. « Attends. Avant. J'ai une question. La seule, en vrai. » Un silence, lourd de sens. « Est-ce qu'il y a des transats, là-bas ? »",
          "Tu ne sais pas comment dire ça en ancien. Tu essaies avec les mains : tu t'assois dans le vide, tu bascules en arrière, tu croises les bras derrière la tête. Aruns reste perplexe. Dagon, lui, a compris tout de suite.",
          "Il se lève, disparaît sous une toile et revient en traînant une vieille chaise pliante d'AREPO, toile délavée, armature tordue, qu'il déplie en trois gestes devant la radio. Il s'y allonge de tout son long, les mains croisées sous la nuque, et pousse un long soupir d'aise, bien fort, tout près du micro.",
          "« Quoi ? Qu'est-ce qui se passe ? C'est quoi, ce bruit ? Il y en a un ? IL Y EN A UN ? » Personne ne lui répond. Autour de la caisse, le Nid rit, et Dagon ne se relève pas.",
          "Au matin, la chaise pliante t'attend au pied de ta passerelle, repliée, sanglée avec soin. Personne ne l'a vue arriver. Sur la toile, quelqu'un a dessiné à la craie un petit bonhomme allongé, l'air très content de lui, et une flèche qui pointe vers chez toi. Elle est pour Asulf."
        ],
        defi:{ type:"scene", bouton:"Laisser Asulf se poser la question" } }
    ],
    /* K151 : récompenses PROVISOIRES. Pas de PA (K111). Gains des choix (serveur v255) :
       langues 120 XP · veilleurs 300 ₡ · racines 3 composants simples + 40 XP. */
    recompense:{ credits:2800, xp:390, objets:{ transat:1 }, flags:{ radioGorge:true } }
  }
  ,

  /* ---------------- Q36 — Le quai (lot 2 : K160 → K162) ----------------
     Lot 2 « ceux qui sont restés » : l'histoire de l'attente (K160). Donneurs : Aruns et Dagon, au
     Nid ; Aruns mène (son père l'a laissé partir en Q35), Dagon à l'introduction et à la radio.
     K134 : au lot 2, la traduction est presque normale — Asulf traduit en continu depuis son toit ;
     les répliques d'Aruns et de Dagon s'écrivent entre guillemets, un mot intraduisible de temps en
     temps. Le joueur ne parle toujours pas entre guillemets (K68).
     Le Terminus : le quai de la correspondance (K78), fermé par la procédure (K99) ; le registre des
     arrivées, une date de départ prévue passée depuis trois siècles, le nom du premier Aruns (K160) ;
     la navette de service, sortie (K161 → Q37). Jamais « quarantaine » : « procédure ».
     Épreuves : séquence · labyrinthe · piratage · choix · scène. Aucune ne reprend un type de Q35
     (goupilles, réaction). */
  {
    id:"q36",
    nom:"Le quai",
    donneur:"Aruns et Dagon",
    donneurImg:"images/quetes/aruns_dagon.png",
    donneurRepli:"images/quetes/q31/5.png",
    donneurLieu:"Le Nid",
    lieuPrise:"nid",
    intro:[
      "Depuis la nuit des transats, Asulf n'a plus lâché sa radio. Il traduit tout, tout le temps, depuis son toit de La Toundra, avec la conviction de quelqu'un qui a enfin trouvé sa vocation. Ce que dit le Nid te parvient maintenant presque entier, avec de temps en temps un « là, j'ai pas de mot » et un long reniflement.",
      "Ce matin, Aruns t'attend au bord du village, la combinaison déjà sur le dos. « Le Terminus. » Il pointe l'anneau de glace, au loin, et ses yeux brillent. « Le quai où devait arriver le retour. Personne n'y est allé depuis l'installation. Personne. » Derrière lui, son père hoche la tête une seule fois, et pour une fois il n'y a pas de dispute.",
      "Sur sa pile de caisses, Dagon lève un doigt. « Essaie de revenir. Et si tu y arrives, rapporte-moi quelque chose de doré. » Asulf traduit, après réflexion : « Il dit… revenir, c'est bien. Et un doré. Un poisson ? Je sais pas. Un truc doré. » Dagon n'a pas compris un mot de la traduction, mais il en a compris le ton, et il pousse un soupir de martyr."
    ],
    etapes:[

      /* ---- 1. L'approche — SÉQUENCE (ratable) : répondre à la balise d'accostage ---- */
      { indice:"Le Terminus. Approche-toi du quai.",
        cible:{ lieu:"e2_planete_glace_doree" },
        image:"images/quetes/q36/1.png",
        arrivee:[
          "De près, le Terminus est une planète pâle prisonnière d'un anneau de glace si large qu'on y poserait une ville. Le long de l'anneau, les structures dorées se suivent à intervalles réguliers, toutes pareilles, toutes éteintes : des quais, des passerelles, des bras d'amarrage repliés comme des insectes endormis. Aruns a le nez collé au hublot et ne dit plus rien, ce qui ne lui ressemble pas.",
          "Une seule lueur, sur un bras d'amarrage : une balise qui clignote encore, faiblement, toujours le même motif. « Elle demande qui vous êtes », lâche Asulf, qui ne traduit rien du tout puisque personne n'a parlé ; il a seulement reconnu le genre. « Les quais, ça veut des réponses. Fais comme elle. »"
        ],
        defi:{ type:"sequence", longueur:8,
          texte:["La balise d'accostage allume ses feux l'un après l'autre. Rends-lui la même séquence, jusqu'au bout."],
          echec:"Un feu de trop, ou de travers : la balise s'éteint, et met longtemps à se rallumer. Aruns se cache le visage dans les mains. Nouvelle tentative dans 5 h.",
          reussite:[
            "Le dernier feu se rallume et reste allumé. Le long du bras d'amarrage, d'autres lumières suivent, une à une, jusqu'à un sas qui s'entrouvre en crachant du givre. Le quai t'accepte. Aruns pousse un cri de joie qui sature la radio, et Asulf s'en plaint longuement."
          ] } },

      /* ---- 2. Les coursives — LABYRINTHE : le bureau d'embarquement ---- */
      { indice:"Le Terminus. Trouve le bureau d'embarquement.",
        cible:{ lieu:"e2_planete_glace_doree" },
        image:"images/quetes/q36/2.png",
        arrivee:[
          "Dedans, il fait un froid qui mord à travers les gants. Les coursives du quai partent dans tous les sens, tapissées de givre, éclairées seulement par vos lampes. Sur les murs, des flèches et des panneaux en ancien, que ton décodeur lit à peu près : ACCUEIL, CONTRÔLE, ATTENTE, EMBARQUEMENT.",
          "Aruns touche à tout. Il ouvre chaque trappe, lit chaque plaque, frotte le givre de chaque panneau avec sa manche et te l'annonce comme une victoire. Il veut trouver l'endroit où l'on montait à bord : « C'est là qu'ils écrivaient les noms. » Asulf traduit sans rien changer, pour une fois."
        ],
        defi:{ type:"labyrinthe", colonnes:7, lignes:8,
          texte:["Les coursives givrées du quai, dans le noir."],
          consigne:"Quelque part dans le quai, le bureau ◆ : à toi de le trouver.",
          bloque:"Une cloison effondrée te barre le chemin : fais le tour. Avance case par case.",
          fini:"Une porte, sous le givre : EMBARQUEMENT.",
          reussite:[
            "Le bureau est une petite pièce ronde : un comptoir, une console éteinte, et des sièges alignés face à une grande baie qui donne sur l'anneau. Des sièges pour attendre. Sur l'un d'eux, quelqu'un a oublié un gant, il y a trois siècles ; le givre l'a gardé exactement comme il était tombé."
          ] } },

      /* ---- 3. Le registre — PIRATAGE (ratable) : le matricule MAAR-12/42 (Q28) ---- */
      { indice:"Le Terminus. Réveille le registre.",
        cible:{ lieu:"e2_planete_glace_doree" },
        image:"images/quetes/q36/3.png",
        arrivee:[
          "La console se réveille à moitié quand tu l'effleures : un écran pâle, une seule ligne, ACCÈS : MATRICULE. Elle veut savoir qui consulte. Toi, tu en as un : MAAR-12/42, celui que tu as fait graver sur ta coque, à la station d'Ancolie.",
          "« Donne-lui le tien, pas le mien », grogne Asulf. « Le mien, il est imputé de partout. » La console ne l'acceptera qu'au bon moment, quand son curseur passe, et pas une seconde à côté."
        ],
        defi:{ type:"piratage", manches:4, vitesse:1700,
          texte:["Le registre accepte un matricule si on le lui donne au bon moment. Saisis-le quatre fois de suite."],
          fini:"Matricule accepté.",
          echec:"Ton matricule arrive trop tard, ou trop tôt : la console se rendort en ronronnant. Aruns tapote l'écran, vexé pour toi. Nouvelle tentative dans 5 h.",
          reussite:[
            "L'écran s'allume en entier, et le registre défile. Asulf lit avec toi, ligne après ligne, dans ce jargon de registre qu'il connaît mieux que personne : TERMINUS DE MAAR — CORRESPONDANCE DE RETOUR. Puis des équipages, des dizaines, venus d'autres secteurs : MAAR-3, MAAR-7, MAAR-9. À chaque ligne, le même mot à la fin : EN ATTENTE.",
            "« Il y a une date », dit Asulf, plus doucement. « Départ prévu. » Il te la lit. Elle est passée depuis trois cents ans. Personne, au Nid, ne la connaissait.",
            "Aruns a cessé de toucher à tout. Il fait défiler lui-même, lentement, jusqu'à une ligne qu'il lit, puis relit, du bout du doigt : ARUNS — EN ATTENTE. Il ne dit rien, longtemps. Puis il lève les yeux vers toi avec l'air de quelqu'un à qui un personnage de légende vient de serrer la main.",
            "Tout en bas du registre, après le dernier nom, une ligne de plus, sans nom, sans équipage : QUAI : FERMETURE — PROCÉDURE. Asulf la lit deux fois. « Procédure », répète-t-il. « Chez nous aussi, on dit ça quand on veut pas dire pourquoi. »"
          ] } },

      /* ---- 4. Les noms — CHOIX (Veilleurs, Assembleurs, Racines) ---- */
      { indice:"Le Terminus. Les noms sont là.",
        cible:{ lieu:"e2_planete_glace_doree" },
        image:"images/quetes/q36/4.png",
        arrivee:[
          "Des centaines de noms, sur un écran qui peut s'éteindre au premier coup de froid. Aruns ne veut pas partir sans eux. Toi non plus."
        ],
        defi:{ type:"choix",
          texte:["Avant de quitter le bureau, tu choisis de…"],
          options:[
            { texte:"Recopier tous les noms, un à un, pour les rapporter au Nid.",
              cercles:{ veilleurs:5 },
              journal:"Tu as recopié les noms pendant des heures, les doigts gourds. Aruns te dictait ; il connaissait déjà les premiers par cœur." },
            { texte:"Remettre en état la lampe de la console, pour qu'elle ne s'éteigne plus.",
              cercles:{ assembleurs:5 },
              journal:"Tu as remplacé un fusible grillé et un câble cuit par le froid. Quand vous êtes partis, l'écran brillait toujours, seul dans le bureau, comme une veilleuse." },
            { texte:"Lire les noms à la radio, un par un, pour que tout le Nid les entende.",
              cercles:{ racines:5 },
              journal:"Tu as lu, et Asulf a relayé. Au Nid, on t'a raconté plus tard qu'à chaque nom, quelqu'un levait la main : un descendant, presque à chaque fois." }
          ],
          reussite:[
            "Quand tu te lèves enfin, Aruns est déjà à la baie, le front contre la vitre. Il regarde vers l'extrémité de l'anneau."
          ] } },

      /* ---- 5. Le bout du quai — SCÈNE : la navette de service, sortie (K161 → Q37) ---- */
      { indice:"Le Terminus. Le bout du quai.",
        cible:{ lieu:"e2_planete_glace_doree" },
        image:"images/quetes/q36/5.png",
        arrivee:[
          "Tout au fond, les bras d'amarrage se succèdent, tous occupés par du vide et du givre, sauf le dernier. Celui-là est différent : plus petit, plus proche, fait pour un engin qui allait et venait. Il est vide aussi, mais autrement, ses pinces ouvertes, comme une main qui a lâché quelque chose.",
          "Sur la plaque, en ancien : NAVETTE DE SERVICE — SORTIE. Pas RENTRÉE. Pas RANGÉE. SORTIE, et rien après. Aruns pose la main sur la plaque et se tourne vers la radio. « Il y avait une navette ? »",
          "Personne ne répond. Au Nid, Dagon, qui a un mot pour tout, se tait. Asulf aussi. Par la baie, au loin, le Trouble roule ses nuées violettes, sans un bruit."
        ],
        defi:{ type:"scene", bouton:"Rentrer au Nid" } }
    ],
    /* K151 : récompenses PROVISOIRES. Pas de PA (K111). Gains des choix (serveur v256) :
       veilleurs 125 XP · assembleurs 3 composants simples + 40 XP · racines 310 ₡. */
    recompense:{ credits:2900, xp:400, flags:{ registreTerminus:true } }
  }
  ,

  /* ---------------- Q37 — Ce qui entre (lot 2 : K160, K161, K163, K164) ----------------
     Donneurs : Aruns et Dagon, au Nid ; Dagon mène, à la radio (il ne quitte pas la bestiole) ;
     Aruns, retenu par sa famille (les noms du Terminus), donne l'indicatif de la navette.
     Quête « compétence » du lot 2 (Force / Agilité / Intelligence).
     K161 : la navette de service du Terminus, perdue dans le Trouble. K164 : la Gorge l'a refusée
     parce qu'elle lit l'IMMATRICULATION (une navette du Terminus, « d'ici »), pas les passagers ;
     le vaisseau du joueur, immatriculé MAAR-12 (Q28), repasse. « Un registre lit des cases, pas des
     gens » (Q25). Jamais « quarantaine » ; rien ne change dans le monde (K158).
     Épreuves : brouillage · choix · crevasse · livraison (v3.64, était un ordre) · scène. Aucune ne reprend
     un type de Q36 (séquence, labyrinthe, piratage). */
  {
    id:"q37",
    nom:"Ce qui entre",
    donneur:"Aruns et Dagon",
    donneurImg:"images/quetes/aruns_dagon.png",
    donneurRepli:"images/quetes/q31/5.png",
    donneurLieu:"Le Nid",
    lieuPrise:"nid",
    intro:[
      "Au Nid, ce matin, la famille d'Aruns a étalé sur une caisse les noms rapportés du Terminus, et elle les relit à voix haute, un par un, comme on fait l'appel. Aruns est assis au milieu ; il ne peut pas partir, il le sait, et il ne le demande même pas. Quand il te voit, il se lève juste le temps de te glisser un bout de plaque : l'indicatif de la navette, recopié au quai, d'une écriture appliquée qu'on ne lui connaissait pas.",
      "C'est Dagon qui a pris la radio. « Le Trouble. » Il laisse traîner le mot, ravi de son effet. « Personne n'en est jamais revenu. Mais toi, bien sûr, tu seras le premier. » Asulf traduit, et ajoute de lui-même, après une pause : « Je crois que c'était pas un compliment. »",
      "« Je te guiderai quand même », reprend Dagon. « Pour voir. » Asulf cherche, hésite, et rend ça comme il peut : « Il dit qu'il veut voir. Voir quoi, il dit pas. Je pense qu'il parle de ta chute. »"
    ],
    etapes:[

      /* ---- 1. La balise — BROUILLAGE (ratable) : l'indicatif de la navette sous le bruit du gaz ---- */
      { indice:"Le Trouble. Cherche la balise de la navette.",
        cible:{ lieu:"e2_planete_violette" },
        image:"images/quetes/q37/1.png",
        arrivee:[
          "De près, le Trouble n'a pas de surface. Ce sont des nuées violettes, épaisses comme du lait tourné, qui roulent les unes sur les autres sans un souffle de vent, et sous elles d'autres nuées, plus sombres, à perte de vue. Rien où se poser, rien où s'accrocher. Ta radio, elle, n'a jamais été aussi bavarde : le gaz grésille sur toutes les fréquences à la fois.",
          "Et dessous, très loin, presque rien : un signal qui revient, toujours le même, à intervalles réguliers. Tu ressors le morceau de métal d'Aruns. C'est l'indicatif de la navette, et il répète depuis trois cents ans qu'elle est là."
        ],
        defi:{ type:"brouillage", tenir:6, duree:60, motDuree:"signal", bouton:"Chercher la balise",
          texte:["Le grésillement du Trouble, et sous lui, la balise, en rouge. Ton onde, en vert. Cale-toi dessus, et suis-la."],
          consigne:"Trouve d'abord la fréquence : une fois calée, elle se verrouille. Puis suis le décalage, qui dérive. Les secondes passées calé s'additionnent : il en faut six en tout, avant que le signal ne se perde.",
          echec:"Le gaz recouvre tout, et la balise disparaît sous le bruit. « Déjà ? » demande Dagon, à peine surpris. Nouvelle tentative dans 5 h.",
          fini:"La balise ne te lâche plus.",
          reussite:[
            "Tu tiens la balise, et elle te donne ce qu'elle a : une direction, droit vers le fond, dans les nuées les plus sombres. À la radio, Dagon émet un petit bruit approbateur, aussitôt corrigé : « Une fois n'est pas coutume. » Asulf traduit, très fier d'avoir trouvé l'expression."
          ] } },

      /* ---- 2. Comment plonger — CHOIX « compétence » (Force / Agilité / Intelligence) ---- */
      { indice:"Le Trouble. Il faut plonger.",
        cible:{ lieu:"e2_planete_violette" },
        image:"images/quetes/q37/2.png",
        arrivee:[
          "La balise est sous toi, quelque part dans le violet le plus épais. Les nuées tournent en courants lents et lourds, qui t'emporteraient sans effort si tu te laissais faire. Dagon a cessé de parler ; il attend de voir ce que tu vas tenter, et son silence en dit long sur ce qu'il en pense."
        ],
        defi:{ type:"choix",
          texte:["Pour plonger dans le Trouble, tu choisis de…"],
          options:[
            { texte:"Forcer à travers les courants, la barre à deux mains, sans leur laisser le dessus.",
              cercles:{ assembleurs:5 },
              journal:"Tu as tenu la barre à t'en faire blanchir les jointures. Le vaisseau a protesté de partout, mais il est passé où tu voulais." },
            { texte:"Louvoyer entre les nuées, au plus près, en profitant de chaque trouée.",
              cercles:{ eclats:5 },
              journal:"Tu as glissé d'une trouée à l'autre, jamais deux fois au même endroit. Dagon a fini par dire quelque chose qu'Asulf a traduit par « pas mal », en précisant que ça lui coûtait." },
            { texte:"Lire les courants sur tes instruments, et ne bouger qu'à coup sûr.",
              cercles:{ veilleurs:5 },
              journal:"Tu as regardé les courants tourner jusqu'à en saisir le rythme, puis tu t'es glissé dedans au bon moment. Dagon a trouvé ça lent. Il n'a rien trouvé d'autre à redire." }
          ],
          reussite:[
            "Tu pousses le nez du vaisseau vers le bas, et le Trouble se referme au-dessus de toi."
          ] } },

      /* ---- 3. Dans les nuées — CREVASSE (ratable) : quelques mètres de visibilité ---- */
      { indice:"Le Trouble. Descends jusqu'à l'épave.",
        cible:{ lieu:"e2_planete_violette" },
        image:"images/quetes/q37/3.png",
        arrivee:[
          "Dedans, plus de ciel, plus d'étoiles, plus de haut ni de bas : du violet, partout, si dense que tes phares n'y percent qu'un trou de quelques mètres. Les nuées s'écartent devant toi comme un rideau et se referment derrière. Seule la balise, en bas, te dit encore où aller.",
          "« Tu vas te perdre », annonce Dagon, d'un ton égal. « Je le dis maintenant, pour qu'on ne vienne pas me reprocher de n'avoir rien dit. » Asulf traduit, puis te confie, à mi-voix, qu'il a un cousin comme ça."
        ],
        defi:{ type:"crevasse", n:11, rayon:1, marge:1.5,
          texte:["Les nuées du Trouble, à travers tes phares. Quelques mètres devant toi, jamais plus."],
          consigne:"Rejoins l'épave, en bas. Chaque manœuvre compte : le gaz ronge ta coque.",
          echec:"Ta coque gémit, tes phares faiblissent, et le gaz se referme partout à la fois. Tu remontes à l'aveugle, en suivant la balise à l'envers. « Ah », dit seulement Dagon. Nouvelle tentative dans 5 h.",
          fini:"Sous toi, une forme dorée, immobile dans le violet.",
          reussite:[
            "L'épave est là, posée sur rien, au fond d'une poche de gaz plus calme. Elle est petite, à peine plus grande que ton vaisseau, et dorée sous la crasse, comme les structures du Terminus. Pas une trace de choc. Elle n'est pas tombée : elle a seulement cessé d'avancer, et le Trouble l'a gardée."
          ] } },

      /* ---- 4. Le journal — LIVRAISON (v3.64 : était un ORDRE ; K164 : la Gorge a refusé la navette, dans la réussite) ---- */
      { indice:"Le Trouble. Sors jusqu'à la console de l'épave.",
        cible:{ lieu:"e2_planete_violette" },
        image:"images/quetes/q37/4.png",
        arrivee:[
          "Tu t'arrimes contre son flanc. Sa console ne répond à aucun appel : il lui reste un filet d'énergie, juste assez pour se souvenir, pas assez pour parler à distance. Il faut sortir, en combinaison, dans le violet, et brancher un câble à la main.",
          "« Le gaz mange les filtres », traduit Asulf, d'après Dagon. « Il dit : trois recharges, pas une de moins. Et il dit aussi qu'il l'aurait dit, si tu n'en avais pris que deux. » Dagon ajoute un mot. Asulf ne le traduit pas."
        ],
        defi:{ type:"livraison", objets:{"fab_recharge_d_oxygene":3},
          texte:[
            "Trois recharges d'oxygène, pour sortir jusqu'à la console de l'épave et revenir."
          ],
          reussite:[
            "Dehors, il n'y a plus de bruit du tout, seulement ton souffle dans le casque et le sifflement du gaz sur ta visière. Tu changes de recharge une fois en route, une fois devant la console, et tu branches le câble. Sa mémoire de bord passe dans la tienne, en désordre, et tu la remets d'aplomb sur le chemin du retour, entrée par entrée. Le départ du quai du Terminus, cinq à bord. La Gorge, la pression, la coque qui chante. Ressortis du même côté. Un deuxième essai, un troisième. Plus de quoi tenter un quatrième.",
            "Asulf relit tout d'un trait, pour toi et pour le Nid qui écoute. Une navette, cinq personnes, une porte qui ne s'ouvre que dans un sens.",
            "« INDICATIF NON RECONNU — ORIGINE : TERMINUS. » Asulf s'arrête sur cette ligne-là. « Toi, elle te laisse repasser chaque fois. Ton vaisseau est immatriculé chez nous, MAAR-12. Le leur était d'ici. » Il renifle. « Elle lit l'étiquette, pas ce qu'il y a dedans. Comme tous les registres. »",
            "La dernière ligne tient en quelques mots. Asulf la lit deux fois, comme au Terminus, et sa voix n'est plus tout à fait la même : DIRE AUX AUTRES DE NE PAS ESSAYER. Le message est toujours là, prêt à partir. Il n'est jamais parti. À la radio, personne ne trouve quoi dire."
          ] } },
      /* ---- 5. Quelque chose de doré — SCÈNE, au Nid : la plaque de la navette, pour Dagon ---- */
      { indice:"Rentre au Nid.",
        cible:{ lieu:"e2_base" },
        image:"images/quetes/q37/5.png",
        arrivee:[
          "Avant de quitter l'épave, tu as détaché sa plaque d'identification : un rectangle de métal doré, gravé de l'indicatif, terni par trois siècles de gaz. Au Nid, tu la poses sur la caisse, devant Dagon. Il t'avait demandé quelque chose de doré.",
          "Il la regarde longtemps sans y toucher. Ses tresses s'allument follement, puis s'éteignent brusquement. Quand il la prend enfin, il la retourne, l'examine de près, et la déclare rayée, d'une voix faussement désinvolte alors que son regard brille. Puis il la glisse sous son châle, et ne te la rend pas.",
          "Aruns lit le dernier message par-dessus ton épaule, sur ta console, et pâlit. Tu vois qu'il comprend, d'un coup, pourquoi personne au Nid n'a jamais réessayé de partir : ceux qui ont essayé n'ont pas pu le dire, et ceux qui sont restés n'ont jamais su pourquoi ils ne revenaient pas."
        ],
        defi:{ type:"scene", bouton:"Laisser Dagon garder la plaque" } }
    ],
    /* K151 : récompenses PROVISOIRES. Pas de PA (K111). Quête « compétence » du lot 2 : gains des
       choix (serveur v257) — assembleurs +1 Force · éclats +1 Agilité · veilleurs +1 Intelligence. */
    recompense:{ credits:3000, xp:410, flags:{ epaveTrouble:true } }
  }
  ,

  /* ---------------- Q38 — Le passage (lot 2 : K160, K162, K163) ----------------
     Donneurs : Aruns et Dagon, au Nid ; les deux (Aruns à l'introduction et à la fin, Dagon à la radio
     et au trait). K162 : la Fugueuse (`e2_comete`) n'est sur la carte que LE DIMANCHE (jour de jeu,
     Paris) ; la quête se prend n'importe quel jour, ses étapes sur la comète attendent son passage.
     Le calendrier du Nid : un trait par passage, gravé sur le module. Sur la comète, une BALISE HORAIRE
     d'AREPO (son tic, relayé par La Couronne, K153) : PROCHAINE CORRESPONDANCE : AUCUNE (→ Q40 :
     annulée). Rien ne change dans le monde (K158). Jamais « quarantaine ».
     Épreuves : piratage · cadenas · choix · scène. Aucune ne reprend un type de Q37 (brouillage,
     crevasse). */
  {
    id:"q38",
    nom:"Le passage",
    donneur:"Aruns et Dagon",
    donneurImg:"images/quetes/aruns_dagon.png",
    donneurRepli:"images/quetes/q31/5.png",
    donneurLieu:"Le Nid",
    lieuPrise:"nid",
    intro:[
      "Aruns t'emmène de l'autre côté du module, celui qu'on ne voit pas depuis les passerelles. Toute la paroi est couverte de traits gravés, courts, serrés par paquets, si nombreux que de loin le métal paraît gris. « Un trait par passage », dit-il, et Asulf traduit d'une voix étrangement respectueuse. « Depuis l'installation. Tous les passages de la Fugueuse. »",
      "« Elle devait arriver au passage d'après. La correspondance. On l'a toujours dit. » Il pose la main à plat sur les traits les plus anciens, tout en bas, à hauteur d'enfant. « Personne n'a jamais touché la Fugueuse. On la regarde passer, c'est tout. »",
      "Sur sa pile de caisses, Dagon ne lève même pas les yeux. « Rien dessus. De la glace. Il n'y a jamais rien, nulle part. » Asulf traduit, puis ajoute pour toi : « Elle passe le dimanche, ta comète. Moi je dis ça, je dis rien. »"
    ],
    etapes:[

      /* ---- 1. La rattraper — PIRATAGE (ratable) : caler sa vitesse sur la sienne (dimanche) ---- */
      { indice:"La Fugueuse. Elle ne passe que le dimanche.",
        cible:{ lieu:"e2_comete" },
        image:"images/quetes/q38/1.png",
        arrivee:[
          "Elle arrive comme on la décrit au Nid : une comète bleue, petite, qui file bien trop vite pour sa taille, une traîne de givre derrière elle. Tu te glisses dans son sillage, et ton vaisseau se met à trembler. Pour te poser, il faudra coller à sa vitesse exactement, sans rien de moins ni de plus.",
          "« Tu vas la rater », dit Dagon à la radio, avec une certitude tranquille. « Tout le monde la rate. » Asulf traduit, et te fait remarquer qu'au Nid, personne n'a pu essayer, donc personne ne l'a ratée."
        ],
        defi:{ type:"piratage", manches:3, vitesse:1900,
          texte:["Elle accélère, ralentit, accélère encore. Cale ta vitesse sur la sienne, trois fois de suite, au bon moment."],
          fini:"Tes patins touchent la glace.",
          echec:"Tu la dépasses, ou c'est elle qui te dépasse, et son sillage glacé t'aveugle. Le temps de faire demi-tour, elle est loin. « Je l'avais dit », constate Dagon. Nouvelle tentative dans 5 h.",
          reussite:[
            "Tu te poses. La glace craque sous tes patins, puis tient. Autour de toi, la comète n'est qu'un champ blanc et bleu, strié de fissures, qui file entre les étoiles en t'emportant avec elle. Au loin, le Nid défile, minuscule, avec ses lanternes."
          ] } },

      /* ---- 2. La balise — CADENAS (ratable) : PROCHAINE CORRESPONDANCE : AUCUNE ---- */
      { indice:"La Fugueuse. Quelque chose est pris dans la glace.",
        cible:{ lieu:"e2_comete" },
        image:"images/quetes/q38/2.png",
        arrivee:[
          "Tu n'as pas fait dix pas que tu le vois : sous la glace transparente, un boîtier de métal carré, plus vieux que tout ce que tu as croisé à Cérès, le sigle d'AREPO sur le flanc. Il en part un fil très fin, qui s'enfonce dans la comète comme une racine. Il fait tic. Tu le sens sous tes semelles plus que tu ne l'entends.",
          "« C'est le tic », souffle Aruns à la radio, et pour une fois Asulf traduit sans un mot de trop. « Celui qu'on entend au Nid, par La Couronne, à chaque passage. On a toujours cru que c'était elle. » Le panneau du boîtier est verrouillé ; il te faut sa combinaison."
        ],
        defi:{ type:"cadenas", longueur:4, symboles:["❄","◆","●","▲","✦"], essais:8, distincts:3,
          texte:["Quatre logements, cinq signes possibles. Le panneau dit combien sont à la bonne place, et combien sont seulement dans la combinaison."],
          echec:"Le panneau se verrouille, et un givre fin recouvre les signes. Il faudra attendre qu'il se réchauffe. Nouvelle tentative dans 5 h.",
          reussite:[
            "Le panneau s'ouvre. Derrière, un écran s'allume en clignotant, avec une seule ligne en ancien, qu'Asulf lit à mesure : BALISE HORAIRE — CULTURES. Puis un nombre, très long, qui augmente d'un pendant que tu le regardes : le numéro du passage.",
            "Et en dessous, une ligne qui ne change pas : PROCHAINE CORRESPONDANCE : AUCUNE. Asulf la lit une fois, puis se tait. Au Nid, tu entends quelqu'un poser une question, et personne ne lui répondre."
          ] } },

      /* ---- 3. Avant de repartir — CHOIX (Racines, Veilleurs, Langues) ---- */
      { indice:"La Fugueuse. Avant qu'elle ne t'emporte trop loin.",
        cible:{ lieu:"e2_comete" },
        image:"images/quetes/q38/3.png",
        arrivee:[
          "La comète t'emporte, et le Nid rapetisse. Il te reste un peu de temps avant de devoir décoller, si tu ne veux pas faire tout le tour avec elle."
        ],
        defi:{ type:"choix",
          texte:["Avant de quitter la Fugueuse, tu choisis de…"],
          options:[
            { texte:"Tailler un bloc de sa glace, pour la fête du Nid.",
              cercles:{ racines:5 },
              journal:"Tu as taillé un bloc de glace bleue, gros comme une tête. Au Nid, on l'a posé au milieu du village, et les enfants sont venus le toucher l'un après l'autre, comme on touche quelque chose qui vient de très loin." },
            { texte:"Rester assis sur la glace, et regarder passer les lanternes du Nid.",
              cercles:{ veilleurs:5 },
              journal:"De là-haut, le Nid était tel qu'eux ne l'ont jamais vu : tout petit, au loin, une poignée de lumières sur une grande forme sombre. Exactement comme toi, le premier jour." },
            { texte:"Enregistrer la balise, ligne par ligne, pour qu'Asulf la lise en entier.",
              cercles:{ langues:5 },
              journal:"Asulf a tout lu, deux fois. Il n'y avait rien de plus : un numéro qui avance, et une correspondance qui ne vient pas. « Au moins, c'est clair », a-t-il dit. Il n'avait pas l'air content de l'être." }
          ],
          reussite:[
            "Tu décolles. Derrière toi, la Fugueuse file vers sa boucle, et son tic s'éloigne."
          ] } },

      /* ---- 4. Le trait — SCÈNE, au Nid ---- */
      { indice:"Rentre au Nid.",
        cible:{ lieu:"e2_base" },
        image:"images/quetes/q38/4.png",
        arrivee:[
          "De retour au village, on t'attendait devant le mur. Pas pour la balise, pas encore : pour le trait. Chaque fois qu'elle repasse, quelqu'un grave le sien, et cette fois, ils ont décidé que ce serait toi. C'est le premier trait jamais gravé par quelqu'un qui n'est pas d'ici.",
          "Aruns te tend l'outil, une pointe d'acier usée jusqu'au manche. Dagon, adossé au module, croise les bras. « Pas de travers. » Tu graves. Le métal crisse, la ligne sort un peu plus longue que les autres, et chacun fait semblant de ne pas l'avoir remarqué, sauf Dagon, qui le remarque à voix haute.",
          "Puis Aruns se penche sur ta console, où l'écran de la balise est resté ouvert. Il lit le dernier mot, AUCUNE, et ne dit rien. Il regarde le mur, tous ces traits, puis toi, et ne dit toujours rien."
        ],
        defi:{ type:"scene", bouton:"Rester un moment près des traits" } }
    ],
    /* K151 : récompenses PROVISOIRES. Pas de PA (K111). Gains des choix (serveur v258) :
       racines 130 XP · veilleurs 320 ₡ · langues 3 composants simples + 40 XP. */
    recompense:{ credits:3100, xp:420, flags:{ baliseFugueuse:true } }
  }
  ,

  /* ---------------- Q39 — Ce qu'elle regarde (lot 2 : K160, K163) ----------------
     Donneurs : Aruns et Dagon, au Nid ; Dagon à la radio (il mène la fin), Aruns ouvre la quête (l'équipe
     des sondes : Silène par morceaux). La Vigie (`e2_oeil_espace`) regarde Silène depuis trois siècles :
     sa mémoire (cinq vues, LORE §2 et §5), puis Silène en direct, la ligne de silène qui brille.
     Sa fiche : CULTURE MAAR — OBJET SUIVI : LIGNE DE SILÈNE — DESTINATAIRE : BUREAU DES CULTURES —
     ACCUSÉ DE RÉCEPTION : AUCUN. 🔒 La silène est au cœur du motif (Q45) : ici, on voit seulement que le
     Bureau la surveillait. Jamais « quarantaine » ; rien ne change dans le monde (K158). Jamais « œil ».
     Épreuves : tuyauterie · ordre · choix · scène. Aucune ne reprend un type de Q38 (piratage, cadenas). */
  {
    id:"q39",
    nom:"Ce qu'elle regarde",
    donneur:"Aruns et Dagon",
    donneurImg:"images/quetes/aruns_dagon.png",
    donneurRepli:"images/quetes/q31/5.png",
    donneurLieu:"Le Nid",
    lieuPrise:"nid",
    intro:[
      "Au Nid, Aruns t'attend avec une pile de plaques couvertes d'images grises, granuleuses, à demi effacées : ce que son équipe reçoit de Silène depuis trois siècles. « Des morceaux », dit-il, et Asulf traduit. « Toujours en retard, toujours de travers. Un bout de champ, un toit, la moitié d'une ville. On ne l'a jamais vue d'un seul tenant. »",
      "Il pointe, sur ta carte, la boule de câbles. « La Vigie, elle, la regarde. Tout le temps. Elle ne fait que ça. » Il ne sait pas comment il le sait ; on l'a toujours dit, au Nid, comme on dit qu'il ne faut pas marcher dans les replis.",
      "« Une boule qui regarde ailleurs depuis toujours », résume Dagon à la radio. « Tu vas bien t'entendre avec elle. » Asulf traduit, et avoue qu'il ne voit pas du tout ce que ça veut dire, et que c'est sans doute pour ça que c'est vexant."
    ],
    etapes:[

      /* ---- 1. Le branchement — TUYAUTERIE : le tressage jusqu'à la console ---- */
      { indice:"La Vigie. Branche-toi sur elle.",
        cible:{ lieu:"e2_oeil_espace" },
        image:"images/quetes/q39/1.png",
        arrivee:[
          "De près, la Vigie est plus grande que tu ne pensais : une sphère de métal tressé, comme un panier de câbles noués serré, et au centre, la lentille orange, large comme ton vaisseau. Elle ne te suit pas. Tu passes devant, tu repasses, tu t'arrêtes juste en face : elle regarde à travers toi, vers un point que tu ne vois pas, et ne bouge pas d'un cheveu.",
          "Le tressage, ce sont des conduits. Certains vivent encore ; tu sens leur courant à travers tes gants quand tu poses la main dessus. Si tu les raccordes à ta console, ses images passeront chez toi. « Tu vas te faire griller », note Dagon. Asulf traduit, puis te conseille, de sa propre initiative, de garder tes gants."
        ],
        defi:{ type:"tuyauterie", colonnes:5, lignes:5,
          texte:["Remets les tronçons du tressage dans le bon sens, de la lentille jusqu'au vaisseau."],
          reussite:[
            "Le dernier tronçon tourne, et ton écran de bord s'allume d'une lumière orange, puis s'emplit d'images. Pas une : des centaines, empilées, en désordre, comme un tiroir qu'on aurait renversé."
          ] } },

      /* ---- 2. Sa mémoire — ORDRE (ratable) : cinq vues de Silène, puis Silène en direct ---- */
      { indice:"La Vigie. Remets sa mémoire en ordre.",
        cible:{ lieu:"e2_oeil_espace" },
        image:"images/quetes/q39/2.png",
        arrivee:[
          "Ce sont des vues de Silène, toutes prises de haut, toutes depuis ici. La Vigie les garde depuis le premier jour, mais trois siècles les ont mélangées, et l'écran refuse d'afficher la suite tant qu'elles ne sont pas remises en ordre. Tu en reconnais certaines. Tu n'as jamais vu ton monde comme ça.",
          "Aruns, à la radio, ne tient plus en place : « Elles sont nettes ? Vraiment nettes ? » Il réclame qu'on les lui décrive toutes. Dagon, lui, veut savoir si, de là-haut, on aperçoit le toit d'Asulf, et combien de transats il y a dessus. Asulf ne traduit que la première question."
        ],
        defi:{ type:"ordre",
          texte:["Cinq images, prises de là-haut au fil des siècles, mélangées par la mémoire de la Vigie."],
          consigne:"Remets-les dans l'ordre où elles ont été prises.",
          elements:[
            "Des carrés de terre retournée, parfaitement alignés, sur une planète encore nue.",
            "Des serres, des silhouettes d'ouvriers, et une ligne pâle qui commence à pousser à travers un seul secteur.",
            "Un quai, et devant lui des silhouettes en uniforme, alignées, immobiles, qui attendent.",
            "Des lumières qui s'allument loin du quai, l'une après l'autre : les premières villes.",
            "Aujourd'hui : des villes partout, et la ligne qui brille d'un bout à l'autre."
          ],
          echec:"La console refuse la suite, et les vues se mélangent de nouveau sous tes yeux. La Vigie, elle, n'a pas bougé. Nouvelle tentative dans 5 h.",
          reussite:[
            "La dernière vue se met en place, et ta console bascule d'elle-même sur l'image du moment. Silène. En entier, en couleurs, sous un ciel sans nuages, tournant lentement sous toi : les champs, les villes, les routes entre elles, et en travers du secteur, la ligne de silène qui brille, pâle et nette, comme un fil tendu sur la planète.",
            "Tu cherches, et tu la trouves : ta ville. Un point de lumière à peine plus gros que les autres. Vu d'ici, on ne voit ni toi, ni personne. On voit seulement que ça vit. Au Nid, tu entends Aruns retenir son souffle, et quelqu'un, derrière lui, demander à voix basse si c'est loin."
          ] } },

      /* ---- 3. Devant Silène — CHOIX (Veilleurs, Éclats, Assembleurs) ---- */
      { indice:"La Vigie. Silène, en direct.",
        cible:{ lieu:"e2_oeil_espace" },
        image:"images/quetes/q39/3.png",
        arrivee:[
          "L'image ne bouge que très lentement, au rythme de la planète. Tu pourrais la regarder des heures. Au Nid, plus personne ne parle."
        ],
        defi:{ type:"choix",
          texte:["Devant Silène, tu choisis de…"],
          options:[
            { texte:"Chercher ta ville, et la regarder longtemps.",
              cercles:{ veilleurs:5 },
              journal:"Tu l'as regardée jusqu'à ce qu'elle passe de l'autre côté de la planète, dans la nuit. Dagon a demandé si c'était là que tu habitais ; tu as dit oui, et il a dit qu'il s'en doutait, que ça se voyait." },
            { texte:"Nettoyer la lentille, ternie par trois siècles de poussière.",
              cercles:{ eclats:5 },
              journal:"Tu es sorti frotter la lentille à pleines mains, lentement, sans qu'elle bouge d'un rien. Ensuite, l'image était si nette qu'Aruns a cru que quelqu'un avait allumé une lampe là-bas." },
            { texte:"Enregistrer l'image pour l'équipe d'Aruns, qui n'a jamais rien eu d'aussi net.",
              cercles:{ assembleurs:5 },
              journal:"Tu as tout enregistré, la planète entière, une rotation complète. L'équipe des sondes l'a regardée en boucle toute la nuit, et au matin, quelqu'un avait déjà commencé à la recopier à la craie." }
          ],
          reussite:[
            "Quand tu relèves la tête, la Vigie regarde toujours au même endroit. Sur ta console, sous l'image, une ligne de texte attend depuis le début que quelqu'un la lise."
          ] } },

      /* ---- 4. Sa fiche — SCÈNE : OBJET SUIVI : LIGNE DE SILÈNE ; ACCUSÉ DE RÉCEPTION : AUCUN ---- */
      { indice:"La Vigie. Sa fiche.",
        cible:{ lieu:"e2_oeil_espace" },
        image:"images/quetes/q39/4.png",
        arrivee:[
          "C'est sa fiche, en ancien, et Asulf la lit dans son jargon de registre, sans se presser : VIGIE — OBSERVATION — CULTURE MAAR. OBJET SUIVI : LIGNE DE SILÈNE. Puis, plus bas : DESTINATAIRE : BUREAU DES CULTURES. Et la dernière ligne, qu'il lit deux fois : ACCUSÉ DE RÉCEPTION : AUCUN.",
          "« Elle n'a jamais regardé les villes », dit Asulf, lentement. « Ni les gens. Elle regarde la plante. Elle envoie tout ça, et personne n'a jamais répondu. » Il renifle. « Trois cents ans d'envois. Ça en fait, des formulaires. »",
          "À la radio, un silence, puis la voix de Dagon, plus basse qu'à l'ordinaire : « Elle et nous, on a ça en commun. On regarde, et personne ne répond. » Le silence s'étire. Puis, plus vite, comme pour rattraper ce qu'il vient de dire : « Bon. Reviens avant qu'elle t'adopte. » Tu n'as pas besoin de le voir pour savoir que ses tresses brillent."
        ],
        defi:{ type:"scene", bouton:"Rentrer au Nid" } }
    ],
    /* K151 : récompenses PROVISOIRES. Pas de PA (K111). Gains des choix (serveur v259) :
       veilleurs 135 XP · éclats 1 composant avancé + 40 XP · assembleurs 330 ₡. */
    recompense:{ credits:3200, xp:430, flags:{ vigieSilene:true } }
  }
  ,

  /* ---------------- Q40 — La fête du passage (fin du lot 2 : K160, K162, K165) ----------------
     Donneurs : Aruns et Dagon, au Nid (n'importe quel jour) ; Asulf tient le milieu (Triptolème).
     K165 : le transat est rendu à Asulf à La Toundra (`rendre:"transat"`, RPC `transat_rendre`, v260).
     Les registres du Protocole, à la station d'Ancolie : « MAAR — CORRESPONDANCE : ANNULÉE — DOSSIER
     CLASSÉ — MOTIF : [masqué] » (K92). Les deux dernières étapes ne se jouent que LE DIMANCHE (la fête du
     passage, K162 : `cible.dimanche`). Jamais « quarantaine » ; rien ne change dans le monde (K158).
     Épreuves : scène · mémoire · livraison (v3.64, à la place du labyrinthe) · choix · scène. Aucune ne reprend un type de Q39
     (tuyauterie, ordre). */
  {
    id:"q40",
    nom:"La fête du passage",
    donneur:"Aruns et Dagon",
    donneurImg:"images/quetes/aruns_dagon.png",
    donneurRepli:"images/quetes/q31/5.png",
    donneurLieu:"Le Nid",
    lieuPrise:"nid",
    intro:[
      "Le Nid prépare la fête du prochain passage. On tend des toiles neuves, on compte les lanternes, on sort de quelque part des bidons qui ne contiennent pas de carburant. Mais depuis la balise de la Fugueuse et la fiche de la Vigie, le village ne parle plus que d'une chose, à voix basse, sous chaque toile : pourquoi personne n'est jamais venu.",
      "Aruns te prend à part. « Les registres. Ceux de chez vous. S'il y a une réponse, elle est écrite quelque part, et pas ici. » Il hésite, puis ajoute, très vite, comme pour ne pas avoir le temps de le regretter : « Reviens pour la fête. Dimanche. »",
      "Sur sa pile de caisses, Dagon désigne du menton ta soute, où le transat attend, sanglé. « Et rapporte-lui sa chaise, qu'il nous lâche avec ça. » À la radio, Asulf fait semblant de ne pas avoir entendu, puis demande, d'une voix parfaitement neutre, l'heure exacte de ton arrivée."
    ],
    etapes:[

      /* ---- 1. Le transat — SCÈNE, à La Toundra : il quitte le sac (K165, transat_rendre) ---- */
      { indice:"La Toundra. Asulf t'attend.",
        cible:{ x:1920, y:355, r:100 },
        image:"images/quetes/q40/1.png",
        arrivee:[
          "Asulf t'attend sur son toit, au milieu de sa collection : des transats alignés au cordeau, de toutes les formes, de toutes les couleurs, dont un, au bout, qui n'a visiblement jamais servi qu'à être regardé. Il y a une place vide au milieu de la rangée. Il l'a balayée.",
          "Tu poses le transat du Nid devant lui. Il le déplie, le replie, le redéplie à l'envers, refuse ton aide d'un geste sec, se pince un doigt, refuse encore ton aide, et finit par le dresser au milieu de la rangée, exactement à la place vide. Il recule de trois pas pour juger de l'effet. Puis il revient, s'y allonge lentement, croise les mains sur son ventre, et pousse le soupir d'un homme qui vient d'atteindre le but de sa vie.",
          "« Le petit bonhomme à la craie, je le garde », annonce-t-il sans ouvrir les yeux. « C'est réglementaire. Pièce d'origine. » Puis, au bout d'un moment : « Bon. Les registres. J'arrive. Laisse-moi encore une minute. » Il en prend dix."
        ],
        defi:{ type:"scene", rendre:"transat", bouton:"Laisser Asulf profiter de son transat" } },

      /* ---- 2. La ligne — MÉMOIRE (ratable) : ANNULÉE ; v3.64 : le chemin des archives (était un LABYRINTHE) passe dans l'arrivée ---- */
      { indice:"La station d'Ancolie. Les archives du fond : lis vite.",
        cible:{ carte:"ancolie", lieu:"station", r:160 },
        image:"images/quetes/q40/3.png",
        arrivee:[
          "À la station, Asulf ne passe pas par le bar. Il te fait passer par une porte que tu n'avais jamais remarquée, derrière les réserves, ouverte avec une clé qu'il n'est pas censé avoir. Puis des couloirs d'étagères scellées, jusqu'à une console éteinte et une chaise que quelqu'un a usée. Sur le dossier, un matricule gravé au couteau. Tu ne demandes pas lequel.",
          "Asulf entre son matricule. L'écran s'allume, hésite, puis affiche en haut une ligne rouge qui clignote : ACCÈS EN COURS DE VÉRIFICATION. « On a quelques secondes », dit-il. « Après, ça coupe. Mon matricule, il est imputé de partout. Lis. Lis tout. »"
        ],
        defi:{ type:"memoire", duree:7000,
          texte:["Le registre s'ouvre. Quelques secondes, pas plus."],
          info:[
            "REGISTRE DE TRANSIT — SECTEUR MAAR",
            "MAAR-3 — ÉQUIPAGES EN ATTENTE AU TERMINUS",
            "MAAR-7 — ÉQUIPAGES EN ATTENTE AU TERMINUS",
            "MAAR-9 — ÉQUIPAGES EN ATTENTE AU TERMINUS",
            "MAAR — CORRESPONDANCE : ANNULÉE — DOSSIER CLASSÉ — MOTIF : [masqué]"
          ],
          question:"« Alors ? La correspondance ? »",
          reponses:["annulée","annulé","annulées","annule"],
          echec:"L'écran se coupe avant que tu aies tout retenu, et une alarme se met à sonner quelque part, très loin, très mollement. Asulf hausse les épaules : elle sonne pour lui depuis des années. Nouvelle tentative dans 5 h.",
          reussite:[
            "Tu lui répètes le mot. Asulf ne répond pas tout de suite. Il est retourné chercher son transat dans le couloir, l'a déplié devant la console, et s'est assis dessus, les coudes sur les genoux, ce qui n'est pas du tout la manière réglementaire de s'asseoir dans un transat.",
            "« Annulée », dit-il à son tour, très bas. « Pas retardée. Pas reportée. Annulée, et classée. Et le motif, masqué. » Il renifle. « Je connais ce genre de ligne. On en met une quand quelqu'un, très haut, a décidé quelque chose, et ne veut pas qu'on sache pourquoi. »",
            "Puis il se relève, replie le transat avec un soin infini, et te regarde. « Il faut leur dire. Dimanche. C'est leur fête, non ? »"
          ] } },
      /* ---- 3. La fête — LIVRAISON (v3.64, nouvelle) : ta part, au Nid, n'importe quel jour (pas de `dimanche` :
         les préparatifs) ; tu ne dis encore rien ---- */
      { indice:"Le Nid. La fête se prépare : apporte ta part.",
        cible:{ lieu:"e2_base" },
        image:{ src:"images/quetes/q40/fete.png", repli:"images/quetes/q40/4.png" },   // v3.64 : à dessiner ; en attendant, l'image de la fête
        arrivee:[
          "Au Nid, on ne t'a pas attendu pour commencer. Des enfants courent avec des lanternes trop grandes pour eux, une vieille femme recoud une toile en chantant faux, et quelqu'un a déjà goûté aux bidons. Sur les caisses du milieu, chacun pose ce qu'il a : trois fois rien, et tout le village autour.",
          "Tu portes encore le mot de la station, et personne ici ne le sait. Aruns te fait de grands signes depuis les caisses. Dagon, lui, regarde ta soute. « La fête, c'est pour tout le monde », traduit Asulf. « Il dit que tout le monde apporte quelque chose. Il dit aussi que lui, il apporte sa présence, et que c'est déjà beaucoup. »"
        ],
        defi:{ type:"livraison", objets:{"fab_ration_chaude":4, "fab_biogel":2},
          texte:[
            "Ta part de la fête : quatre rations chaudes et deux biogels, sur les caisses du milieu."
          ],
          reussite:[
            "Tu poses tes rations à côté des leurs, et les biogels, pour les anciens qui toussent. Une petite fille en prend un, le regarde à la lumière et le repose avec respect, comme une pierre précieuse. Aruns te tape dans le dos, très fort. Tu souris. Tu ne dis rien. Pas encore : ça, ce sera pour le passage."
          ] } },
      /* ---- 4. Comment le dire — CHOIX, au Nid, LE DIMANCHE (Racines, Veilleurs, Langues) ---- */
      { indice:"Le Nid. La fête est dimanche.",
        cible:{ lieu:"e2_base", dimanche:true },
        image:"images/quetes/q40/4.png",
        arrivee:[
          "C'est dimanche, et le Nid a sorti tout ce qu'il avait : des lanternes à chaque perche, des toiles fraîchement tendues, les fameux bidons, et au milieu du village, devant le mur des traits, l'espace nu où l'on gravera celui du jour. Les enfants guettent le ciel. La Fugueuse n'est pas encore là.",
          "Aruns t'a vu arriver. Il ne demande rien ; il a compris à ta tête que tu avais une réponse, et que ce n'était pas la bonne. Dagon, sur ses caisses, s'est tu au milieu d'une phrase."
        ],
        defi:{ type:"choix",
          texte:["Pour annoncer ce que tu as lu, tu choisis de…"],
          options:[
            { texte:"Le dire à tout le Nid, pendant la fête, au pied du mur.",
              cercles:{ racines:5 },
              journal:"Tu l'as dit devant tout le monde, simplement. Personne n'a crié. Une femme a posé la main à plat sur le mur, comme on salue ici, et d'autres ont fait pareil, l'un après l'autre, jusqu'à ce que le mur soit couvert de mains." },
            { texte:"Le dire d'abord à Aruns et à Dagon, seuls, à l'écart des lanternes.",
              cercles:{ veilleurs:5 },
              journal:"Tu leur as dit à l'écart. Aruns a voulu savoir qui avait annulé, et pourquoi ; tu n'avais pas de réponse. Dagon n'a rien voulu savoir du tout. Il a seulement dit que, comme ça, au moins, on arrêterait d'attendre. Ses tresses disaient le contraire." },
            { texte:"Laisser Asulf l'annoncer à la radio, dans son jargon, et traduire avec lui.",
              cercles:{ langues:5 },
              journal:"Asulf a lu la ligne mot pour mot, et tu as traduit avec lui, phrase après phrase. Au bout, il a ajouté de lui-même : « Je suis désolé. Au nom du registre. » Personne ne le lui avait demandé. Ça a compté." }
          ],
          reussite:[
            "Quand tu te tais, personne ne bouge. Puis quelqu'un lève le bras vers le ciel : elle arrive."
          ] } },

      /* ---- 5. Le passage — SCÈNE, au Nid, LE DIMANCHE : le trait quand même ; la Bogue (→ lot 3) ---- */
      { indice:"Le Nid. Le passage.",
        cible:{ lieu:"e2_base", dimanche:true },
        image:"images/quetes/q40/5.png",
        arrivee:[
          "La Fugueuse passe au-dessus du village, bleue, rapide, avec sa traîne de givre, comme elle passe depuis trois siècles. Son tic arrive par La Couronne, régulier, indifférent. Le Nid la regarde filer, en silence, sans la fête qu'on avait prévue, et pourtant personne ne rentre sous les toiles.",
          "Une vieille femme s'avance vers le mur avec l'outil. Elle grave le trait du jour, lentement, bien droit, comme on l'a toujours fait. Personne ne lui demande pourquoi. Personne ne l'en empêche.",
          "À côté de toi, Aruns ne regarde ni le mur ni la comète : il regarde, au loin, la fausse planète au cœur rouge, celle qu'on appelle la Bogue, fermée depuis toujours. « Le pourquoi, il est là-dedans. » Dagon cherche quelque chose de moqueur à dire, ne trouve rien, et finit quand même par trouver : « Évidemment. Le seul endroit qui ne s'ouvre pas. »"
        ],
        defi:{ type:"scene", bouton:"Regarder la Fugueuse s'éloigner" } }
    ],
    /* K151 : récompenses PROVISOIRES. Pas de PA (K111 : Q31 et Q45). Gains des choix (serveur v260) :
       racines 140 XP · veilleurs 340 ₡ · langues 1 composant avancé + 40 XP. */
    recompense:{ credits:3300, xp:445, flags:{ correspondanceAnnulee:true } }
  }
  ,

  /* ---------------- Q41 — Dépôt accepté (lot 3 : K166) ----------------
     Lot 3 « le motif ». Donneurs : Aruns et Dagon, au Nid ; Aruns à bord (son père l'aide), Dagon à la
     radio ; Asulf retrouve l'en-tête. K166 : la Bogue garde une seule porte, celle du DÉPÔT des sondes ;
     elle s'ouvre au vaisseau qui se présente comme une sonde, son en-tête relayé par La Couronne (K153,
     Q31, Q35). La porte du Bureau reste FERMÉE ; rien ne change dans le monde (K158). Aucun son nouveau
     (RAN : Q42). Jamais « quarantaine », « levée », « œil ».
     Épreuves : séquence · ronde · livraison (v3.64, était une attente) · choix · scène. Aucune ne reprend un type de Q40
     (mémoire) hors livraison. */
  {
    id:"q41",
    nom:"Dépôt accepté",   // v2.43 : renommée (« Une sonde de plus » était déjà le titre de Q31)
    donneur:"Aruns et Dagon",
    donneurImg:"images/quetes/aruns_dagon.png",
    donneurRepli:"images/quetes/q31/5.png",
    donneurLieu:"Le Nid",
    lieuPrise:"nid",
    intro:[
      "Aruns n'a pas dormi. Il t'attend au bord du village avec une plaque couverte de flèches, de cercles et de ratures, et il parle avant même que tu sois descendu. « La Bogue ne s'ouvre à personne. Mais elle recevait les sondes, forcément : elles parlent au Bureau, et le Bureau, c'est là-dedans. » Il tape sur ton vaisseau du plat de la main. « Et toi, tu as déjà été une sonde. »",
      "À la radio, Asulf s'éclaircit la voix et récite l'en-tête que ton vaisseau a dit pour passer la Gorge, mot pour mot, avec la fierté de quelqu'un qui l'a recopié trois fois au propre. Sur sa pile de caisses, Dagon applaudit sans bruit. « Une boîte fermée depuis trois cents ans, et vous allez frapper en disant : bonjour, je suis une sonde. Je veux être là quand elle vous recrache. »",
      "Aruns ne l'écoute pas ; il enfile déjà sa combinaison. Son père s'approche, et cette fois, au lieu de le retenir, il l'aide à fermer le col."
    ],
    etapes:[

      /* ---- 1. La poignée de main — SÉQUENCE (ratable) : l'en-tête relayé par La Couronne ---- */
      { indice:"La Couronne. Fais passer ton en-tête.",
        cible:{ lieu:"e2_cercles_bleus" },
        image:"images/quetes/q41/1.png",
        arrivee:[
          "Chaque sonde de Cérès s'adresse au Bureau à travers La Couronne ; une sonde qui l'éviterait ne serait pas une sonde. Tu te places devant l'anneau, là où la pièce brille toujours dans son encoche, et tu envoies ton en-tête. La Couronne ne relaie pas aussitôt. Sur ton écran, une suite de feux s'allume, s'éteint, attend.",
          "« Elle veut qu'on lui serre la main », dit Aruns, ravi. « Comme le quai du Terminus. » Il se trompe sans doute sur le mot, mais pas sur l'idée."
        ],
        defi:{ type:"sequence", longueur:9,
          texte:["La Couronne allume ses feux l'un après l'autre. Rends-lui la même suite, jusqu'au bout."],
          echec:"Un feu de travers, et La Couronne se tait. Ton en-tête reste là, sans destinataire. « Recraché avant même d'avoir frappé », note Dagon. Nouvelle tentative dans 5 h.",
          reussite:[
            "Le dernier feu se rallume, et La Couronne prend ton en-tête. Tu le vois partir, mêlé à ceux des sondes qui passent ce jour-là, sans aucune différence : RELAIS — DESTINATION — CULTURES — CONSERVATION. Au loin, sur la Bogue, quelque chose vient de s'allumer."
          ] } },

      /* ---- 2. La porte qui tourne — RONDE (ratable) : la trappe DÉPÔT ---- */
      { indice:"La Bogue. Une trappe s'est allumée.",
        cible:{ lieu:"e2_planete_oeil" },
        image:"images/quetes/q41/2.png",
        arrivee:[
          "De près, la Bogue est une boule de plaques serrées, si bien ajustées qu'on n'y glisserait pas une lame. Elle tourne sur elle-même, très lentement. Et sur l'une des plaques, pour la première fois depuis trois siècles, un liseré de lumière : une trappe, et au-dessus, en ancien, un seul mot que ton décodeur lit sans peine. DÉPÔT.",
          "Elle passe devant toi, s'éloigne avec la rotation, disparaît derrière la courbe, et revient. Une sonde, elle, sait exactement quand se présenter. Aruns te regarde, et toi, tu regardes les plaques tourner."
        ],
        defi:{ type:"ronde", nom:"Trappe", nb:1, observe:8, avance:4,
          texte:["La Bogue tourne. Suis la trappe, et compte."],
          consigne:"Observe la rotation de la trappe, puis devine où elle sera quatre pas plus tard : c'est là qu'il faudra te présenter.",
          echec:"Tu te présentes devant une plaque fermée. La trappe passe derrière toi, de l'autre côté, et s'éteint. Elle se rallumera, mais pas tout de suite. Nouvelle tentative dans 5 h.",
          reussite:[
            "Tu glisses le vaisseau devant la trappe au moment exact où elle arrive. Elle s'ouvre comme on ouvre à quelqu'un qu'on attendait : sans hâte, sans question. Derrière, un sas, assez grand pour une sonde, à peine assez pour toi. Aruns serre les poings sur ses genoux pour ne pas crier."
          ] } },

      /* ---- 3. Le contrôle — LIVRAISON (v3.64 : était une ATTENTE) : le dépôt d'une sonde ; DÉPÔT ACCEPTÉ ---- */
      { indice:"La Bogue. Laisse-la vérifier ce que tu livres.",
        cible:{ lieu:"e2_planete_oeil" },
        image:"images/quetes/q41/3.png",
        arrivee:[
          "Le sas se referme derrière toi, sans un bruit. Puis des lumières pâles sortent des parois et te balaient, de la proue à la poupe, lentement, et recommencent. Elles s'attardent sur ton immatriculation, sur ta soute, sur la place vide où une sonde porterait ses capteurs.",
          "Au fond du sas, un tiroir s'ouvre, de la taille d'une soute de sonde, avec des logements creusés dans le métal : trois longs, pour des échantillons ; un rond, pour quelque chose de très petit et de très rare ; un carré, pour une pièce de capteur. « Une sonde ne revient jamais les mains vides », souffle Aruns. « Elle rapporte. C'est pour ça qu'on lui ouvre. »",
          "« Ça y est », dit Dagon à la radio, avec une satisfaction tranquille. « Elle attend son dépôt, et vous n'avez rien. Dans une minute, dehors, et je l'aurai dit. » Aruns ne répond pas. Il a posé les deux mains à plat sur la paroi du sas, comme on salue au Nid."
        ],
        defi:{ type:"livraison", objets:{"givrite":3, "cristal":1, "fab_composant_avance":1},
          texte:[
            "Le dépôt d'une sonde : trois échantillons de givrite, un cristal de Nyx, et un composant avancé à la place du capteur qui te manque."
          ],
          reussite:[
            "Tu poses tout dans le tiroir, chaque chose dans son logement. Il se referme. Les lumières repassent, une fois, deux fois, plus lentement sur le composant, qui n'est pas tout à fait un capteur ; puis elles s'éteignent. Au-dessus de la porte intérieure, un voyant passe du rouge au vert, et une ligne s'affiche, en ancien : DÉPÔT ACCEPTÉ. La porte s'ouvre. Elle t'a pris pour une sonde ; pour une sonde de plus.",
            "À la radio, Dagon met un moment à trouver quelque chose à dire. « Bon », finit-il. « Ne touchez à rien. » Aruns est déjà dans le couloir."
          ] } },
      /* ---- 4. D'abord — CHOIX (Veilleurs, Assembleurs, Éclats) ---- */
      { indice:"La Bogue. Le dépôt.",
        cible:{ lieu:"e2_planete_oeil" },
        image:"images/quetes/q41/4.png",
        arrivee:[
          "Derrière la porte, il fait froid, et le silence a l'épaisseur des endroits où personne n'a parlé depuis très longtemps. Un éclairage d'appoint s'allume à mesure que tu avances, une rangée à la fois, comme si la Bogue économisait."
        ],
        defi:{ type:"choix",
          texte:["Dans le dépôt, tu choisis d'abord de…"],
          options:[
            { texte:"Regarder, sans rien toucher, et laisser tes yeux s'habituer.",
              cercles:{ veilleurs:5 },
              journal:"Tu es resté immobile jusqu'à ce que tout s'éclaire : les casiers, les allées, les numéros. Tu as regardé avant de toucher, et tu as aperçu Aruns, au loin, qui touchait tout." },
            { texte:"Trouver d'où vient le courant, pour que la porte ne se referme pas derrière vous.",
              cercles:{ assembleurs:5 },
              journal:"Tu as suivi les câbles jusqu'à un boîtier tiède, et tu as calé la porte avec ta caisse à outils, à tout hasard. La Bogue n'a rien dit. Dagon a déclaré que c'était la seule chose intelligente faite de la journée." },
            { texte:"Suivre Aruns, qui est déjà parti en courant entre les rangées.",
              cercles:{ eclats:5 },
              journal:"Tu l'as rattrapé trois allées plus loin, à genoux devant un casier ouvert, les mains pleines de relevés. Il en avait déjà lu douze. Il n'en avait compris aucun, et il était parfaitement heureux." }
          ],
          reussite:[
            "Au bout d'un moment, vous vous retrouvez tous les deux au même endroit, sans vous être donné rendez-vous : au fond du dépôt, devant ce qui brille."
          ] } },

      /* ---- 5. Au fond — SCÈNE : CONSERVATION ; ACCÈS : BUREAU — FERMÉ ; la note en morceaux (→ Q42) ---- */
      { indice:"La Bogue. Au fond.",
        cible:{ lieu:"e2_planete_oeil" },
        image:"images/quetes/q41/5.png",
        arrivee:[
          "Le dépôt n'a pas de fin. Des rangées de casiers montent jusqu'à un plafond qu'on ne voit pas, chacun plein de relevés de sondes, déposés un par un pendant trois siècles et jamais lus. Sur chaque casier, le même mot, en ancien : CONSERVATION. Rien de ce que les sondes ont dit de Silène n'est jamais allé plus loin que cette pièce.",
          "Au fond, une porte plus haute que les autres, scellée, et par l'interstice une lumière rouge, lente, qui monte et descend : le cœur de la Bogue. Sur la porte, en ancien : ACCÈS : BUREAU — FERMÉ. Aruns appuie le front contre le métal, juste un instant.",
          "À côté, une console de tri ronronne encore. Sur son écran, un document du Bureau, en morceaux, que la machine a gardé parce qu'il parlait des sondes. Les premiers mots sont lisibles ; le reste se perd dans des blocs gris. Aruns pose le doigt sur le premier morceau, et se tourne vers toi."
        ],
        defi:{ type:"scene", bouton:"Rentrer au Nid" } }
    ],
    /* K151 : récompenses PROVISOIRES. Pas de PA (K111 : Q45). Gains des choix (serveur v261) :
       veilleurs 145 XP · assembleurs 350 ₡ · éclats 3 composants simples + 40 XP. */
    recompense:{ credits:3400, xp:455, flags:{ bogueDepot:true } }
  }
  ,

  /* ---------------- Q42 — Rencontre (lot 3 : K166, K167) ----------------
     Donneurs : Aruns et Dagon, au Nid ; Aruns mène (dans la Bogue), Dagon à la radio, Asulf lit le jargon.
     Le premier fragment : la note du Bureau, en trois copies abîmées (calques) ; un mot du Bureau en
     glyphes, RAN·CON·TRE (message) → **RAN**, le premier son de QUA·RAN·TAINE (K167 ; Ω traversé).
     ⚠ AREPO n'est pas méchante (K94, §5) : la note ne parle QUE de la plante (défaut constaté) ; c'est le
     joueur qui relie le défaut à la confirmation brouillée ; « Ils savaient, pour la plante. Pas pour
     nous. » Jamais « quarantaine », « levée », « œil » ; plus de « Un temps » (K168).
     Épreuves : calques · message · choix · scène. Aucune ne reprend un type de Q41 (séquence, ronde). */
  {
    id:"q42",
    nom:"Rencontre",
    donneur:"Aruns et Dagon",
    donneurImg:"images/quetes/aruns_dagon.png",
    donneurRepli:"images/quetes/q31/5.png",
    donneurLieu:"Le Nid",
    lieuPrise:"nid",
    intro:[
      "Aruns t'attend avec une plaque où il a recopié, de mémoire, les quelques mots lisibles du document. Il les a recopiés si souvent que la craie a fini par creuser le métal. « Culture Maar. Et après, du gris. » Il tape sur le gris comme sur une porte. « Il y a quelque chose dessous. Je le sais. »",
      "Sur sa pile de caisses, Dagon ne lève pas les yeux. « Un papier du Bureau. Trois cents ans qu'ils ne nous écrivent pas, et le jour où on trouve une lettre, elle n'est même pas pour nous. » À la radio, Asulf s'éclaircit la voix : le jargon du Bureau, c'est le sien, et il se dit prêt à le lire « dans le noir et à l'envers »."
    ],
    etapes:[

      /* ---- 1. La note — CALQUES (ratable) : trois copies abîmées ---- */
      { indice:"La Bogue. Le document en morceaux.",
        cible:{ lieu:"e2_planete_oeil" },
        image:"images/quetes/q42/1.png",
        arrivee:[
          "La console de tri ronronne toujours au fond du dépôt, sous la lueur rouge de la porte fermée. Elle n'a pas gardé la note une fois, mais trois : une copie pour le tri, une pour l'archive, une de secours, comme il se doit. Trois siècles les ont abîmées, chacune à sa façon. Là où l'une est grise, l'autre est parfois lisible.",
          "Aruns les fait défiler l'une après l'autre, puis toutes ensemble, en plissant les yeux. « Elles ne disent pas la même chose aux mêmes endroits. » Asulf, à la radio, renifle avec respect : « C'est réglementaire, ça. Trois copies, trois pannes différentes. Superpose-les. »"
        ],
        defi:{ type:"calques",
          noms:["La copie du tri","La copie d'archive","La copie de secours"],
          texte:["Trois copies abîmées de la même note. Quand elles se recouvrent juste, elles se complètent."],
          echec:"Ça ne coïncide pas, et elles se brouillent les unes les autres. La console se remet à ronronner, le temps de les recharger. Nouvelle tentative dans 5 h.",
          reussite:[
            "Les trois copies se recouvrent, et le gris recule. La note apparaît presque en entier, en ancien, dans ce jargon de registre qu'Asulf lit à mesure. Il ne bute que sur un seul mot, au milieu : celui-là n'est écrit nulle part ailleurs, et Asulf ne le connaît pas."
          ] } },

      /* ---- 2. Le mot — MESSAGE (ratable) : RAN·CON·TRE → RAN (K167) ---- */
      { indice:"La Bogue. Le mot que personne ne lit.",
        cible:{ lieu:"e2_planete_oeil" },
        image:"images/quetes/q42/2.png",
        arrivee:[
          "Asulf lit la phrase autour, lentement : SONDE 4 412 — À SA … AVEC LA LIGNE : RELEVÉ DÉFORMÉ. Le mot qui manque est écrit en glyphes, en trois sons. Les deux derniers, tu les connais : CON, TRE. Le premier, tu ne l'as jamais vu.",
          "Aruns secoue la tête : ce mot-là, au Nid, personne ne l'a jamais dit ; c'est un mot du Bureau, pas un mot de chez eux. Asulf, pour une fois, ne propose rien. Il attend, lui aussi."
        ],
        defi:{ type:"message",
          texte:["Il manque un mot à la phrase."],
          consigne:"Un mot en ancien. Son premier son, tu ne le connais pas : lequel fait un mot qui tient dans la phrase ?",
          mots:[ [{ inconnu:"RAN" },"CON","TRE"] ],
          propositions:["RAN","PLI","MOU","SOU"],
          fini:"C'est le bon son.",
          echec:"Le mot ne tient pas, et la phrase non plus. La console efface ta proposition et attend, sans se presser : elle a le temps. Nouvelle tentative dans 5 h.",
          reussite:[
            "Rencontre. Tout s'éclaire d'un coup : une sonde est passée au-dessus de la plante, et ce qu'elle a envoyé au Bureau est arrivé déformé. Tu notes le son nouveau, RAN, à côté des autres."
          ] } },

      /* ---- 3. La note, presque entière — CHOIX (Langues, Racines, Éclats) ---- */
      { indice:"La Bogue. La note, presque entière.",
        cible:{ lieu:"e2_planete_oeil" },
        image:"images/quetes/q42/3.png",
        arrivee:[
          "Il reste quelques lignes grises, en bas de la note, mais le reste se lit. Asulf demande une minute pour souffler. Aruns n'a pas bougé depuis que la phrase a pris son sens."
        ],
        defi:{ type:"choix",
          texte:["Avec la note sous les yeux, tu choisis de…"],
          options:[
            { texte:"La relire mot à mot avec Asulf, jusqu'à ce que le jargon ne cache plus rien.",
              cercles:{ langues:5 },
              journal:"Vous l'avez reprise ligne après ligne. Il traduisait, tu reformulais, il protestait que c'était moins joli, puis il admettait que c'était plus clair. À la fin, il n'y avait plus un mot que vous ne compreniez pas." },
            { texte:"La lire à voix haute au Nid, par la radio, pour que tous l'entendent.",
              cercles:{ racines:5 },
              journal:"Tu as lu, lentement. Au Nid, on a fait taire les enfants. Quand tu as fini, quelqu'un a demandé de relire le passage sur la ligne, et tu l'as relu." },
            { texte:"Chercher dans les casiers le relevé déformé de la sonde 4 412, et le comparer à un relevé normal.",
              cercles:{ eclats:5 },
              journal:"Tu l'as trouvé au bout d'une heure, dans un casier du fond. À côté d'un relevé normal, net et propre, le sien ressemblait à une page qu'on aurait trempée dans l'eau : les mêmes lignes, toutes tordues." }
          ],
          reussite:[
            "Puis vous revenez tous à la même ligne, celle du haut, celle qui dit ce que le Bureau avait vu."
          ] } },

      /* ---- 4. Ce que le Bureau avait vu — SCÈNE : la plante, pas les gens (K94) ---- */
      { indice:"La Bogue. La première ligne.",
        cible:{ lieu:"e2_planete_oeil" },
        image:"images/quetes/q42/4.png",
        arrivee:[
          "Asulf la lit dans son jargon, puis la redit dans le vôtre, pour être sûr : CULTURE MAAR — DÉFAUT CONSTATÉ : LA LIGNE DE SILÈNE CAPTE LES SIGNAUX QUI LA SURVOLENT, ET LES RESTITUE BROUILLÉS. Rien d'autre. Pas un mot sur les gens. Une plante, une ligne, des signaux.",
          "Toi, tu connais la suite, parce que tu connais le quai. Cette ligne a brouillé la confirmation d'AREPO, et sur Silène, des gens ont attendu une réponse qui était arrivée de travers. Le Bureau, lui, n'a jamais relié les deux. Il a regardé la plante, et rien autour.",
          "« Ils savaient, pour la plante », dit Asulf, tout bas. « Pas pour nous. » Aruns, sans quitter l'écran des yeux : « Ils ont vu la plante. Ils n'ont pas regardé ceux qui étaient à côté. » À la radio, Dagon laisse passer un moment, puis : « Ça, au moins, c'est cohérent. Nous non plus, ils ne nous ont jamais regardés. » Sous la note, quelques lignes restent grises ; la première commence par SECTEURS TOUCHÉS."
        ],
        defi:{ type:"scene", bouton:"Rentrer au Nid" } }
    ],
    /* K151 : récompenses PROVISOIRES. Pas de PA (K111 : Q45). Gains des choix (serveur v262) :
       langues 150 XP · racines 360 ₡ · éclats 1 composant avancé + 40 XP. */
    recompense:{ credits:3500, xp:465, flags:{ noteBureau:true } }
  }
  ,

  /* ---------------- Q43 — Quatre (lot 3 : K167) ----------------
     Donneur : Asulf, à La Toundra (comme Q31) ; Aruns et Dagon à la radio (elle passe la Gorge, Q35).
     Le Muet (Q7, `antenne`, Triptolème) répète depuis trois siècles la confirmation brouillée ; sa
     mémoire gardait aussi, plus ancien, l'ORDRE DU BUREAU : COUPURE DES LIAISONS — SECTEURS : QUATRE —
     MAAR-3, 7, 9, 12 — ET LE RELAIS DE CÉRÈS, QUI LES REÇOIT — MOTIF : VOIR DOSSIER MAAR (le motif n'est
     PAS écrit ici : sinon « QUA·RAN·… » se devinerait dès Q43). **QUA** appris dans QUA·TRE (K167 ;
     Π barré). AREPO n'est pas méchante : « On coupe quand on a peur de quelque chose » (K94). Jamais
     « quarantaine », « levée », « œil » ; pas de « Un temps » (K168).
     Épreuves : réaction · glyphes · choix · scène. Aucune ne reprend un type de Q42 (calques, message). */
  {
    id:"q43",
    nom:"Quatre",
    donneur:"Asulf",
    donneurImg:"images/quetes/asulf_toundra_2.png",   // K91 : la 2ᵉ bannière de La Toundra (plus de transats, dont celui du Nid)
    donneurRepli:"images/quetes/asulf_toundra_1.png",
    donneurLieu:"La Toundra",
    lieuPrise:"toundra",
    intro:[
      "Asulf t'attend sur son toit, allongé dans le transat du Nid, qu'il a placé au centre de sa collection, légèrement en avant des autres, comme on présente le plus beau. Il ne se lève pas quand tu arrives. Il lève seulement un doigt, pour que tu attendes la fin d'une pensée.",
      "« Secteurs touchés », dit-il enfin. « La ligne grise, sous la note. Ça m'empêche de dormir. » Il se redresse sur un coude. « Les ordres du Bureau, ils passaient pas par la poste. Ils passaient par les relais. Et les relais, c'était ma corvée. Tous. Je les connais par leur petit nom. »",
      "« Le Muet », reprend-il, comme on sort une carte de sa manche. « Celui qui parle tout seul, au-dessus de Triptolème. On a toujours dit qu'il répétait la réponse qui s'est perdue, et c'est vrai. Mais un relais, ça garde tout ce qu'on lui a dit, pas juste la dernière chose. » Depuis le Nid, Aruns demande s'il peut venir ; Dagon répond pour lui que non. Asulf replie le transat avec un soin infini, le remet au centre de la rangée, et monte à bord sans rien demander."
    ],
    etapes:[

      /* ---- 1. La mémoire du Muet — RÉACTION (ratable) ---- */
      { indice:"Le Muet. Réveille sa mémoire.",
        cible:{ lieu:"antenne" },
        image:"images/quetes/q43/1.png",
        arrivee:[
          "Le Muet n'a pas changé depuis la première fois : une petite planète froide, une antenne en parapluie plantée dessus, et ce bavardage sans fin qu'il envoie vers personne. Asulf colle l'oreille au haut-parleur de bord, écoute le même message passer et repasser, et hoche la tête comme on salue une vieille connaissance un peu radoteuse.",
          "« Sa mémoire dort », dit-il. « Faut la secouer, mais pas trop. C'est vieux, ces machins-là. » Il ouvre le schéma du relais sur ta console, compte les bornes du bout de son gant, et soupire : de quoi donner trois impulsions, pas une de plus."
        ],
        defi:{ type:"reaction", colonnes:7, lignes:5, impulsions:3, bornes:8, portee:2, essais:2,
          texte:["Huit bornes de mémoire, des pistes à moitié éteintes, et trois impulsions."],
          consigne:"Choisis où donner tes impulsions (touche un point ; encore une fois pour l'enlever), puis lance.",
          bouton:"Réveiller la mémoire",
          fini:"La mémoire s'allume.",
          echec:"Les bornes clignotent, puis le Muet retourne à son bavardage, comme si de rien n'était. Asulf lui tapote l'antenne, vexé pour lui. Nouvelle tentative dans 5 h.",
          reussite:[
            "La mémoire se réveille, et ta console se remplit. D'abord la confirmation brouillée, des milliers de fois, la même, enregistrée chaque fois qu'il l'a répétée. Asulf fait défiler, défiler encore, sans rien dire. Puis, tout au fond, plus ancienne que tout le reste, une entrée qui ne ressemble pas aux autres : courte, nette, et marquée d'un sigle que tu connais, celui du Bureau."
          ] } },

      /* ---- 2. L'ordre — GLYPHES (ratable) : QUA·TRE → QUA (K167) ---- */
      { indice:"Le Muet. Les mots pour les machines.",
        cible:{ lieu:"antenne" },
        image:"images/quetes/q43/2.png",
        arrivee:[
          "Asulf lit l'en-tête sans hésiter : ORDRE DU BUREAU. Puis il ralentit. Le corps de l'ordre est dans son jargon, mais quatre mots ont été écrits en glyphes, à part, chacun suivi d'un petit signe, comme on souligne ce qui compte : une antenne, une flèche, deux traits qui se croisent, et quatre bâtons alignés.",
          "« Ça, c'est pour les machines », dit-il. « Les mots que les relais doivent comprendre sans personne pour les lire. » Il pose le doigt sur le dernier, celui des quatre bâtons, et fronce les sourcils : son premier son, ni lui ni toi ne l'avez jamais vu."
        ],
        defi:{ type:"glyphes",
          texte:["Quatre mots en glyphes, quatre petits signes."],
          consigne:"Rends à chaque mot son sens. Le son que tu ne connais pas se devine par le reste.",
          paires:[
            /* ⚠ LORE §11 bis : QUA est NOUVEAU (Π barré) ; TRE est connu. RAN (Q42) est connu. */
            { picto:"📡", sons:["RE","LAI"],            sens:"Relais" },
            { picto:"➹", sons:["DES","TIN","ATION"],    sens:"Destination" },
            { picto:"✕", sons:["RAN","CON","TRE"],      sens:"Rencontre" },
            { picto:"IIII", sons:["QUA","TRE"],         sens:"Quatre" }
          ],
          distracteurs:["Trois","Retour","Départ"],
          echec:"Les mots ne tiennent pas ensemble, et Asulf secoue la tête : un relais n'y aurait rien compris non plus. Sa mémoire se rendort à moitié. Nouvelle tentative dans 5 h.",
          reussite:[
            "Quatre. Le premier son, c'est QUA, et le mot tient avec les trois autres. Tu notes le son nouveau à côté de RAN. Asulf, lui, a déjà repris la lecture du reste, à voix basse, et sa voix change au fil des lignes."
          ] } },

      /* ---- 3. Avant que la mémoire se rendorme — CHOIX (Veilleurs, Langues, Assembleurs) ---- */
      { indice:"Le Muet. Avant qu'il oublie.",
        cible:{ lieu:"antenne" },
        image:"images/quetes/q43/3.png",
        arrivee:[
          "L'ordre tient sur un seul écran. Il n'est pas long : le Bureau n'écrivait jamais long. La mémoire du Muet, elle, commence déjà à faiblir ; le texte pâlit sur les bords, très doucement."
        ],
        defi:{ type:"choix",
          texte:["Avant que la mémoire ne se rendorme, tu choisis de…"],
          options:[
            { texte:"Recopier l'ordre en entier, mot pour mot.",
              cercles:{ veilleurs:5 },
              journal:"Tu as tout recopié, en ancien d'abord, puis en clair, sous la dictée d'Asulf. Quand tu as eu fini, l'écran était presque blanc. Tu avais eu le temps." },
            { texte:"Le lire à la radio, pour le Nid, de l'autre côté de la Gorge.",
              cercles:{ langues:5 },
              journal:"Tu as lu lentement. Au Nid, personne n'a parlé jusqu'à la fin. Puis Aruns a demandé qu'on relise la liste des secteurs, et quelqu'un, derrière lui, a reconnu le numéro du sien." },
            { texte:"Laisser au Muet une alimentation de secours, pour que sa mémoire tienne.",
              cercles:{ assembleurs:5 },
              journal:"Tu as branché une petite batterie de ton bord sur sa réserve, et la mémoire a repris des couleurs. Asulf a promis de passer la changer de temps en temps. « C'est ma corvée », a-t-il dit, et il avait l'air content qu'elle le soit encore." }
          ],
          reussite:[
            "Puis vous relisez ensemble la partie qui compte, celle du milieu."
          ] } },

      /* ---- 4. Couper — SCÈNE : les quatre secteurs, et Cérès qui les reçoit ---- */
      { indice:"Le Muet. Couper.",
        cible:{ lieu:"antenne" },
        image:"images/quetes/q43/4.png",
        arrivee:[
          "Asulf la lit en clair, une ligne à la fois : ORDRE DU BUREAU — COUPURE DES LIAISONS — SECTEURS : QUATRE — MAAR-3, MAAR-7, MAAR-9, MAAR-12 — ET LE RELAIS DE CÉRÈS, QUI LES REÇOIT. Et dessous, seule, la dernière ligne : MOTIF : VOIR DOSSIER MAAR.",
          "Tu connais ces numéros. MAAR-3, MAAR-7, MAAR-9, ce sont les équipages qui attendent encore, de père en fils, sur le registre du Terminus. MAAR-12, c'est Silène : ton monde, gravé sur ta coque. Et Cérès a été coupée avec eux, simplement parce qu'elle les écoutait. La moitié de La Couronne qui ne renvoyait plus rien, c'était ça.",
          "« C'est pas une punition », dit Asulf au bout d'un moment. « On punit pas un relais. On coupe quand on a peur de quelque chose. » À la radio, Aruns, très bas : « Ils nous ont coupés parce qu'on écoutait. » Dagon laisse passer un silence, et sa pique, quand elle vient, n'a pas tout son tranchant : « Et ce fameux dossier Maar, il dit de quoi ils avaient peur ? » Personne n'a la réponse. Le Muet s'est remis à répéter sa confirmation brouillée, comme avant, vers personne."
        ],
        defi:{ type:"scene", bouton:"Ramener Asulf à La Toundra" } }
    ],
    /* K151 : récompenses PROVISOIRES. Pas de PA (K111 : Q45). Gains des choix (serveur v263) :
       veilleurs 155 XP · langues 370 ₡ · assembleurs 3 composants simples + 40 XP. */
    recompense:{ credits:3600, xp:480, flags:{ ordreCoupure:true } }
  }
  ,

  /* ---------------- Q44 — Au passage d'après (lot 3 : K167) ----------------
     Donneurs : Aruns et Dagon, au Nid. Aruns dans la Bogue (étapes 1-2) ; DAGON MÈNE au Nid (étape 3 : il se
     lève et compte le mur des traits, Q38) et à la fin. Le troisième fragment : le PLAN DE REPRISE du Bureau —
     TERMINUS — UNE CEN·TAINE D'ÉQUIPAGES — REPRISE PRÉVUE AU PASSAGE N° 12 — APRÈS DÉCISION SUR LE DOSSIER
     MAAR. **TAINE** appris dans CEN·TAINE (K167 ; Σ traversé, la dernière forme libre). Le passage 12 est
     parmi les premiers traits : on devait venir les chercher presque tout de suite. Pas un abandon : un dossier
     classé (Q40, K94). Jamais « quarantaine » ni « levée » (« reprise ») ; pas de « Un temps » (K168).
     Épreuves : livraison (v3.64, était une crevasse) · message · attente · choix · scène. Aucune ne reprend
     un type de Q43 (réaction, glyphes). */
  {
    id:"q44",
    nom:"Au passage d'après",
    donneur:"Aruns et Dagon",
    donneurImg:"images/quetes/aruns_dagon.png",
    donneurRepli:"images/quetes/q31/5.png",
    donneurLieu:"Le Nid",
    lieuPrise:"nid",
    intro:[
      "Depuis l'ordre du Muet, le Nid ne parle que de ça, sous les toiles, autour des lanternes, jusque dans les jeux des enfants : on les a coupés. Reste à savoir si c'était pour toujours, ou pour un temps. Aruns, lui, a déjà choisi sa réponse, et il veut la preuve.",
      "« Tout au bout », dit-il. « Là où la lumière ne va pas. Ils rangeaient tout ; forcément, ils ont rangé ça aussi. » Sur sa pile de caisses, Dagon ne prend même pas la peine de lever les yeux. « Pour un temps. Ils disent tous ça. Je vous accompagne au micro, que vous ne vous perdiez pas. Enfin, que vous vous perdiez moins. »"
    ],
    etapes:[

      /* ---- 1. Le fond du dépôt — LIVRAISON (v3.64 : était une CREVASSE) : le chariot du rail, dans la Bogue ---- */
      { indice:"La Bogue. Le fond du dépôt.",
        cible:{ lieu:"e2_planete_oeil" },
        image:"images/quetes/q44/1.png",
        arrivee:[
          "Au-delà des dernières rangées éclairées, le dépôt continue dans le noir. Les lumières d'appoint refusent de s'allumer plus loin, comme si la Bogue estimait que personne n'avait rien à y faire. Vos lampes découpent des allées de casiers plus anciens, plus serrés, aux étiquettes à demi effacées.",
          "Les allées du fond ne se parcourent pas à pied : elles sont trop serrées, trop hautes, et les casiers glissent sur des rails, comme des tiroirs qu'on aurait mis debout. Un chariot de service attend au bout du rail, couché sur le flanc. Ses deux servomoteurs ont rendu l'âme il y a longtemps, et son plateau est fendu en deux.",
          "À la radio, Dagon guide quand même. « Pousse-le. » Aruns pousse, et le chariot ne bouge pas d'un pouce. « Pardon : l'autre pousser. » Asulf traduit, puis fait remarquer, sans la moindre ironie, que Dagon le fait exprès. Dagon ne dément pas."
        ],
        defi:{ type:"livraison", objets:{"fab_servomoteur":2, "fab_panneau_composite":1},
          texte:[
            "Deux servomoteurs et un panneau composite, pour remettre le chariot du dépôt sur son rail."
          ],
          reussite:[
            "Le chariot se redresse avec un soupir de métal et repart le long du rail, dans le noir, en écartant les casiers devant lui un par un. Aruns est monté dessus sans demander. Au bout du rail, une étiquette, sous la poussière : REPRISE.",
            "Le casier est petit, à hauteur d'homme, et il ne contient qu'un seul document, rangé avec plus de soin que tout le reste du dépôt. Aruns l'ouvre avec deux doigts, comme on ouvre une lettre qui n'est pas pour soi."
          ] } },
      /* ---- 2. Le plan — MESSAGE (ratable) : CEN·TAINE → TAINE (K167) ---- */
      { indice:"La Bogue. Le plan de reprise.",
        cible:{ lieu:"e2_planete_oeil" },
        image:"images/quetes/q44/2.png",
        arrivee:[
          "C'est un plan, court, du Bureau. Asulf le lit à mesure, sans buter : TERMINUS — UNE … D'ÉQUIPAGES — REPRISE PRÉVUE AU PASSAGE N° 12 — APRÈS DÉCISION SUR LE DOSSIER MAAR. Il ne reste qu'un mot qu'il ne lit pas, au début, écrit en glyphes.",
          "Son premier son, tu le connais : CEN, comme dans centre. Le second, tu ne l'as jamais vu. « Un nombre », dit Aruns, très sûr de lui, sans savoir lequel. Au micro, Dagon parie sur « une poignée ». Personne ne prend le pari."
        ],
        defi:{ type:"message",
          texte:["Il manque un mot au plan."],
          consigne:"Un mot en ancien. Son premier son est CEN ; le second, tu ne le connais pas : lequel fait un mot qui tient dans la phrase ?",
          mots:[ ["CEN",{ inconnu:"TAINE" }] ],
          propositions:["TAINE","BLO","VI","GLE"],
          fini:"C'est le bon son.",
          echec:"Le mot ne tient pas. Aruns secoue la tête, et le document se replie de lui-même dans son casier, comme s'il en avait assez vu. Nouvelle tentative dans 5 h.",
          reussite:[
            "Centaine. Une centaine d'équipages, au Terminus, et une reprise prévue pour eux tous. Tu notes le son nouveau, TAINE, à côté de RAN et de QUA. Puis Aruns referme le document, le serre contre sa combinaison, et regarde vers la sortie : ce douze-là, il veut savoir ce qu'il vaut."
          ] } },

      /* ---- 3. Le mur — ATTENTE (30 min), au Nid : Dagon compte les traits ---- */
      { indice:"Le Nid. Le mur des traits.",
        cible:{ lieu:"e2_base" },
        image:"images/quetes/q44/3.png",
        arrivee:[
          "Au Nid, tu montres le plan. « Passage numéro douze », lit Asulf. Aruns se tourne vers le module, dont la paroi est couverte de traits du sol jusqu'en haut, et pour une fois, il ne sait pas par où commencer. Le seul calendrier capable de dire ce que vaut ce douze, c'est ce mur.",
          "C'est Dagon qui se lève. Il quitte rarement ses caisses, et jamais pour compter quoi que ce soit ; quelques têtes se tournent. Il s'accroupit devant les premiers paquets de traits, tout en bas, pose un doigt sur le plus ancien, et commence à compter tout haut, en commentant chaque trait de travers : « Celui-là, il tremblait. Celui-là, il avait bu. Celui-là, il savait pas compter jusqu'à un. »"
        ],
        defi:{ type:"attente", duree:1800*1000,
          texte:["Dagon compte les traits, paquet par paquet. Attends.",
                 "Tu peux t'éloigner et revenir : il ne perdra pas le fil. Il le dit, du moins."],
          reussite:[
            "Il ne compte pas longtemps. Il s'arrête au douzième trait, à peine au-dessus du sol, à hauteur d'enfant, et ne bouge plus. Douze. Le passage de la reprise n'est pas loin sur le mur : il est presque au début. On devait venir les chercher tout de suite, ou presque.",
            "Au-dessus, il y a tous les autres. Des milliers. Dagon reste accroupi là, le doigt posé sur ce trait, et pour la première fois depuis que tu le connais, il ne trouve rien à dire."
          ] } },

      /* ---- 4. Le douzième trait — CHOIX (Racines, Veilleurs, Langues) ---- */
      { indice:"Le Nid. Ce trait-là.",
        cible:{ lieu:"e2_base" },
        image:"images/quetes/q44/4.png",
        arrivee:[
          "Autour de lui, le village s'est rassemblé sans bruit. Personne ne demande ce qu'on a trouvé ; ça se lit sur le visage de Dagon, et sur ses tresses, qui ne savent plus quoi faire."
        ],
        defi:{ type:"choix",
          texte:["Devant le douzième trait, tu choisis de…"],
          options:[
            { texte:"Graver une marque à côté de ce trait-là, pour que tout le monde sache.",
              cercles:{ racines:5 },
              journal:"Tu as gravé un petit cercle autour du douzième trait. Le soir même, des gens venaient le toucher, comme on touche une date qu'on vient d'apprendre." },
            { texte:"Rester avec Dagon, devant le mur, sans rien dire.",
              cercles:{ veilleurs:5 },
              journal:"Tu t'es accroupi à côté de lui. Vous êtes restés là longtemps. Au bout d'un moment, il a dit, sans te regarder, que tu étais moins pénible quand tu te taisais. Venant de lui, c'était presque un remerciement." },
            { texte:"Traduire le plan pour tout le Nid, avec Asulf, mot à mot.",
              cercles:{ langues:5 },
              journal:"Vous l'avez traduit ensemble, Asulf et toi, et tu l'as lu à voix haute. Arrivé à la dernière ligne, quelqu'un a demandé ce qu'était ce dossier. Personne n'a su répondre." }
          ],
          reussite:[
            "La nuit tombe sur le village, et les lanternes s'allument une à une, plus nombreuses que d'habitude, toutes tournées vers la paroi gravée."
          ] } },

      /* ---- 5. Ils comptaient revenir — SCÈNE (→ Q45 : le motif) ---- */
      { indice:"Le Nid. Ce que ça veut dire.",
        cible:{ lieu:"e2_base" },
        image:"images/quetes/q44/5.png",
        arrivee:[
          "Tu mets bout à bout tout ce que tu sais. Le Bureau a eu peur de la plante, et il a coupé quatre secteurs, et Cérès avec. Mais il comptait revenir : la reprise était prévue, datée, rangée avec soin. Elle attendait qu'on décide du sort du dossier Maar. Et ce dossier, tu l'as vu à la station d'Ancolie : classé. Personne n'a décidé de les abandonner. Quelqu'un a seulement rangé un dossier, et plus personne ne l'a rouvert.",
          "« Ils allaient revenir », dit Aruns. Il le dit sans colère, avec une sorte d'étonnement, comme on découvre qu'une vieille histoire de famille était vraie. Dagon s'est rassis sur ses caisses. Il ne dit rien. Ses tresses, elles, s'allument et s'éteignent, sans rythme, et il ne fait rien pour les cacher.",
          "À la radio, Asulf, très doucement : « Il reste une chose. Le motif. Ce dont ils avaient peur, exactement, le mot qu'ils ont mis dans le dossier. » Il hésite. « S'il est écrit quelque part, c'est dans la Bogue. Tout au fond. »"
        ],
        defi:{ type:"scene", bouton:"Rester avec eux" } }
    ],
    /* K151 : récompenses PROVISOIRES. Pas de PA (K111 : Q45). Gains des choix (serveur v264) :
       racines 160 XP · veilleurs 380 ₡ · langues 3 composants simples + 40 XP. */
    recompense:{ credits:3700, xp:490, flags:{ planReprise:true } }
  }
  ,

  /* ---------------- Q45 — Le motif (fin de l'arc de Cérès : K94, K158, K166, K167) ----------------
     Donneurs : Aruns et Dagon, au Nid ; Asulf à la radio ; les trois RÉAGISSENT au mot, aucun ne le dit.
     Le panneau de la porte du Bureau (dans la Bogue) lit le matricule MAAR-12/42 (Q28) : un secteur du
     dossier → il affiche l'état du dossier Maar. Le joueur lit et ÉCRIT lui-même le motif : QUA·RAN·TAINE
     (K167 ; énigme, mot en glyphes). Le message automatique de Q35 était la LEVÉE (K158) : rien ne change
     dans le monde ; on comprend. AREPO n'est pas méchante (K94). Le titre ne dit pas le mot. Pas de « Un
     temps » (K168). 1 PA (K111 : on finit l'arc à 10 PA).
     Épreuves : piratage · énigme · scène · choix · scène. Aucune ne reprend un type de Q44 (labyrinthe,
     message, attente). */
  {
    id:"q45",
    nom:"Le motif",
    donneur:"Aruns et Dagon",
    donneurImg:"images/quetes/aruns_dagon.png",
    donneurRepli:"images/quetes/q31/5.png",
    donneurLieu:"Le Nid",
    lieuPrise:"nid",
    intro:[
      "Le village sait presque tout, maintenant : qu'on l'a coupé du reste, qu'on devait revenir le chercher très tôt, et qu'un dossier rangé quelque part a tout figé. Il ne lui manque qu'un mot, celui qui dit de quoi on avait peur, là-bas, au Bureau. Ce matin, personne ne travaille. On attend que tu partes.",
      "Aruns a passé la nuit à fouiller sa mémoire, et il y a trouvé quelque chose. « La porte du fond, celle qui brille rouge. Sous les lettres, il y avait un panneau. Éteint. Je n'y ai pas fait attention, j'étais trop occupé à poser le front contre la porte. » Il le dit sans sourire, ce qui ne lui ressemble pas.",
      "Sur sa pile de caisses, Dagon tend le menton vers ta console, où tes trois sons nouveaux attendent, l'un sous l'autre : RAN, QUA, TAINE. « Trois bouts de mot que personne ici ne connaît. Si c'est encore une façon savante de dire \"plus tard\", je le grave à l'envers sur le mur. » Asulf, à la radio, ne dit rien ; on l'entend seulement remuer dans son transat."
    ],
    etapes:[

      /* ---- 1. Le panneau — PIRATAGE (ratable) : MAAR-12/42 → l'état du dossier Maar ---- */
      { indice:"La Bogue. Le panneau de la porte.",
        cible:{ lieu:"e2_planete_oeil" },
        image:"images/quetes/q45/1.png",
        arrivee:[
          "La trappe du dépôt t'accepte comme les autres fois, sans poser de question. Au fond, la porte du Bureau n'a pas bougé, avec sa lueur rouge au bord et ses lettres : ACCÈS : BUREAU — FERMÉ. Et dessous, Aruns avait raison : un petit panneau sombre, que personne n'a jamais regardé.",
          "Quand tu l'effleures, il s'allume, à peine, et une seule ligne apparaît : ACCÈS : MATRICULE. Comme au Terminus. Tu as le tien, MAAR-12/42 ; il ne passera qu'au bon moment."
        ],
        defi:{ type:"piratage", manches:4, vitesse:1600,
          texte:["Le panneau accepte un matricule si on le lui donne au bon moment. Saisis-le quatre fois de suite."],
          fini:"Matricule lu.",
          echec:"Ton matricule arrive à côté, et le panneau s'éteint d'un coup, comme une porte qu'on referme au nez de quelqu'un. Nouvelle tentative dans 5 h.",
          reussite:[
            "Le panneau lit ton matricule, et s'arrête sur le début : MAAR-12. Un secteur du dossier. Alors, au lieu de te refuser, il fait ce que font les machines du Bureau quand quelqu'un d'un dossier se présente : il en affiche l'état. Une fiche courte, en ancien, se déploie sous tes yeux."
          ] } },

      /* ---- 2. Le mot — ÉNIGME : le joueur lit et écrit QUA·RAN·TAINE (K167) ---- */
      { indice:"La Bogue. Le motif.",
        cible:{ lieu:"e2_planete_oeil" },
        image:"images/quetes/q45/2.png",
        arrivee:[
          "Asulf la lit à la radio, mot à mot, dans son jargon : DOSSIER MAAR — ÉTAT : CLASSÉ — LEVÉE : À LA DÉCISION. Et entre les deux, une ligne qu'il ne lit pas : MOTIF, suivi d'un mot en glyphes, un seul, en trois sons.",
          "Aruns se penche, et secoue la tête : c'est un mot du Bureau, pas un mot de chez eux ; personne au Nid ne l'a jamais prononcé. Asulf se tait. Toi, tu reconnais les trois signes. Tu les as appris un par un, dans une note, dans un relais, dans un plan, sans savoir qu'ils finiraient ensemble."
        ],
        defi:{ type:"enigme",
          texte:["Le motif, sur le panneau :"],
          glyphes:[ ["QUA","RAN","TAINE"] ],
          question:"Lis le mot. Qu'est-ce qui est écrit ?",
          motsCles:["quarantaine"],
          indice:"Les trois sons, dans l'ordre où ils sont écrits : QUA, puis RAN, puis TAINE.",
          reussite:[
            "Quarantaine. Tu l'écris, et tu le dis tout haut, pour le Nid qui écoute. Le mot reste un moment dans la radio, sans que personne ne le reprenne."
          ] } },

      /* ---- 3. Tout se met en place — SCÈNE : la quarantaine, la levée (Q35), rien ne change ---- */
      { indice:"La Bogue. Ce que ça veut dire.",
        cible:{ lieu:"e2_planete_oeil" },
        image:"images/quetes/q45/3.png",
        arrivee:[
          "Tout se met en place, comme les trois copies de la note quand elles se sont recouvertes. Le Bureau a vu que la silène capte les signaux et les brouille. Il a eu peur que le défaut voyage par les ondes, d'un monde à l'autre. Alors il a mis Maar en quarantaine, quatre secteurs, et Cérès avec, parce qu'elle les écoutait. Pas pour punir : pour protéger le reste. Et il comptait la lever, au douzième passage, après une décision qui n'est jamais venue.",
          "Et la levée, tu l'as vue partir. Ce long message qui a jailli de La Couronne quand tu lui as rendu sa pièce, ces lignes trop rapides pour être lues : c'était elle. La machine la gardait prête depuis trois siècles, et elle l'a envoyée dès qu'on lui a rendu la parole, à un Bureau qui ne lit plus ce dossier-là. Rien n'a changé. La Gorge laisse toujours entrer, et ne rend toujours rien de ce qui vient d'ici. Mais maintenant, on sait.",
          "Aruns ne pose plus de question. Il regarde la porte, puis toi, longtemps. À la radio, Dagon cherche quelque chose à dire, et cette fois, il ne trouve rien du tout ; tu n'as pas besoin de le voir pour savoir ce que font ses tresses. C'est Asulf qui parle le premier, à voix basse : « Une quarantaine. Ça se lève, normalement. C'est fait pour. » Il renifle. « Je vais le noter quelque part. Que quelqu'un l'ait noté, au moins. »"
        ],
        defi:{ type:"scene", bouton:"Rentrer au Nid" } },

      /* ---- 4. Le mot, pour eux — CHOIX (Racines, Langues, Veilleurs), au Nid ---- */
      { indice:"Le Nid. Le mot, pour eux.",
        cible:{ lieu:"e2_base" },
        image:"images/quetes/q45/4.png",
        arrivee:[
          "Au Nid, personne ne dort. Le mot a fait le tour des toiles avant toi. On t'attend devant la paroi gravée, en silence, comme si c'était à toi de décider de ce qu'on en fait."
        ],
        defi:{ type:"choix",
          texte:["Le mot, tu choisis de…"],
          options:[
            { texte:"Le graver en haut du mur des traits, au-dessus de trois siècles d'attente.",
              cercles:{ racines:5 },
              journal:"Tu l'as gravé tout en haut, en ancien, là où les traits s'arrêtent. Il fallait monter sur une caisse. C'est Dagon qui l'a tenue, en assurant qu'il ne faisait ça que pour te voir tomber. Tu n'es pas tombé." },
            { texte:"L'écrire en clair et en ancien, côte à côte, pour que les enfants du Nid sachent le lire.",
              cercles:{ langues:5 },
              journal:"Tu l'as écrit deux fois sur une plaque, dans ta langue et dans la leur. Le soir même, trois enfants savaient le lire, et un quatrième le prononçait de travers exprès, pour faire rire les autres." },
            { texte:"Aller voir la Gorge avec Aruns, cette porte par où plus personne n'arrivera.",
              cercles:{ veilleurs:5 },
              journal:"Vous êtes restés longtemps devant la Gorge, Aruns et toi, sans parler. Au bout d'un moment, il a dit qu'au moins, maintenant, il savait à quoi ressemblait une porte que personne ne viendra ouvrir. Puis il a ajouté que ça ne l'empêcherait pas de la regarder." }
          ],
          reussite:[
            "Puis la nuit vient. Quelque part, la balise de la Fugueuse attend son prochain passage."
          ] } },

      /* ---- 5. Le passage suivant — SCÈNE : l'épilogue de l'arc ---- */
      { indice:"Le Nid. Le passage suivant.",
        cible:{ lieu:"e2_base" },
        image:"images/quetes/q45/5.png",
        arrivee:[
          "Au passage suivant, quelqu'un grave le trait, comme toujours, bien droit, au bout de la rangée. Personne ne l'a demandé, et personne ne l'en empêche. Seulement, on ne le grave plus pour compter les jours jusqu'au retour. On le grave pour ne pas oublier qu'on a attendu, et pourquoi.",
          "Dagon, perché à sa place habituelle, a retrouvé sa voix, et sa pique, un peu plus douce que d'habitude : « Trois cents ans à attendre, et tout ça parce qu'une plante écoutait aux portes. On aurait pu nous prévenir. » Aruns éclate de rire, pour la première fois depuis des jours. À la radio, Asulf annonce qu'il a gardé une place libre dans sa rangée de transats, au milieu, « au cas où quelqu'un passerait par là ». Il ne dit pas qui.",
          "Quand tu remontes à bord, personne ne te retient. La Gorge te laissera passer, toi : ton immatriculation est d'ailleurs. Derrière toi, les lanternes du Nid vont et viennent sur le dos de la grande forme sombre, et de loin, on dirait encore qu'elles clignotent. Tu sais maintenant qu'elles marchent."
        ],
        defi:{ type:"scene", bouton:"Repartir" } }
    ],
    /* K151 : récompenses PROVISOIRES. K111 : 1 PA (fin de l'arc à 10 PA). Gains des choix (serveur v265) :
       racines 165 XP · langues 390 ₡ · veilleurs 1 composant avancé + 40 XP. */
    recompense:{ credits:4000, xp:500, pa:1, flags:{ motifLu:true } }
  }



  // Quête finale de la carte Silène : Q5 accorde le permis de vaisseau + ouvre l'espace (flag espace1).
  // La DERNIÈRE portera flags:{ permisVaisseau:true } (+ un flag type espace1:true
  // pour révéler l'onglet de la 1re carte spatiale, quand elle existera).
];
