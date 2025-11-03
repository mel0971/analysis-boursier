// server.js
import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { config } from './src/config/env.js';  // ✅ AJOUT ./src/
import { initializeDatabase } from './migrations/init-db.js';
import { errorHandler } from './src/middleware/errorHandler.js';  // ✅ AJOUT ./src/
import apiRouter from './src/routes/index.js';  // ✅ AJOUT ./src/

const app = express();

app.use(cors({ origin: config.frontendUrl }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes API
app.use('/api/v1', apiRouter);

// Gestion des erreurs
app.use(errorHandler);

async function startServer() {
  try {
    await initializeDatabase();
    app.listen(config.port, () => {
      console.log(`✅ Server started on http://localhost:${config.port}`);
      console.log(`📊 API Documentation: http://localhost:${config.port}/api/v1`);
      console.log(`🏥 Health Check: http://localhost:${config.port}/api/v1/health`);
      console.log(`💰 Ticker Price: http://localhost:${config.port}/api/v1/ticker/price/AAPL`);
      console.log(`📈 Quota Stats: http://localhost:${config.port}/api/v1/ticker/quota/stats`);
    });
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

startServer();
export default app;
