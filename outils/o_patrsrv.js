// ⚠ v3.49 (v338, K363 A) : le serveur lit le chargeur entamé dans la table munitions_entamees (plus donnees.munEntamees). Pour rejouer
//   les 600 cas, remplir cette table avec `munEntamees` de chaque cas (côté jeu, etat.munEntamees reste le reflet de munitions_lire).
// v3.48 (v337, K360) — les patrouilles du Protocole tirées et réglées par le serveur. Produit :
//   · `cfg` : ce que le serveur doit connaître (js/patrouille.js, js/actions.js, js/debris.js, js/equipement.js,
//     js/aptitudes-effets.js, js/fleau.js) — copié dans `_patrouille_cfg()` ;
//   · `cas` : 600 personnages tirés au hasard (graine fixe) — compétences, aptitudes, équipement (armes à feu chargées ou
//     non), boisson, moral, palier du Registre, débris, patrouilles déjà neutralisées, embuscade, et les tirages — avec ce que
//     le JEU calcule : Force, Agilité, Intelligence, armure, chance de rencontre, chances de se faufiler et de pirater, et
//     l'issue de resoudreCombat (le vrai code, Math.random remplacé par les tirages donnés). Le banc SQL refait chaque cas
//     avec _patrouille_force, _agi_effective, _int_effective, _patrouille_defense, _patrouille_chance, _patrouille_combat.
//   node outils/o_banc.js . patrsrv
(async function(){
  await new Promise(x => setTimeout(x, 300));
  const armes = TOUS_ITEMS.filter(i => slotEquip(i.id) === "arme" && i.id !== ITEM_HACK).map(i => i.id).sort();
  const degats = {}, esquive = {}, rang = {};
  const ordre = ["tete", "torse", "jambes", "arme", "arme2", "drone", "implant"];   // etat.equipement (js/etat.js) : l'ordre des produits
  for(const id in EQUIP_EFFETS){
    const e = EQUIP_EFFETS[id];
    if(e.degats) degats[id] = e.degats;
    if(e.esquive) esquive[id] = e.esquive;
    const s = slotEquip(id); if(s) rang[id] = Math.max(0, ordre.indexOf(s === "arme" ? "arme" : s));
  }
  const reg = {};
  for(const k in REGISTRE_PALIERS) reg[k] = { freq: REGISTRE_PALIERS[k].freq, durete: REGISTRE_PALIERS[k].durete, xp: REGISTRE_PALIERS[k].xp };
  const CFG = {
    taux: PATROUILLE_TAUX, taux_discret: PATROUILLE_TAUX_DISCRET, plafond: 0.6, lentille: FLEAU_LENTILLE,
    debris: { freq: DEBRIS_PATR_FREQ, durete: DEBRIS_PATR_DURETE, xp: DEBRIS_PATR_XP },
    xp: { combat: XP_PATROUILLE, hack: XP_PATROUILLE_HACK, defaite: 3, faufile: XP_PATROUILLE_FAUFILE },   // v3.76 : + faufile
    registre: reg,
    faufiler: { base: 0.30, agi: 300, om1: 0.15, max: 0.90 },
    hack: { base: HACK_BASE, intrusion: HACK_INTRUSION, int: 500, max: HACK_PLAFOND, min: 0.05, item: ITEM_HACK },
    mefiance: { butin: PATR_BUTIN_JOUR, durete: PATR_DURETE_PAS, durete_max: PATR_DURETE_MAX, hack: PATR_HACK_PAS, hack_max: PATR_HACK_MAX },
    combat: { base: 0.22, pente: 0.0042, min: 0.05, max: 0.95, embuscade: 0.15, emb_min: 0.01, cf: [6, 26], tr1: 0.08, ig3: 0.06 },
    degats: { base: 16, force: 0.055, cf: 0.22, min: 3, max: 24, embuscade: 1.3, esq_agi: 400, esq_max: 0.6, esq_mult: 0.35, sv3: 0.75,
              moral: 0.5, moral_min: 2, plancher: 3 },
    equip: { degats, esquive, rang },
    armes, forge: APT_FORGE_FORCE
  };
  // Les formules relues dans le code : si elles bougent, le banc le dit.
  const srcC = resoudreCombat.toString(), srcP = patrouilleFaufiler.toString(), srcH = chancePatrouille.toString();
  const lues = {
    combat: /0\.22 \+ 0\.0042\*\(F - cf\) \+ bonusApt/.test(srcC) && /Math\.max\(0\.01, pWin - 0\.15\)/.test(srcC)
            && /Math\.round\(16 - 0\.055\*F \+ cf\*0\.22\)/.test(srcC) && /Math\.round\(ps\*1\.3\)/.test(srcC)
            && /agiliteEffective\(\)\/400/.test(srcC) && /Math\.round\(ps\*0\.35\)/.test(srcC) && /Math\.round\(ps\*0\.5\)/.test(srcC)
            && /alea\(6,26\)/.test(srcC) && /xp:3/.test(srcC),
    faufiler: /Math\.min\(0\.90, 0\.30 \+ agiliteEffective\(\)\/300 \+ \(_apt\("om1"\)\?0\.15:0\)\)/.test(srcP),
    chance: /Math\.min\(0\.6,/.test(srcH),
    tr: aptCombatBonusVictoire.toString().includes("0.08") && aptCombatBonusVictoire.toString().includes("0.06"),
    sv3: aptCombatDegats.toString().includes("0.75")
  };
  let g = 20261129;
  const alea2 = () => { g = (g * 1103515245 + 12345) % 2147483648; return g / 2147483648; };
  const choix = t => t[Math.floor(alea2() * t.length)];
  const TETES = [null, "fab_casque_leger", "fab_casque_lourd"], TORSES = [null, "fab_plastron_leger", "fab_plastron_lourd", "cape_voleur"],
        JAMBES = [null, "fab_jambieres_legeres", "fab_jambieres_lourdes"], DRONES = [null, "fab_drone_de_combat"],
        IMPLANTS = [null, "fab_implant_de_force", "fab_implant_d_agilite", "fab_implant_maitre"],
        MAINS = [[null, null], ["fab_couteau_de_survie", null], ["fab_pistolet_cinetique", "fab_pistolet_cinetique"], ["fab_pistolet_a_plasma", "fab_lame_a_plasma"],
                 ["fab_fusil_a_ions", null], ["fab_canon_a_singularite", null], ["fab_lame_a_singularite", "fab_lame_a_singularite"], [ITEM_HACK, null],
                 ["fab_pistolet_a_plasma", null]];
  const BOISSONS = [null, null, null, { force: 5 }, { force: -10, patrouille: 1.5 }, { agilite: 4, patrouille: 0.5 }, { intelligence: 5 }, { force: 3 }];
  const APTS = ["om1", "om4", "tr1", "ig3", "ig4", "sv3"];
  const s0 = JSON.stringify({ ap: etat.aptitudes, comp: etat.competences, eq: etat.equipement, b: etat.boisson, j: etat.jauges, sac: etat.sac, me: etat.munEntamees, pj: etat.patrJour });
  const rpOrig = registreEffets, rdOrig = Math.random, debOrig = window.debrisPatrouilleIci, lenOrig = window.fleauLentille;
  const cas = [];
  for(let i = 0; i < 600; i++){
    const comp = { force: 10 + Math.floor(alea2() * 191), agilite: 10 + Math.floor(alea2() * 191), intelligence: 10 + Math.floor(alea2() * 191) };
    const pris = APTS.filter(() => alea2() < 0.3);
    const mains = choix(MAINS);
    const eq = { tete: choix(TETES), torse: choix(TORSES), jambes: choix(JAMBES), arme: mains[0], arme2: mains[1], drone: choix(DRONES), implant: choix(IMPLANTS) };
    const sac = {}, munEntamees = {};
    for(const id of [eq.arme, eq.arme2]){ const m = munitionDe(id); if(!m) continue;
      const t = alea2(); if(t < 0.35) sac[m] = 1 + Math.floor(alea2() * 3); else if(t < 0.6) munEntamees[m] = 1 + Math.floor(alea2() * 9); }
    const mods = choix(BOISSONS), moral = alea2() < 0.12 ? 0 : 50 + Math.floor(alea2() * 50);
    const palier = choix(["inconnu", "inconnu", "signale", "recherche", "prioritaire"]);
    const debris = alea2() < 0.2, lentille = alea2() < 0.15, facteur = choix([0.5, 1, 1, 1.6]);
    const n = choix([0, 0, 1, 3, 4, 5, 6, 8, 15]), emb = alea2() < 0.3;
    const cf_t = Math.floor(alea2() * 21), u_win = alea2(), u_esq = alea2();
    // l'état du jeu
    etat.competences = { ...comp }; aptEtat().pris = pris.slice(); etat.equipement = { ...eq }; etat.sac = { ...sac }; etat.munEntamees = { ...munEntamees };
    etat.boisson = mods ? { id: "essai", mods: { ...mods }, fin: new Date(Date.now() + 3600e3).toISOString() } : null;
    etat.jauges.moral = moral; etat.patrJour = { jour: jourDeJeu(), n };
    window.registreEffets = () => REGISTRE_PALIERS[palier];
    _facteurPatrouille = facteur;
    window.debrisPatrouilleIci = () => debris; window.fleauLentille = () => lentille ? FLEAU_LENTILLE : 1;
    const F = forceEffective(), agi = agiliteEffective(), int = intelligenceEffective();
    const chance = chancePatrouille();
    const faufiler = Math.min(0.90, 0.30 + agiliteEffective()/300 + (_apt("om1")?0.15:0));
    const hack = Math.max(0.05, chanceHack() - patrouilleMefianceHack());
    // resoudreCombat, le vrai code (RÉFÉRENCE depuis la v3.48) : les tirages donnés.
    let file = [(cf_t + 0.5) / 21, u_win, u_esq];
    Math.random = () => file.length ? file.shift() : 0.5;
    const rc = resoudreCombat(emb ? { embuscade: true } : {});
    Math.random = rdOrig;
    const res = { gagne: rc.gagne, xp: rc.xp, sante: rc.sante || 0, moral: rc.moral || 0 };
    cas.push({ i, comp, pris, eq, sac, munEntamees, mods, moral, palier, debris, lentille, facteur, n, emb, cf_t, u_win, u_esq,
               F, agi, int, mult: equipDegatsMult(), esquive: equipEsquive(), chance, faufiler, hack,
               gagne: res.gagne, xp: res.xp, sante: res.sante, moral_perdu: res.moral });
  }
  window.registreEffets = rpOrig; window.debrisPatrouilleIci = debOrig; window.fleauLentille = lenOrig;
  const s = JSON.parse(s0);
  etat.aptitudes = s.ap; etat.competences = s.comp; etat.equipement = s.eq; etat.boisson = s.b; etat.jauges = s.j; etat.sac = s.sac; etat.munEntamees = s.me; etat.patrJour = s.pj;
  return { n: cas.length, victoires: cas.filter(c => c.gagne).length, lues, cfg: JSON.stringify(CFG), cas };
})()
