# ToolShare — frontend

React, Vite et Tailwind CSS v4. Lancez `npm.cmd run dev`, `npm.cmd run lint`, `npm.cmd test` et `npm.cmd run build`.

Copiez `.env.example` vers `.env.local` pour personnaliser `VITE_API_URL`. Par défaut `/api` utilise le proxy Vite vers `http://localhost:3000` en développement. En production, configurez l’URL de l’API ou un proxy sur la même origine.

La connexion utilise `POST /auth/login`, puis `GET /auth/me` vérifie la session au rechargement. Le JWT est conservé dans `sessionStorage`, limité à l’onglet et conservé lors d’un rechargement. Il est accessible au JavaScript de la page : une faille XSS peut donc le voler. Une protection plus forte nécessiterait une évolution backend (cookie HttpOnly, Secure et stratégie CSRF). Le serveur décide de son expiration ; aucun rafraîchissement de jeton n’est supposé. En cas d’erreur réseau lors de la restauration, une nouvelle tentative est proposée sans supprimer le jeton.

Les espaces `/client`, `/gestionnaire` et `/administrateur` exigent respectivement les rôles `UTILISATEUR`, `GESTIONNAIRE` et `ADMIN`. La déconnexion efface le jeton et le cache TanStack Query. Les contrôles d’accès côté frontend ne remplacent pas les contrôles du serveur.
