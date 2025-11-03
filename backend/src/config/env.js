// src/config/env.js
import dotenv from 'dotenv';
dotenv.config();

export const config = {
  // ============================================
  // APPLICATION CONFIG
  // ============================================
  nodeEnv: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 5000,
  apiBaseUrl: process.env.API_BASE_URL || 'http://localhost:5000',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',

  // ============================================
  // DATABASE CONFIG
  // ============================================
  dbPath: process.env.DB_PATH || './database/stock_analysis.db',

  // ============================================
  // FINNHUB - USA Market
  // ============================================
  finnhub: {
    apiKey: process.env.FINNHUB_API_KEY || '',
    baseUrl: 'https://finnhub.io/api/v1'
  },

  // ============================================
  // ALPHA VANTAGE - Données globales
  // ============================================
  alphaVantage: {
    apiKey: process.env.ALPHA_VANTAGE_API_KEY || '',
    baseUrl: 'https://www.alphavantage.co/query'
  },

  // ============================================
  // CACHE CONFIG (en secondes)
  // ============================================
  cache: {
    price: parseInt(process.env.CACHE_TTL_PRICE) || 60,
    news: parseInt(process.env.CACHE_TTL_NEWS) || 300,
    fundamentals: parseInt(process.env.CACHE_TTL_FUNDAMENTALS) || 3600,
    historical: parseInt(process.env.CACHE_TTL_HISTORICAL) || 1800
  }
};

export default config;
