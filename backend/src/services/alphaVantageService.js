// src/services/alphaVantageService.js
import axios from 'axios';
import config from '../config/env.js';
import { cacheManager } from '../middleware/cacheManager.js';
import { quotaManager } from '../middleware/quotaManager.js';
import { ApiError } from '../middleware/errorHandler.js';

class AlphaVantageService {
  constructor() {
    this.apiKey = config.alphaVantage.apiKey;
    this.baseUrl = config.alphaVantage.baseUrl;
  }

  /**
   * Récupérer le prix actuel (Global Quote)
   */
  async getQuote(ticker) {
    const cacheKey = `av_quote_${ticker}`;

    const cachedData = cacheManager.get(cacheKey);
    if (cachedData) {
      console.log(`✅ Cache hit: ${cacheKey}`);
      return cachedData;
    }

    if (!quotaManager.increment('alphavantage')) {
      const waitTime = quotaManager.getWaitTime('alphavantage');
      throw new ApiError(
        `Quota Alpha Vantage atteint. Attendez ${Math.ceil(waitTime / 1000)}s`,
        429,
        'alphavantage'
      );
    }

    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          function: 'GLOBAL_QUOTE',
          symbol: ticker,
          apikey: this.apiKey
        }
      });

      if (!response.data || !response.data['Global Quote']) {
        throw new Error(`Ticker "${ticker}" non trouvé`);
      }

      const quote = response.data['Global Quote'];

      if (!quote['05. price']) {
        throw new Error(`Données incomplètes pour ${ticker}`);
      }

      const data = {
        ticker: quote['01. symbol'] || ticker,
        current: parseFloat(quote['05. price']),
        high: parseFloat(quote['03. high'] || 0),
        low: parseFloat(quote['04. low'] || 0),
        open: parseFloat(quote['02. open'] || 0),
        previousClose: parseFloat(quote['08. previous close'] || 0),
        volume: quote['06. volume'] || 0,
        change: parseFloat(quote['09. change'] || 0),
        changePercent: quote['10. change percent'] || '0%',
        source: 'alphavantage',
        timestamp: new Date().toISOString()
      };

      cacheManager.set(cacheKey, data, config.cache.price);
      console.log(`✅ Alpha Vantage - Quote ${ticker}: $${quote['05. price']}`);
      return data;
    } catch (error) {
      throw new ApiError(
        `Erreur Alpha Vantage Quote: ${error.message}`,
        error.response?.status || 500,
        'alphavantage',
        error
      );
    }
  }

  /**
   * Récupérer l'historique journalier (TIME_SERIES_DAILY)
   */
  async getHistoricalPrices(ticker, days = 30) {
    const cacheKey = `av_history_${ticker}_${days}`;

    const cachedData = cacheManager.get(cacheKey);
    if (cachedData) {
      console.log(`✅ Cache hit: ${cacheKey}`);
      return cachedData;
    }

    if (!quotaManager.increment('alphavantage')) {
      const waitTime = quotaManager.getWaitTime('alphavantage');
      throw new ApiError(
        `Quota Alpha Vantage atteint. Attendez ${Math.ceil(waitTime / 1000)}s`,
        429,
        'alphavantage'
      );
    }

    try {
      const outputsize = days > 100 ? 'full' : 'compact';

      const response = await axios.get(this.baseUrl, {
        params: {
          function: 'TIME_SERIES_DAILY',
          symbol: ticker,
          outputsize: outputsize,
          apikey: this.apiKey
        }
      });

      if (!response.data || !response.data['Time Series (Daily)']) {
        throw new Error(`Pas d'historique trouvé pour ${ticker}`);
      }

      const timeSeries = response.data['Time Series (Daily)'];
      const allDates = Object.keys(timeSeries);
      const selectedDates = allDates.slice(0, days);
      
      const prices = selectedDates.map(date => parseFloat(timeSeries[date]['4. close']));

      const data = {
        ticker,
        prices: prices.reverse(),
        dates: selectedDates.reverse(),
        count: prices.length,
        source: 'alphavantage',
        timestamp: new Date().toISOString()
      };

      cacheManager.set(cacheKey, data, config.cache.historical);
      console.log(`✅ Alpha Vantage - Historique ${ticker}: ${prices.length} prix`);
      return data;
    } catch (error) {
      console.error(`Erreur historique Alpha Vantage ${ticker}:`, error.message);
      throw new ApiError(
        `Erreur historique Alpha Vantage: ${error.message}`,
        error.response?.status || 500,
        'alphavantage',
        error
      );
    }
  }

  /**
   * Rechercher un symbole (SYMBOL_SEARCH)
   */
  async searchSymbol(query) {
    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          function: 'SYMBOL_SEARCH',
          keywords: query,
          apikey: this.apiKey
        }
      });

      if (!response.data || !response.data.bestMatches) {
        return {
          results: [],
          query,
          count: 0,
          source: 'alphavantage'
        };
      }

      return {
        results: response.data.bestMatches.map(m => ({
          symbol: m['1. symbol'],
          name: m['2. name'],
          type: m['3. type'],
          region: m['4. region'],
          marketOpen: m['5. marketOpen'],
          marketClose: m['6. marketClose'],
          timezone: m['7. timezone'],
          currency: m['8. currency']
        })),
        query,
        count: response.data.bestMatches.length,
        source: 'alphavantage',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error(`Erreur recherche Alpha Vantage: ${error.message}`);
      throw new ApiError(
        `Erreur recherche Alpha Vantage: ${error.message}`,
        error.response?.status || 500,
        'alphavantage',
        error
      );
    }
  }

  /**
   * Récupérer les données intraday (TIME_SERIES_INTRADAY)
   */
  async getIntraday(ticker, interval = '60min') {
    const cacheKey = `av_intraday_${ticker}_${interval}`;

    const cachedData = cacheManager.get(cacheKey);
    if (cachedData) {
      console.log(`✅ Cache hit: ${cacheKey}`);
      return cachedData;
    }

    if (!quotaManager.increment('alphavantage')) {
      const waitTime = quotaManager.getWaitTime('alphavantage');
      throw new ApiError(
        `Quota Alpha Vantage atteint. Attendez ${Math.ceil(waitTime / 1000)}s`,
        429,
        'alphavantage'
      );
    }

    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          function: 'TIME_SERIES_INTRADAY',
          symbol: ticker,
          interval: interval,
          apikey: this.apiKey
        }
      });

      const timeSeriesKey = Object.keys(response.data).find(key => key.startsWith('Time Series'));
      
      if (!response.data || !timeSeriesKey) {
        throw new Error(`Pas de données intraday pour ${ticker}`);
      }

      const timeSeries = response.data[timeSeriesKey];
      const dates = Object.keys(timeSeries).slice(0, 20);
      const prices = dates.map(date => parseFloat(timeSeries[date]['4. close']));

      const data = {
        ticker,
        interval,
        prices: prices.reverse(),
        dates: dates.reverse(),
        count: prices.length,
        source: 'alphavantage',
        timestamp: new Date().toISOString()
      };

      cacheManager.set(cacheKey, data, config.cache.historical);
      console.log(`✅ Alpha Vantage - Intraday ${ticker}: ${prices.length} points`);
      return data;
    } catch (error) {
      throw new ApiError(
        `Erreur intraday Alpha Vantage: ${error.message}`,
        error.response?.status || 500,
        'alphavantage',
        error
      );
    }
  }

  /**
   * Récupérer données Euronext Paris (EUR)
   * Format : SYMBOL.PA pour Alpha Vantage
   */
  async getEuronextParis(ticker) {
    const cacheKey = `av_paris_${ticker}`;

    const cachedData = cacheManager.get(cacheKey);
    if (cachedData) {
      console.log(`✅ Cache hit: ${cacheKey}`);
      return cachedData;
    }

    if (!quotaManager.increment('alphavantage')) {
      const waitTime = quotaManager.getWaitTime('alphavantage');
      throw new ApiError(
        `Quota Alpha Vantage atteint. Attendez ${Math.ceil(waitTime / 1000)}s`,
        429,
        'alphavantage'
      );
    }

    try {
      // 🇫🇷 Mapping des tickers Euronext Paris (.PA = Paris)
      const symbolMap = {
        'TTEF': 'TTE.PA',      // TotalEnergies
        'TTE': 'TTE.PA',
        'SAF': 'SAF.PA',       // Safran
        'AIR': 'AIR.PA',       // Airbus
        'OR': 'OR.PA',         // L'Oréal
        'MC': 'MC.PA',         // LVMH
        'RI': 'RI.PA',         // Pernod Ricard
        'FP': 'FP.PA',         // Kering
        'BN': 'BN.PA',         // Danone
        'SAN': 'SAN.PA',       // Sanofi
        'CS': 'CS.PA',         // AXA
      };

      const symbol = symbolMap[ticker.toUpperCase()] || `${ticker.toUpperCase()}.PA`;

      const response = await axios.get(this.baseUrl, {
        params: {
          function: 'GLOBAL_QUOTE',
          symbol: symbol,
          apikey: this.apiKey
        }
      });

      if (!response.data || !response.data['Global Quote']) {
        throw new Error(`Ticker "${ticker}" non trouvé sur Euronext Paris`);
      }

      const quote = response.data['Global Quote'];

      if (!quote['05. price']) {
        throw new Error(`Données incomplètes pour ${ticker}`);
      }

      const data = {
        ticker: ticker.toUpperCase(),
        symbol: symbol,
        market: '🇫🇷 Euronext Paris',
        exchange: 'EPA (XPAR)',
        currency: 'EUR',
        current: parseFloat(quote['05. price']),
        high: parseFloat(quote['03. high'] || 0),
        low: parseFloat(quote['04. low'] || 0),
        open: parseFloat(quote['02. open'] || 0),
        previousClose: parseFloat(quote['08. previous close'] || 0),
        volume: quote['06. volume'] || 0,
        change: parseFloat(quote['09. change'] || 0),
        changePercent: quote['10. change percent'] || '0%',
        source: 'alphavantage',
        timestamp: new Date().toISOString()
      };

      cacheManager.set(cacheKey, data, config.cache.price);
      console.log(`✅ Alpha Vantage - Euronext Paris ${symbol}: €${quote['05. price']}`);
      return data;
    } catch (error) {
      throw new ApiError(
        `Erreur Euronext Paris: ${error.message}`,
        error.response?.status || 500,
        'alphavantage',
        error
      );
    }
  }

  /**
   * Analyse technique Euronext Paris
   */
  async getEuronextAnalysis(ticker) {
    const cacheKey = `av_paris_analysis_${ticker}`;

    const cachedData = cacheManager.get(cacheKey);
    if (cachedData) {
      console.log(`✅ Cache hit: ${cacheKey}`);
      return cachedData;
    }

    if (!quotaManager.increment('alphavantage')) {
      const waitTime = quotaManager.getWaitTime('alphavantage');
      throw new ApiError(
        `Quota Alpha Vantage atteint. Attendez ${Math.ceil(waitTime / 1000)}s`,
        429,
        'alphavantage'
      );
    }

    try {
      // 🇫🇷 Mapping des tickers Euronext Paris (.PA = Paris)
      const symbolMap = {
        'TTEF': 'TTE.PA',
        'TTE': 'TTE.PA',
        'SAF': 'SAF.PA',
        'AIR': 'AIR.PA',
        'OR': 'OR.PA',
        'MC': 'MC.PA',
        'RI': 'RI.PA',
        'FP': 'FP.PA',
        'BN': 'BN.PA',
        'SAN': 'SAN.PA',
        'CS': 'CS.PA',
      };

      const symbol = symbolMap[ticker.toUpperCase()] || `${ticker.toUpperCase()}.PA`;
      const outputsize = 'full';

      const response = await axios.get(this.baseUrl, {
        params: {
          function: 'TIME_SERIES_DAILY',
          symbol: symbol,
          outputsize: outputsize,
          apikey: this.apiKey
        }
      });

      if (!response.data || !response.data['Time Series (Daily)']) {
        throw new Error(`Pas d'historique trouvé pour ${ticker}`);
      }

      const timeSeries = response.data['Time Series (Daily)'];
      const allDates = Object.keys(timeSeries);
      const selectedDates = allDates.slice(0, 20);
      
      const prices = selectedDates.map(date => parseFloat(timeSeries[date]['4. close']));

      const data = {
        ticker: ticker.toUpperCase(),
        symbol: symbol,
        market: '🇫🇷 Euronext Paris',
        exchange: 'EPA (XPAR)',
        currency: 'EUR',
        prices: prices.reverse(),
        dates: selectedDates.reverse(),
        count: prices.length,
        source: 'alphavantage',
        timestamp: new Date().toISOString()
      };

      cacheManager.set(cacheKey, data, config.cache.historical);
      console.log(`✅ Alpha Vantage - Analyse Euronext ${symbol}: ${prices.length} prix`);
      return data;
    } catch (error) {
      console.error(`Erreur analyse Euronext ${ticker}:`, error.message);
      throw new ApiError(
        `Erreur analyse Euronext: ${error.message}`,
        error.response?.status || 500,
        'alphavantage',
        error
      );
    }
  }
}

export const alphaVantageService = new AlphaVantageService();
export default alphaVantageService;
