# Le Loir et la Souris

Site de leloiretlasouris.fr : aide informatique à domicile autour de Vaas (Sarthe).

Site statique, sans base de données, publié par GitHub Pages.
Le bloc « Expliquez-moi » (`rappel.js`) envoie les demandes à Forminit. Il reste caché tant que `data-formulaire` est vide dans `index.html`.
Adresses courtes pour connaître la provenance des visites : `/fb` (Facebook), `/flyer`, `/carte` (carte de visite).
Adresse courte à envoyer aux clients : `/prix`, qui ouvre l’accueil sur « Le prix ».
Les clics sur le numéro sont comptés par `appels.js` (événement « Appeler » dans Umami).
Le dessin de référence (couleurs, textes, tailles) est dans le fichier Figma de la marque.
Quand `style.css`, `appels.js` ou `rappel.js` change, changer aussi le `?v=` derrière leur nom dans les trois pages : sinon, un navigateur peut garder l’ancien fichier et mal afficher la page.
