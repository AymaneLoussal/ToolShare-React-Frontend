# ToolShare — frontend

React, Vite et Tailwind CSS v4. Lancez `npm.cmd run dev`, `npm.cmd run lint`, `npm.cmd test` et `npm.cmd run build`.

Copiez `.env.example` vers `.env.local` pour personnaliser `VITE_API_URL`. Par défaut `/api` utilise le proxy Vite vers `http://localhost:3000` en développement. En production, configurez l’URL de l’API ou un proxy sur la même origine.

La connexion utilise `POST /auth/login`, puis `GET /auth/me` vérifie la session au rechargement. Le JWT est conservé dans `sessionStorage`, limité à l’onglet et conservé lors d’un rechargement. Il est accessible au JavaScript de la page : une faille XSS peut donc le voler. Une protection plus forte nécessiterait une évolution backend (cookie HttpOnly, Secure et stratégie CSRF). Le serveur décide de son expiration ; aucun rafraîchissement de jeton n’est supposé. En cas d’erreur réseau lors de la restauration, une nouvelle tentative est proposée sans supprimer le jeton.

## Docker Compose

Set a strong, unique `JWT_SECRET` in a local, untracked `.env` file or in the shell environment, then run `docker compose up -d --build`. Open `http://localhost:8080`; set `FRONTEND_PORT` to change the host port. Nginx forwards `/api` to the backend. MongoDB is internal and its named volume persists across restarts. The single-node replica set supports backend transactions. Do not use `docker compose down -v` if the data must be retained. For isolated testing, use a distinct project name, for example `docker compose -p toolshare-test up -d --build`.

The `backend/` directory is a snapshot of the local backend application and lockfile, including its working-tree changes at the time of import. Update that snapshot deliberately when adopting backend changes; no local path or external repository checkout is needed to build it.

## Docker Hub publishing

Create Docker Hub repositories named `toolshare-frontend` and `toolshare-backend` under the account used for publishing. In the GitHub repository, open Settings → Secrets and variables → Actions and add repository secrets `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN` (a Docker Hub access token with write access). Never commit either credential. After CI succeeds for a push to `main`, the delivery workflow builds both images and publishes each with `latest` and the full validated commit SHA. Pull requests do not publish. Check the Actions tab for the actual CI and publishing results; rerun CI after configuring secrets if necessary.

Les espaces `/client`, `/gestionnaire` et `/administrateur` exigent respectivement les rôles `UTILISATEUR`, `GESTIONNAIRE` et `ADMIN`. La déconnexion efface le jeton et le cache TanStack Query. Les contrôles d’accès côté frontend ne remplacent pas les contrôles du serveur.
