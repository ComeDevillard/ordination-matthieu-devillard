# Ordination de Matthieu Devillard

Site statique français, prévu pour GitHub Pages.

## Publication

Le site est servi depuis la racine du dépôt. Le workflow `.github/workflows/pages.yml` publie automatiquement les changements de la branche `main` quand GitHub Pages est configuré pour utiliser GitHub Actions.

Adresse GitHub Pages par défaut : `https://comedevillard.github.io/ordination-matthieu-devillard/`.

## Modifier les textes

- Ouvrir `/admin.html` sur le site publié.
- Modifier les champs du formulaire.
- Créer un jeton GitHub à granularité fine, limité à ce dépôt, avec `Contents: Read and write`.
- Saisir le jeton pour enregistrer. Il est effacé du champ après la requête et n’est pas stocké dans le navigateur.

Les textes du site sont dans `content.json`. Le jeton n’est jamais inclus dans les fichiers du dépôt. Ne pas utiliser un jeton classique ou un jeton autorisé sur tous les dépôts.

## À confirmer avant diffusion

- Date, année, heure et adresse exacte de la célébration.
- Adresse réelle de la cagnotte à la place du lien fictif.
- Informations pratiques d’accès et d’hébergement.

Le formulaire Google Forms fourni est intégré au site.
