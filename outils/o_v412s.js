// Scénario v4.12 (K424) — les messages privés mis en forme (barre, aperçu, lecture, brouillon, HTML neutralisé) et « En pause » sur un profil visité.
// Lancé par o_v412.js (o_banc.js . v412s).
(async () => {
  await new Promise(x => setTimeout(x, 1500));
  const dodo = ms => new Promise(x => setTimeout(x, ms)), R = {}, MOI = "11111111-1111-4111-8111-111111111111";
  window.sessionActuelle = sessionActuelle = async () => ({ user:{ id:MOI } }); etat.nom = "Moi"; etat.bloques = []; _monId = MOI;
  const TXT = "[b]Gras[/b] et [i]penché[/i], [u]trait[/u]\nligne 2 <img src=x onerror=alert(1)>";
  const z = document.createElement("div"); document.body.appendChild(z);
  document.querySelectorAll("#msg-texte,#msg-outils").forEach(e => e.remove());
  msgVue = "ecrire"; z.innerHTML = vueMessages([], []); brancherMessages(z);
  const ta = z.querySelector("#msg-texte"), b = k => z.querySelector(`[data-wrap="${k}"]`);
  R.boutons = [...z.querySelectorAll("#msg-outils .mur-b")].map(x => x.textContent).join("");
  ta.value = "salut toi"; ta.selectionStart = 6; ta.selectionEnd = 9; b("b").click(); R.gras = ta.value; R.brouillon = _msgForm.txt;
  ta.value = "x"; ta.selectionStart = ta.selectionEnd = 1; b("i").click(); R.vide = [ta.value, ta.selectionStart];
  z.querySelector(".emo-toggle").click(); R.palette = !z.querySelector(".emo-panneau").hidden;
  ta.value = TXT; const ap = z.querySelector(".mur-apercu-b"); ap.click(); R.apercu = z.querySelector(".mur-apercu").innerHTML; R.cache = ta.hidden; ap.click(); R.revenu = !ta.hidden && ta.value === TXT;
  R.un_bouton = z.querySelectorAll(".mur-apercu-b").length;
  const envois = [], rpc0 = sb.rpc; sb.rpc = async (n, a) => { if(n === "message_envoyer"){ envois.push(a); return { data:{ ok:true, restant:20 }, error:null }; } return { data:null, error:null }; };
  _idDe = window._idDe = async () => "22222222-2222-4222-8222-222222222201"; z.querySelector("#msg-dest").value = "Asulf"; await envoyerMessage(); R.envoye = envois.length === 1 && envois[0].p_texte === TXT;
  _msgRecusCache = [{ id:1, de:"Asulf", objet:"Objet <b>", texte:TXT, lu:true, ts:Date.now() }]; await ouvrirMessage("recus", 0);
  R.lu = document.querySelector("#comm-msg .msg-txt").innerHTML; R.objet = document.querySelector("#comm-msg .picker-tete b").textContent; document.querySelector("#comm-msg").hidden = true;
  // le mur garde son aperçu, la demande en mariage reste sans B/I/U
  const w = document.createElement("div"); w.innerHTML = `<div class="mur-ecrire"><div class="mur-outils" id="wo"></div><textarea id="wt"></textarea><div class="mur-bas"><span></span><button>Publier</button></div></div><div id="co"></div><textarea id="ct"></textarea>`; document.body.appendChild(w);
  _brancherApercuMur("#wt"); w.querySelector("#wt").value = "[b]a[/b]"; w.querySelector(".mur-apercu-b").click(); R.mur = w.querySelector(".mur-apercu").textContent; _paletteEmoji("#co", "#ct"); R.sans = w.querySelectorAll("#co [data-wrap]").length;
  // le profil
  const fiche = e => Object.assign({ id:"22222222-2222-4222-8222-222222222201", nom:"Asulf", faction:"ignis", formation:"biotech", niveau:7, avatar:null, description_rp:"", derniere_activite:new Date(Date.now() - 864e5).toISOString(), mur_public:false, reputation:0, cercles:{} }, e);
  for(const [k, e] of [["pause", { en_pause:true }], ["libre", { en_pause:false }], ["ancien", {}]]){ _chargerProfilComplet = window._chargerProfilComplet = async () => fiche(e); await ouvrirPageProfil("Asulf"); await dodo(150); const p = document.querySelector(".pp-info"); R[k] = p ? p.querySelector(".itip-gris").textContent.replace(/\s+/g, " ").trim() : "absent"; fermerPageProfil(); }
  R.fini = true; return R;
})()
