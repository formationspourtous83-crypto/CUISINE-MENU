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

Chaque repas peut être changé d'un geste (bouton ⇄) : l'application ne propose alors **que des recettes nouvelles et de saison**, jamais déjà proposées, et la liste de courses se recalcule toute seule.

## Catalogue de recettes
- **569 recettes familiales** : 55 recettes écrites une à une, et plus de 500 recettes de saison assemblées à partir de modèles éprouvés (curry doux, sauté, gratin, velouté, frittata, poisson au four, plaque au four, quiche, mijoté, parmentier, lasagnes, rôti, couscous, salades, wraps, bowls…) et des légumes du mois.
- **Nouveautés à chaque menu** : un historique mémorise les plats déjà proposés ou écartés ; ils ne reviennent pas tant qu'il reste des nouveautés de saison (simulation : aucun plat répété pendant au moins 4 mois de menus successifs).
- **Versions Cookeo et air fryer** pour plus de 200 recettes, affichées automatiquement si vous avez l'appareil. Les temps sont indicatifs : vérifiez la notice de votre modèle.

## Utiliser l'application
- **Ordinateur** : ouvrir `index.html` via le site publié (GitHub Pages), puis cliquer sur l'icône « Installer » dans la barre d'adresse de Chrome ou Edge.
- **Android** : ouvrir le site dans Chrome, menu ⋮, puis « Ajouter à l'écran d'accueil ».

Les données restent sur l'appareil (stockage local du navigateur) ; rien n'est envoyé sur Internet.

## Organisation des fichiers
- `index.html` : la page de l'application
- `css/style.css` : l'apparence
- `js/data.js` : les 55 recettes écrites à la main, les ingrédients, le matériel et les allergies
- `js/catalog.js` : le catalogue de recettes de saison (modèles × légumes du mois), avec versions Cookeo et air fryer
- `js/planner.js` : les règles des menus, les portions et la liste de courses
- `js/docx.js` : la création des fichiers Word
- `js/app.js` : les écrans
- `manifest.webmanifest`, `sw.js`, `icons/` : installation et fonctionnement hors connexion

## Chercher une recette (onglet 🔎)

- **Plats** : tapez 1 à 3 ingrédients (ex. poulet, courgette, riz), choisissez le temps disponible (15 min, 30 min, 45 min, 1 h). L'application affiche d'abord les recettes qui contiennent tous vos ingrédients, puis celles qui en contiennent une partie. Les recettes respectent vos allergies et votre matériel.
- Ouvrez une recette, réglez le nombre de portions, puis **📅 Mettre au menu** pour remplacer un repas de votre choix (la liste de courses est recalculée).

## 60 desserts à l'air fryer

- Dans l'onglet 🔎, choisissez **🍰 Desserts air fryer** : 7 catégories (fruits rôtis, crumbles, muffins, gâteaux, biscuits, feuilletés, gourmandises).
- Sans ingrédient saisi, l'application vous propose des idées ; avec « pomme », « chocolat »…, elle filtre.
- Chaque dessert indique aussi la version au four (repère : +20 °C et +25 % de temps). Les temps sont indicatifs : chaque air fryer chauffe différemment, surveillez la première fois.
- **🛒 Ajouter aux courses 1 ou 2** : les ingrédients du dessert s'ajoutent à la liste de courses, et la recette apparaît dans l'onglet Recettes et dans l'export Word.

## Nouveautés : cuisiner en famille, imprimer, Thermomix

- **Carte « Aujourd'hui »** en haut du menu, et un encadré « Comment ça marche ? » pour démarrer.
- **👩‍🍳 Cuisiner pas à pas** : une étape à la fois, en grand, écran allumé, minuteur et lecture à voix haute.
- **Difficulté et enfants** : sous les ingrédients, chaque recette indique sa difficulté et ce que chaque enfant peut faire selon son âge.
- **❤️ On adore / 👎 Pas pour nous** : les préférées peuvent revenir, les autres ne reviennent plus.
- **Imprimer ou Word** : chaque recette seule, le menu (sur 1 page), les courses 1 ou 2, toutes les recettes, ou tout.
- **Mes menus précédents** : les 6 derniers menus, à revoir ou à imprimer.
- **Courses** : ajoutez vos articles (café, lessive…) et envoyez la liste par SMS ou WhatsApp.
- **Thermomix** : versions Thermomix des curry, veloutés, mijotés et gratins. Filtre « Avec mon appareil » dans Chercher et Changer.
- **↶ Annuler** après chaque changement de menu, **taille du texte** réglable, **sauvegarde/restauration** de vos données.

L'audit d'ergonomie complet est dans [docs/AUDIT-ERGONOMIE.md](docs/AUDIT-ERGONOMIE.md).

## Vos recettes de famille (PDF)

1. Onglet **📖 Recettes**, puis **📄 Envoyer un PDF**. Un PDF peut contenir plusieurs recettes. Vous pouvez aussi **coller le texte** d'une recette.
2. Le PDF est lu **sur votre appareil**, sans envoi sur Internet. Le lecteur utilisé est pdf.js de Mozilla, sous licence Apache 2.0, dans `lib/pdfjs`.
3. Pour chaque recette, l'application indique :
   - si c'est un **dessert** et s'il est **idéal à faire avec les enfants** ;
   - sa difficulté, les tâches de chaque enfant selon son âge, et la compatibilité avec vos allergies.
4. Elle propose ensuite des **améliorations à cocher** :
   - étapes découpées ;
   - version air fryer calculée à partir du four ;
   - salade ou pain ajoutés si le plat n'a pas de légume ou de féculent ;
   - sucre réduit de 20 % (facultatif) ;
   - astuce « avec les enfants ».
5. **✅ Ajouter à mon catalogue** : la recette apparaît dans la recherche, peut entrer dans les menus, et s'imprime comme les autres.

Limite : un PDF scanné (une photo de page) ne contient pas de texte lisible. Utilisez alors « Coller le texte ».

## Stock et liste de courses

- Imprimez la liste : les colonnes **Besoin**, **En stock** et **À acheter** sont prêtes à remplir à la main.
- Ou touchez **📦 Saisir mon stock** et tapez ce que vous avez (ex. `500`, `1,2 kg`, `20 cl`). La colonne **À acheter** (= Besoin − En stock) se calcule toute seule.
- Le stock saisi apparaît dans l'impression et dans le fichier Word. Les produits déjà en stock sont retirés de la liste envoyée par SMS.
