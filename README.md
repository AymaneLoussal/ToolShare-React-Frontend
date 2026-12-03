# ToolShare

Application de partage de matériel : un client consulte le catalogue et réserve, un gestionnaire administre son magasin et un administrateur supervise l'ensemble. Le frontend React communique avec l'API REST ToolShare et MongoDB.

## Fonctionnalités

- **Client** : consultation des magasins et du catalogue, recherche, filtres, pagination, disponibilité, création et annulation de réservations.
- **Gestionnaire** : tableau de bord, gestion du matériel de son magasin, remise et retour, retards et matériel endommagé.
- **Administrateur** : tableau de bord global, gestion des magasins et utilisateurs, affectation des gestionnaires et supervision des réservations.

Les routes frontend sont protégées par rôle ; l'API reste responsable des autorisations et de l'isolation des magasins. Les écrans prévoient des états de chargement, d'erreur et de liste vide.

## Technologies et architecture

React 19, Vite, React Router, TanStack Query, Axios, Tailwind CSS et Jest ; API Node.js/Express, Mongoose et MongoDB ; Nginx, Docker Compose et GitHub Actions.

```text
src/                 pages, composants, routes, contexte et services frontend
test/                tests Jest et React Testing Library
backend/             copie versionnée de l'API et de son lockfile
Dockerfile           compilation React puis service Nginx
nginx.conf           routage SPA et proxy /api
compose.yaml         frontend, API et MongoDB
.github/workflows/   intégration et livraison continues
```

## Prérequis et développement local

Installer Git, Node.js 24, npm et Docker avec Compose. Pour lancer le frontend :

```sh
npm ci
npm run dev
```

Vite affiche son URL locale et transmet `/api` vers `http://localhost:3000`. Pour lancer séparément l'API, installer ses dépendances avec `cd backend && npm ci`, configurer les variables ci-dessous, puis lancer `npm start`. MongoDB doit être disponible sous forme de replica set, même à un seul nœud, pour les transactions. L'initialisation d'une base vide passe par `GET /api/installation/status` puis `POST /api/installation` avec `nom`, `email` et `motDePasse` pour créer le premier administrateur. Utiliser des valeurs propres à l'environnement et conserver les accès hors du dépôt.

## Configuration

Le frontend accepte `VITE_API_URL` à la compilation ; la valeur par défaut `/api` convient au proxy local et à Nginx. Copier `.env.example` vers `.env.local` uniquement si nécessaire. Les variables Vite sont publiques dans le code livré au navigateur : ne jamais y placer de secret.

Pour l'API : `NODE_ENV`, `PORT` (3000 par défaut), `MONGODB_URI`, `JWT_SECRET` (obligatoire), `JWT_EXPIRES_IN` (8h par défaut) et `BCRYPT_SALT_ROUNDS` (10 par défaut). Définir un secret JWT long et aléatoire dans l'environnement local, jamais dans Git. Compose utilise son réseau interne pour MongoDB et accepte aussi `FRONTEND_PORT` (8080 par défaut). Les fichiers `.env` locaux sont ignorés par Git.

## Docker Compose

Définir `JWT_SECRET` dans l'environnement du shell ou un fichier `.env` local non versionné, puis :

```sh
docker compose up -d --build
docker compose ps
```

Ouvrir `http://localhost:8080`. Nginx transmet `/api` au backend. MongoDB n'expose pas de port hôte ; le volume nommé conserve les données et le replica set à un nœud permet les transactions. Pour isoler un essai, utiliser `docker compose -p toolshare-test up -d --build` ; son volume est distinct. `docker compose down` arrête la pile ; ne pas ajouter `-v` pour conserver les données.

Images publiées : [frontend](https://hub.docker.com/r/eeymeen/toolshare-frontend) et [backend](https://hub.docker.com/r/eeymeen/toolshare-backend), avec les tags `latest` et SHA complet du commit validé. Le fichier Compose construit les images locales ; pour tester celles du registre, substituer leurs noms dans une surcharge Compose et utiliser `--no-build`.

## API et Swagger

L'API répond sous `/api`, avec `GET /api/health` pour son état. Swagger est disponible sur `http://localhost:3000/api-docs` lorsque le backend est lancé localement. Avec Compose, le port backend n'est pas publié et Nginx ne transmet que `/api` : Swagger n'est donc pas exposé sur le port frontend par défaut.

## Vérifications

```sh
npm run lint
npm test
npm run build
npm audit
npm audit --omit=dev
cd backend
npm audit
npm audit --omit=dev
```

Sous PowerShell, `npm.cmd` peut remplacer `npm` si l'exécution des scripts est désactivée. Les tests frontend automatisés couvrent les principaux parcours simulés ; ils ne remplacent pas une validation navigateur authentifiée avec les trois rôles et des données réelles.

## CI/CD

Sur chaque push vers `main` et chaque pull request ciblant `main`, CI installe Node.js 24, exécute `npm ci`, lint, tests et build. Après une CI réussie pour un push sur `main`, la livraison construit les deux images, puis les publie sur Docker Hub avec `latest` et le SHA du commit. Aucun pull request ne publie d'image.

Créer les deux dépôts Docker Hub et configurer dans GitHub **Settings → Secrets and variables → Actions** les secrets `DOCKERHUB_USERNAME` et `DOCKERHUB_TOKEN`, avec un jeton autorisé à publier. Consulter l'onglet Actions pour connaître le résultat réel et relancer le job si nécessaire. Ne jamais transmettre de jeton dans le code ou la documentation.

## Limites et sécurité

Le JWT est conservé dans `sessionStorage` et reste accessible au JavaScript de l'onglet ; une faille XSS peut le compromettre. Un cookie HttpOnly exige une évolution de l'API et une stratégie CSRF. En cas d'erreur réseau pendant la restauration de session, une nouvelle tentative est proposée. Compose est une configuration autonome : l'authentification MongoDB, TLS, les sauvegardes et une stratégie de déploiement doivent être adaptés avant une exposition en production. Les dépendances de développement du backend peuvent conserver des alertes npm documentées par `npm audit`.

## Attribution du backend

Le répertoire `backend/` est une copie versionnée de [ToolShare par abdelghafourachbani1](https://github.com/abdelghafourachbani1/ToolShare), basée sur le commit `e1689a9efab53e56eb725576769315570d6c84fb` et les modifications locales non commitées présentes lors de l'import. Elle comprend le code applicatif et les fichiers npm nécessaires à la construction ; elle ne représente pas exactement un commit amont. Son lockfile peut recevoir ici des mises à jour de sécurité. Le dépôt d'origine n'est pas modifié. Le `package.json` amont indique ISC ; vérifier les droits et les conditions applicables auprès des auteurs avant redistribution.
