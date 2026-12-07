const { Router } = require('express');
const installationController = require('../controllers/installation.controller');

const router = Router();

router.get('/status', installationController.getStatus);
router.post('/', (req, res, next) => {
  if (process.env.VERCEL === '1' || process.env.INSTALLATION_SECRET) {
    const expected = process.env.INSTALLATION_SECRET;
    const supplied = req.get('X-Installation-Secret');
    const { timingSafeEqual } = require('node:crypto');
    if (!expected || !supplied || Buffer.byteLength(expected) !== Buffer.byteLength(supplied) ||
        !timingSafeEqual(Buffer.from(expected), Buffer.from(supplied))) {
      return res.status(403).json({ message: 'Installation non autorisée' });
    }
  }
  next();
}, installationController.install);

module.exports = router;
