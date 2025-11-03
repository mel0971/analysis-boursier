// src/routes/index.js
import express from 'express';
import tickerRouter from './ticker.js';
import scoringRouter from './scoring.js';  // ← AJOUTÉ
import searchRouter from './search.js';

const router = express.Router();


router.use('/ticker', tickerRouter);
router.use('/scoring', scoringRouter);  // ← AJOUTÉ
router.use('/search', searchRouter);

router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'OK',
    timestamp: new Date().toISOString()
  });
});


router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Stock Analysis Backend API - Finnhub Only',
    version: '1.0.0',
    endpoints: {
      'GET /api/v1/ticker/:ticker': 'Données complètes (news + profil + quote)',
      'GET /api/v1/ticker/:ticker/news': 'Actualités',
      'GET /api/v1/ticker/:ticker/profile': 'Profil entreprise',
      'GET /api/v1/ticker/:ticker/quote': 'Prix temps réel',
      'GET /api/v1/ticker/quota/stats': 'État quotas'
    }
  });
});


export default router;
