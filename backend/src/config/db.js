const mongoose = require('mongoose');
const env = require('./env');
const logger = require('../utils/logger');

let pendingConnection;

mongoose.connection.on('disconnected', () => logger.warn('MongoDB déconnecté'));
mongoose.connection.on('reconnected', () => logger.info('MongoDB reconnecté'));

async function connectDB() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!pendingConnection) {
    pendingConnection = mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
      maxPoolSize: 10,
    }).then(() => {
      logger.info(`MongoDB connecté : ${mongoose.connection.host}/${mongoose.connection.name}`);
      return mongoose.connection;
    }).finally(() => { pendingConnection = undefined; });
  }
  return pendingConnection;
}

async function disconnectDB() {
  await mongoose.connection.close();
  logger.info('Connexion MongoDB fermée');
}

module.exports = { connectDB, disconnectDB };