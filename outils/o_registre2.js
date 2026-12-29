// v1.46 — Registre, briques 4-7 côté client : renseignement, rapport, calendrier (node o_banc.js .. registre2) — v4.05 : hpLecture retirée (relevé du cycle, o_v405s.js)
(async function(){
  const r = {};
  await new Promise(x => setTimeout(x, 1200));
  const d = document.createElement("div");
  d.innerHTML = _expRapportHtml({ rapport:{ objectif:"protocole", succes:false, p_att:90, p_def:320, nb_att:4, forteresse:true }, date_prevue:"2026-10-13T16:00:00Z" });
  r.rapport = d.querySelector("p").textContent;
  return r;
})();
