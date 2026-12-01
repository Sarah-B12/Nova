/* ===========================================================
   CONFIG — Constantes de jeu, compétences et factions.
   =========================================================== */
/* ===========================================================
   LOGIQUE — rien ne bouge sans action. Compétences plafonnées à 200.
   =========================================================== */
const MAX = 100;
const CAP_COMP = 200;
/* v2.00 — retour d'une bêta-testeuse : des mini-jeux allaient beaucoup plus vite sur
   ordinateur que sur tablette. Ils avançaient d'un pas FIXE à chaque image : un écran à
   144 images/s les jouait 2,4 fois plus vite qu'une tablette à 60. `pasImage(t, etat)`
   rend le nombre d'« images à 60/s » écoulées depuis l'appel précédent (1 à 60 images/s,
   0,4 à 144), borné à 3 (un onglet en arrière-plan ne fait pas sauter la partie). */
function pasImage(t, o){
  const now = (typeof t === "number") ? t : performance.now();
  const k = (o && o.der) ? Math.min(3, Math.max(0, (now - o.der) / (1000 / 60))) : 1;
  if(o) o.der = now;
  return k;
}
/* v2.20 — en CONTRÔLE, la sauvegarde locale est à part (et propre à l'onglet) : sinon le personnage
   contrôlé s'écrirait là où l'onglet de l'admin relit le sien. */
const CLE = (typeof NOVA_CONTROLE !== "undefined" && NOVA_CONTROLE) ? "nova-epic-save-controle-" + ((typeof _SID === "string") ? _SID : "x") : "nova-epic-save";
const PTS_PAR_NIVEAU = 3;
const MS_JOUR = 86400000;

const COMPETENCES = [
  /* Descriptions volontairement évocatrices : elles disent à quoi sert la
     compétence, pas ses formules. Les chiffres changent, ces textes non. */
  { id:"force", nom:"Force", desc:"Fait de toi un combattant qu'on évite : tu l'emportes plus souvent, tu encaisses moins, et tu pèses lourd dans les expéditions de ta faction." },
  { id:"agilite", nom:"Agilité", desc:"Te rend vif et discret : tu ménages ton oxygène en chemin, tu esquives les coups, tu passes sous le nez des patrouilles et tu as la main leste." },
  { id:"intelligence", nom:"Intelligence", desc:"Aiguise ton flair : trouvailles parfois doublées (mine, récolte, tonte), chapardage plus rentable et systèmes qui cèdent plus vite." }   // v2.51 (K179) : « meilleure négociation » n'existait pas
];
const FACTIONS = [
  { id:"ignis",        nom:"Ignis",        avantage:"Zones chaudes moins coûteuses",            couleur:"#f2743a" },
  { id:"cultivateurs", nom:"Le Rhizome",   avantage:"Recyclage de l'air et régénération passive", couleur:"#6fd08a" },
  { id:"toundra",      nom:"La Toundra",   avantage:"Zones froides moins coûteuses",            couleur:"#5fb7e6" },
  { id:"rouage",       nom:"Le Rouage",    avantage:"Entretien et récupération à bas coût",     couleur:"#c08cf0" },
  { id:"nomades",      nom:"Les Nomades",  avantage:"Carburant et déplacements avantageux",     couleur:"#e6b84f" }
];

/* ===========================================================
   ⚠ v0.92 — LE SERVEUR N'ÉCRIT PLUS DE LIBELLÉS DE FACTION.

   `evenements.texte` contenait du texte DÉJÀ RENDU : « Raid contre
   Cultivateurs ». Le libellé de `cultivateurs` est pourtant « Le Rhizome »
   depuis longtemps ici — mais le serveur ne le savait pas, et fabriquait le
   sien à partir de l'identifiant.

   La sortie facile aurait été de donner au serveur sa propre table de noms.
   C'est-à-dire une DEUXIÈME copie de FACTIONS, à tenir à jour — précisément le
   motif (a) des pièges du projet. Et la preuve que ces libellés bougent, c'est
   qu'on est en train d'en renommer un.

   Le serveur écrit donc un MARQUEUR, `{fac:cultivateurs}`, et le client le
   rend. Un seul endroit connaît les noms : celui-ci.

   ⚠ TOUT AFFICHAGE d'un texte venu du serveur doit passer par cette fonction.
   Il y en a trois aujourd'hui : le journal du joueur (gouvernement.js) et les
   deux consultations admin (dev-console.js, profil-page.js). Un quatrième
   lecteur qui l'oublierait afficherait le marqueur brut.
   ⚠ Repli volontaire sur l'identifiant capitalisé si l'id est inconnu : mieux
   vaut « Cultivateurs » qu'une accolade à l'écran.
   ⚠ Les événements ÉCRITS AVANT la v0.92 ne contiennent aucun marqueur : ils
   traversent cette fonction sans être modifiés, et gardent leur ancien nom.
   C'est voulu — on ne réécrit pas un journal déjà lu.
   =========================================================== */
/* v3.51 — LE NOM D'UNE FACTION DANS UNE PHRASE (retour de l'autrice, 01/12). Le nom seul ne suffit pas :
   « contre La Toundra » (majuscule au milieu), « de Le Rhizome » (« du Rhizome »), « à Les Nomades » (« aux Nomades »),
   « Les Nomades a tenté » (« ont tenté »). FAC_FORMES donne chaque forme ; facNom(id, forme) la rend :
     "le" (au milieu d'une phrase, défaut), "Le" (en tête de phrase), "de", "a".
   rendreLibelles() choisit la forme d'après ce qui précède le marqueur {fac:…}, et accorde le verbe qui le suit
   quand la faction est un pluriel. Même règle pour {obj:…} : « un raid éclair » au milieu, « Raid éclair » en tête. */
const FAC_FORMES = {
  ignis:        { le:"Ignis",        de:"d'Ignis",       a:"à Ignis" },
  cultivateurs: { le:"le Rhizome",   de:"du Rhizome",    a:"au Rhizome" },
  toundra:      { le:"la Toundra",   de:"de la Toundra", a:"à la Toundra" },
  rouage:       { le:"le Rouage",    de:"du Rouage",     a:"au Rouage" },
  nomades:      { le:"les Nomades",  de:"des Nomades",   a:"aux Nomades", pluriel:true },
  protocole:    { le:"le Protocole", de:"du Protocole",  a:"au Protocole" }
};
function _majuscule(s){ s = String(s == null ? "" : s); return s.charAt(0).toUpperCase() + s.slice(1); }
function facNom(id, forme){
  const f = FAC_FORMES[id];
  if(!f){
    const x = (typeof FACTIONS !== "undefined") ? FACTIONS.find(z => z.id === id) : null;
    const n = x ? x.nom : _majuscule(id || "");
    return forme === "de" ? (/^[aeiouyéèêàâîïôûh]/i.test(n) ? "d'" : "de ") + n : forme === "a" ? "à " + n : n;
  }
  if(forme === "de") return f.de;
  if(forme === "a") return f.a;
  if(forme === "Le") return _majuscule(f.le);
  return f.le;
}
function facPluriel(id){ return !!(FAC_FORMES[id] && FAC_FORMES[id].pluriel); }
const _ACCORD_PLURIEL = { "a":"ont", "est":"sont", "était":"étaient", "avait":"avaient", "vient":"viennent", "reste":"restent",
                          "garde":"gardent", "tient":"tiennent", "perd":"perdent", "prend":"prennent", "veut":"veulent" };
/* En tête de phrase : rien avant, ou seulement des pictogrammes / guillemets après une fin de phrase ou un retour. */
function _enTeteDePhrase(avant){ return /(^|[.!?…]\s+|\n|—\s+)[^A-Za-zÀ-ÿ0-9]*$/.test(String(avant).replace(/<[^>]*>/g, "")); }
/* Sujet de la phrase : en tête, ou juste après « : », « ; », « , », « — », « ( » (jamais après un mot : « contre les
   Nomades a échoué » — c'est le raid qui a échoué). */
function _enPositionSujet(avant){ return _enTeteDePhrase(avant) || /[:;,—(]\s*[^A-Za-zÀ-ÿ0-9]*$/.test(String(avant).replace(/<[^>]*>/g, "")); }
function rendreLibelles(t){
  if(typeof t !== "string" || t.indexOf("{") < 0) return t;
  return t
    // 1. accord du verbe après une faction au pluriel : « {fac:nomades} a tenté » → « … ont tenté »
    .replace(/\{fac:([a-z0-9_]+)\} (n'|ne )?([a-zéèêàâîïôû]+)(?=[ ,.!])/g, (m, id, neg, v, pos, s) =>
      (facPluriel(id) && _ACCORD_PLURIEL[v] && _enPositionSujet(s.slice(0, pos))) ? `{fac:${id}} ${neg || ""}${_ACCORD_PLURIEL[v]}` : m)
    // 2. « de {fac} » → « du Rhizome », « d'Ignis » ; « à {fac} » → « au Rhizome »
    .replace(/(^|[^A-Za-zÀ-ÿ'’])([Dd]e|[Àà]) \{fac:([a-z0-9_]+)\}/g, (m, av, prep, id) => {
      const x = facNom(id, /^[Dd]/.test(prep) ? "de" : "a");
      return av + (/^[DÀ]/.test(prep) ? _majuscule(x) : x);
    })
    // 3. le reste : majuscule en tête de phrase seulement
    .replace(/\{fac:([a-z0-9_]+)\}/g, (m, id, pos, s) => facNom(id, _enTeteDePhrase(s.slice(0, pos)) ? "Le" : "le"))
    /* ⚠ MÊME MALADIE POUR LES OBJECTIFS. Le serveur écrivait `initcap(objectif)`,
       donc « Raid », pendant que l'interface annonce « Raid éclair » (OBJECTIFS,
       gouvernement.js). Deux noms pour la même opération dans deux écrans du
       même jeu. ⚠ `OBJECTIFS` vit dans gouvernement.js, chargé APRÈS ce
       fichier : l'appel est protégé, et le repli reste l'identifiant capitalisé.
       v3.51 : au milieu d'une phrase, l'objectif prend une minuscule (« un raid éclair »). */
    .replace(/\{obj:([a-z0-9_]+)\}/g, (m, id, pos, s) => {
      const o = (typeof OBJECTIFS !== "undefined") ? OBJECTIFS.find(x => x.id === id) : null;
      const nom = o ? o.nom : _majuscule(id);
      return _enTeteDePhrase(s.slice(0, pos)) ? nom : nom.charAt(0).toLowerCase() + nom.slice(1);
    })
    /* v1.31 — {carte:id} (chutes de débris) : silene, braise, suaire. */
    .replace(/\{carte:([a-z0-9_]+)\}/g, (m, id) => (typeof debrisNomCarte === "function") ? debrisNomCarte(id) : (id.charAt(0).toUpperCase() + id.slice(1)));
}
