# Audit d'ergonomie — vu par un utilisateur débutant

**Application :** LES RECETTES DANS NOTRE FAMILLE
**Méthode :** parcours complet de l'application sur un téléphone Android simulé (Pixel 7) et sur ordinateur, dans la peau d'un parent qui n'a jamais utilisé d'application de recettes. Chaque écran a été testé, puis les impressions et les fichiers Word ont été vérifiés.
**Limite :** c'est un audit d'expert, pas un test avec de vraies familles. Rien ne remplace 3 ou 4 parents observés pendant 15 minutes.

---

## 1. Ce qui fonctionne bien dès le départ

- **Une seule configuration**, en 4 écrans courts, avec des boutons à toucher plutôt que du texte à taper.
- **Le menu est prêt immédiatement**, sans rien choisir.
- **La liste de courses est rangée par rayon**, avec les quantités pour la famille et les restes déjà comptés.
- **Tout fonctionne sans connexion** une fois l'application installée.

---

## 2. Les problèmes rencontrés en débutant, et ce qui a été corrigé

| # | Moment | Ce qui bloque un débutant | Gravité | Statut |
|---|---|---|---|---|
| 1 | Ouverture de l'appli | « Qu'est-ce qu'on mange ce soir ? » oblige à faire défiler 15 jours | Forte | ✅ **Carte « Aujourd'hui »** en haut : midi, soir, bouton « Cuisiner », rappel du repas du lendemain et des courses n° 2 |
| 2 | Premier menu | Aucune explication sur l'usage | Moyenne | ✅ **Encadré « Comment ça marche ? »** en 5 points, refermable et consultable à nouveau dans « Mon foyer » |
| 3 | Changer un plat | Le symbole ⇄ seul n'est pas compris | Moyenne | ✅ Bouton **« ⇄ Changer »** avec un libellé |
| 4 | Après un changement | Une erreur ne peut pas être annulée | Forte | ✅ Bouton **« ↶ Annuler »** pendant 7 secondes après chaque modification du menu |
| 5 | En cuisinant | Texte petit, écran qui se met en veille, mains sales, pas de minuteur | Forte | ✅ **Mode « Cuisiner pas à pas »** : une étape à la fois, en grand, écran maintenu allumé, minuteur détecté dans l'étape (« 20 min » donne un bouton minuteur avec sonnerie et vibration), lecture à voix haute |
| 6 | Choisir une recette | On ne sait pas si c'est difficile, ni si les enfants peuvent aider | Forte | ✅ Après les ingrédients : **difficulté** (●○○ à ●●●) et **ce que chaque enfant peut faire selon son âge**, plus ce que l'adulte garde pour lui (four, poêle, eau bouillante, mixeur…) |
| 7 | Les goûts de la famille | Un plat que les enfants refusent peut revenir | Forte | ✅ **« ❤️ On adore »** : le plat peut revenir 4 semaines plus tard. **« 👎 Pas pour nous »** : il ne revient plus jamais (réversible dans « Mon foyer ») |
| 8 | Imprimer | On ne peut pas imprimer **une seule** recette | Forte | ✅ Boutons **🖨️ Imprimer** et **📄 Word** sur chaque recette (menu, recherche, desserts, favoris) |
| 9 | Imprimer le menu | Le menu sortait sur 2 pages | Moyenne | ✅ **Le menu tient sur 1 page A4**, à l'impression comme en Word. Vérifié sur 8 menus pour l'impression et sur 5 menus pour Word (avec LibreOffice) |
| 10 | Imprimer les recettes | Les desserts ajoutés n'étaient pas imprimés | Moyenne | ✅ Corrigé |
| 11 | Retrouver un ancien menu | Créer un nouveau menu effaçait l'ancien | Moyenne | ✅ **« Mes menus précédents »** : les 6 derniers menus, à voir, imprimer ou télécharger en Word |
| 12 | Liste de courses | Impossible d'ajouter café, lessive ou goûters | Forte | ✅ **« Mes ajouts »** : saisie libre, plusieurs articles séparés par des virgules |
| 13 | Partage de la liste | Le conjoint qui fait les courses n'a pas la liste | Forte | ✅ **« 📤 Envoyer la liste »** par SMS, WhatsApp ou e-mail. Seuls les produits non cochés sont envoyés |
| 14 | Sur téléphone | Les noms longs faisaient déborder l'écran (le bouton de fermeture devenait invisible) | Forte | ✅ Corrigé : tout s'adapte maintenant à la largeur de l'écran |
| 15 | Fiabilité | Nettoyer le navigateur ou changer de téléphone efface tout | Forte | ✅ **Sauvegarde / restauration** par fichier dans « Mon foyer » |
| 16 | Lisibilité | Texte trop petit pour certains | Moyenne | ✅ **Taille du texte** : normale, grande ou très grande |
| 17 | Appareils | Pas de Thermomix | Moyenne | ✅ **Thermomix** ajouté au matériel. Versions Thermomix pour les curry, veloutés, mijotés et gratins (béchamel au robot). Filtre **« Avec mon appareil »** dans la recherche et dans « Changer » |

---

## 3. Ce qui manque encore (recommandations classées)

Les priorités tiennent compte du bénéfice pour une famille et de l'effort de développement. Les efforts sont des estimations, pas des chiffrages.

### Priorité 1 — fort bénéfice, faisable sans serveur

1. ✅ *Réalisé (import PDF ou texte collé).* **Ajouter ses propres recettes de famille.** C'est cohérent avec le nom de l'application. Il faut un formulaire simple (nom, ingrédients, étapes, photo prise avec le téléphone), et la recette entre dans les menus. *Effort : moyen.*
2. ✅ *Réalisé (colonnes Besoin / En stock / À acheter).* **Placard / « j'ai déjà ».** Mémoriser les produits toujours présents (épices, huile, farine) pour qu'ils sortent de la liste. *Effort : faible à moyen.*
3. **Plus de versions Thermomix et Cookeo** : purées, risottos, desserts, compotes. *Effort : moyen (rédaction des recettes).*
4. **Mode « batch cooking » du dimanche** : préparer en 2 heures une partie des repas de la semaine. *Effort : moyen.*

### Priorité 2 — utile, mais demande des données ou un service extérieur

5. **Partager le menu entre les téléphones du foyer** (synchronisation). Il faut un serveur et des comptes, avec des questions de confidentialité et d'hébergement. *Effort : élevé.*
6. **Estimation du budget des courses.** Il faut une source de prix fiable et à jour : donnée aujourd'hui inconnue. *Effort : élevé.*
7. **Valeurs nutritionnelles détaillées** à partir de la table officielle Ciqual (ANSES). *Effort : moyen à élevé.*
8. **Rappels** (« sortez le poisson du congélateur », « courses n° 2 demain »). Les notifications d'une application web restent limitées sans serveur. *Effort : moyen.*
9. **Envoi vers un drive** (Leclerc, Carrefour…). Il n'existe pas d'accès public simple : le partage de la liste par message reste la solution réaliste. *Effort : élevé, et non garanti.*

### Priorité 3 — confort

10. Mode sombre ; photos des plats ; recherche vocale (« poulet, courgette ») ; mode « invités » (+2 personnes sur un repas).

---

## 4. Prochaine étape recommandée

Faites tester l'application à **3 familles pendant une semaine**, avec 3 questions :
1. Qu'avez-vous cherché sans le trouver ?
2. À quel moment avez-vous hésité ?
3. Quelle fonction avez-vous utilisée le plus ?

Leurs réponses diront si la priorité 1 est la bonne.

---

### Sources des réglages Thermomix

- Vorwerk, [Comment se servir d'un Thermomix](https://www.vorwerk.com/fr/fr/c/vorwerk/produits/thermomix/multifonction/comment-se-servir-d-un-thermomix) et [Mixer les soupes](https://www.vorwerk.com/fr/fr/c/vorwerk/produits/thermomix/multifonction/mixer/soupes) : vitesses 8 à 10 pour mixer les veloutés, sens inverse pour les préparations délicates.
- Vorwerk, [Mijoter](https://www.vorwerk.com/fr/fr/c/vorwerk/produits/thermomix/multifonction/mijoter) : cuisson lente des mijotés.
- Du bocal à l'assiette, [La soupe au Thermomix](https://dubocalalassiette.fr/blog/cuisson-soupe-thermomix/) : rissoler à 120 °C, puis 25 min à 100 °C en vitesse 1, puis mixer.

Les réglages de l'application sont **indicatifs** et le rappellent à l'écran. La capacité du bol est de 2,2 litres au maximum : pour 6 portions, certaines recettes se font en 2 fois.
