# Démonstration publique : activation et sécurité

Ne pas activer avant CI et validation réelle. Créer un compte UTILISATEUR dédié, actif, email demo.client@example.com, avec un mot de passe aléatoire. Ne pas le partager. Le marqueur isDemo est attribué à la création par un administrateur ; l'adresse réservée protège aussi les comptes déjà créés. Ne pas changer cette identité directement dans MongoDB.

Backend Vercel : DEMO_ENABLED=true, DEMO_CLIENT_PASSWORD (mot de passe dédié), CORS_ORIGINS=https://toolshare-app-rho.vercel.app (liste séparée par virgules si nécessaire).
Frontend Vercel : VITE_DEMO_ENABLED=true.
Pour couper l'accès : DEMO_ENABLED=false puis redéployer ; désactiver également le compte si nécessaire. Ne jamais copier les secrets backend dans VITE_*.

Le compte est en lecture seule, JWT 30 minutes, routes de lecture explicitement autorisées. Les données restent dans la même base : utiliser exclusivement des données synthétiques destinées à une consultation publique. Ne pas activer sur une base métier confidentielle. Le rate limiting MongoDB protège les deux routes d'authentification à 10 requêtes par minute et par IP ; vérifier le header IP fourni par Vercel, le comportement multi-instance et l'index TTL expiresAt de la collection authratebuckets. Il ne constitue pas une protection DDoS globale. Vérifier les limites gratuites et utiliser le pare-feu de plateforme si disponible.

Avant publication : vérifier 403 pour écritures démo, accès admin/manager et réservations d'autrui ; 401 pour jeton invalide ; 429 pour dépassement du quota en environnement de test isolé ; vérifier CORS, expiration et désactivation. Tester les comptes normaux. Supprimer l'ancien déploiement statique depuis Vercel. Vérifier les permissions Atlas (readWrite sur toolshare uniquement), la rotation des identifiants déjà partagés et les audits npm. Aucun test de charge en production.
