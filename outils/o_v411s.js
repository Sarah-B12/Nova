// Scénario v4.11 (K423) — une page, un appel : chaque page est dessinée avec les lectures d'AVANT puis avec les nouvelles ; l'écran doit être le même,
// et on compte les appels qui partent. Puis la sauvegarde : rien de neuf, journal seul, le reste. Lancé par o_v411.js (o_banc.js . v411s).
(async () => {
  await new Promise(x => setTimeout(x, 1500));
  const dodo = ms => new Promise(x => setTimeout(x, ms)), R = { appels:{} }, MOI = "11111111-1111-4111-8111-111111111111", U = i => "22222222-2222-4222-8222-22222222220" + i;
  const NOMS = { [MOI]:"Moi", [U(1)]:"Asulf", [U(2)]:"Vortex", [U(3)]:"Élane" }, fiche = id => ({ id, nom:NOMS[id], faction:"ignis", formation:"biotech", niveau:7, avatar:null, description_rp:"", derniere_activite:"2026-12-30T10:00:00Z", mur_public:true, reputation:0, cercles:{} });
  window.sessionActuelle = sessionActuelle = async () => ({ user:{ id:MOI } }); etat.nom = "Moi"; etat.faction = "ignis"; etat.bloques = []; _monId = MOI; etat.avatar = { genre:"f" };
  const il = h => new Date(Date.now() - h * 3600000).toISOString();
  const OFF = [[1,U(1),"cendrite",5,12,il(3),null],[2,U(2),"cendrite",2,15,il(2),il(30)],[3,MOI,"sylve",9,8,il(1),null],[4,U(3),"fab_tank_a_oxygene",1,300,il(9),il(50)]].map(([id,vendeur_id,item_id,quantite,prix,cree_le,acquis_le]) => ({ id, faction:"ignis", vendeur_id, item_id, quantite, prix, cree_le, acquis_le, expire_le:null }));
  const MSG = [1,2,3].map(i => ({ id:i, de_id:U(i), a_id:MOI, objet:"Objet " + i, texte:"Bonjour <b>", lu:i > 1, cree_le:il(i), efface_a:false, efface_de:false })), ENV = [{ id:9, de_id:MOI, a_id:U(2), objet:"À toi", texte:"x", lu:false, cree_le:il(5) }];
  const PST = [{ id:1, de_id:U(1), a_id:MOI, type:"credits", montant:50, quantite:1, statut:"attente", echeance:il(-20), cree_le:il(4), dispo_le:null }, { id:2, de_id:MOI, a_id:U(2), type:"objet", item_id:"cendrite", montant:0, quantite:3, statut:"attente", echeance:il(-9), cree_le:il(5), dispo_le:null }];
  const AMI = [{ demandeur:MOI, destinataire:U(1), statut:"accepte" }, { demandeur:U(3), destinataire:MOI, statut:"accepte" }, { demandeur:U(2), destinataire:MOI, statut:"attente" }];
  const MUR = [1,2,3,4,5,6,7].map(i => ({ id:i, profil_id:MOI, auteur_id:U(1 + i % 3), texte:"mot " + i, cree_le:il(i) }));
  const ROL = [{ faction:"ignis", role:"regent", profil_id:U(1) }, { faction:"ignis", role:"architecte", profil_id:MOI }, { faction:"ignis", role:"espion", profil_id:null }];
  const FRA = [{ id:"frag_oeil", nom:"Fragment de l'Œil", effet:"+1 Détection", detenteur:"ignis" }, { id:"frag_don", nom:"Fragment du Don", effet:"x", detenteur:"protocole" }], REG = [{ faction:"ignis", nom:"Asulf" }, { faction:"rouage", nom:null }];
  const PERT = { active:false, retard_h:48, taxe_mult:2 }, DON = { ok:true, deja:0, reste:500, plafond:500 }, BAT = { ok:true, faction:"ignis", batailles:[] }, NOT = { messages:1, amis:1, defis:0, boite:3 };
  const noms = ids => [...new Set(ids)].map(id => ({ id, nom:NOMS[id], faction:"ignis" }));
  const TAB = { messages:q => q.a_id ? MSG : ENV, poste:() => PST, amis:() => AMI, mur:() => MUR, betes:() => null, caisses:() => ({ solde:1234 }), gouvernement:q => q.profil_id ? ROL.filter(r => r.profil_id === MOI) : (q.role ? { profil_id:MOI } : ROL), fragments:q => q.detenteur ? FRA.filter(f => f.detenteur === "ignis") : FRA,
    annonce_faction:() => ({ cree_le:"2026-12-30T08:00:00Z" }), expeditions:() => [{ id:1 }], profils_publics:q => q.in ? q.in.map(fiche) : fiche(U(1)), defense_recettes:() => [], offres:() => OFF };
  let neuf = false, inchange = false; const vus = [];
  const VIEUX = { marche_offres:() => OFF, poste_purge:() => null, poste_perturbee:() => PERT, amis_infos:() => ({ [U(1)]:{ credits:77, secteur:"braise" } }), caisse_don_etat:() => DON, regents_factions:() => ({ ok:true, liste:REG }), faction_batailles:() => BAT, notifs_lire:() => ({ ok:true, notifs:NOT, poste:1, annonce:null }), surveillance_niveau:() => ({ ok:true, niveau:1 }), fleau_objets_lire:() => ({ ok:true, objets:{} }) };
  const rang = [U(1), U(2), MOI, U(3)];
  const NEUF = { marche_lire:() => inchange ? { ok:true, empreinte:"e" } : { ok:true, empreinte:"e", noms:rang.map(id => ({ id, nom:NOMS[id], faction:"ignis" })), offres:OFF.map(o => [o.id, rang.indexOf(o.vendeur_id), o.item_id, o.quantite, o.prix, Date.parse(o.cree_le), o.acquis_le ? Date.parse(o.acquis_le) : null]) },
    messages_lire:() => inchange ? { ok:true, empreinte:"e", notifs:NOT } : { ok:true, empreinte:"e", notifs:NOT, boites:{ recus:MSG, envoyes:ENV, n_recus:3, n_envoyes:1 }, noms:noms(rang) }, poste_lire:() => ({ ok:true, perturbee:PERT, lignes:PST, noms:noms(rang) }),
    relations_lire:() => ({ ok:true, amis:AMI, fiches:[U(1), U(2), U(3)].map(fiche).map(({ id, nom, faction, niveau, formation, derniere_activite }) => ({ id, nom, faction, niveau, formation, derniere_activite })) }), mur_lire:() => ({ ok:true, messages:MUR, noms:noms(rang) }), bete_lire:() => ({ ok:true, bete:null }),
    gouv_page_lire:() => ({ ok:true, solde:1234, don:DON, roles:ROL, regents:REG, batailles:BAT, fragments:FRA, noms:noms(rang) }), centre_lire:() => ({ ok:true, annonce_le:"2026-12-30T08:00:00Z", expeditions:1, roles:["architecte"] }), fragments_lire:() => ({ ok:true, fragments:FRA.filter(f => f.detenteur === "ignis") }) };
  const un = (n, a) => n in VIEUX ? { data:VIEUX[n](a), error:null } : (neuf && n in NEUF ? { data:NEUF[n](a), error:null } : (n in NEUF ? { data:null, error:{ code:"PGRST202", message:"absente" } } : { data:null, error:null }));
  _rpcSeul = async (n, a) => { vus.push(n === "lot" ? "lot(" + a.p_appels.map(x => x.f).join("+") + ")" : n); await dodo(3); if(n !== "lot") return un(n, a); return { data:{ ok:true, r:a.p_appels.map(x => { const r = un(x.f, x.a); return r.error ? { e:r.error } : { d:r.data }; }) }, error:null }; };
  const rpc0 = sb.rpc; sb.rpc = (n, a, o) => LOT_FONCTIONS.has(n) ? rpc0(n, a, o) : _rpcSeul(n, a);
  sb.from = t => { const q = {}, p = { then:(ok, ko) => { vus.push("table " + t); const d = TAB[t] ? TAB[t](q) : null; return Promise.resolve({ data:d, error:null, count:Array.isArray(d) ? d.length : 0 }).then(ok, ko); } };
    for(const m of ["select","order","limit","gte","lt","or","neq","ilike","maybeSingle","delete","update","insert"]) p[m] = () => p; p.eq = (c, v) => { q[c] = v; return p; }; p.in = (c, v) => { q.in = v; return p; }; return p; };
  window.villeActuelle = villeActuelle = () => "ignis"; window.marcheFaction = marcheFaction = () => "ignis";
  const boite = document.createElement("div"); document.body.appendChild(boite);
  const net = h => String(h).replace(/\s+/g, " ");
  const PAGES = {
    marche:async () => { marcheTab = categorieMarche("cendrite"); _marcheLu.t = 0; _survLu = { faction:null, t:0, d:null }; _archiLu = { faction:null, t:0 }; await renderMarche({ ouvrir:true }); return document.querySelector("#marche-vue").innerHTML; },
    messages:async () => { boite.innerHTML = ""; msgVue = "recus"; await _rendreMessages(boite); const a = boite.innerHTML; msgVue = "envoyes"; await dodo(40); return a + "|" + _notifMsg + _notifAmis; },
    poste:async () => { posteVue = "boite"; await majPoste(); const a = document.querySelector("#poste-vue").innerHTML; return a + vueTransit(); },
    amis:async () => { boite.innerHTML = vueAmis(); const z = boite.querySelector("#amis-listes"); document.querySelectorAll("#amis-listes").forEach(x => { if(x !== z) x.remove(); }); await _majListesAmis(); return z.innerHTML; },
    mur:async () => { boite.innerHTML = `<div id="mt"></div>`; _murMenage = Date.now(); await _ppChargerMur(MOI, "#mt"); return boite.innerHTML; },
    profil:async () => { await ouvrirPageProfil("Asulf"); await dodo(120); const m = document.querySelector(".pp-wrap"); const h = m ? m.innerHTML : ""; fermerPageProfil(); return h; },
    gouvernement:async () => { boite.innerHTML = ""; const e = document.createElement("div"); boite.appendChild(e); _regentsCache = null; await majGouvernement(e); return e.innerHTML; },
    centre:async () => { _pastLues.t = 0; _rolesLus.t = 0; const [r] = await Promise.all([_chargerMesRolesGouv(), majPastillesCentre()]); return JSON.stringify(r) + [...document.querySelectorAll("#hub-centre [data-centre]")].map(x => x.innerHTML).join(); },
    atouts:async () => { await majAtouts(); return JSON.stringify(_atoutsFrags); } };
  const vueTransit = () => _posteCache.map(o => o.deNom + ">" + o.aNom).join();
  _lotHS = false; _notifsHS = false;
  const jouer = async () => { const s = {}, n = {}; for(const k in PAGES){ await dodo(60); _noms.clear(); vus.length = 0; try{ s[k] = net(await PAGES[k]()); }catch(e){ s[k] = "ERREUR " + e.message + (e.stack || "").slice(0, 200); } await dodo(50); n[k] = vus.filter(x => !/^(sauver_profil|veille|debris_etat|missions_lire|patrouille_facteur|dons_pa_recevoir|crediter|consommer_|notifs_lire$|lot\(veille)/.test(x) || (k === "amis" && x === "notifs_lire")); } return [s, n]; };
  const [avant, nAv] = await jouer(); R.repli = [..._lireHS].sort().join(); _lireHS.clear(); neuf = true; const [apres, nAp] = await jouer(); inchange = true; const re = {}; for(const k of ["marche", "messages"]){ _noms.clear(); vus.length = 0; re[k] = net(await PAGES[k]()); await dodo(50); }
  R.memes = Object.keys(PAGES).filter(k => avant[k] === apres[k] && !/^ERREUR/.test(avant[k]) && avant[k].length > 20); R.differents = Object.keys(PAGES).filter(k => !R.memes.includes(k)).map(k => { let i = 0; while(avant[k][i] === apres[k][i] && i < avant[k].length) i++; return [k, avant[k].slice(Math.max(0, i - 60), i + 160), apres[k].slice(Math.max(0, i - 60), i + 160)]; });
  R.inchange = re.marche === apres.marche && re.messages === apres.messages;
  for(const k in PAGES) R.appels[k] = [nAv[k].length, nAp[k].length, nAp[k].join(" ")];
  R.montre = [/Asulf/.test(apres.marche), /Objet 1/.test(apres.messages), /50 ₡/.test(apres.poste), /Vortex/.test(apres.amis), /mot 7/.test(apres.mur), /1.234 ₡/.test(apres.gouvernement)];
  // --- la sauvegarde
  const sauv = []; let ok = true; _rpcSeul = async () => ({ data:null, error:null });
  sb.rpc = async (n, a) => { if(n === "sauver_profil"){ sauv.push(Date.now()); return { data:ok ? { ok:true, rev:sauv.length, maj:Date.now() } : null, error:ok ? null : { message:"réseau" } }; } if(n === "crediter"){ sauv.credits = (sauv.credits || 0) + 1; return { data:etat.credits, error:null }; } return { data:null, error:null }; };
  _profilLu = true; etat.inscrit = true; etat.enPause = false; _pageGelee = false; clearTimeout(_sauveTimer); await sauverMaintenant(); const n = () => { const x = sauv.length; sauv.length = 0; return x; }; n();
  const S = R.sauve = {};
  etat.energie = 41.5; etat.energieMaj = Date.now(); etat.pos = { x:1, y:2 }; sauvegarder(); await dodo(2900); S.rien = n();
  journal("ligne d'essai", "gain", "eco"); sauvegarder(); S.journal_ecart = _sauveEcart(); await dodo(2900); S.journal_a_3s = n(); await dodo(7600); S.journal_a_10s = n();
  etat.quetes = Object.assign({}, etat.quetes, { essai:1 }); sauvegarder(); S.quete_ecart = _sauveEcart(); await dodo(2900); S.quete = n();
  journal("encore une", "gain", "eco"); sauvegarder(); etat.quetes.essai = 2; sauvegarder(); await dodo(2900); S.melange = n();
  journal("je pars", "gain", "eco"); sauvegarder(); _filetFait = false; _filetSauvegarde(); await dodo(100); S.quitter = n(); _filetFait = false; _filetSauvegarde(); await dodo(100); S.quitter_rien = n();
  etat.quetes.essai = 3; ok = false; await sauverMaintenant(); n(); S.echec_ecart = _sauveEcart(); ok = true; await sauverMaintenant(); S.apres_echec = [n(), _sauveEcart()];
  _sauveVu.t = Date.now() - 6 * 60000; sauvegarder(); await dodo(2900); S.cinq_min = n();
  _sauveJrnDepuis = Date.now() - 19000; journal("tard", "gain", "eco"); sauvegarder(); await dodo(1400); S.plafond_20s = n();
  _creditsServeur = etat.credits | 0; etat.credits += 5; sauv.credits = 0; journal("gain", "gain", "eco"); sauvegarder(); await dodo(2900); S.credits = [sauv.credits, n()]; clearTimeout(_sauveTimer);
  return R;
})()
