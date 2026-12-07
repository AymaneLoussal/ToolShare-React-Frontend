# Déploiement Vercel (démo personnelle)
 
Deux projets Vercel depuis ce dépôt :
1. Backend : Root Directory `backend`, framework Express, Node.js 24, branche `feature/vercel-deployment` pour les essais. Ne pas utiliser Docker sur Vercel.
2. MongoDB Atlas : créer un cluster Free, un utilisateur limité à la base toolshare et configurer l'accès réseau. Si les IP de sortie Vercel ne sont pas fixes, une règle 0.0.0.0/0 peut être nécessaire pour une démo ; utiliser des identifiants forts, TLS et des droits minimaux. Ne jamais publier les secrets.
3. Variables backend : MONGODB_URI, JWT_SECRET, INSTALLATION_SECRET (deux secrets distincts générés aléatoirement), JWT_EXPIRES_IN=8h.
4. Vérifier GET /api/health (200 et database connected). Initialiser le premier administrateur via POST /api/installation avec le header X-Installation-Secret et un JSON nom, email, motDePasse. Ne jamais mettre ce secret dans VITE_* ni dans le navigateur public.
5. Frontend : Root Directory racine, framework Vite, build npm run build, output dist, Node.js 24. Définir VITE_API_URL=https://<backend-vercel-domain>/api avant le build. Le frontend appelle directement le backend ; CORS est déjà activé. Vérifier que le backend est accessible sans protection Vercel qui empêcherait les requêtes du navigateur.
6. Tester login, les trois rôles, rechargement des routes React, réservation concurrente (une seule réussit pour un créneau identique), retour et annulation. Vérifier aussi les index MongoDB et les transactions sur Atlas. Ne pas considérer la démo comme production-ready avant ces vérifications.

Docker et les variables locales restent inchangés. Vercel Hobby est destiné aux usages personnels non commerciaux. Vérifier les limites et conditions des offres avant activation.
