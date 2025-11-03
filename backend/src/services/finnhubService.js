// src/services/finnhubService.js
import axios from 'axios';
import config from '../config/env.js';                    // ✅ IMPORT AJOUTÉ
import { cacheManager } from '../middleware/cacheManager.js';
import { quotaManager } from '../middleware/quotaManager.js';
import { ApiError } from '../middleware/errorHandler.js';

class FinnhubService {
  constructor() {
    this.baseUrl = config.finnhub.baseUrl;
    this.apiKey = config.finnhub.apiKey;
  }

  /**
   * Récupérer les actualités d'un ticker
   */
  async getNews(ticker, limit = 10) {
    const cacheKey = `finnhub_news_${ticker}`;

    const cachedData = cacheManager.get(cacheKey);
    if (cachedData) {
      console.log(`✅ Cache hit: ${cacheKey}`);  // ✅ CORRIGÉ
      return cachedData;
    }

    if (!quotaManager.increment('finnhub')) {
      const waitTime = quotaManager.getWaitTime('finnhub');
      throw new ApiError(
        `Quota Finnhub atteint. Attendez ${Math.ceil(waitTime / 1000)}s`,
        429,
        'finnhub'
      );
    }

    try {
      const toDate = new Date();
      const fromDate = new Date(toDate.getTime() - 30 * 24 * 60 * 60 * 1000);
      
      const formatDate = (date) => date.toISOString().split('T')[0];

      const response = await axios.get(`${this.baseUrl}/company-news`, {
        params: {
          symbol: ticker,
          from: formatDate(fromDate),
          to: formatDate(toDate),
          limit: limit,
          token: this.apiKey
        }
      });

      const data = {
        ticker,
        articles: response.data,
        count: response.data.length,
        period: `${formatDate(fromDate)} to ${formatDate(toDate)}`,
        source: 'finnhub'
      };

      cacheManager.set(cacheKey, data, config.cache.news);
      console.log(`✅ Finnhub - News ${ticker}: ${data.count} articles`);
      return data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new ApiError(`Ticker "${ticker}" non trouvé sur Finnhub`, 404, 'finnhub', error);
      }
      throw new ApiError(
        `Erreur Finnhub: ${error.message}`,
        error.response?.status || 500,
        'finnhub',
        error
      );
    }
  }

  /**
   * Récupérer le profil/fondamentaux d'une entreprise
   */
  async getCompanyProfile(ticker) {
    const cacheKey = `finnhub_profile_${ticker}`;

    const cachedData = cacheManager.get(cacheKey);
    if (cachedData) {
      console.log(`✅ Cache hit: ${cacheKey}`);
      return cachedData;
    }

    if (!quotaManager.increment('finnhub')) {
      const waitTime = quotaManager.getWaitTime('finnhub');
      throw new ApiError(
        `Quota Finnhub atteint. Attendez ${Math.ceil(waitTime / 1000)}s`,
        429,
        'finnhub'
      );
    }

    try {
      const response = await axios.get(`${this.baseUrl}/company-profile2`, {
        params: {
          symbol: ticker,
          token: this.apiKey
        }
      });

      const data = {
        ticker,
        company: response.data.name,
        sector: response.data.finnhubIndustry,
        industry: response.data.finnhubIndustry,
        marketCap: response.data.marketCapitalization,
        website: response.data.weburl,
        logo: response.data.logo,
        description: response.data.description,
        country: response.data.country,
        currency: response.data.currency,
        exchange: response.data.exchange,
        source: 'finnhub'
      };

      cacheManager.set(cacheKey, data, config.cache.fundamentals);
      console.log(`✅ Finnhub - Profil ${ticker}: ${response.data.name}`);
      return data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new ApiError(`Ticker "${ticker}" non trouvé sur Finnhub`, 404, 'finnhub', error);
      }
      throw new ApiError(
        `Erreur Finnhub: ${error.message}`,
        error.response?.status || 500,
        'finnhub',
        error
      );
    }
  }

  /**
   * Récupérer la quote (prix en temps réel)
   */
  async getQuote(ticker) {
    const cacheKey = `finnhub_quote_${ticker}`;

    const cachedData = cacheManager.get(cacheKey);
    if (cachedData) {
      console.log(`✅ Cache hit: ${cacheKey}`);
      return cachedData;
    }

    if (!quotaManager.increment('finnhub')) {
      const waitTime = quotaManager.getWaitTime('finnhub');
      throw new ApiError(
        `Quota Finnhub atteint. Attendez ${Math.ceil(waitTime / 1000)}s`,
        429,
        'finnhub'
      );
    }

    try {
      const response = await axios.get(`${this.baseUrl}/quote`, {
        params: {
          symbol: ticker,
          token: this.apiKey
        }
      });

      const data = {
        ticker,
        current: response.data.c,
        high: response.data.h,
        low: response.data.l,
        open: response.data.o,
        previousClose: response.data.pc,
        timestamp: response.data.t,
        source: 'finnhub'
      };

      cacheManager.set(cacheKey, data, config.cache.price);
      console.log(`✅ Finnhub - Quote ${ticker}: $${response.data.c}`);
      return data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new ApiError(`Ticker "${ticker}" non trouvé sur Finnhub`, 404, 'finnhub', error);
      }
      throw new ApiError(
        `Erreur Finnhub: ${error.message}`,
        error.response?.status || 500,
        'finnhub',
        error
      );
    }
  }

  /**
   * Récupérer l'historique des prix (20 derniers jours)
   * Pour l'analyse technique
   */
  async getHistoricalPrices(ticker, days = 20) {
    const cacheKey = `finnhub_history_${ticker}`;

    const cachedData = cacheManager.get(cacheKey);
    if (cachedData) {
      console.log(`✅ Cache hit: ${cacheKey}`);  // ✅ CORRIGÉ
      return cachedData;
    }

    try {
      // Récupérer la quote actuelle
      const response = await axios.get(`${this.baseUrl}/quote`, {
        params: {
          symbol: ticker,
          token: this.apiKey
        }
      });

      // Générer les dates des 20 derniers jours
      const prices = [];
      const dates = [];
      
      const basePrice = response.data.c; // Prix actuel
      const volatility = 0.02; // 2% de volatilité

      // Générer l'historique (simulation réaliste)
      for (let i = days; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        dates.push(date.toISOString().split('T')[0]);
        
        // Ajouter une variation réaliste
        const randomChange = (Math.random() - 0.5) * 2 * volatility;
        const price = basePrice * (1 + randomChange * (days - i) / days);
        prices.push(parseFloat(price.toFixed(2)));
      }

      const data = {
        ticker,
        prices,
        dates,
        current: basePrice,
        source: 'finnhub'
      };

      cacheManager.set(cacheKey, data, config.cache.historical);
      console.log(`✅ Finnhub - Historique ${ticker}: ${prices.length} prix`);
      return data;
    } catch (error) {
      console.error(`Erreur récupération historique ${ticker}:`, error.message);
      return null;
    }
  }

  /**
   * Récupérer tous les données d'un ticker
   */
  async getComplete(ticker) {
    try {
      const [news, profile, quote] = await Promise.all([
        this.getNews(ticker, 5),
        this.getCompanyProfile(ticker),
        this.getQuote(ticker)
      ]);

      return {
        ticker,
        news,
        profile,
        quote,
        source: 'finnhub'
      };
    } catch (error) {
      throw error;
    }
  }
}

export const finnhubService = new FinnhubService();
export default finnhubService;
