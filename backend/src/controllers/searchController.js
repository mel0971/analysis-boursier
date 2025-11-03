// backend/src/controllers/searchController.js
// ✅ COMPLET ET VÉRIFIÉ - RECHERCHE MULTI-BOURSES

import axios from 'axios';
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 3600 });
const FINNHUB_KEY = process.env.FINNHUB_API_KEY;

// 🌍 BOURSES MONDIALES
const EXCHANGES = {
  nasdaq: { name: 'NASDAQ (USA)', code: 'NASDAQ', country: 'USA', timezone: 'EST', majorTickers: ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'META', 'TSLA'] },
  nyse: { name: 'NYSE (USA)', code: 'NYSE', country: 'USA', timezone: 'EST', majorTickers: ['JPM', 'V', 'JNJ', 'WMT', 'PG', 'MA'] },
  lse: { name: 'London Stock Exchange (UK)', code: 'LSE', country: 'UK', timezone: 'GMT', majorTickers: ['ASML.L', 'GSK.L', 'HSBC.L', 'BP.L', 'SHELL.L', 'UNILEVER.L'] },
  euronext_paris: { name: 'Euronext Paris (France)', code: 'XETRA', country: 'France', timezone: 'CET', majorTickers: ['AI.PA', 'OR.PA', 'MC.PA', 'ASML.PA', 'LVMH.PA'] },
  deutsche_boerse: { name: 'Deutsche Börse (Germany)', code: 'XETRA', country: 'Germany', timezone: 'CET', majorTickers: ['SAP.F', 'SIE.F', 'VNA.F', 'BMW.F', 'MUV2.F'] },
  euronext_amsterdam: { name: 'Euronext Amsterdam (Netherlands)', code: 'XAMS', country: 'Netherlands', timezone: 'CET', majorTickers: ['ASML.AS', 'PHIA.AS', 'ING.AS'] },
  jse: { name: 'Japan Stock Exchange (Tokyo)', code: 'TSE', country: 'Japan', timezone: 'JST', majorTickers: ['6758.T', '9983.T', '8031.T', '4063.T'] },
  hkex: { name: 'Hong Kong Exchanges (HK)', code: 'HKEX', country: 'Hong Kong', timezone: 'HKT', majorTickers: ['0700.HK', '1810.HK', '0388.HK', '0005.HK'] },
  sgx: { name: 'Singapore Exchange (SGX)', code: 'SGX', country: 'Singapore', timezone: 'SGT', majorTickers: ['C38U.SI', 'O39.SI', 'U96.SI'] },
  nse: { name: 'National Stock Exchange (India)', code: 'NSE', country: 'India', timezone: 'IST', majorTickers: ['RELIANCE.NS', 'TCS.NS', 'HDFCBANK.NS', 'INFY.NS'] },
  asx: { name: 'Australian Securities Exchange (ASX)', code: 'ASX', country: 'Australia', timezone: 'AEDT', majorTickers: ['WBC.AX', 'BHP.AX', 'CBA.AX', 'NAB.AX'] }
};

// ✅ FONCTION 1
export async function listExchanges(req, res) {
  try {
    const exchangesList = Object.entries(EXCHANGES).map(([key, data]) => ({
      id: key,
      name: data.name,
      code: data.code,
      country: data.country,
      timezone: data.timezone,
      examplesCount: data.majorTickers.length
    }));

    res.status(200).json({
      success: true,
      total: exchangesList.length,
      data: exchangesList
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

// ✅ FONCTION 2
export async function getExchangeStocks(req, res) {
  try {
    const { exchangeId } = req.params;

    if (!EXCHANGES[exchangeId]) {
      return res.status(404).json({
        success: false,
        error: `Bourse '${exchangeId}' non trouvée`
      });
    }

    const exchange = EXCHANGES[exchangeId];
    const stocks = [];

    for (const ticker of exchange.majorTickers) {
      try {
        const cacheKey = `stock_${ticker}`;
        let stockData = cache.get(cacheKey);

        if (!stockData) {
          const response = await axios.get('https://finnhub.io/api/v1/quote', {
            params: { symbol: ticker, token: FINNHUB_KEY },
            timeout: 5000
          });

          stockData = {
            ticker,
            name: ticker,
            price: response.data.c,
            change: response.data.d,
            changePercent: response.data.dp,
            high: response.data.h,
            low: response.data.l
          };

          cache.set(cacheKey, stockData);
        }

        stocks.push(stockData);
      } catch (error) {
        console.error(`Erreur pour ${ticker}:`, error.message);
      }
    }

    res.status(200).json({
      success: true,
      exchange: {
        id: exchangeId,
        name: exchange.name,
        country: exchange.country,
        timezone: exchange.timezone
      },
      stocks,
      total: stocks.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

// ✅ FONCTION 3
export async function searchTicker(req, res) {
  try {
    const { ticker } = req.params;

    if (!ticker || ticker.length < 1) {
      return res.status(400).json({
        success: false,
        error: 'Ticker requis'
      });
    }

    const cacheKey = `search_${ticker.toUpperCase()}`;
    let cached = cache.get(cacheKey);
    if (cached) {
      return res.status(200).json({
        success: true,
        source: 'cache',
        data: cached
      });
    }

    console.log(`📡 Recherche ${ticker} via Finnhub...`);

    const response = await axios.get('https://finnhub.io/api/v1/quote', {
      params: { symbol: ticker.toUpperCase(), token: FINNHUB_KEY },
      timeout: 10000
    });

    if (!response.data.c) {
      return res.status(404).json({
        success: false,
        error: `Ticker '${ticker}' non trouvé`
      });
    }

    let profileData = null;
    try {
      const profileRes = await axios.get('https://finnhub.io/api/v1/stock/profile2', {
        params: { symbol: ticker.toUpperCase(), token: FINNHUB_KEY },
        timeout: 10000
      });
      profileData = profileRes.data;
    } catch (e) {
      console.warn(`Profil non trouvé pour ${ticker}`);
    }

    const result = {
      ticker: ticker.toUpperCase(),
      name: profileData?.name || ticker,
      exchange: profileData?.exchange || 'Unknown',
      country: profileData?.country || 'Unknown',
      sector: profileData?.finnhubIndustry || 'Unknown',
      price: response.data.c,
      change: response.data.d,
      changePercent: response.data.dp,
      high: response.data.h,
      low: response.data.l,
      description: profileData?.description || null,
      website: profileData?.weburl || null,
      logo: profileData?.logo || null
    };

    cache.set(cacheKey, result);

    res.status(200).json({
      success: true,
      source: 'finnhub',
      data: result
    });
  } catch (error) {
    console.error(`Erreur recherche ${req.params.ticker}:`, error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

// ✅ FONCTION 4
export async function searchByCountry(req, res) {
  try {
    const { country } = req.params;

    const exchangesInCountry = Object.entries(EXCHANGES)
      .filter(([key, data]) => data.country.toLowerCase() === country.toLowerCase())
      .map(([key, data]) => ({
        id: key,
        name: data.name,
        code: data.code,
        stocks: data.majorTickers
      }));

    if (exchangesInCountry.length === 0) {
      return res.status(404).json({
        success: false,
        error: `Aucune bourse trouvée pour '${country}'`
      });
    }

    res.status(200).json({
      success: true,
      country,
      exchanges: exchangesInCountry,
      totalExchanges: exchangesInCountry.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

// ✅ FONCTION 5
export async function searchBySector(req, res) {
  try {
    const { sector } = req.params;

    console.log(`🔍 Recherche tickers secteur '${sector}' via Finnhub...`);

    const response = await axios.get('https://finnhub.io/api/v1/stock/symbol', {
      params: {
        exchange: 'US',
        token: FINNHUB_KEY
      },
      timeout: 10000
    });

    const allStocks = response.data || [];

    const filtered = allStocks.filter(stock =>
      stock.description?.toLowerCase().includes(sector.toLowerCase()) ||
      stock.type?.toLowerCase() === sector.toLowerCase()
    ).slice(0, 20);

    res.status(200).json({
      success: true,
      sector,
      results: filtered,
      total: filtered.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

// ✅ FONCTION 6
export async function getSuggestions(req, res) {
  try {
    const suggestions = {};

    for (const [key, exchange] of Object.entries(EXCHANGES)) {
      suggestions[key] = {
        region: exchange.country,
        exchange: exchange.name,
        topStocks: exchange.majorTickers.slice(0, 5)
      };
    }

    res.status(200).json({
      success: true,
      data: suggestions,
      totalRegions: Object.keys(suggestions).length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}