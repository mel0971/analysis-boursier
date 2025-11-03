// backend/src/routes/scoring.js
// ROUTES SCORING - PHASE 3 (ES6 MODULES)


import express from 'express';
import * as scoringController from '../controllers/scoringController.js';


const router = express.Router();


/**
 * GET /api/v1/scoring/test
 * Endpoint de test (pour navigateur)
 */
router.get('/test', scoringController.testScoring);


/**
 * POST /api/v1/scoring/test
 * Endpoint de test avec données d'exemple
 */
router.post('/test', scoringController.testScoring);


/**
 * POST /api/v1/scoring/:ticker
 * Calcule le score complet pour une action
 * Body: { fundamentals, news, technicalData }
 */
router.post('/:ticker', scoringController.calculateScoreForTicker);


/**
 * GET /api/v1/scoring/:ticker/latest
 * Récupère le dernier score enregistré
 */
router.get('/:ticker/latest', scoringController.getLatestScore);


/**
 * GET /api/v1/scoring/:ticker/history
 * Récupère l'historique des scores
 * Query: ?days=30
 */
router.get('/:ticker/history', scoringController.getScoreHistory);


/**
 * GET /api/v1/scoring/recommendations/all
 * Récupère toutes les recommandations actuelles
 */
router.get('/recommendations/all', scoringController.getAllRecommendations);


/**
 * POST /api/v1/scoring/batch
 * Calcule les scores pour plusieurs tickers
 * Body: { tickers: [ { ticker, fundamentals, technicalData } ] }
 */
router.post('/batch', scoringController.calculateBatchScores);


export default router;
