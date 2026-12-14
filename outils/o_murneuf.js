// Scénario v3.80 (o_banc.js .. murneuf) : le mur se recharge quand « X a écrit sur ton mur » arrive, et à l'ouverture de l'onglet Profil.
(async function(){
  await new Promise(x => setTimeout(x, 1500));
  const appels = [];
  window.SERVEUR_DISPO = true; window._monId = "moi";
  _ppChargerMur = async (id, sel) => { appels.push(sel); };
  const r = {};
  document.querySelector('.onglet[data-onglet="profil"]').click(); await new Promise(x => setTimeout(x, 20));
  r.ouvertureOnglet = appels.length;
  appels.length = 0;
  await _evenementsAppliquerFond([{ texte:"Kobra a écrit sur ton mur.", cat:"social" }]); await new Promise(x => setTimeout(x, 20));
  r.apresEvenement = appels.length;
  appels.length = 0;
  await _evenementsAppliquerFond([{ texte:"Vente partie : 2 × givrite.", cat:"economie" }]); await new Promise(x => setTimeout(x, 20));
  r.autreEvenement = appels.length;
  document.querySelector('.onglet[data-onglet="comm"]').click(); appels.length = 0;
  await _evenementsAppliquerFond([{ texte:"Kobra a écrit sur ton mur.", cat:"social" }]); await new Promise(x => setTimeout(x, 20));
  r.murCache = appels.length;   // onglet Profil fermé : rien à recharger tout de suite
  document.querySelector('.onglet[data-onglet="profil"]').click(); await new Promise(x => setTimeout(x, 20));
  r.retourProfil = appels.length;
  return r;
})()
