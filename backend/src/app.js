const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const env = require('./config/env');
const routes = require('./routes');
const { errorHandler } = require('./middlewares/errorHandler');
const healthController = require('./controllers/health.controller');

const { connectDB } = require('./config/db');
const app = express();

app.use(helmet());
const allowedOrigins = (process.env.CORS_ORIGINS || (process.env.VERCEL === '1' ? 'https://toolshare-app-rho.vercel.app' : '')).split(',').map(s => s.trim()).filter(Boolean);
app.use(cors({ origin: (origin, callback) => callback(null, !origin || (!allowedOrigins.length && process.env.VERCEL !== '1') || allowedOrigins.includes(origin)) }));
app.use(express.json({ limit: '32kb' }));
if (env.nodeEnv !== 'test') {
  app.use(morgan('dev', { skip: (req) => ['/health', '/api/health'].includes(req.path) }));
}
if (process.env.VERCEL === '1') {
  app.use(async (_req, res, next) => {
    try {
      await connectDB();
      next();
    } catch (err) {
      console.error('MongoDB connection failed:', err.message);
      res.status(503).json({ message: 'Base de données indisponible' });
    }
  });
}
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
// Keep /health available for simple local checks; API clients can use /api/health too.
app.get('/health', healthController.getHealth);
app.use('/api', routes);
app.use(errorHandler);

module.exports = app;
