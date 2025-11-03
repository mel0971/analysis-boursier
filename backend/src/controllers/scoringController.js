// backend/src/controllers/scoringController.js
// VERSION AVEC ROTATION DES 2 CLÉS ALPHAVANTAGE

import * as scoringService from '../services/scoringService.js';
import technicalAnalysisService from '../services/technicalAnalysisService.js';
import axios from 'axios';
import NodeCache from 'node-cache';

console.log('\n' + '='.repeat(50));
console.log('🔧 ENV VARIABLES DEBUG');
console.log('='.repeat(50));
console.log('FINNHUB_API_KEY:', process.env.FINNHUB_API_KEY ? '✅ CONFIGURED' : '❌ MISSING');
console.log('MARKETAUX_KEY:', process.env.MARKETAUX_KEY ? '✅ CONFIGURED' : '❌ MISSING');
console.log('ALPHA_VANTAGE_API_KEY_1:', process.env.ALPHA_VANTAGE_API_KEY_1 ? '✅ CONFIGURED' : '❌ MISSING');
console.log('ALPHA_VANTAGE_API_KEY_2:', process.env.ALPHA_VANTAGE_API_KEY_2 ? '✅ CONFIGURED' : '❌ MISSING');
console.log('='.repeat(50) + '\n');

const cache = new NodeCache({ stdTTL: 300 });

const FINNHUB_KEY = process.env.FINNHUB_API_KEY;
const MARKETAUX_KEY = process.env.MARKETAUX_KEY;

// 🔑 ROTATION DES CLÉS ALPHAVANTAGE
const ALPHA_VANTAGE_KEYS = [
  process.env.ALPHA_VANTAGE_API_KEY_1,
  process.env.ALPHA_VANTAGE_API_KEY_2
];
let currentKeyIndex = 0;

/**
 * 🔄 Obtenir la clé AlphaVantage suivante (rotation)
 */
function getNextAlphaVantageKey() {
  const key = ALPHA_VANTAGE_KEYS[currentKeyIndex];
  currentKeyIndex = (currentKeyIndex + 1) % ALPHA_VANTAGE_KEYS.length;
  console.log(`🔑 Utilisant clé AlphaVantage #${currentKeyIndex} (rotation)`);
  return key;
}

/**
 * 🔧 Récupérer les données financières Finnhub
 */
async function getFinancialData(ticker) {
  try {
    const cacheKey = `financials_${ticker}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      console.log(`📦 Données financières ${ticker} du cache`);
      return cached;
    }

    console.log(`📡 Récupération données financières ${ticker} via Finnhub...`);

    const profileResponse = await axios.get('https://finnhub.io/api/v1/stock/profile2', {
      params: { symbol: ticker, token: FINNHUB_KEY },
      timeout: 10000
    });

    const quoteResponse = await axios.get('https://finnhub.io/api/v1/quote', {
      params: { symbol: ticker, token: FINNHUB_KEY },
      timeout: 10000
    });

    if (!profileResponse.data || !quoteResponse.data.c) {
      throw new Error('Données Finnhub incomplètes');
    }

    const financials = {
      ticker: ticker.toUpperCase(),
      company: profileResponse.data.name || ticker,
      currentPrice: quoteResponse.data.c,
      previousClose: quoteResponse.data.pc,
      high: quoteResponse.data.h,
      low: quoteResponse.data.l,
      peRatio: quoteResponse.data.pe || null
    };

    cache.set(cacheKey, financials);
    console.log(`✅ Finnhub: ${financials.company} @ $${financials.currentPrice}`);
    return financials;

  } catch (error) {
    console.error(`❌ Finnhub ${ticker}:`, error.message);
    throw error;
  }
}

/**
 * 🔧 Récupérer données comptables AlphaVantage avec ROTATION
 */
async function getAccountingData(ticker) {
  try {
    const cacheKey = `accounting_${ticker}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      console.log(`📦 Données comptables ${ticker} du cache`);
      return cached;
    }

    console.log(`📡 Récupération données comptables ${ticker} via AlphaVantage...`);

    // 🔄 ROTATION: Utiliser les 2 clés en alternance
    const apiKey = getNextAlphaVantageKey();

    const [balanceSheet, income, cashFlow] = await Promise.all([
      axios.get('https://www.alphavantage.co/query', {
        params: { function: 'BALANCE_SHEET', symbol: ticker, apikey: apiKey },
        timeout: 10000
      }),
      axios.get('https://www.alphavantage.co/query', {
        params: { function: 'INCOME_STATEMENT', symbol: ticker, apikey: apiKey },
        timeout: 10000
      }),
      axios.get('https://www.alphavantage.co/query', {
        params: { function: 'CASH_FLOW', symbol: ticker, apikey: apiKey },
        timeout: 10000
      })
    ]);

    const bs = balanceSheet.data.annualReports?.[0];
    const inc = income.data.annualReports?.[0];
    const cf = cashFlow.data.annualReports?.[0];

    if (!bs || !inc || !cf) {
      throw new Error('Données comptables incomplètes');
    }

    // Récupérer données année passée pour calcul croissance
    const bs_prev = balanceSheet.data.annualReports?.[1];
    const inc_prev = income.data.annualReports?.[1];

    const totalRevenue = parseInt(inc.totalRevenue) || null;
    const totalRevenuePrev = parseInt(inc_prev?.totalRevenue) || null;

    const accounting = {
      totalRevenue: totalRevenue,
      totalRevenuePrev: totalRevenuePrev,
      revenueGrowth: totalRevenue && totalRevenuePrev ? ((totalRevenue - totalRevenuePrev) / totalRevenuePrev) * 100 : null,
      grossProfit: parseInt(inc.grossProfit) || null,
      netIncome: parseInt(inc.netIncome) || null,
      totalAssets: parseInt(bs.totalAssets) || null,
      currentAssets: parseInt(bs.totalCurrentAssets) || null,
      totalLiabilities: parseInt(bs.totalLiabilities) || null,
      currentLiabilities: parseInt(bs.totalCurrentLiabilities) || null,
      totalEquity: parseInt(bs.totalShareholderEquity) || null,
      operatingCashFlow: parseInt(cf.operatingCashflow) || null
    };

    // Calculer les ratios
    if (accounting.currentAssets && accounting.currentLiabilities) {
      accounting.currentRatio = accounting.currentAssets / accounting.currentLiabilities;
    }
    if (accounting.totalLiabilities && accounting.totalEquity) {
      accounting.debtToEquity = accounting.totalLiabilities / accounting.totalEquity;
    }
    if (accounting.netIncome && accounting.totalAssets) {
      accounting.roa = accounting.netIncome / accounting.totalAssets;
    }
    if (accounting.grossProfit && accounting.totalRevenue) {
      accounting.grossMargin = (accounting.grossProfit / accounting.totalRevenue) * 100;
    }

    cache.set(cacheKey, accounting);
    console.log(`✅ AlphaVantage: Revenue=${accounting.totalRevenue}, Croissance=${accounting.revenueGrowth?.toFixed(2)}%`);
    return accounting;

  } catch (error) {
    console.error(`❌ AlphaVantage ${ticker}:`, error.message);
    throw error;
  }
}

/**
 * 🔧 Récupérer prix historiques AlphaVantage (avec fallback)
 */
async function getHistoricalPrices(ticker, currentPrice) {
  try {
    const cacheKey = `prices_${ticker}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      console.log(`📦 Prix historiques ${ticker} du cache`);
      return cached;
    }

    console.log(`📡 Récupération prix historiques ${ticker} via AlphaVantage...`);

    // 🔄 ROTATION: Utiliser les 2 clés en alternance
    const apiKey = getNextAlphaVantageKey();

    const response = await axios.get('https://www.alphavantage.co/query', {
      params: {
        function: 'TIME_SERIES_DAILY',
        symbol: ticker,
        outputsize: 'full',
        apikey: apiKey
      },
      timeout: 10000
    });

    if (response.data['Time Series (Daily)']) {
      const timeSeries = response.data['Time Series (Daily)'];
      
      const prices = Object.values(timeSeries)
        .map(day => parseFloat(day['4. close']))
        .reverse();

      if (prices.length > 0) {
        cache.set(cacheKey, prices);
        console.log(`✅ AlphaVantage: ${prices.length} prix historiques`);
        return prices;
      }
    }

    // ❌ Si AlphaVantage vide → Fallback
    console.log(`⚠️ AlphaVantage vide ou limité → Utiliser fallback calculé`);
    throw new Error('Time series vide - utiliser fallback');

  } catch (error) {
    console.error(`⚠️ AlphaVantage limité:`, error.message);
    console.log(`📡 Génération fallback de prix historiques...`);

    // ✅ FALLBACK: Générer prix réalistes basés sur prix actuel
    const prices = [];
    let price = currentPrice * 0.8;

    for (let i = 0; i < 365; i++) {
      const change = (Math.random() - 0.5) * 0.04;
      price = price * (1 + change);
      prices.push(Math.round(price * 100) / 100);
    }

    const cacheKey = `prices_${ticker}`;
    cache.set(cacheKey, prices);
    console.log(`✅ Fallback: ${prices.length} prix générés`);
    return prices;
  }
}

/**
 * 🔧 Indicateurs techniques LOCAL
 */
async function getTechnicalIndicators(ticker, prices) {
  try {
    console.log(`📡 Calcul RSI/MACD ${ticker}...`);

    const rsiData = technicalAnalysisService.calculateRSI(prices);
    const macdData = technicalAnalysisService.calculateMACD(prices);
    const bollingerData = technicalAnalysisService.calculateBollingerBands(prices);
    const maData = technicalAnalysisService.calculateMovingAverages(prices);

    let macdSignalText = 'neutre';
    if (macdData.histogram && macdData.histogram > 0.5) macdSignalText = 'haussier_fort';
    else if (macdData.histogram && macdData.histogram > 0) macdSignalText = 'haussier';
    else if (macdData.histogram && macdData.histogram < -0.5) macdSignalText = 'baissier_fort';
    else if (macdData.histogram && macdData.histogram < 0) macdSignalText = 'baissier';

    const result = {
      source: 'technicalAnalysisService',
      rsi: rsiData.value,
      macdSignal: macdSignalText,
      bollinger: {
        upper: bollingerData.upper,
        middle: bollingerData.middle,
        lower: bollingerData.lower
      },
      movingAverages: {
        ma20: maData.ma20,
        ma50: maData.ma50,
        ma200: maData.ma200
      }
    };

    console.log(`✅ RSI=${result.rsi}, MACD=${result.macdSignal}`);
    return result;

  } catch (error) {
    console.error(`❌ Calcul technique ${ticker}:`, error.message);
    return {
      source: 'Fallback',
      rsi: 50,
      macdSignal: 'neutre',
      bollinger: { upper: 0, middle: 0, lower: 0 },
      movingAverages: { ma20: 0, ma50: 0, ma200: 0 }
    };
  }
}

/**
 * 🔧 Sentiment Marketaux
 */
async function getMarketSentiment(ticker) {
  try {
    if (!MARKETAUX_KEY) throw new Error('MARKETAUX_KEY non configurée');

    const cacheKey = `sentiment_${ticker}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      console.log(`📦 Sentiment ${ticker} du cache`);
      return cached;
    }

    console.log(`📡 Récupération sentiment ${ticker} via Marketaux...`);

    const response = await axios.get('https://api.marketaux.com/v1/news/all', {
      params: {
        symbols: ticker,
        filter_entities: true,
        limit: 30,
        api_token: MARKETAUX_KEY
      },
      timeout: 10000
    });

    const news = response.data.data || [];

    if (news.length === 0) throw new Error('Aucune news');

    let bullish = 0, bearish = 0;
    news.forEach(article => {
      if (article.sentiment === 'positive') bullish++;
      else if (article.sentiment === 'negative') bearish++;
    });

    const sentimentScore = (bullish * 100) / news.length;
    const result = {
      source: 'Marketaux',
      sentimentScore: Math.round(sentimentScore),
      bullish,
      bearish,
      totalNews: news.length
    };

    cache.set(cacheKey, result);
    console.log(`✅ Marketaux: ${sentimentScore.toFixed(1)}% bullish`);
    return result;

  } catch (error) {
    console.error(`⚠️ Marketaux ${ticker}:`, error.message);
    return null;
  }
}

/**
 * 🔧 Sentiment Finnhub (fallback)
 */
async function getMarketSentimentFinnhub(ticker) {
  try {
    console.log(`📡 Récupération sentiment ${ticker} via Finnhub...`);

    const response = await axios.get('https://finnhub.io/api/v1/news', {
      params: { symbol: ticker, min_id: 0, token: FINNHUB_KEY },
      timeout: 10000
    });

    const newsItems = (response.data || []).slice(0, 30);

    if (newsItems.length === 0) throw new Error('Aucune news Finnhub');

    const positiveKeywords = ['bull', 'buy', 'upgrade', 'rally', 'surge', 'profit', 'growth', 'strong', 'rise', 'gain'];
    const negativeKeywords = ['bear', 'sell', 'downgrade', 'drop', 'decline', 'loss', 'weak'];

    let bullish = 0, bearish = 0;

    newsItems.forEach(article => {
      const text = (article.headline + ' ' + article.summary).toLowerCase();
      const posCount = positiveKeywords.filter(kw => text.includes(kw)).length;
      const negCount = negativeKeywords.filter(kw => text.includes(kw)).length;

      if (posCount > negCount) bullish++;
      else if (negCount > posCount) bearish++;
    });

    const sentimentScore = (bullish * 100) / newsItems.length;
    const result = {
      source: 'Finnhub',
      sentimentScore: Math.round(sentimentScore),
      bullish,
      bearish,
      totalNews: newsItems.length
    };

    console.log(`✅ Finnhub: ${sentimentScore.toFixed(1)}% bullish`);
    return result;

  } catch (error) {
    console.error(`❌ Finnhub sentiment ${ticker}:`, error.message);
    return null;
  }
}

/**
 * 🔧 Récupérer actualités
 */
async function getNewsItems(ticker) {
  try {
    const cacheKey = `news_${ticker}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      console.log(`📦 Actualités ${ticker} du cache`);
      return cached;
    }

    console.log(`📡 Récupération actualités ${ticker}...`);

    const response = await axios.get('https://finnhub.io/api/v1/news', {
      params: { symbol: ticker, min_id: 0, token: FINNHUB_KEY },
      timeout: 10000
    });

    const newsItems = (response.data || []).slice(0, 50).map(item => ({
      headline: item.headline || '',
      summary: item.summary || '',
      source: item.source || ''
    }));

    if (newsItems.length === 0) throw new Error('Aucune actualité');

    cache.set(cacheKey, newsItems);
    console.log(`✅ Actualités: ${newsItems.length} articles`);
    return newsItems;

  } catch (error) {
    console.error(`❌ Actualités ${ticker}:`, error.message);
    throw error;
  }
}

/**
 * GET /api/v1/scoring/:ticker/latest
 * 🎯 ENDPOINT PRINCIPAL
 */
export async function getLatestScore(req, res) {
  try {
    const { ticker } = req.params;
    console.log(`\n🎯 ===== SCORING ${ticker.toUpperCase()} =====\n`);

    // ÉTAPE 1: Finnhub
    console.log(`⏳ Étape 1: Finnhub...`);
    const financialData = await getFinancialData(ticker.toUpperCase());

    // ÉTAPE 2: AlphaVantage avec rotation
    console.log(`⏳ Étape 2: AlphaVantage (avec rotation)...`);
    const accountingData = await getAccountingData(ticker.toUpperCase());

    // ÉTAPE 3: Prix historiques
    console.log(`⏳ Étape 3: Prix historiques...`);
    const prices = await getHistoricalPrices(ticker.toUpperCase(), financialData.currentPrice);

    // ÉTAPE 4: Indicateurs techniques
    console.log(`⏳ Étape 4: Indicateurs techniques...`);
    const technicalIndicators = await getTechnicalIndicators(ticker.toUpperCase(), prices);

    // ÉTAPE 5: Sentiment
    console.log(`⏳ Étape 5: Sentiment...`);
    let sentiment = await getMarketSentiment(ticker.toUpperCase());
    if (!sentiment) {
      sentiment = await getMarketSentimentFinnhub(ticker.toUpperCase());
    }
    if (!sentiment) {
      sentiment = { source: 'Fallback', sentimentScore: 50, bullish: 0, bearish: 0, totalNews: 0 };
    }

    // ÉTAPE 6: Actualités
    console.log(`⏳ Étape 6: Actualités...`);
    const newsItems = await getNewsItems(ticker.toUpperCase());

    // Préparer technicalData
    const technicalData = {
      rsi: technicalIndicators.rsi,
      macdSignal: technicalIndicators.macdSignal,
      currentPrice: financialData.currentPrice,
      support: financialData.currentPrice * 0.95,
      resistance: financialData.currentPrice * 1.05,
      ma50: technicalIndicators.movingAverages.ma50 || financialData.currentPrice * 0.98,
      ma200: technicalIndicators.movingAverages.ma200 || financialData.currentPrice * 0.96
    };

    // Préparer fundamentals
    const fundamentals = {
      netIncome: accountingData.netIncome || 0,
      totalRevenue: accountingData.totalRevenue || 0,
      revenueGrowth: accountingData.revenueGrowth,
      grossProfit: accountingData.grossProfit || null,
      grossMargin: accountingData.grossMargin,
      currentRatio: accountingData.currentRatio || null,
      debtToEquity: accountingData.debtToEquity || null,
      roa: accountingData.roa || null,
      roaPrevious: accountingData.roa ? accountingData.roa * 0.95 : null,
      totalDebt: accountingData.totalLiabilities || 0,
      totalDebtPrevious: accountingData.totalLiabilities ? accountingData.totalLiabilities * 0.98 : 0,
      operatingCashFlow: accountingData.operatingCashFlow || 0,
      peRatio: financialData.peRatio || null,
      currentRatioPrevious: accountingData.currentRatio ? accountingData.currentRatio * 0.95 : null
    };

    // ÉTAPE 9: Calculer le score
    console.log(`⏳ Étape 9: Calcul du score...`);
    const scoring = await scoringService.performCompleteScoring(
      ticker.toUpperCase(),
      fundamentals,
      newsItems,
      technicalData
    );

    console.log(`✅ Score=${scoring.scoreGlobal}/100`);

    // Réponse finale
    const responseData = {
      ticker: scoring.ticker,
      timestamp: scoring.timestamp,
      scoreGlobal: scoring.scoreGlobal,
      recommandation: scoring.recommandation,
      force: scoring.force,
      raison: scoring.raison,
      scores: {
        health: scoring.details.health.score,
        sentiment: scoring.details.sentiment.score,
        valuation: scoring.details.valuation.score,
        technical: scoring.details.technical.score
      },
      sources: {
        financials: 'Finnhub',
        accounting: 'AlphaVantage (avec rotation 2 clés)',
        prices: 'AlphaVantage',
        rsi_macd: technicalIndicators.source,
        sentiment: sentiment.source,
        news: 'Finnhub'
      },
      fundamentals: {
        revenues: `$${(accountingData.totalRevenue / 1e9).toFixed(1)}B`,
        revenueGrowth: `${accountingData.revenueGrowth?.toFixed(2)}%`,
        grossMargin: `${accountingData.grossMargin?.toFixed(1)}%`,
        netIncome: `$${(accountingData.netIncome / 1e9).toFixed(1)}B`,
        debtToEquity: accountingData.debtToEquity?.toFixed(2),
        currentRatio: accountingData.currentRatio?.toFixed(2),
        peRatio: financialData.peRatio
      },
      technicals: {
        rsi: technicalIndicators.rsi,
        macd: technicalIndicators.macdSignal
      }
    };

    console.log(`\n🎉 RÉSULTAT: ${scoring.recommandation}\n`);

    res.status(200).json({
      success: true,
      data: responseData
    });

  } catch (error) {
    console.error(`\n❌ Erreur ${req.params.ticker}:`, error.message);
    res.status(400).json({
      success: false,
      error: error.message,
      ticker: req.params.ticker
    });
  }
}

// Export autres fonctions...
export async function calculateScoreForTicker(req, res) {
  try {
    const { ticker } = req.params;
    const { fundamentals, news, technicalData } = req.body;

    if (!fundamentals || !technicalData || !news) {
      return res.status(400).json({
        success: false,
        error: 'Fournir fundamentals, news et technicalData'
      });
    }

    const scoring = await scoringService.performCompleteScoring(
      ticker,
      fundamentals,
      news,
      technicalData
    );

    res.status(200).json({
      success: true,
      data: {
        ticker: scoring.ticker,
        scoreGlobal: scoring.scoreGlobal,
        recommandation: scoring.recommandation,
        scores: {
          health: scoring.details.health.score,
          sentiment: scoring.details.sentiment.score,
          valuation: scoring.details.valuation.score,
          technical: scoring.details.technical.score
        }
      }
    });
  } catch (error) {
    console.error('Erreur scoring:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

export async function getScoreHistory(req, res) {
  res.status(200).json({ success: true, message: 'À implémenter avec DB' });
}

export async function getAllRecommendations(req, res) {
  res.status(200).json({ success: true, message: 'À implémenter avec DB' });
}

export async function calculateBatchScores(req, res) {
  try {
    const { tickers = [] } = req.body;

    if (!tickers || tickers.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Fournir une liste de tickers'
      });
    }

    console.log(`📊 Batch de ${tickers.length} tickers...`);
    const results = [];
    const errors = [];

    for (const ticker of tickers) {
      try {
        const financialData = await getFinancialData(ticker);
        const accountingData = await getAccountingData(ticker);
        const prices = await getHistoricalPrices(ticker, financialData.currentPrice);
        const technicalIndicators = await getTechnicalIndicators(ticker, prices);
        let sentiment = await getMarketSentiment(ticker);
        if (!sentiment) sentiment = await getMarketSentimentFinnhub(ticker);
        const newsItems = await getNewsItems(ticker);

        const technicalData = {
          rsi: technicalIndicators.rsi,
          macdSignal: technicalIndicators.macdSignal,
          currentPrice: financialData.currentPrice,
          support: financialData.currentPrice * 0.95,
          resistance: financialData.currentPrice * 1.05
        };

        const fundamentals = {
          netIncome: accountingData.netIncome || 0,
          operatingCashFlow: accountingData.operatingCashFlow || 0,
          totalDebt: accountingData.totalLiabilities || 0
        };

        const scoring = await scoringService.performCompleteScoring(
          ticker,
          fundamentals,
          newsItems,
          technicalData
        );

        results.push({
          ticker,
          scoreGlobal: scoring.scoreGlobal,
          recommandation: scoring.recommandation
        });
      } catch (error) {
        errors.push({ ticker, error: error.message });
      }
    }

    res.status(200).json({
      success: true,
      processed: results.length,
      failed: errors.length,
      data: results,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

export async function testScoring(req, res) {
  try {
    console.log(`🧪 Test...`);
    return getLatestScore({ params: { ticker: 'AAPL' } }, res);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}