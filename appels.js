// Compte les clics sur « Appeler » et sur le numéro, dans Umami (événement « Appeler »).
// L’appel ne passe jamais par ce fichier : si le comptage échoue, le téléphone s’ouvre quand même.
document.addEventListener('click', function (e) {
  var lien = e.target.closest && e.target.closest('a[href^="tel:"]');
  if (!lien || !window.umami) return;
  var endroit = lien.closest('header') ? 'en-tête' : lien.closest('footer') ? 'pied de page' : 'accueil';
  try { window.umami.track('Appeler', { endroit: endroit }); } catch (err) {}
});
