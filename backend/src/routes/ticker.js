// backend/src/routes/ticker.js
// ✅ ROUTES TICKER - Avec support /latest

import express from 'express';
import * as tickerController from '../controllers/tickerController.js';

const router = express.Router();

// ========== ROUTE PRINCIPALE ==========

/**
 * GET /api/v1/ticker/:ticker/latest
 * 📊 ROUTE PRINCIPALE - USA + INTERNATIONAL + SCORING
 */
router.get('/:ticker/latest', tickerController.getTickerLatest);

// ========== FINNHUB (USA) ==========

router.get('/:ticker/quote', tickerController.getTickerQuote);
router.get('/:ticker/news', tickerController.getTickerNews);
router.get('/:ticker/profile', tickerController.getTickerProfile);
router.get('/:ticker/complete', tickerController.getTickerComplete);

// ========== TECHNICAL ANALYSIS ==========

router.get('/:ticker/technical', tickerController.getTickerTechnicalAnalysis);
router.get('/:ticker/rsi', tickerController.getTickerRSI);
router.get('/:ticker/macd', tickerController.getTickerMACD);
router.get('/:ticker/bollinger', tickerController.getTickerBollinger);
router.get('/:ticker/moving-averages', tickerController.getTickerMovingAverages);
router.get('/:ticker/validate', tickerController.validateTickerAnalysis);

// ========== ALPHA VANTAGE ==========

router.get('/av/:ticker/quote', tickerController.getAVQuote);
router.get('/av/:ticker/historical', tickerController.getAVHistorical);
router.get('/av/:ticker/analysis', tickerController.getAVAnalysis);
router.get('/av/:ticker/intraday', tickerController.getAVIntraday);

// ========== EURONEXT PARIS ==========

router.get('/paris/:ticker/quote', tickerController.getParisQuote);
router.get('/paris/:ticker/analysis', tickerController.getParisAnalysis);

// ========== SEARCH & STATS ==========

router.get('/search', tickerController.searchTicker);
router.get('/quota/stats', tickerController.getQuotaStats);

export default router;