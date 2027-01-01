# The NULL — lecteur en ligne (tomes 1 à 4)

Lecteur en ligne du manga **The NULL** (par PhilipNs20).

- Intro : le synopsis s'écrit comme sur un terminal, puis les pixels « effacent » l'écran et la couverture se reconstruit.
- Lecteur : les pages tournent en 3D. On glisse vers le haut ou sur le côté, on fait défiler la molette, ou on touche les bords de la page.
- Zoom : pincer avec deux doigts, toucher deux fois, Ctrl + molette, ou le bouton loupe. Touches + et −.
- Clavier : flèches, Espace, Début et Fin, Échap pour revenir à l'accueil, F pour le plein écran.
- Le site garde en mémoire la dernière page lue. Le lien `/#p34` ouvre directement la page 34.

Site 100 % statique (HTML, CSS, JS), sans dépendance ni étape de construction.
Les pages sont dans `pages/` (`00.webp` = couverture, `01.webp` à `82.webp`, `83.webp` = « À suivre »).

Ajouter un tome ou des pages : déposer les nouvelles images dans `pages/`, puis changer `LAST` dans `js/app.js`.

## Tomes et bibliothèque
- Tome 1 : `pages/00.webp` à `83.webp`. Tome 2 : `pages/t2/00.webp` à `83.webp`. Tome 3 : `pages/t3/00.webp` à `81.webp`. Tome 4 : `pages/t4/00.webp` à `82.webp`. Vignettes : `thumbs/t1.webp`, `thumbs/t2.webp` (planches de 12 colonnes), couverture du tome 3 : `thumbs/t3.webp`.
- Bibliothèque avec recherche (tome, chapitre, « t2 17 ») : bouton « Bibliothèque » ou lien `/#bibliotheque`.
- Liens directs : `/#p15` (tome 1), `/#t2p17` (tome 2, page 17).
- Sens de lecture manga (droite → gauche) par défaut, réglable avec le bouton du lecteur.
- Ajouter un tome : déposer ses images dans `pages/tN/`, sa planche dans `thumbs/`, puis l'ajouter dans `TOMES` dans `js/app.js`.
