// backend/src/services/internationalTickerService.js
// SERVICE TICKERS INTERNATIONAUX - Alpha Vantage + TICKER FORMATTER

import axios from 'axios';
import NodeCache from 'node-cache';
import { formatTickerForAlphaVantage } from '../utils/tickerFormatter.js';

const cache = new NodeCache({ stdTTL: 3600 });
const ALPHA_API_KEY_1 = process.env.ALPHA_VANTAGE_API_KEY_1;
const ALPHA_API_KEY_2 = process.env.ALPHA_VANTAGE_API_KEY_2;

let currentKeyIndex = 0;

/**
 * 🔄 Rotation 2 clés Alpha Vantage
 */
function getAlphaKey() {
  const key = currentKeyIndex === 0 ? ALPHA_API_KEY_1 : ALPHA_API_KEY_2;
  currentKeyIndex = 1 - currentKeyIndex;
  return key;
}

/**
 * 📡 Récupérer quote via Alpha Vantage
 * Avec conversion automatique du format ticker
 */
export async function getInternationalQuote(ticker) {
  try {
    console.log(`📡 Alpha Vantage: ${ticker}...`);

    const cacheKey = `alpha_quote_${ticker}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      console.log(`✅ Cache hit: ${ticker}`);
      return cached;
    }

    const apiKey = getAlphaKey();
    
    // 🔄 CONVERSION du ticker pour Alpha Vantage
    const formattedTicker = formatTickerForAlphaVantage(ticker);
    console.log(`🔄 Converti: ${ticker} → ${formattedTicker}`);

    const response = await axios.get('https://www.alphavantage.co/query', {
      params: {
        function: 'GLOBAL_QUOTE',
        symbol: formattedTicker,  // ← UTILISER TICKER FORMATÉ
        apikey: apiKey
      },
      timeout: 10000
    });

    const quote = response.data['Global Quote'];

    if (!quote || !quote['05. price']) {
      console.warn(`❌ ${ticker} (formaté: ${formattedTicker}) not found`);
      return null;
    }

    const data = {
      ticker: ticker,  // Garder le ticker original
      formattedTicker: formattedTicker,
      c: parseFloat(quote['05. price']),
      price: parseFloat(quote['05. price']),
      d: parseFloat(quote['09. change']) || 0,
      change: parseFloat(quote['09. change']) || 0,
      dp: parseFloat(quote['10. change percent']?.replace('%', '')) || 0,
      changePercent: parseFloat(quote['10. change percent']?.replace('%', '')) || 0,
      h: parseFloat(quote['03. high']) || 0,
      high: parseFloat(quote['03. high']) || 0,
      l: parseFloat(quote['04. low']) || 0,
      low: parseFloat(quote['04. low']) || 0,
      v: parseInt(quote['06. volume']) || 0,
      volume: parseInt(quote['06. volume']) || 0
    };

    cache.set(cacheKey, data, 300);  // 5 min cache
    console.log(`✅ ${ticker}: $${data.price}`);

    return data;
  } catch (error) {
    console.error(`❌ Alpha Quote error for ${ticker}:`, error.message);
    return null;
  }
}

/**
 * 📊 Récupérer fundamentals via Alpha Vantage
 * Avec conversion automatique du format ticker
 */
export async function getInternationalFundamentals(ticker) {
  try {
    console.log(`📊 Alpha Fundamentals: ${ticker}...`);

    const cacheKey = `alpha_fund_${ticker}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      console.log(`✅ Cache hit: ${ticker} fundamentals`);
      return cached;
    }

    const apiKey = getAlphaKey();

    // 🔄 CONVERSION du ticker
    const formattedTicker = formatTickerForAlphaVantage(ticker);
    console.log(`🔄 Converti: ${ticker} → ${formattedTicker}`);

    const response = await axios.get('https://www.alphavantage.co/query', {
      params: {
        function: 'OVERVIEW',
        symbol: formattedTicker,  // ← UTILISER TICKER FORMATÉ
        apikey: apiKey
      },
      timeout: 10000
    });

    const overview = response.data;

    // Vérifier si nous avons des données
    if (!overview || Object.keys(overview).length === 0) {
      console.warn(`⚠️ No fundamentals data for ${ticker} (${formattedTicker})`);
      return null;
    }

    const fundamentals = {
      ticker: ticker,  // Garder original
      formattedTicker: formattedTicker,
      name: overview.Name || ticker,
      sector: overview.Sector || 'Unknown',
      industry: overview.Industry || 'Unknown',
      marketCap: parseInt(overview.MarketCapitalization) || 0,
      peRatio: parseFloat(overview.PERatio) || null,
      pbRatio: parseFloat(overview.PriceToBookRatio) || null,
      pegRatio: parseFloat(overview.PEGRatio) || null,
      dividendYield: parseFloat(overview.DividendYield) || 0,
      roE: parseFloat(overview.ReturnOnEquityTTM) || 0,
      roA: parseFloat(overview.ReturnOnAssetsTTM) || 0,
      metric: {
        peRatio: parseFloat(overview.PERatio) || null,
        pbRatio: parseFloat(overview.PriceToBookRatio) || null,
        pegRatio: parseFloat(overview.PEGRatio) || null,
        roe: parseFloat(overview.ReturnOnEquityTTM) || 0,
        roa: parseFloat(overview.ReturnOnAssetsTTM) || 0
      }
    };

    cache.set(cacheKey, fundamentals, 3600);  // 1h cache
    console.log(`✅ Fundamentals: ${ticker}`);

    return fundamentals;
  } catch (error) {
    console.error(`❌ Alpha Fundamentals error for ${ticker}:`, error.message);
    return null;
  }
}

/**
 * 📈 Récupérer historique prix (derniers N jours)
 * Avec conversion automatique du format ticker
 */
export async function getInternationalPriceHistory(ticker, days = 100) {
  try {
    console.log(`📈 Alpha History: ${ticker} (${days} days)...`);

    const cacheKey = `alpha_hist_${ticker}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      console.log(`✅ Cache hit: ${ticker} history`);
      return cached.slice(0, days);
    }

    const apiKey = getAlphaKey();

    // 🔄 CONVERSION du ticker
    const formattedTicker = formatTickerForAlphaVantage(ticker);
    console.log(`🔄 Converti: ${ticker} → ${formattedTicker}`);

    const response = await axios.get('https://www.alphavantage.co/query', {
      params: {
        function: 'TIME_SERIES_DAILY',
        symbol: formattedTicker,  // ← UTILISER TICKER FORMATÉ
        outputsize: 'full',
        apikey: apiKey
      },
      timeout: 15000
    });

    const timeSeries = response.data['Time Series (Daily)'];

    if (!timeSeries) {
      console.warn(`❌ No time series for ${ticker} (${formattedTicker})`);
      return [];
    }

    const prices = Object.entries(timeSeries)
      .map(([date, data]) => ({
        date,
        open: parseFloat(data['1. open']),
        high: parseFloat(data['2. high']),
        low: parseFloat(data['3. low']),
        close: parseFloat(data['4. close']),
        volume: parseInt(data['5. volume'])
      }))
      .slice(0, days);

    cache.set(cacheKey, prices, 3600);  // 1h cache
    console.log(`✅ ${prices.length} jours: ${ticker}`);

    return prices;
  } catch (error) {
    console.error(`❌ Alpha History error for ${ticker}:`, error.message);
    return [];
  }
}

/**
 * 🔍 Test ticker - Vérifier si disponible sur Alpha Vantage
 */
export async function testTickerAvailability(ticker) {
  try {
    console.log(`🔍 Testing ticker availability: ${ticker}...`);

    const formattedTicker = formatTickerForAlphaVantage(ticker);
    const apiKey = getAlphaKey();

    const response = await axios.get('https://www.alphavantage.co/query', {
      params: {
        function: 'GLOBAL_QUOTE',
        symbol: formattedTicker,
        apikey: apiKey
      },
      timeout: 10000
    });

    const quote = response.data['Global Quote'];
    const isAvailable = quote && quote['05. price'];

    console.log(
      isAvailable 
        ? `✅ ${ticker} is available` 
        : `❌ ${ticker} is NOT available`
    );

    return {
      ticker,
      formattedTicker,
      available: isAvailable,
      price: isAvailable ? parseFloat(quote['05. price']) : null
    };
  } catch (error) {
    console.error(`❌ Availability test error for ${ticker}:`, error.message);
    return { ticker, available: false, error: error.message };
  }
}

export default {
  getInternationalQuote,
  getInternationalFundamentals,
  getInternationalPriceHistory,
  testTickerAvailability
};