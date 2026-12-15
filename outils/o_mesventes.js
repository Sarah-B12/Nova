// Scénario v3.82 (o_banc.js .. mesventes) : « Mes ventes » sur tous les marchés (lecture seule ailleurs, la page derrière
// bloquée) ; le halo des messages reçus non lus ; la descente sur La Braise / Le Suaire à 8 L.
(async function(){
  await new Promise(x => setTimeout(x, 1500));
  const t0 = new Date().toISOString(), R = {};
  // --- Mes ventes ---
  marcheFaction = () => "ignis"; _marcheMonId = "moi";
  _offresCache = [
    { id:1, item_id:"givrite", prix:18, quantite:12, vendeur_id:"moi", faction:"ignis", acquis_le:t0, cree_le:t0 },
    { id:2, item_id:"cendrite", prix:20, quantite:1, vendeur_id:"moi", faction:"ignis", acquis_le:t0, cree_le:t0 },
    { id:3, item_id:"silite", prix:9, quantite:2, vendeur_id:"autre", faction:"ignis", acquis_le:t0, cree_le:t0 } ];
  const partout = _offresCache.filter(o => o.vendeur_id === "moi").concat([
    { id:4, item_id:"voltane", prix:40, quantite:4, vendeur_id:"moi", faction:"toundra", acquis_le:t0, cree_le:t0 },
    { id:5, item_id:"cendrite", prix:22, quantite:8, vendeur_id:"moi", faction:"toundra", acquis_le:t0, cree_le:t0 },
    { id:6, item_id:"silite", prix:30, quantite:1, vendeur_id:"moi", faction:"rouage", acquis_le:t0, cree_le:t0 } ]);
  _mesOffresPartout = async () => partout.slice();
  await ouvrirMesVentes();
  const m = document.querySelector("#marche-mesventes");
  await new Promise(x => setTimeout(x, 20));
  R.ouverte = !m.hidden; R.bloque = document.documentElement.classList.contains("mv-ouverte");
  R.retirer = [...m.querySelectorAll("[data-retirer]")].map(b => b.dataset.retirer);
  R.blocs = [...m.querySelectorAll("details.mv-bloc")].map(d => d.querySelector("summary b").textContent + ":" + d.querySelectorAll(".vente-ligne").length + (d.open ? ":ouvert" : ":fermé"));
  R.boutons_loin = m.querySelectorAll("details.mv-bloc button, details.mv-bloc input").length;
  R.loin_items = [...m.querySelectorAll(".mv-loin")].map(l => l.dataset.item);
  m.querySelector("[data-fermer]").click(); await new Promise(x => setTimeout(x, 20));
  R.ferme_bloque = document.documentElement.classList.contains("mv-ouverte");
  await ouvrirMesVentes(); await new Promise(x => setTimeout(x, 20)); const rb = document.documentElement.classList.contains("mv-ouverte");
  m.dispatchEvent(new window.MouseEvent("click", { bubbles:true })); await new Promise(x => setTimeout(x, 20));
  R.fond = [rb, document.documentElement.classList.contains("mv-ouverte"), m.hidden];
  // --- Messages ---
  _msgTotaux = { recus:2, envoyes:1 };
  msgVue = "recus"; const h1 = vueMessages([{ de:"A", objet:"Nouveau", lu:false, ts:Date.now() }, { de:"B", objet:"Lu", lu:true, ts:Date.now() }], []);
  msgVue = "envoyes"; const h2 = vueMessages([], [{ a:"C", objet:"Pas encore lu par C", lu:false, ts:Date.now() }]);
  const d = document.createElement("div"); d.innerHTML = h1; R.msg_recus = [...d.querySelectorAll(".msg-item")].map(b => b.className);
  d.innerHTML = h2; R.msg_envoyes = [...d.querySelectorAll(".msg-item")].map(b => b.className);
  // --- Descente ---
  const v0 = etat.vaisseau;
  const cas = {};
  for(const vid of Object.keys(VAISSEAUX)){ etat.vaisseau = vid;
    const s = coutSaut(), p = coutSautPlanete(), b = coutSautSurface(SURFACES.braise), su = coutSautSurface(SURFACES.suaire), a = coutSautSurface(SURFACES.ancolie);
    cas[vid] = { saut:[s.litres, s.energie], planete:[p.litres, p.energie, p.type], braise:b.litres, suaire:su.litres, ancolie:[a.litres, a.type] }; }
  R.cout = cas; etat.vaisseau = v0;
  return R;
})()
