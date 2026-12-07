const authService = require('../services/auth.service');
const AppError = require('../utils/AppError');

// Vérifie le JWT (header "Authorization: Bearer <token>") et place l'utilisateur dans req.user.
async function authenticate(req, _res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new AppError(401, 'Token manquant');

  req.user = await authService.getUserFromToken(token);
  // The reserved public demo identity is always read-only, including normal login.
  if ((req.user.isDemo || req.user.email === 'demo.client@example.com') &&
      (process.env.DEMO_ENABLED !== 'true' || req.user.role !== 'UTILISATEUR' || !['GET', 'HEAD', 'OPTIONS'].includes(req.method) || !/^\/(auth\/me|magasins(?:\/[^/]+)?|materiels(?:\/[^/]+)?|reservations\/(?:disponibilite|mes-reservations))(?:\/)?$/.test(req.originalUrl.split('?')[0].replace(/^\/api/, '')))) {
    throw new AppError(403, 'Compte de démonstration : accès en lecture seule');
  }
  next();
}

module.exports = authenticate;
