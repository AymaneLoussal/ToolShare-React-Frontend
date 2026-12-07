const mongoose = require('mongoose');
const { createHash } = require('node:crypto');
const schema = new mongoose.Schema({
  _id: String,
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true },
}, { versionKey: false });
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
const Bucket = mongoose.model('AuthRateBucket', schema);

function authRateLimit(scope, limit, windowMs = 60000) {
  return async (req, res, next) => {
    if (process.env.NODE_ENV === 'test') return next();
    const now = Date.now();
    const window = Math.floor(now / windowMs);
    // On Vercel, use its platform-provided forwarding header; otherwise use Express IP.
    const ip = process.env.VERCEL === '1'
      ? (req.get('x-vercel-forwarded-for') || req.ip)
      : req.ip;
    const key = createHash('sha256').update(scope + ':' + ip + ':' + window).digest('hex');
    let bucket;
    try {
      bucket = await Bucket.findOneAndUpdate({ _id: key },
        { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((window + 2) * windowMs) } },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: false });
    } catch (err) {
      if (err.code !== 11000) throw err;
      bucket = await Bucket.findOneAndUpdate({ _id: key }, { $inc: { count: 1 } }, { returnDocument: 'after' });
    }
    if (!bucket || bucket.count > limit) {
      res.set('Retry-After', String(Math.ceil(((window + 1) * windowMs - now) / 1000)));
      return res.status(429).json({ message: 'Trop de requêtes. Réessayez plus tard.' });
    }
    next();
  };
}
module.exports = authRateLimit;
