# LES RECETTES DANS NOTRE FAMILLE

Application de menus familiaux, utilisable sur ordinateur et sur Android (installable comme une application, fonctionne hors connexion).

## Ce que fait l'application
1. **Une seule fois** : vous indiquez votre foyer (adultes, enfants et âges, personnes présentes le midi en semaine), votre matériel de cuisine et vos allergies.
2. Elle prépare un **menu de 15 jours, midi et soir** :
   - le soir : recettes rapides (20 minutes de préparation au plus) ;
   - le midi : restes du dîner de la veille (mardi et jeudi) ou plat prêt en 15 minutes ;
   - le dimanche midi : un plat plus élaboré ;
   - le dimanche soir : restes du vendredi soir, du samedi soir et du dimanche midi ;
   - chaque plat associe des légumes et un féculent ; viande tous les 3 ou 4 jours ; poisson environ 2 fois par semaine ;
   - des recettes pensées pour plaire à des enfants.
3. **Les recettes pas à pas**, avec les quantités recalculées pour le nombre de portions (restes compris).
4. **La liste de courses**, classée par rayon, en 2 courses (jours 1 à 7, puis 8 à 15), avec cases à cocher.
5. **Export Word (.docx)** et **impression** du menu, des recettes et des listes de courses.

Chaque repas peut être changé d'un geste (bouton ⇄) : la liste de courses se recalcule toute seule.

## Utiliser l'application
- **Ordinateur** : ouvrir `index.html` via le site publié (GitHub Pages), puis cliquer sur l'icône « Installer » dans la barre d'adresse de Chrome ou Edge.
- **Android** : ouvrir le site dans Chrome, menu ⋮, puis « Ajouter à l'écran d'accueil ».

Les données restent sur l'appareil (stockage local du navigateur) ; rien n'est envoyé sur Internet.

## Organisation des fichiers
- `index.html` : la page de l'application
- `css/style.css` : l'apparence
- `js/data.js` : les recettes (55), les ingrédients, le matériel et les allergies — c'est ici qu'on ajoute des recettes
- `js/planner.js` : les règles des menus, les portions et la liste de courses
- `js/docx.js` : la création des fichiers Word
- `js/app.js` : les écrans
- `manifest.webmanifest`, `sw.js`, `icons/` : installation et fonctionnement hors connexion
