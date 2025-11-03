// backend/src/server-scoring-integration.js
// INTÉGRATION DE LA PHASE 3 SCORING DANS SERVER.JS

/**
 * AJOUTER CES LIGNES À VOTRE server.js EXISTANT
 * 
 * ÉTAPE 1: Importer au début du fichier
 */

const scoringRoutes = require('./routes/scoring');

/**
 * ÉTAPE 2: Ajouter les routes à votre app Express
 * À ajouter après vos autres routes (ex: après app.use('/api/tickers', ...))
 */

// app.use('/api/scoring', scoringRoutes);

/**
 * ÉTAPE 3: Configuration complète du server.js
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const cacheManager = require('./middleware/cacheManager');
const errorHandler = require('./middleware/errorHandler');

// Importer les routes
const tickerRoutes = require('./routes/ticker');
const scoringRoutes = require('./routes/scoring');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware de cache
app.use(cacheManager);

/**
 * ROUTES EXISTANTES
 */
app.use('/api/tickers', tickerRoutes);

/**
 * ROUTES PHASE 3 - SCORING
 */
app.use('/api/scoring', scoringRoutes);

/**
 * HEALTH CHECK
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    phase: 'Phase 3: Scoring'
  });
});

/**
 * DOCUMENTATION API - ENDPOINTS DISPONIBLES
 */
app.get('/api/docs', (req, res) => {
  res.json({
    title: 'Stock Analysis API - Phase 3: Scoring',
    endpoints: {
      scoring: {
        'POST /api/scoring/:ticker': {
          description: 'Calcule le score complet pour une action',
          example: 'POST /api/scoring/AAPL'
        },
        'GET /api/scoring/:ticker/latest': {
          description: 'Récupère le dernier score',
          example: 'GET /api/scoring/AAPL/latest'
        },
        'GET /api/scoring/:ticker/history': {
          description: 'Récupère l\'historique des scores',
          example: 'GET /api/scoring/AAPL/history?days=30'
        },
        'GET /api/scoring/recommendations/all': {
          description: 'Récupère toutes les recommandations actuelles',
          example: 'GET /api/scoring/recommendations/all'
        },
        'POST /api/scoring/batch': {
          description: 'Calcule les scores pour plusieurs tickers',
          example: 'POST /api/scoring/batch',
          body: { tickers: ['AAPL', 'MSFT', 'GOOGL'] }
        },
        'GET /api/scoring/:ticker/comparison': {
          description: 'Compare avec les pairs du secteur',
          example: 'GET /api/scoring/AAPL/comparison'
        }
      }
    }
  });
});

/**
 * GESTION DES ERREURS
 */
app.use(errorHandler);

/**
 * DÉMARRAGE DU SERVEUR
 */
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║  STOCK ANALYSIS API - PHASE 3 ACTIVE  ║
╠════════════════════════════════════════╣
║ 🚀 Serveur sur http://localhost:${PORT}   ║
║ 📊 Scoring: /api/scoring               ║
║ 📚 Docs: /api/docs                     ║
╚════════════════════════════════════════╝
  `);
});

module.exports = app;

/**
 * ─────────────────────────────────────────────────────────
 * GUIDE D'UTILISATION - TESTER LES ENDPOINTS
 * ─────────────────────────────────────────────────────────
 */

/*

1. CALCULER UN SCORE POUR UNE ACTION:
   ────────────────────────────────────
   POST http://localhost:3000/api/scoring/AAPL
   
   Response:
   {
     "success": true,
     "data": {
       "ticker": "AAPL",
       "scoreGlobal": 61,
       "recommandation": "ACHAT",
       "force": "MODÉRÉE",
       "raison": "Score global 61/100...",
       "scores": {
         "health": 89,
         "sentiment": 77,
         "valuation": 24,
         "technical": 52
       },
       "details": {...}
     }
   }

2. RÉCUPÉRER LE DERNIER SCORE:
   ────────────────────────────
   GET http://localhost:3000/api/scoring/AAPL/latest

3. RÉCUPÉRER L'HISTORIQUE (30 jours):
   ──────────────────────────────────
   GET http://localhost:3000/api/scoring/AAPL/history?days=30

4. TOUTES LES RECOMMANDATIONS:
   ───────────────────────────
   GET http://localhost:3000/api/scoring/recommendations/all
   
   Response:
   {
     "summary": {
       "total": 50,
       "achats": 15,
       "neutres": 20,
       "ventes": 15
     },
     "recommendations": {
       "ACHAT": [...],
       "NEUTRE": [...],
       "VENTE": [...]
     }
   }

5. SCORING EN BATCH (plusieurs tickers):
   ─────────────────────────────────────
   POST http://localhost:3000/api/scoring/batch
   Body:
   {
     "tickers": ["AAPL", "MSFT", "GOOGL", "TSLA"]
   }

6. COMPARAISON AVEC LE SECTEUR:
   ───────────────────────────
   GET http://localhost:3000/api/scoring/AAPL/comparison

*/