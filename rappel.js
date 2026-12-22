// Bloc « Expliquez-moi » : quelques questions, un clic à chaque fois, puis le nom, le téléphone et le village.
// Les demandes partent chez Forminit, qui les transmet par mail. Sans identifiant, le bloc reste caché.
(function () {
  var bloc = document.getElementById('rappel');
  if (!bloc) return;
  var identifiant = bloc.dataset.formulaire;
  var essai = bloc.hasAttribute('data-essai'); // version à essayer : rien n’est envoyé
  if (!identifiant && !essai) return;

  // Une question : { titre, choix }. Un choix : [texte] ou [texte, question suivante], et une image en plus à la première.
  // Quand un choix n’a pas de suite, on passe à « C’est pour qui ? », puis aux coordonnées.
  var NSP = ['Je ne sais pas trop'];
  // resume, facultatif : la réponse précise celle d’avant et la remplace dans « Votre demande ».
  // On y met la phrase à afficher ; sans phrase, c’est le texte de la réponse.
  function q(titre, choix, resume) { return { titre: titre, choix: choix, resume: resume }; }

  var acces = q('Qu’est-ce qui coince ?', [['J’ai oublié mon mot de passe'], ['Je n’ai pas encore de compte'], ['Le code ne m’arrive pas'], NSP],
    { 'Le code ne m’arrive pas': 'Le code pour entrer dans mon compte ne m’arrive pas' });
  var appels = q('Que se passe-t-il pour les appels ?', [['Je n’arrive pas à appeler'], ['On n’arrive pas à me joindre'], ['J’entends mal, ou on m’entend mal'], NSP], {});
  var lenteur = q('À quel moment est-il lent ?', [['Quand je l’allume'], ['Sur internet'], ['Tout le temps'], NSP],
    { 'Quand je l’allume': 'Il est lent quand je l’allume', 'Sur internet': 'Il est lent sur internet', 'Tout le temps': 'Il est lent tout le temps' });
  var panne = q('Que fait-il quand vous l’allumez ?', [['Rien du tout'], ['Il s’allume, puis reste bloqué'], ['Il affiche un message'], NSP],
    { 'Rien du tout': 'Il ne s’allume plus du tout', 'Il affiche un message': 'Il affiche un message quand je l’allume' });
  var internet = q('Sur quels appareils ?', [['Un seul appareil'], ['Tous mes appareils'], NSP],
    { 'Un seul appareil': 'Plus d’internet sur un seul appareil', 'Tous mes appareils': 'Plus d’internet sur tous mes appareils' });

  var portable = q('Qu’est-ce qui se passe ?', [
    ['Des problèmes pour appeler', appels], ['Plus d’internet'], ['Des photos ou des contacts à transférer'],
    ['Il est lent, ou il n’a plus de place'], ['Un nouveau téléphone à installer'], ['Je voudrais mieux m’en servir'], NSP]);
  var fixe = q('Qu’est-ce qui se passe ?', [
    ['Il n’y a plus de tonalité'], ['Des problèmes pour appeler', appels], ['Trop d’appels publicitaires'],
    ['Un nouveau téléphone à installer'], NSP]);
  var tablette = q('Qu’est-ce qui se passe ?', [
    ['Plus d’internet'], ['Elle est lente ou ne marche plus'], ['Des photos à transférer'],
    ['Une nouvelle tablette à installer'], ['Je voudrais mieux m’en servir'], NSP]);
  var ordinateur = q('Qu’est-ce qui se passe ?', [
    ['Il est lent', lenteur], ['Il ne marche plus', panne], ['Plus d’internet', internet],
    ['Des photos ou des documents à transférer'], ['Un nouvel ordinateur à installer'], ['Je voudrais mieux m’en servir'], NSP]);
  var imprimante = q('Qu’est-ce qui se passe ?', [
    ['Elle ne s’allume plus'],
    ['Je n’arrive plus à imprimer', q('Depuis quel appareil ?', [['L’ordinateur'], ['Le téléphone ou la tablette'], ['Aucun des deux ne marche'], NSP],
      { 'L’ordinateur': 'Je n’arrive plus à imprimer depuis l’ordinateur', 'Le téléphone ou la tablette': 'Je n’arrive plus à imprimer depuis le téléphone ou la tablette', 'Aucun des deux ne marche': 'Je n’arrive plus à imprimer, quel que soit l’appareil' })],
    ['Elle imprime mal'], ['Je n’arrive pas à scanner'], ['Une nouvelle imprimante à installer'], NSP]);
  var wifi = q('Qu’est-ce qui se passe ?', [
    ['Plus d’internet du tout', internet], ['Ça coupe, ou c’est lent'], ['Ça ne passe pas dans toute la maison'],
    ['Je ne trouve plus le mot de passe'], ['Une nouvelle box à installer'], NSP]);
  var lesDeux = q('Qu’est-ce qui se passe ?', [
    ['Tout s’est arrêté en même temps'], ['L’imprimante ne trouve plus le Wi-Fi'], ['Un nouvel appareil à installer'], NSP]);

  var impots = q('De quoi avez-vous besoin ?', [
    ['Faire ma déclaration'], ['Entrer dans mon compte', acces], ['Payer en ligne'], ['Comprendre un courrier ou un message'], NSP]);
  var sante = q('De quoi avez-vous besoin ?', [
    ['Remplir un dossier'], ['Entrer dans mon compte', acces], ['Suivre un paiement'], ['Prendre un rendez-vous'],
    ['Comprendre un courrier ou un message'], NSP]);
  var carteGrise = q('C’est pour quoi ?', [
    ['Un véhicule que j’achète'], ['Un véhicule que je vends'], ['Un changement d’adresse'], ['Un dossier déjà commencé, qui bloque'], NSP]);
  var autreDemarche = q('De quoi avez-vous besoin ?', [
    ['Prendre un rendez-vous'], ['Remplir un dossier'], ['Entrer dans mon compte', acces], ['Comprendre un courrier ou un message'], NSP]);

  var J_AI_DONNE = 'J’ai donné des informations ou payé';
  var douteux = q('Comment l’avez-vous reçu ?', ['Par mail', 'Par SMS', 'Par téléphone', 'Sur Facebook ou WhatsApp'].map(function (t) {
    return [t, q('Et ensuite ?', [['Je n’ai rien fait'], ['J’ai cliqué ou répondu'], [J_AI_DONNE], NSP])];
  }), { 'Par mail': 'Un mail qui me semble douteux', 'Par SMS': 'Un SMS qui me semble douteux', 'Par téléphone': 'Un appel qui me semble douteux', 'Sur Facebook ou WhatsApp': 'Un message douteux sur Facebook ou WhatsApp' });

  var debut = q('Qu’est-ce qui vous bloque ?', [
    ['Téléphone ou tablette', q('Quel appareil ?', [['Un téléphone portable', portable], ['Un téléphone fixe', fixe], ['Une tablette', tablette]],
      { 'Un téléphone portable': 'Téléphone portable', 'Un téléphone fixe': 'Téléphone fixe', 'Une tablette': 'Tablette' }), 'ic_tablette'],
    ['Ordinateur', q('Quel ordinateur ?', [['Un ordinateur fixe', ordinateur], ['Un ordinateur portable', ordinateur]],
      { 'Un ordinateur fixe': 'Ordinateur fixe', 'Un ordinateur portable': 'Ordinateur portable' }), 'ic_ordinateur'],
    ['Imprimante ou Wi-Fi', q('Qu’est-ce qui pose souci ?', [['L’imprimante', imprimante], ['Le Wi-Fi ou internet', wifi], ['Les deux', lesDeux]],
      { 'L’imprimante': 'Imprimante', 'Le Wi-Fi ou internet': 'Wi-Fi ou internet', 'Les deux': 'Imprimante et Wi-Fi' }), 'ic_imprimante'],
    ['Démarches en ligne', q('Pour quelle démarche ?', [['Les impôts', impots], ['La santé, la retraite ou la CAF', sante], ['La carte grise', carteGrise], ['Une autre démarche', autreDemarche]],
      { 'Les impôts': 'Impôts', 'La santé, la retraite ou la CAF': 'Santé, retraite ou CAF', 'La carte grise': 'Carte grise', 'Une autre démarche': 'Démarche en ligne' }), 'ic_papiers'],
    ['Autre chose', q('De quoi s’agit-il ?', [
      ['Un message qui me semble douteux', douteux],
      ['Appeler mes proches en vidéo', q('Avec quel appareil ?', [['Un téléphone'], ['Une tablette'], ['Un ordinateur'], NSP],
        { 'Un téléphone': 'Appeler mes proches en vidéo avec un téléphone', 'Une tablette': 'Appeler mes proches en vidéo avec une tablette', 'Un ordinateur': 'Appeler mes proches en vidéo avec un ordinateur' })],
      ['Un conseil avant d’acheter', q('Pour acheter quoi ?', [['Un téléphone'], ['Une tablette'], ['Un ordinateur'], ['Une imprimante'], NSP],
        { 'Un téléphone': 'Un conseil avant d’acheter un téléphone', 'Une tablette': 'Un conseil avant d’acheter une tablette', 'Un ordinateur': 'Un conseil avant d’acheter un ordinateur', 'Une imprimante': 'Un conseil avant d’acheter une imprimante' })],
      ['Je vous expliquerai au téléphone']], {}), 'ic_autre']
  ]);
  var pourQui = q('C’est pour qui ?', [['Pour moi'], ['Pour un parent ou un proche']]);

  // Le chemin suivi : une question et la réponse choisie, dans l’ordre.
  var chemin = [], actuelle = debut;

  var question = bloc.querySelector('.question'), form = bloc.querySelector('form'), merci = bloc.querySelector('.merci');
  var erreur = form.querySelector('.erreur'), envoyer = form.querySelector('[type=submit]');

  function compter(nom, donnees) {
    if (essai || !window.umami) return;
    try { window.umami.track(nom, donnees); } catch (err) {}
  }
  function element(balise, classe, texte) {
    var e = document.createElement(balise);
    if (classe) e.className = classe;
    if (texte) e.textContent = texte;
    return e;
  }
  function boutonRetour() {
    var b = element('button', 'retour-etape', 'Revenir à la question d’avant');
    b.type = 'button';
    b.addEventListener('click', function () { actuelle = chemin.pop().question; afficher(true); });
    return b;
  }
  function pour() { return chemin[chemin.length - 1].reponse; }
  function probleme() { return chemin.slice(0, -1).map(function (c) { return c.reponse; }); }
  // « Votre demande » : sans répéter une réponse quand la suivante la précise.
  function resume() {
    var lignes = [];
    chemin.slice(0, -1).forEach(function (c) {
      var precise = c.question.resume;
      // « Téléphone portable » puis « Un nouveau téléphone à installer » : une seule ligne suffit.
      var nouveau = c.reponse.match(/^(Un nouveau|Un nouvel|Une nouvelle) (téléphone|tablette|ordinateur|imprimante) à installer$/);
      if (nouveau) lignes = [nouveau[1] + ' ' + lignes[0].toLowerCase() + ' à installer'];
      else if (!precise) lignes.push(c.reponse);
      else if (c.reponse !== NSP[0]) lignes[lignes.length - 1] = precise[c.reponse] || c.reponse;
    });
    return lignes;
  }
  // deplacer : met le curseur sur le nouveau titre, pour les lecteurs d’écran et le clavier.
  function afficher(deplacer) {
    var titre;
    question.hidden = !actuelle;
    form.hidden = !!actuelle;
    if (!actuelle) {
      var proche = pour() !== 'Pour moi';
      var lignes = form.querySelector('.resume ul');
      lignes.textContent = '';
      resume().forEach(function (t) { lignes.appendChild(element('li', '', t)); });
      form.querySelector('.urgence').hidden = probleme().indexOf(J_AI_DONNE) < 0;
      form.querySelector('.nom-village').textContent = proche ? 'Le village de votre proche' : 'Votre village';
      form.querySelector('.aide-telephone').textContent = proche ? 'Le vôtre : on en parle d’abord ensemble.' : 'Seulement pour vous rappeler.';
      titre = form.querySelector('h3');
    } else {
      question.textContent = '';
      question.appendChild(element('p', 'etiquette', 'Question ' + (chemin.length + 1)));
      titre = element('h3', '', actuelle.titre);
      titre.tabIndex = -1;
      question.appendChild(titre);
      var liste = element('div', 'choix');
      actuelle.choix.forEach(function (c) {
        var b = element('button', 'bouton secondaire');
        b.type = 'button';
        if (c[2]) { var i = element('img'); i.src = 'img/' + c[2] + '.svg'; i.alt = ''; b.appendChild(i); }
        b.appendChild(document.createTextNode(c[0]));
        b.addEventListener('click', function () {
          var derniere = actuelle === pourQui;
          chemin.push({ question: actuelle, reponse: c[0] });
          actuelle = derniere ? null : c[1] || pourQui;
          compter('Rappel : question', { question: derniere ? 'pour qui' : String(chemin.length) });
          afficher(true);
        });
        liste.appendChild(b);
      });
      question.appendChild(liste);
      if (chemin.length) question.appendChild(boutonRetour());
    }
    if (deplacer) titre.focus({ preventScroll: true });
    if (deplacer && bloc.querySelector('.carte').getBoundingClientRect().top < 90) bloc.querySelector('.carte').scrollIntoView();
  }

  // Espaces, points, tirets, +33 : tout est accepté. Un numéro français a 10 chiffres, ni plus ni moins.
  function numeroValable(texte) {
    var chiffres = texte.replace(/\D/g, '');
    var international = /^\s*(\+|00)/.test(texte);
    if (international) chiffres = chiffres.replace(/^00/, '');
    if (international && !/^33/.test(chiffres)) return chiffres.length >= 8 && chiffres.length <= 15;
    if (international) chiffres = '0' + chiffres.slice(2).replace(/^0/, '');
    return /^0[1-9]\d{8}$/.test(chiffres);
  }

  function signaler(message, champ) {
    erreur.textContent = message;
    erreur.hidden = false;
    if (champ) { champ.setAttribute('aria-invalid', 'true'); champ.focus(); }
  }
  function reussi() {
    form.hidden = true;
    merci.hidden = false;
    merci.querySelector('h3').focus();
    form.reset();
  }

  form.insertBefore(boutonRetour(), form.querySelector('.fin'));
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    erreur.hidden = true;
    var champs = form.elements;
    ['nom', 'telephone', 'village'].forEach(function (n) { champs[n].removeAttribute('aria-invalid'); });
    if (!champs.nom.value.trim()) return signaler('Il manque votre nom.', champs.nom);
    if (!numeroValable(champs.telephone.value)) return signaler('Vérifiez le numéro, s’il vous plaît. Il faut 10 chiffres, par exemple 06 12 34 56 78.', champs.telephone);
    if (!champs.village.value.trim()) return signaler('Il manque le village.', champs.village);
    if (essai) return reussi();

    var envoi = new FormData();
    envoi.append('fi-text-nom', champs.nom.value.trim());
    envoi.append('fi-text-telephone', champs.telephone.value.trim());
    envoi.append('fi-text-village', champs.village.value.trim());
    envoi.append('fi-text-probleme', probleme().join(' > '));
    envoi.append('fi-text-pour', pour());
    envoyer.disabled = true;
    envoyer.textContent = 'Envoi en cours…';
    fetch('https://forminit.com/f/' + identifiant, { method: 'POST', body: envoi, headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.success) throw new Error(); }); })
      .then(function () { compter('Rappel : demande envoyée'); reussi(); })
      .catch(function () { signaler('La demande n’est pas partie. Appelez-moi au 06 33 72 63 26, ou réessayez dans un instant.'); })
      .then(function () { envoyer.disabled = false; envoyer.textContent = 'J’envoie ma demande'; });
  });

  bloc.hidden = false;
  document.querySelectorAll('[data-rappel]').forEach(function (e) { e.hidden = false; });
  document.querySelectorAll('[data-sans-rappel]').forEach(function (e) { e.hidden = true; });
  afficher(false);
})();
