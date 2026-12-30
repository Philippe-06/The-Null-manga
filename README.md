# The NULL — Tome 1 : Déconnecté

Lecteur en ligne du manga **The NULL** (par PhilipNs20).

- Intro : le synopsis s'écrit comme sur un terminal, puis les pixels « effacent » l'écran et la couverture se reconstruit.
- Lecteur : les pages tournent en 3D. On glisse vers le haut ou sur le côté, on fait défiler la molette, ou on touche les bords de la page.
- Zoom : pincer avec deux doigts, toucher deux fois, Ctrl + molette, ou le bouton loupe. Touches + et −.
- Clavier : flèches, Espace, Début et Fin, Échap pour revenir à l'accueil, F pour le plein écran.
- Le site garde en mémoire la dernière page lue. Le lien `/#p34` ouvre directement la page 34.

Site 100 % statique (HTML, CSS, JS), sans dépendance ni étape de construction.
Les pages sont dans `pages/` (`00.webp` = couverture, `01.webp` à `82.webp`, `83.webp` = « À suivre »).

Ajouter un tome ou des pages : déposer les nouvelles images dans `pages/`, puis changer `LAST` dans `js/app.js`.
