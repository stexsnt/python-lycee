# Mue — apprendre Python au lycée

Site statique : leçons courtes, exercices corrigés automatiquement (Python réel exécuté
dans le navigateur grâce à Pyodide), progression, étoiles, niveaux, badges et défis.
Aucun serveur, aucun compte, aucune donnée transmise : la progression de l'élève reste
dans son navigateur (avec sauvegarde / restauration par fichier depuis la page Profil).

## Mise en ligne sur GitHub Pages

1. Créez un dépôt public sur GitHub (par exemple `python-lycee`).
2. Déposez-y tout le contenu de ce dossier (`index.html`, `css/`, `js/`) : bouton
   « Add file » puis « Upload files ».
3. Dans « Settings » puis « Pages », choisissez la source « Deploy from a branch »,
   branche `main`, dossier `/ (root)`, puis enregistrez.
4. Après une minute, le site est en ligne à l'adresse `https://VOTRE-COMPTE.github.io/python-lycee/`.

## Suivi de classe

Dans sa page Profil, l'élève génère un « code pour mon professeur » et vous l'envoie. La page
`prof.html` (lien « Espace professeur » en bas du site) transforme les codes collés en tableau de
classe, avec export CSV. Tout est calculé dans le navigateur, rien n'est stocké en ligne.

## Ajouter ou modifier des exercices

Tout le contenu est dans `js/contenu.js` ; le format de chaque type d'étape est décrit
en tête de fichier. Une nouvelle étape s'ajoute à la fin, ou au milieu avec `numero: n` (règle décrite en tête de `js/contenu.js`).

**Chasses au bug** : un exercice de code qui porte `bug: n` donne un programme faux, dont l'élève ne doit pas changer plus de n
lignes (`js/bug.js`) ; `sansFin: true` si le programme de départ ne s'arrête pas. 30 exercices, à la fin des chapitres de Seconde,
de Première et de Terminale.

**Mémo et révisions** (`js/memo.js` pour les fiches, `js/revisions.js` pour les pages `#/memo` et `#/revisions`) : 65 fiches, avec
l'affichage exact de chaque programme, contrôlé par `tests/verifier.js`. Le titre d'une fiche sert de repère dans la progression : ne pas
le changer.

Avant de publier, vérifiez que chaque solution passe bien ses tests :

    cd tests && npm install pyodide && node verifier.js

## Parcours Seconde (enrichi le 23 décembre 2026)

- 11 chapitres, 135 étapes. Les chapitres 1 à 8 gardent leurs étapes d'origine ; les étapes ajoutées sont à la fin de chaque
  chapitre, plus exigeantes (difficulté 2 ou 3), avec des indices qui posent des questions au lieu de donner la ligne à écrire.
- Chapitres 9 à 11 : exemples d'algorithmes du programme de mathématiques de seconde (BO du 2 avril 2026) : multiples et
  diviseurs, balayage, première puissance, alignement, équation de droite, extremum, longueur d'une courbe, simulation.
  Les listes n'y sont jamais nécessaires, car le programme ne les exige pas en seconde.
- « Vérifier » ne compte un essai que si le programme a changé : la solution, proposée après trois essais ratés, ne s'obtient
  pas en cliquant trois fois.

## Parcours Première (enrichi le 23 décembre 2026)

- 6 chapitres, 90 étapes. Les chapitres 1 à 3 gardent leurs étapes d'origine, suivies d'étapes plus exigeantes.
- Chapitres 4 à 6 : dérivation et méthode de Newton, exponentielle (Euler) et π (Archimède), variables aléatoires. Ils suivent les
  exemples d'algorithmes du programme de spécialité (BO du 2 avril 2026).
- Dans tous les parcours, les indices posent une question au lieu de donner la ligne à écrire.

## Parcours Terminale (enrichi le 23 décembre 2026)

- 5 chapitres, 74 étapes. Les chapitres 1 à 3 gardent leurs étapes d'origine, suivies d'étapes plus exigeantes.
- Chapitres 4 et 5 : valeurs approchées et logarithme (Brouncker, Briggs) ; loi binomiale et grands nombres (Galton,
  surréservation, échantillons). Les algorithmes sont cités par les programmes de 2019 et de la rentrée 2027.

## Parcours IA & Informatique (ajouté le 23 décembre 2026)

- 6 chapitres (`i1` à `i6`), 50 étapes, en complément de Synapse 2027 : chaque chapitre rappelle la notion, renvoie au chapitre
  de Synapse (`SYNAPSE(id, titre)` en tête de `js/contenu.js`) et propose d'autres exemples que lui.
- Le projet de programme n'exige pas d'écrire un programme complet : tous les exercices partent d'un code à compléter ou à modifier.
- Le parcours SNT (`n1` à `n4`) reste à côté jusqu'à l'été 2027, puis sera retiré.

## Livret et guides

`documents/livret-eleve.pdf` et `documents/guide-prise-en-main.pdf` sont produits hors du dépôt par `genmue.js`, à partir du
contenu du site et de deux modèles (`livret-src.tex`, `guide-src.tex`). Le même script produit le guide complet, qui contient
toutes les réponses : ni lui ni les modèles ne sont publiés. Après une modification du contenu, relancer
`node genmue.js /chemin/vers/python-lycee`, compiler avec LuaLaTeX et remplacer les deux PDF.

## Dépendances externes

- Aucune pour fonctionner : Pyodide (moteur Python, version 314.0.7) est dans le dossier
  `pyodide/` du dépôt. Le CDN jsdelivr ne sert que de secours si ce dossier est absent.
- Le fichier `sw.js` met le site en cache : après une première visite complète, il
  fonctionne hors connexion. Les mises à jour du contenu arrivent dès qu'il y a du réseau.

## Confort d'usage

- Choix des QCM mélangés à l'affichage (`ordreChoix` dans `js/app.js`) : la place ne donne pas la réponse. Les nombres rangés et « oui / non » gardent leur ordre.
- Pas de ligatures dans le code (fin de `css/style.css`) : `>=` et `!=` s'affichent comme ils se tapent.
- « Vérifier » ne compte un essai que si le programme a changé.
- Espaces insécables devant « ? ! : ; » et dans les grands nombres, posées à l'affichage, hors code.
- `js/confort.js` (identique sur Mue, Synapse, Périple et Sésame) : message plus clair pendant le chargement de Python,
  bouton « Réessayer » en cas d'échec, et rappel de sauvegarde quand huit étapes ont été validées depuis la dernière sauvegarde.
- `manifest.webmanifest` et `icones/` : le site peut être installé sur l'écran d'accueil d'un téléphone ou d'une tablette.
- Toutes les polices sont dans `polices/` : le site n'appelle aucun service externe.
- Le serpent est dessiné par `js/serpent.js` (les écailles) et mis en scène par `js/peau.js` (accueil, parcours, chapitre, profil) ; les couleurs et la mise en page sont dans `css/peau.css`, chargée après `css/style.css`.
- `tests/largeurs.mjs` contrôle la mise en page de 360 à 3440 px à chaque envoi.
- Le pied de page renvoie vers le portail https://stexsnt.github.io/ et les trois autres sites.
- `js/prof-plus.js` et `js/qrcode.min.js` (espace professeur) : QR code du lien de classe, à projeter, et impression du tableau de classe.
- Sur téléphone, le profil propose « Envoyer mon code » par le menu de partage.
- Python (Pyodide) est chargé en priorité depuis `https://stexsnt.github.io/pyodide/`, copie partagée par les quatre sites et rangée dans un cache commun : un élève ne le télécharge qu'une fois. Le dossier `pyodide/` du dépôt reste la copie de secours.
- Chaque étape a un numéro stable (voir `numeros` dans `js/bilan.js`) : on peut insérer une étape au milieu d'un chapitre sans décaler la progression des élèves ni les codes déjà reçus par le professeur.
- Python ne démarre que lorsqu'une page affiche un éditeur de code ou lance une exécution (`Moteur.preparer` dans `js/moteur.js`) : les leçons et les questions s'ouvrent sans lui. Le service worker continue de le mettre en cache en arrière-plan pour le mode hors connexion.
- `documents/livret-eleve.pdf` : le livret de l'élève, lié depuis l'accueil et le pied de page. Il ne contient aucun corrigé. Le guide de l'enseignant, qui contient les réponses, n'est volontairement pas publié. Remplacer ce fichier quand le livret est mis à jour.

## Publication automatique

Le site en ligne est servi depuis la branche `gh-pages`. À chaque envoi sur `main`, `.github/workflows/publier.yml` lance
`tests/verifier.js`, puis recopie `main` sur `gh-pages`. Si une vérification échoue, rien n'est publié : le détail
se lit dans l'onglet « Actions » du dépôt. Une modification faite sur GitHub avec l'icône crayon est donc publiée toute seule.
- `documents/guide-prise-en-main.pdf` : guide de prise en main pour l'enseignant, lié depuis l'espace professeur et le pied de page. Il est tiré du guide complet, dont on retire le contenu intégral et tous les corrigés ; le guide complet ne doit pas être publié.
- `apercu.png` : image affichée quand on partage l'adresse du site (balises `og:` de `index.html`). À refaire si l'accueil change beaucoup.
- Contact affiché en pied de page et dans le guide de prise en main : jean-marc.kraeber@ac-poitiers.fr.
