# Ordination de Matthieu Devillard

Site statique français, prévu pour GitHub Pages.

## Publication

GitHub Pages sert les fichiers à la racine de la branche `main`.

Adresse par défaut : `https://comedevillard.github.io/ordination-matthieu-devillard/`.

## Modifier les textes depuis l’admin

L’admin est disponible à `/admin.html`. Elle utilise Supabase Auth pour la connexion et une Edge Function pour écrire `content.json` sur GitHub. Le jeton GitHub reste dans les secrets Supabase et n’est jamais exposé au navigateur.

### Configuration initiale

1. Crée un projet Supabase et un utilisateur administrateur dans **Authentication → Users**.
2. Dans **Project Settings → API**, copie l’URL du projet et la clé publique `anon` (ou `publishable`). Remplace les deux valeurs de `supabase-config.js`. Cette clé est publique; ne mets jamais ici une clé `service_role`.
3. Déploie la fonction du dépôt avec Supabase CLI :
   ```sh
   supabase login
   supabase link --project-ref VOTRE_REF
   supabase secrets set GITHUB_TOKEN=VOTRE_JETON_GITHUB ADMIN_EMAILS=ton-adresse@example.com
   supabase functions deploy save-site-content
   ```
4. Crée un jeton GitHub à granularité fine, limité au dépôt `ComeDevillard/ordination-matthieu-devillard`, avec uniquement **Contents: Read and write**. Ajoute-le aux secrets Supabase comme `GITHUB_TOKEN`. Ne le mets jamais dans les fichiers du site.
5. Dans `ADMIN_EMAILS`, indique l’adresse du compte Supabase autorisé. Plusieurs adresses peuvent être séparées par des virgules.

Après cette configuration, connecte-toi sur `/admin.html`. La session Supabase est mémorisée dans ce navigateur et renouvelée automatiquement; le jeton GitHub n’est plus demandé lors des sauvegardes. Pour retirer la session de ce navigateur, utilise **Se déconnecter**.

La fonction vérifie la session Supabase, l’adresse autorisée et l’origine du site avant chaque écriture. Elle met à jour `content.json` sur `main`; GitHub Pages publie ensuite les changements.

## À confirmer avant diffusion

- Date, année, heure et adresse exacte de la célébration.
- Adresse réelle de la cagnotte à la place du lien fictif.
- Informations pratiques d’accès et d’hébergement.

Le formulaire Google Forms fourni est intégré au site.
