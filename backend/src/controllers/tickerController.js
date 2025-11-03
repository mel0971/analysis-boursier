// src/controllers/tickerController.js
// ✅ VERSION COMPLÈTE - USA + INTERNATIONAL + SCORING

import finnhubService from '../services/finnhubService.js';
import alphaVantageService from '../services/alphaVantageService.js';
import technicalAnalysisService from '../services/technicalAnalysisService.js';
import * as scoringService from '../services/scoringService.js';
import * as internationalService from '../services/internationalTickerService.js';
import { tryCatchWrapper } from '../middleware/errorHandler.js';
import { quotaManager } from '../middleware/quotaManager.js';

// ========== HELPERS ==========

/**
 * 🌍 Détecter si ticker est INTERNATIONAL
 * Format: AI.PA, OR.PA, TCS.NS, ASML.AS, 0700.HK, 6758.T, etc.
 */
function isInternationalTicker(ticker) {
  return ticker.includes('.') || ticker.endsWith('NS') || ticker.endsWith('T') || ticker.includes('HK');
}

/**
 * 📊 Détecter si ticker est USA
 */
function isUSATicker(ticker) {
  return !isInternationalTicker(ticker);
}

// ========== ROUTE PRINCIPALE: /latest (USA + INTERNATIONAL + SCORING) ==========

/**
 * GET /api/v1/ticker/:ticker/latest
 * 📊 ROUTE PRINCIPALE - Récupère TOUT + SCORING
 * Supporte: USA (AAPL) et International (AI.PA, TCS.NS, etc.)
 */
export const getTickerLatest = tryCatchWrapper(async (req, res) => {
  const { ticker } = req.params;

  if (!ticker) {
    return res.status(400).json({ success: false, error: 'Ticker requis' });
  }

  console.log(`🔍 [LATEST] Récupération complète: ${ticker}...`);

  // 🌍 DÉTECTION: USA vs INTERNATIONAL
  if (isInternationalTicker(ticker)) {
    console.log(`📡 [INTERNATIONAL] ${ticker} → Alpha Vantage`);
    return await getTickerInternational(ticker, res);
  } else {
    console.log(`🇺🇸 [USA] ${ticker} → Finnhub + Scoring`);
    return await getTickerUSA(ticker, res);
  }
});

/**
 * 🇺🇸 TICKERS USA - Finnhub + Scoring complet
 */
async function getTickerUSA(ticker, res) {
  try {
    const tickerUpper = ticker.toUpperCase();

    // 1️⃣ Quote
    const quote = await finnhubService.getQuote(tickerUpper);
    
    // 2️⃣ Profile
    const profile = await finnhubService.getCompanyProfile(tickerUpper);
    
    // 3️⃣ News (pour sentiment)
    const news = await finnhubService.getNews(tickerUpper);
    
    // 4️⃣ Historique (pour techniques + fundamentals)
    const priceHistory = await finnhubService.getHistoricalPrices(tickerUpper, 60);
    
    if (!priceHistory || priceHistory.prices.length === 0) {
      return res.status(404).json({
        success: false,
        error: `Impossible de récupérer les données pour ${ticker}`,
        ticker: tickerUpper
      });
    }

    // 5️⃣ Analyse technique
    const technicalAnalysis = await technicalAnalysisService.getCompleteAnalysis(
      tickerUpper,
      priceHistory.prices
    );

    // 6️⃣ Récupérer metrics/fundamentals
    let fundamentals = null;
    try {
      const metricsRes = await finnhubService.getMetrics(tickerUpper);
      fundamentals = metricsRes?.metric || null;
    } catch (e) {
      console.warn(`⚠️ Fundamentals not available for ${tickerUpper}`);
    }

    // 7️⃣ SCORING COMPLET
    const scoring = await scoringService.performCompleteScoring(
      tickerUpper,
      fundamentals || {},
      news || [],
      {
        rsi: technicalAnalysis.indicators?.rsi?.value,
        macdSignal: technicalAnalysis.indicators?.macd?.interpretation || 'neutre',
        currentPrice: quote.c,
        ma50: technicalAnalysis.indicators?.movingAverages?.ma50,
        ma200: technicalAnalysis.indicators?.movingAverages?.ma200
      }
    );

    const result = {
      success: true,
      ticker: tickerUpper,
      market: '🇺🇸 USA (Finnhub)',
      timestamp: new Date().toISOString(),
      
      quote: {
        price: quote.c,
        change: quote.d,
        changePercent: quote.dp,
        high: quote.h,
        low: quote.l,
        volume: quote.v
      },

      profile: {
        name: profile?.name || tickerUpper,
        exchange: profile?.exchange || 'UNKNOWN',
        country: profile?.country || 'USA',
        sector: profile?.finnhubIndustry || 'Unknown',
        logo: profile?.logo || null,
        description: profile?.description || null
      },

      technicals: {
        rsi: technicalAnalysis.indicators?.rsi,
        macd: technicalAnalysis.indicators?.macd,
        bollinger: technicalAnalysis.indicators?.bollinger,
        movingAverages: technicalAnalysis.indicators?.movingAverages,
        signal: technicalAnalysis.signal
      },

      fundamentals: fundamentals ? {
        peRatio: fundamentals.peRatio,
        pbRatio: fundamentals.pbRatio,
        pegRatio: fundamentals.pegRatio,
        evEbitda: fundamentals.evEbitda,
        roe: fundamentals.roe,
        roa: fundamentals.roa,
        netMargin: fundamentals.netMargin,
        debtToEquity: fundamentals.debtToEquity
      } : null,

      news: {
        count: news?.length || 0,
        recent: news?.slice(0, 3) || []
      },

      scoring: {
        scoreGlobal: scoring.scoreGlobal,
        recommandation: scoring.recommandation,
        force: scoring.force,
        raison: scoring.raison,
        detailScores: scoring.detailScores,
        weights: scoring.weights
      },

      metadata: {
        source: 'Finnhub',
        currency: 'USD',
        updateInterval: '5 minutes',
        technicalIndicators: ['RSI', 'MACD', 'Bollinger', 'MA20/50/200'],
        dataPoints: {
          priceHistory: priceHistory.prices.length,
          newsArticles: news?.length || 0
        }
      }
    };

    res.json(result);

  } catch (error) {
    console.error(`❌ [USA] Error for ${ticker}:`, error.message);
    res.status(500).json({
      success: false,
      error: error.message,
      ticker: ticker.toUpperCase()
    });
  }
}

/**
 * 🌍 TICKERS INTERNATIONAUX - Alpha Vantage + Scoring
 */
async function getTickerInternational(ticker, res) {
  try {
    console.log(`[INTL] Fetching ${ticker}...`);

    // 1️⃣ Quote
    const quote = await internationalService.getInternationalQuote(ticker);
    if (!quote) {
      return res.status(404).json({
        success: false,
        error: `International ticker ${ticker} not found`,
        ticker
      });
    }

    // 2️⃣ Fundamentals
    const fundamentals = await internationalService.getInternationalFundamentals(ticker);

    // 3️⃣ Prix history
    const priceHistory = await internationalService.getInternationalPriceHistory(ticker, 200);

    // 4️⃣ Calcul technique basique
    const technicalData = calculateTechnicalIndicators(priceHistory, quote.price);

    // 5️⃣ SCORING
    const scoring = await scoringService.performCompleteScoring(
      ticker,
      fundamentals || {},
      [],
      technicalData
    );

    const result = {
      success: true,
      ticker,
      market: '🌍 International (Alpha Vantage)',
      timestamp: new Date().toISOString(),

      quote: {
        price: quote.price,
        change: quote.change,
        changePercent: quote.changePercent,
        high: quote.high,
        low: quote.low,
        volume: quote.volume
      },

      profile: fundamentals ? {
        name: fundamentals.name,
        sector: fundamentals.sector,
        industry: fundamentals.industry,
        marketCap: fundamentals.marketCap,
        country: 'Multiple'
      } : null,

      fundamentals: fundamentals ? {
        peRatio: fundamentals.peRatio,
        pbRatio: fundamentals.pbRatio,
        pegRatio: fundamentals.pegRatio,
        evEbitda: fundamentals.evEbitda,
        roe: fundamentals.roE,
        roa: fundamentals.roA,
        dividendYield: fundamentals.dividendYield
      } : null,

      technicals: technicalData ? {
        rsi: technicalData.rsi,
        macdSignal: technicalData.macdSignal,
        ma50: technicalData.ma50,
        ma200: technicalData.ma200,
        priceVsMA: technicalData.currentPrice > (technicalData.ma200 || 0) ? 'above MA200' : 'below MA200'
      } : null,

      scoring: {
        scoreGlobal: scoring.scoreGlobal,
        recommandation: scoring.recommandation,
        force: scoring.force,
        raison: scoring.raison,
        detailScores: scoring.detailScores,
        weights: scoring.weights
      },

      metadata: {
        source: 'Alpha Vantage',
        dataPoints: {
          priceHistory: priceHistory?.length || 0,
          fundamentalsAvailable: !!fundamentals
        }
      }
    };

    res.json(result);

  } catch (error) {
    console.error(`❌ [INTL] Error for ${ticker}:`, error.message);
    res.status(500).json({
      success: false,
      error: error.message,
      ticker
    });
  }
}

/**
 * 📊 Calculer RSI + Moyennes Mobiles (pour international)
 */
function calculateTechnicalIndicators(priceHistory, currentPrice) {
  if (!priceHistory || priceHistory.length < 2) {
    return { rsi: null, macdSignal: 'neutre', currentPrice, ma50: null, ma200: null };
  }

  // MA50
  const ma50 = priceHistory.length >= 50
    ? priceHistory.slice(0, 50).reduce((sum, p) => sum + p.close, 0) / 50
    : null;

  // MA200
  const ma200 = priceHistory.length >= 200
    ? priceHistory.slice(0, 200).reduce((sum, p) => sum + p.close, 0) / 200
    : null;

  // RSI (14 jours)
  const rsi = calculateRSI(priceHistory);

  return {
    rsi,
    macdSignal: ma50 && currentPrice > ma50 ? 'haussier' : 'baissier',
    currentPrice,
    ma50,
    ma200
  };
}

/**
 * 📈 Calculer RSI (International)
 */
function calculateRSI(priceHistory, period = 14) {
  if (priceHistory.length < period + 1) return null;

  let gains = 0, losses = 0;

  for (let i = 0; i < period; i++) {
    const change = priceHistory[i].close - priceHistory[i + 1].close;
    if (change > 0) gains += change;
    else losses += Math.abs(change);
  }

  const avgGain = gains / period;
  const avgLoss = losses / period;
  const rs = avgGain / (avgLoss || 1);
  const rsi = 100 - (100 / (1 + rs));

  return Math.round(rsi * 100) / 100;
}

// ========== FINNHUB ENDPOINTS (USA) ==========

export const getTickerNews = tryCatchWrapper(async (req, res) => {
  const { ticker } = req.params;
  const news = await finnhubService.getNews(ticker.toUpperCase());
  res.json({ success: true, data: news });
});

export const getTickerProfile = tryCatchWrapper(async (req, res) => {
  const { ticker } = req.params;
  const profile = await finnhubService.getCompanyProfile(ticker.toUpperCase());
  res.json({ success: true, data: profile });
});

export const getTickerQuote = tryCatchWrapper(async (req, res) => {
  const { ticker } = req.params;
  
  if (isInternationalTicker(ticker)) {
    const quote = await internationalService.getInternationalQuote(ticker);
    res.json({ success: true, data: quote });
  } else {
    const quote = await finnhubService.getQuote(ticker.toUpperCase());
    res.json({ success: true, data: quote });
  }
});

export const getTickerComplete = tryCatchWrapper(async (req, res) => {
  const { ticker } = req.params;
  const complete = await finnhubService.getComplete(ticker.toUpperCase());
  res.json({ success: true, data: complete });
});

// ========== TECHNICAL ANALYSIS ==========

export const getTickerTechnicalAnalysis = tryCatchWrapper(async (req, res) => {
  const { ticker } = req.params;
  
  const priceHistory = await finnhubService.getHistoricalPrices(ticker.toUpperCase(), 60);
  
  if (!priceHistory || priceHistory.prices.length === 0) {
    return res.status(404).json({
      success: false,
      error: 'Impossible de récupérer les prix historiques',
      ticker: ticker.toUpperCase()
    });
  }

  console.log(`📊 ${ticker.toUpperCase()}: ${priceHistory.prices.length} prix récupérés`);

  const analysis = await technicalAnalysisService.getCompleteAnalysis(
    ticker.toUpperCase(),
    priceHistory.prices
  );

  res.json({
    success: true,
    data: {
      ...analysis,
      priceHistory: {
        dates: priceHistory.dates,
        prices: priceHistory.prices,
        count: priceHistory.prices.length,
        period: '60 jours',
        source: 'Finnhub'
      },
      metadata: {
        ticker: ticker.toUpperCase(),
        market: '🇺🇸 USA (Finnhub)',
        currency: 'USD',
        timestamp: new Date().toISOString(),
        technicalIndicators: ['RSI', 'MACD', 'Bollinger Bands', 'Moving Averages']
      }
    }
  });
});

export const getTickerRSI = tryCatchWrapper(async (req, res) => {
  const { ticker } = req.params;
  const { period } = req.query;
  
  const priceHistory = await finnhubService.getHistoricalPrices(ticker.toUpperCase(), 50);
  
  if (!priceHistory || priceHistory.prices.length === 0) {
    return res.status(404).json({ success: false, error: 'Aucune donnée de prix', ticker });
  }

  const rsi = await technicalAnalysisService.calculateRSI(priceHistory.prices, parseInt(period) || 14);

  res.json({
    success: true,
    data: {
      ticker: ticker.toUpperCase(),
      rsi,
      priceHistory: { count: priceHistory.prices.length, dates: priceHistory.dates }
    }
  });
});

export const getTickerMACD = tryCatchWrapper(async (req, res) => {
  const { ticker } = req.params;
  
  const priceHistory = await finnhubService.getHistoricalPrices(ticker.toUpperCase(), 60);
  
  if (!priceHistory || priceHistory.prices.length === 0) {
    return res.status(404).json({ success: false, error: 'Aucune donnée de prix', ticker });
  }

  const macd = await technicalAnalysisService.calculateMACD(priceHistory.prices);

  res.json({
    success: true,
    data: {
      ticker: ticker.toUpperCase(),
      macd,
      priceHistory: { count: priceHistory.prices.length, dates: priceHistory.dates }
    }
  });
});

export const getTickerBollinger = tryCatchWrapper(async (req, res) => {
  const { ticker } = req.params;
  
  const priceHistory = await finnhubService.getHistoricalPrices(ticker.toUpperCase(), 50);
  
  if (!priceHistory || priceHistory.prices.length === 0) {
    return res.status(404).json({ success: false, error: 'Aucune donnée de prix', ticker });
  }

  const bollinger = await technicalAnalysisService.calculateBollingerBands(priceHistory.prices);

  res.json({
    success: true,
    data: {
      ticker: ticker.toUpperCase(),
      bollinger,
      priceHistory: { count: priceHistory.prices.length, dates: priceHistory.dates }
    }
  });
});

export const getTickerMovingAverages = tryCatchWrapper(async (req, res) => {
  const { ticker } = req.params;
  
  const priceHistory = await finnhubService.getHistoricalPrices(ticker.toUpperCase(), 200);
  
  if (!priceHistory || priceHistory.prices.length === 0) {
    return res.status(404).json({ success: false, error: 'Aucune donnée de prix', ticker });
  }

  const ma = await technicalAnalysisService.calculateMovingAverages(priceHistory.prices);

  res.json({
    success: true,
    data: {
      ticker: ticker.toUpperCase(),
      movingAverages: ma,
      priceHistory: { count: priceHistory.prices.length, dates: priceHistory.dates }
    }
  });
});

export const validateTickerAnalysis = tryCatchWrapper(async (req, res) => {
  const { ticker } = req.params;
  
  const priceHistory = await finnhubService.getHistoricalPrices(ticker.toUpperCase(), 60);
  
  if (!priceHistory || priceHistory.prices.length === 0) {
    return res.status(404).json({
      success: false,
      error: 'Impossible de récupérer les prix historiques',
      ticker: ticker.toUpperCase()
    });
  }
  
  const analysis = await technicalAnalysisService.getCompleteAnalysis(ticker.toUpperCase(), priceHistory.prices);

  const validation = {
    rsi: {
      valid: analysis.indicators?.rsi?.value !== null && analysis.indicators?.rsi?.value !== undefined,
      value: analysis.indicators?.rsi?.value,
      signal: analysis.indicators?.rsi?.signal
    },
    macd: {
      valid: analysis.indicators?.macd?.macd !== null && analysis.indicators?.macd?.macd !== undefined,
      value: analysis.indicators?.macd?.macd,
      histogram: analysis.indicators?.macd?.histogram
    },
    bollinger: {
      valid: analysis.indicators?.bollinger?.upper !== null && analysis.indicators?.bollinger?.upper !== undefined,
      upper: analysis.indicators?.bollinger?.upper,
      lower: analysis.indicators?.bollinger?.lower
    },
    signal: {
      valid: analysis.signal?.signal !== null && analysis.signal?.signal !== undefined,
      recommendation: analysis.signal?.signal,
      confidence: analysis.signal?.confidence
    }
  };

  res.json({
    success: true,
    ticker: ticker.toUpperCase(),
    analysis: {
      indicators: analysis.indicators,
      signal: analysis.signal,
      timestamp: analysis.timestamp
    },
    validation: {
      isValid: validation.rsi.valid && validation.macd.valid && validation.bollinger.valid && validation.signal.valid,
      details: validation,
      completeness: {
        percentage: ((Object.values(validation).filter(v => v.valid).length / Object.keys(validation).length) * 100).toFixed(0) + '%',
        message: 'Analyse technique complète'
      }
    }
  });
});

// ========== ALPHA VANTAGE ENDPOINTS ==========

export const getAVQuote = tryCatchWrapper(async (req, res) => {
  const { ticker } = req.params;
  const quote = await alphaVantageService.getQuote(ticker.toUpperCase());
  res.json({ success: true, data: quote });
});

export const getAVHistorical = tryCatchWrapper(async (req, res) => {
  const { ticker } = req.params;
  const { days } = req.query;
  const historical = await alphaVantageService.getHistoricalPrices(ticker.toUpperCase(), parseInt(days) || 30);
  res.json({ success: true, data: historical });
});

export const getAVAnalysis = tryCatchWrapper(async (req, res) => {
  const { ticker } = req.params;
  
  const historical = await alphaVantageService.getHistoricalPrices(ticker.toUpperCase(), 60);
  
  if (!historical || historical.prices.length === 0) {
    return res.status(404).json({ success: false, error: 'Impossible de récupérer les prix', ticker });
  }

  const analysis = await technicalAnalysisService.getCompleteAnalysis(ticker.toUpperCase(), historical.prices);

  res.json({
    success: true,
    data: analysis,
    historical: { dates: historical.dates, count: historical.prices.length, source: 'alphavantage' }
  });
});

export const getAVIntraday = tryCatchWrapper(async (req, res) => {
  const { ticker } = req.params;
  const { interval } = req.query;
  const intraday = await alphaVantageService.getIntraday(ticker.toUpperCase(), interval || '60min');
  res.json({ success: true, data: intraday });
});

// ========== EURONEXT PARIS ENDPOINTS ==========

export const getParisQuote = tryCatchWrapper(async (req, res) => {
  const { ticker } = req.params;
  const quote = await alphaVantageService.getEuronextParis(ticker.toUpperCase());
  res.json({ success: true, data: quote });
});

export const getParisAnalysis = tryCatchWrapper(async (req, res) => {
  const { ticker } = req.params;
  
  try {
    const historical = await alphaVantageService.getEuronextAnalysis(ticker.toUpperCase());

    if (!historical || historical.prices.length === 0) {
      return res.status(404).json({ success: false, error: 'Impossible de récupérer les prix', ticker });
    }

    console.log(`📊 ${ticker.toUpperCase()}: ${historical.prices.length} prix disponibles (Euronext)`);

    let analysis;
    
    if (historical.prices.length >= 26) {
      analysis = await technicalAnalysisService.getCompleteAnalysis(ticker.toUpperCase(), historical.prices);
    } else {
      console.warn(`⚠️ ${ticker.toUpperCase()}: Seulement ${historical.prices.length} jours. MACD indisponible`);
      
      analysis = {
        ticker: ticker.toUpperCase(),
        timestamp: new Date().toISOString(),
        indicators: {
          rsi: await technicalAnalysisService.calculateRSI(historical.prices),
          macd: { macd: null, signal: null, histogram: null, interpretation: '❓ Données insuffisantes (< 26 jours)' },
          bollinger: await technicalAnalysisService.calculateBollingerBands(historical.prices),
          movingAverages: await technicalAnalysisService.calculateMovingAverages(historical.prices)
        },
        signal: { signal: 'HOLD', confidence: 30, reasoning: ['Données Euronext limitées', 'RSI disponible', 'MACD indisponible'] },
        source: 'Technical Analysis (TA-LIB)',
        warning: `Analyse partielle : seulement ${historical.prices.length} jours d'historique`
      };
    }

    res.json({
      success: true,
      data: analysis,
      historical: {
        dates: historical.dates,
        prices: historical.prices,
        count: historical.prices.length,
        market: '🇫🇷 Euronext Paris',
        currency: 'EUR',
        source: 'alphavantage',
        note: historical.prices.length < 26 ? 'Données limitées pour Euronext Paris' : 'Données suffisantes'
      }
    });

  } catch (error) {
    console.error(`❌ Erreur analyse Euronext ${ticker}:`, error.message);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de l\'analyse Euronext Paris',
      ticker: ticker.toUpperCase(),
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// ========== SEARCH & QUOTA ==========

export const searchTicker = tryCatchWrapper(async (req, res) => {
  const { query } = req.query;
  
  if (!query) {
    return res.status(400).json({ success: false, error: 'Query parameter required' });
  }

  const results = await alphaVantageService.searchSymbol(query);
  res.json({ success: true, data: results });
});

export const getQuotaStats = (req, res) => {
  res.json({ success: true, data: quotaManager.getAllStats() });
};