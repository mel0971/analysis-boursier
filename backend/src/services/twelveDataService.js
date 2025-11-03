// src/services/twelveDataService.js
import axios from 'axios';
import config from '../config/env.js';
import { cacheManager } from '../middleware/cacheManager.js';
import { quotaManager } from '../middleware/quotaManager.js';
import { ApiError } from '../middleware/errorHandler.js';

class TwelveDataService {
  constructor() {
    this.apiKey = config.twelvedata.apiKey;
    this.baseUrl = config.twelvedata.baseUrl;
  }

  /**
   * Récupérer le prix et les infos d'un ticker international
   */
  async getQuote(ticker, exchange = '') {
    const cacheKey = `twelve_quote_${ticker}_${exchange}`;

    const cachedData = cacheManager.get(cacheKey);
    if (cachedData) {
      console.log(`✅ Cache hit: ${cacheKey}`);
      return cachedData;
    }

    if (!quotaManager.increment('twelvedata')) {
      const waitTime = quotaManager.getWaitTime('twelvedata');
      throw new ApiError(
        `Quota Twelve Data atteint. Attendez ${Math.ceil(waitTime / 1000)}s`,
        429,
        'twelvedata'
      );
    }

    try {
      const symbol = exchange ? `${ticker}.${exchange}` : ticker;
      
      const response = await axios.get(`${this.baseUrl}/quote`, {
        params: {
          symbol: symbol,
          apikey: this.apiKey
        }
      });

      if (response.data.status === 'error') {
        throw new Error(response.data.message);
      }

      const quote = response.data;

      const data = {
        ticker: quote.symbol,
        exchange: quote.exchange || exchange,
        current: parseFloat(quote.close),
        high: parseFloat(quote.high || 0),
        low: parseFloat(quote.low || 0),
        open: parseFloat(quote.open || 0),
        previousClose: parseFloat(quote.previous_close || 0),
        volume: quote.volume || 0,
        currency: quote.currency || 'USD',
        name: quote.name,
        source: 'twelvedata'
      };

      cacheManager.set(cacheKey, data, config.cache.price);
      console.log(`✅ Twelve Data - Quote ${ticker}: ${quote.currency} ${quote.close}`);
      return data;
    } catch (error) {
      if (error.response?.status === 404 || error.message.includes('not found')) {
        throw new ApiError(`Ticker "${ticker}" non trouvé sur Twelve Data`, 404, 'twelvedata', error);
      }
      throw new ApiError(
        `Erreur Twelve Data: ${error.message}`,
        error.response?.status || 500,
        'twelvedata',
        error
      );
    }
  }

  /**
   * Récupérer l'historique des prix (time series)
   */
  async getHistoricalPrices(ticker, exchange = '', days = 30) {
    const cacheKey = `twelve_history_${ticker}_${exchange}_${days}`;

    const cachedData = cacheManager.get(cacheKey);
    if (cachedData) {
      console.log(`✅ Cache hit: ${cacheKey}`);
      return cachedData;
    }

    if (!quotaManager.increment('twelvedata')) {
      const waitTime = quotaManager.getWaitTime('twelvedata');
      throw new ApiError(
        `Quota Twelve Data atteint. Attendez ${Math.ceil(waitTime / 1000)}s`,
        429,
        'twelvedata'
      );
    }

    try {
      const symbol = exchange ? `${ticker}.${exchange}` : ticker;
      
      const response = await axios.get(`${this.baseUrl}/time_series`, {
        params: {
          symbol: symbol,
          interval: '1d',
          outputsize: days + 5,
          apikey: this.apiKey
        }
      });

      if (response.data.status === 'error') {
        throw new Error(response.data.message);
      }

      const timeseries = response.data.values || [];
      
      if (timeseries.length === 0) {
        throw new Error(`Pas d'historique trouvé pour ${ticker}`);
      }

      const prices = timeseries.map(t => parseFloat(t.close)).slice(0, days);
      const dates = timeseries.map(t => t.datetime).slice(0, days);

      const data = {
        ticker,
        exchange,
        prices: prices.reverse(),
        dates: dates.reverse(),
        count: prices.length,
        source: 'twelvedata'
      };

      cacheManager.set(cacheKey, data, config.cache.historical);
      console.log(`✅ Twelve Data - Historique ${ticker}: ${prices.length} prix`);
      return data;
    } catch (error) {
      console.error(`Erreur historique Twelve Data ${ticker}:`, error.message);
      throw new ApiError(
        `Erreur historique Twelve Data: ${error.message}`,
        error.response?.status || 500,
        'twelvedata',
        error
      );
    }
  }

  /**
   * Récupérer les actualités (news)
   */
  async getNews(ticker, limit = 10) {
    const cacheKey = `twelve_news_${ticker}`;

    const cachedData = cacheManager.get(cacheKey);
    if (cachedData) {
      console.log(`✅ Cache hit: ${cacheKey}`);
      return cachedData;
    }

    if (!quotaManager.increment('twelvedata')) {
      const waitTime = quotaManager.getWaitTime('twelvedata');
      throw new ApiError(
        `Quota Twelve Data atteint. Attendez ${Math.ceil(waitTime / 1000)}s`,
        429,
        'twelvedata'
      );
    }

    try {
      const response = await axios.get(`${this.baseUrl}/stocks/news`, {
        params: {
          symbols: ticker,
          limit: limit,
          apikey: this.apiKey
        }
      });

      if (response.data.status === 'error') {
        throw new Error(response.data.message);
      }

      const articles = response.data.data || [];

      const data = {
        ticker,
        articles: articles.map(a => ({
          title: a.title,
          description: a.description,
          url: a.url,
          published: a.published_utc,
          source: a.source
        })),
        count: articles.length,
        source: 'twelvedata'
      };

      cacheManager.set(cacheKey, data, config.cache.news);
      console.log(`✅ Twelve Data - News ${ticker}: ${articles.length} articles`);
      return data;
    } catch (error) {
      console.error(`Erreur news Twelve Data ${ticker}:`, error.message);
      return {
        ticker,
        articles: [],
        count: 0,
        error: 'Actualités indisponibles',
        source: 'twelvedata'
      };
    }
  }

  /**
   * Rechercher un ticker par nom
   */
  async searchSymbol(query) {
    try {
      const response = await axios.get(`${this.baseUrl}/symbol_search`, {
        params: {
          query: query,
          apikey: this.apiKey
        }
      });

      if (response.data.status === 'error') {
        throw new Error(response.data.message);
      }

      return {
        results: response.data.data || [],
        query,
        count: (response.data.data || []).length,
        source: 'twelvedata'
      };
    } catch (error) {
      throw new ApiError(
        `Erreur recherche Twelve Data: ${error.message}`,
        500,
        'twelvedata',
        error
      );
    }
  }

  /**
   * Récupérer TotalEnergies et autres stocks Euronext Paris
   * Gère automatiquement le bon format pour XPAR
   */
  async getEuronextParis(ticker) {
    const cacheKey = `twelve_euronext_${ticker}`;

    const cachedData = cacheManager.get(cacheKey);
    if (cachedData) {
      console.log(`✅ Cache hit: ${cacheKey}`);
      return cachedData;
    }

    if (!quotaManager.increment('twelvedata')) {
      const waitTime = quotaManager.getWaitTime('twelvedata');
      throw new ApiError(
        `Quota Twelve Data atteint. Attendez ${Math.ceil(waitTime / 1000)}s`,
        429,
        'twelvedata'
      );
    }

    try {
      // Mapping spécial pour Euronext Paris
      const symbolMap = {
        'TTEF': 'TTEF',      // TotalEnergies
        'TTE': 'TTEF',       // Alternative USA
        'TOTAL': 'TTEF',     // Alternative
        'SAF': 'SAF',        // Safran
        'AIR': 'AIR',        // Airbus
        'CS': 'CS',          // AXA
        'RI': 'RI',          // Pernod Ricard
        'OR': 'OR',          // L'Oréal
        'MC': 'MC',          // LVMH
      };

      const symbol = symbolMap[ticker.toUpperCase()] || ticker.toUpperCase();
      
      // Format : SYMBOL.XPAR pour Twelve Data
      const fullSymbol = `${symbol}.XPAR`;
      
      const response = await axios.get(`${this.baseUrl}/quote`, {
        params: {
          symbol: fullSymbol,
          apikey: this.apiKey
        }
      });

      if (response.data.status === 'error') {
        throw new Error(response.data.message);
      }

      const quote = response.data;

      const data = {
        ticker: symbol,
        exchange: 'Euronext Paris',
        market: '🇫🇷 Paris',
        current: parseFloat(quote.close),
        high: parseFloat(quote.high || 0),
        low: parseFloat(quote.low || 0),
        open: parseFloat(quote.open || 0),
        previousClose: parseFloat(quote.previous_close || 0),
        volume: quote.volume || 0,
        currency: 'EUR',
        name: quote.name,
        source: 'twelvedata'
      };

      cacheManager.set(cacheKey, data, config.cache.price);
      console.log(`✅ Twelve Data - Euronext Paris ${ticker}: €${quote.close}`);
      return data;
    } catch (error) {
      throw new ApiError(
        `Erreur Euronext Paris: ${error.message}`,
        error.response?.status || 500,
        'twelvedata',
        error
      );
    }
  }

  /**
   * Analyse technique Euronext Paris
   */
  async getEuronextAnalysis(ticker) {
    const cacheKey = `twelve_euronext_analysis_${ticker}`;

    const cachedData = cacheManager.get(cacheKey);
    if (cachedData) {
      console.log(`✅ Cache hit: ${cacheKey}`);
      return cachedData;
    }

    try {
      const symbolMap = {
        'TTEF': 'TTEF',
        'TTE': 'TTEF',
        'TOTAL': 'TTEF',
        'SAF': 'SAF',
        'AIR': 'AIR',
        'CS': 'CS',
        'RI': 'RI',
        'OR': 'OR',
        'MC': 'MC',
      };

      const symbol = symbolMap[ticker.toUpperCase()] || ticker.toUpperCase();
      const fullSymbol = `${symbol}.XPAR`;
      
      const response = await axios.get(`${this.baseUrl}/time_series`, {
        params: {
          symbol: fullSymbol,
          interval: '1d',
          outputsize: 25,
          apikey: this.apiKey
        }
      });

      if (response.data.status === 'error') {
        throw new Error(response.data.message);
      }

      const timeseries = response.data.values || [];
      
      if (timeseries.length === 0) {
        throw new Error(`Pas d'historique trouvé pour ${ticker}`);
      }

      const prices = timeseries.map(t => parseFloat(t.close)).slice(0, 20);
      const dates = timeseries.map(t => t.datetime).slice(0, 20);

      const data = {
        ticker: symbol,
        exchange: 'Euronext Paris',
        prices: prices.reverse(),
        dates: dates.reverse(),
        count: prices.length,
        source: 'twelvedata'
      };

      cacheManager.set(cacheKey, data, config.cache.historical);
      console.log(`✅ Twelve Data - Analyse Euronext ${ticker}: ${prices.length} prix`);
      return data;
    } catch (error) {
      throw new ApiError(
        `Erreur Euronext Paris: ${error.message}`,
        500,
        'twelvedata',
        error
      );
    }
  }
}

export const twelveDataService = new TwelveDataService();
export default twelveDataService;
