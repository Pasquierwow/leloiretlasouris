// Bloc « Je vous rappelle ? » : trois questions en un clic, puis le nom, le téléphone et le village.
// Les demandes partent chez Forminit, qui les transmet par mail. Sans identifiant, le bloc reste caché.
(function () {
  var bloc = document.getElementById('rappel');
  if (!bloc) return;
  var identifiant = bloc.dataset.formulaire;
  var essai = bloc.hasAttribute('data-essai'); // version à essayer : rien n’est envoyé
  if (!identifiant && !essai) return;

  var questions = {
    sujet: {
      titre: 'Qu’est-ce qui vous bloque ?',
      choix: [
        ['Téléphone ou tablette', 'ic_tablette'], ['Ordinateur', 'ic_ordinateur'],
        ['Imprimante ou Wi-Fi', 'ic_imprimante'], ['Démarches en ligne', 'ic_papiers'], ['Autre chose']
      ]
    },
    detail: {
      'Téléphone ou tablette': ['Quel appareil ?', ['Un téléphone portable', 'Un téléphone fixe', 'Une tablette']],
      'Ordinateur': ['Qu’est-ce qui se passe ?', ['Il est lent ou ne marche plus', 'J’en ai un nouveau à installer', 'Je voudrais mieux m’en servir']],
      'Imprimante ou Wi-Fi': ['Qu’est-ce qui ne marche pas ?', ['L’imprimante', 'Le Wi-Fi ou internet', 'Les deux']],
      'Démarches en ligne': ['Pour quelle démarche ?', ['Les impôts', 'La santé, la retraite ou la CAF', 'La carte grise', 'Une autre démarche']],
      'Autre chose': ['De quoi s’agit-il ?', ['Un message qui me semble douteux', 'Appeler mes proches en vidéo', 'Un conseil avant d’acheter', 'Je vous expliquerai au téléphone']]
    },
    pour: { titre: 'C’est pour qui ?', choix: [['Pour moi'], ['Pour un parent ou un proche']] }
  };
  var ordre = ['sujet', 'detail', 'pour'];
  var reponses = {}, etape = 0;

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
    b.addEventListener('click', function () { etape--; afficher(true); });
    return b;
  }
  // deplacer : met le curseur sur le nouveau titre, pour les lecteurs d’écran et le clavier.
  function afficher(deplacer) {
    var fini = etape === ordre.length, titre;
    question.hidden = fini;
    form.hidden = !fini;
    if (fini) {
      var proche = reponses.pour !== 'Pour moi';
      form.querySelector('.resume').textContent = reponses.sujet + ' : ' + reponses.detail.charAt(0).toLowerCase() + reponses.detail.slice(1);
      form.querySelector('.nom-village').textContent = proche ? 'Le village de votre proche' : 'Votre village';
      form.querySelector('.aide-telephone').textContent = proche ? 'Le vôtre : on en parle d’abord ensemble.' : 'Seulement pour vous rappeler.';
      titre = form.querySelector('h3');
    } else {
      var cle = ordre[etape];
      var q = cle === 'detail'
        ? { titre: questions.detail[reponses.sujet][0], choix: questions.detail[reponses.sujet][1].map(function (t) { return [t]; }) }
        : questions[cle];
      question.textContent = '';
      question.appendChild(element('p', 'etiquette', 'Question ' + (etape + 1) + ' sur ' + ordre.length));
      titre = element('h3', '', q.titre);
      titre.tabIndex = -1;
      question.appendChild(titre);
      var liste = element('div', 'choix');
      q.choix.forEach(function (c) {
        var b = element('button', 'bouton secondaire');
        b.type = 'button';
        if (c[1]) { var i = element('img'); i.src = 'img/' + c[1] + '.svg'; i.alt = ''; b.appendChild(i); }
        b.appendChild(document.createTextNode(c[0]));
        b.addEventListener('click', function () {
          reponses[cle] = c[0];
          etape++;
          compter('Rappel : question', { question: etape });
          afficher(true);
        });
        liste.appendChild(b);
      });
      question.appendChild(liste);
      if (etape) question.appendChild(boutonRetour());
    }
    if (deplacer) titre.focus({ preventScroll: true });
    if (deplacer && bloc.querySelector('.carte').getBoundingClientRect().top < 90) bloc.querySelector('.carte').scrollIntoView();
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
    // Espaces, points, tirets, +33 : tout est accepté, on compte seulement les chiffres.
    if (champs.telephone.value.replace(/\D/g, '').length < 10) return signaler('Le numéro semble incomplet. Il faut 10 chiffres, par exemple 06 12 34 56 78.', champs.telephone);
    if (!champs.village.value.trim()) return signaler('Il manque le village.', champs.village);
    if (essai) return reussi();

    var envoi = new FormData();
    envoi.append('fi-text-nom', champs.nom.value.trim());
    envoi.append('fi-text-telephone', champs.telephone.value.trim());
    envoi.append('fi-text-village', champs.village.value.trim());
    ordre.forEach(function (c) { envoi.append('fi-text-' + c, reponses[c]); });
    envoyer.disabled = true;
    envoyer.textContent = 'Envoi en cours…';
    fetch('https://forminit.com/f/' + identifiant, { method: 'POST', body: envoi, headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.success) throw new Error(); }); })
      .then(function () { compter('Rappel : demande envoyée'); reussi(); })
      .catch(function () { signaler('La demande n’est pas partie. Appelez-moi au 06 33 72 63 26, ou réessayez dans un instant.'); })
      .then(function () { envoyer.disabled = false; envoyer.textContent = 'Rappelez-moi'; });
  });

  bloc.hidden = false;
  document.querySelectorAll('[data-rappel]').forEach(function (e) { e.hidden = false; });
  document.querySelectorAll('[data-sans-rappel]').forEach(function (e) { e.hidden = true; });
  afficher(false);
})();
