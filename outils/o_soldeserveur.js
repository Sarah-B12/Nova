// Scénario v3.79 (o_banc.js .. soldeserveur) : un solde renvoyé par le serveur n'est pas renvoyé une 2e fois par pousserCredits.
// Attendu (v3.79) : aucun appel à crediter après l'achat aux réserves (−50) ni après un gain de choix de quête (+120).
// Sur la v3.78 : crediter(−50) (débité deux fois) puis crediter(120) (refusé, « crediter_refuse » dans les logs).
(async function(){
  await new Promise(x => setTimeout(x, 1500));
  const appels = []; let serveur = 1000;
  window.SERVEUR_DISPO = true; etat.inscrit = true;
  sessionActuelle = async () => ({ user:{ id:"moi" } });
  sauverMaintenant = async () => {};
  sb.rpc = async (nom, args) => {
    if(nom === "crediter"){ appels.push(nom + "(" + args.delta + ")"); if(args.delta < 0) serveur += args.delta; return { data: serveur, error: null }; }
    if(nom === "reserves_acheter"){ serveur -= 50; return { data:{ ok:true, credits: serveur }, error:null }; }
    if(nom === "quete_choix_gain"){ serveur += 120; return { data:{ ok:true, credits: serveur, gains:{ credits:120 } }, error:null }; }
    return { data:null, error:null };
  };
  _creditsServeur = 1000; etat.credits = 1000;
  try{ await acheterReserve("ration", null); }catch(e){}
  await pousserCredits();
  const reserve = { appels: appels.slice(), serveur, local: etat.credits };
  appels.length = 0; etat.choixAttente = {};
  try{ await _gainChoixQ("q1", 0); }catch(e){}
  await pousserCredits();
  const quete = { appels: appels.slice(), serveur, local: etat.credits };
  return { reserve, quete };
})()
