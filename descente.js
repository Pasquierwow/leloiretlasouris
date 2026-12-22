// Descente en douceur vers une partie de l’accueil.
// 1. Liens courts (/prix, /services, /qui, /villages, /demande) : ils ouvrent « /#vers-prix », etc.
//    On montre d’abord le haut de la page, puis on descend jusqu’à la bonne partie.
// 2. Boutons de la page qui mènent plus bas, comme « J’explique mon problème ».
(function () {
  var ATTENTE = 1200;
  var GESTES = ['wheel', 'touchstart', 'keydown', 'mousedown'];
  var calme = matchMedia('(prefers-reduced-motion: reduce)');

  function descendre(partie, attente, fini) {
    var arret = false;
    // La personne touche l’écran, la molette ou le clavier : on lui laisse la main.
    function stop() { arret = true; GESTES.forEach(function (g) { removeEventListener(g, stop); }); }
    GESTES.forEach(function (g) { addEventListener(g, stop, { passive: true }); });

    function arrivee() {
      var marge = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      return Math.min(partie.getBoundingClientRect().top + scrollY - marge, document.documentElement.scrollHeight - innerHeight);
    }
    setTimeout(function () {
      if (arret) return;
      var depart = scrollY, debut = performance.now();
      var duree = Math.min(2000, 900 + Math.abs(arrivee() - depart) * 0.3);
      (function pas(maintenant) {
        if (arret) return;
        var t = Math.min(1, Math.max(0, (maintenant - debut) / duree));
        var doux = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        scrollTo(0, depart + (arrivee() - depart) * doux);
        if (t < 1) requestAnimationFrame(pas); else { stop(); fini(); }
      })(debut);
    }, attente);
  }

  var nom = (location.hash.match(/^#vers-([a-z]+)$/) || [])[1];
  var partie = nom && document.getElementById(nom);
  if (partie && !partie.hidden) {
    // L’adresse devient « /#prix » à l’arrivée : si on la copie ou si on recharge, elle marche normalement.
    var fini = function () { location.replace('#' + nom); };
    var partir = function () { if (calme.matches) fini(); else descendre(partie, ATTENTE, fini); };
    if (document.readyState === 'complete') partir(); else addEventListener('load', partir);
  }

  document.addEventListener('click', function (e) {
    var lien = e.target.closest && e.target.closest('main a[href^="#"]');
    var but = lien && document.getElementById(lien.hash.slice(1));
    if (!but || calme.matches || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    descendre(but, 0, function () { location.hash = lien.hash; });
  });
})();
