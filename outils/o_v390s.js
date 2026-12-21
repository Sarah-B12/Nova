// Scénario v3.90 (o_banc.js .. v390s) : aperçu du mur, filtre « Mes annonces », ✓ du bio-dôme et de l'enclos, nom du
// marché dans le message de vente.
(async function(){
  await new Promise(x => setTimeout(x, 1500));
  const R = {};
  // --- Mur ---
  const champ = document.querySelector("#mur-champ"), bloc = champ.closest(".mur-ecrire");
  const bA = bloc.querySelector(".mur-apercu-b"), ap = bloc.querySelector(".mur-apercu");
  R.mur_boutons = [...bloc.querySelectorAll(".mur-bas button")].map(b => b.textContent);
  R.mur_cache_au_depart = ap.hidden;
  champ.value = "Bonjour [b]tout[/b] le monde\nligne 2 <script>";
  bA.click();
  R.mur_apercu = { visible:!ap.hidden, champ_cache:champ.hidden, outils_caches:bloc.querySelector(".mur-outils").hidden, bouton:bA.textContent,
    html:(ap.querySelector(".mur-txt") || {}).innerHTML, nom:(ap.querySelector(".comm-nom") || {}).textContent };
  bA.click();
  R.mur_retour = { cache:ap.hidden, champ:!champ.hidden, bouton:bA.textContent };
  champ.value = ""; bA.click(); R.mur_vide = ap.textContent.includes("Rien à montrer"); bA.click();
  // --- Annonces ---
  const A = (id, tag, moi) => ({ id, tag, objet:"O"+id, texte:"T"+id, auteur:moi?"Moi":"Autre", faction:"silene", moi, cree_le:new Date().toISOString() });
  const t1 = [A(1,"commerce",false), A(2,"commerce",true), A(3,"commerce",false), A(4,"commerce",true)];
  _annFiltre = "tout";
  const dv = h => { const d = document.createElement("div"); d.innerHTML = h; return d; };
  let d = dv(vueAnnonces(t1, 2));
  R.ann_boutons = [...d.querySelectorAll("[data-af]")].map(b => b.textContent);
  _annFiltre = "miennes"; d = dv(vueAnnonces(t1, 2));
  R.ann_miennes = d.querySelectorAll(".annonce-mur > *").length;
  R.ann_actif = (d.querySelector(".jf-b.actif") || {}).textContent;
  d = dv(vueAnnonces([A(5,"commerce",false), A(6,"commerce",false)], 0));
  R.ann_sans = [...d.querySelectorAll("[data-af]")].length;
  R.ann_retombe = _annFiltre;
  d = dv(vueAnnonces([A(7,"commerce",true)], 1));
  R.ann_seule = [...d.querySelectorAll("[data-af]")].length;
  _annFiltre = "tout";
  // --- Terrain ---
  const hier = Date.now() - 2 * 86400000, auj = Date.now();
  const anAd = ANIMAUX[0].id, rep = animal(anAd).repasAdulte, plA = PLANTES[0].id;
  const P = etat.terrain.parcelles; const sauve = P.slice();
  const tester = (type, cases) => { P[0] = { type, cases, integrite:100 }; return structFaitAujourdhui(0); };
  R.ter = {
    bio_fait: tester("biodome", [{ plante:plA, croissance:40, arrose:auj }, null, { plante:plA, croissance:10, arrose:auj }, null]),
    bio_pas_arrose: tester("biodome", [{ plante:plA, croissance:40, arrose:auj }, { plante:plA, croissance:10, arrose:hier }, null, null]),
    bio_mur: tester("biodome", [{ plante:plA, croissance:PLANT_MAX, arrose:auj }, null, null, null]),
    bio_vide: tester("biodome", [null, null, null, null]),
    enc_fait: tester("enclos", [{ animal:anAd, repas:rep, tontes:2, tonte:auj }, null, null, null]),
    enc_jeune: tester("enclos", [{ animal:anAd, repas:rep, tontes:2, tonte:auj }, { animal:anAd, repas:0, tontes:0 }, null, null]),
    enc_pas_tondu: tester("enclos", [{ animal:anAd, repas:rep, tontes:2, tonte:hier }, null, null, null]),
    mine: tester("mine", [])
  };
  P[0] = { type:"biodome", cases:[{ plante:plA, croissance:40, arrose:auj }, null, null, null], integrite:100 };
  majRecolte();
  const cell = document.querySelectorAll("#terrain-grille .plot")[0];
  R.ter.tuile = !!(cell && cell.querySelector(".fait-ok"));
  structSel = 0; structCaseSel = null;
  const m = document.querySelector("#modale-struct"); if(m) m.classList.add("ouverte");
  majStruct();
  R.ter.modale = (document.querySelector("#struct-corps .struct-fait") || {}).textContent || "";
  P[0] = { type:"biodome", cases:[{ plante:plA, croissance:40, arrose:hier }, null, null, null], integrite:100 };
  majRecolte(); majStruct();
  R.ter.tuile_non = !!document.querySelectorAll("#terrain-grille .plot")[0].querySelector(".fait-ok");
  R.ter.modale_non = !!document.querySelector("#struct-corps .struct-fait");
  sauve.forEach((x, i) => P[i] = x); majRecolte(); if(m) m.classList.remove("ouverte");
  // --- Message de vente ---
  R.vente = ["Vendu au marché de {fac:ignis} : 1× voltane pour 40 ₡.", "Vendu au marché de {fac:toundra} : 2× sylve pour 18 ₡.", "Périmé au marché de {fac:silene} : 1× silite — non vendu."].map(rendreLibelles);
  return R;
})()
