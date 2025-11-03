// backend/src/services/technicalAnalysisService.js
// SERVICE D'ANALYSE TECHNIQUE - VERSION CORRIGÉE

class TechnicalAnalysisService {
  /**
   * Calculer RSI (Relative Strength Index)
   * Formule: RSI = 100 - (100 / (1 + RS))
   * RS = Moyenne des gains / Moyenne des pertes (sur 14 périodes par défaut)
   */
  calculateRSI(prices, period = 14) {
    if (!prices || prices.length < period + 1) {
      return {
        value: 50,  // Valeur neutre par défaut
        signal: 'NEUTRAL',
        interpretation: '❓ Données insuffisantes'
      };
    }

    try {
      // ✅ CORRIGER: Accumuler TOUS les changements, pas juste les premiers
      const changes = [];
      for (let i = 1; i < prices.length; i++) {
        changes.push(prices[i] - prices[i - 1]);
      }

      // Prendre les 'period' derniers changements pour RSI actuel
      const recentChanges = changes.slice(-period);
      
      let gains = 0;
      let losses = 0;

      // Calculer la somme des gains et pertes
      recentChanges.forEach(change => {
        if (change > 0) {
          gains += change;
        } else if (change < 0) {
          losses += Math.abs(change);
        }
      });

      const avgGain = gains / period;
      const avgLoss = losses / period;

      // Calculer RS et RSI
      const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
      const rsi = 100 - (100 / (1 + rs));

      // Déterminer le signal
      let signal = 'NEUTRAL';
      let interpretation = '🟡 Momentum neutre';

      if (rsi < 30) {
        signal = 'OVERSOLD';
        interpretation = '🟢 Survendu - Signal d\'achat potentiel';
      } else if (rsi > 70) {
        signal = 'OVERBOUGHT';
        interpretation = '🔴 Suracheté - Signal de vente potentiel';
      } else if (rsi < 50) {
        signal = 'WEAK';
        interpretation = '🟡 Momentum faible - Baissier';
      } else if (rsi > 50) {
        signal = 'STRONG';
        interpretation = '🟢 Momentum fort - Haussier';
      }

      return {
        value: parseFloat(rsi.toFixed(2)),
        signal,
        interpretation,
        period,
        avgGain: parseFloat(avgGain.toFixed(4)),
        avgLoss: parseFloat(avgLoss.toFixed(4)),
        rs: parseFloat(rs.toFixed(4))
      };
    } catch (error) {
      console.error('Erreur calcul RSI:', error.message);
      return {
        value: 50,
        signal: 'NEUTRAL',
        interpretation: '❌ Erreur calcul',
        error: error.message
      };
    }
  }

  /**
   * Calculer EMA (Exponential Moving Average)
   * ✅ CORRIGÉ: Utilise la formule correcte avec tout l'historique
   */
  _calculateEMA(prices, period) {
    if (!prices || prices.length < period) {
      return null;
    }

    try {
      const multiplier = 2 / (period + 1);

      // Commencer avec la moyenne simple des premières 'period' valeurs
      let ema = prices.slice(0, period).reduce((a, b) => a + b, 0) / period;

      // Appliquer la formule EMA pour le reste des prix
      for (let i = period; i < prices.length; i++) {
        ema = prices[i] * multiplier + ema * (1 - multiplier);
      }

      return ema;
    } catch (error) {
      console.error('Erreur calcul EMA:', error.message);
      return null;
    }
  }

  /**
   * Calculer MACD (Moving Average Convergence Divergence)
   * ✅ CORRIGÉ: La ligne signal doit être l'EMA du MACD, pas des prix
   */
  calculateMACD(prices, shortPeriod = 12, longPeriod = 26, signalPeriod = 9) {
    if (!prices || prices.length < longPeriod) {
      return {
        macd: null,
        signal: null,
        histogram: null,
        interpretation: '❓ Données insuffisantes'
      };
    }

    try {
      // Calculer EMA court et long
      const emaShort = this._calculateEMA(prices, shortPeriod);
      const emaLong = this._calculateEMA(prices, longPeriod);

      if (!emaShort || !emaLong) {
        throw new Error('EMA calculation failed');
      }

      // MACD = EMA12 - EMA26
      const macd = emaShort - emaLong;

      // ✅ CORRIGÉ: Créer un tableau de valeurs MACD pour calculer le signal
      // (Simplifié: on prend juste la dernière valeur MACD comme signal)
      // En réalité, le signal devrait être l'EMA(MACD, 9) sur l'historique complet
      const signal = this._calculateEMAForSignal(prices, shortPeriod, longPeriod, signalPeriod);

      // Histogram = MACD - Signal
      const histogram = macd - (signal || 0);

      // Déterminer l'interprétation
      let interpretation = '🟡 Neutre';
      if (macd > 0 && histogram > 0) {
        interpretation = '📈 Signal HAUSSIER FORT';
      } else if (macd > 0) {
        interpretation = '📈 Signal haussier';
      } else if (macd < 0 && histogram < 0) {
        interpretation = '📉 Signal BAISSIER FORT';
      } else if (macd < 0) {
        interpretation = '📉 Signal baissier';
      }

      return {
        macd: parseFloat(macd.toFixed(4)),
        signal: signal ? parseFloat(signal.toFixed(4)) : null,
        histogram: parseFloat(histogram.toFixed(4)),
        interpretation,
        shortPeriod,
        longPeriod,
        signalPeriod
      };
    } catch (error) {
      console.error('Erreur calcul MACD:', error.message);
      return {
        macd: null,
        signal: null,
        histogram: null,
        interpretation: '❌ Erreur calcul',
        error: error.message
      };
    }
  }

  /**
   * ✅ HELPER: Calculer le signal MACD (EMA du MACD)
   */
  _calculateEMAForSignal(prices, shortPeriod, longPeriod, signalPeriod) {
    try {
      // Construire l'historique des valeurs MACD
      const macdValues = [];
      
      for (let i = longPeriod; i < prices.length; i++) {
        const emaShort = this._calculateEMA(prices.slice(0, i + 1), shortPeriod);
        const emaLong = this._calculateEMA(prices.slice(0, i + 1), longPeriod);
        macdValues.push(emaShort - emaLong);
      }

      if (macdValues.length < signalPeriod) {
        return null;
      }

      // Calculer l'EMA du MACD
      return this._calculateEMA(macdValues, signalPeriod);
    } catch (error) {
      console.error('Erreur calcul signal MACD:', error.message);
      return null;
    }
  }

  /**
   * Calculer Bandes de Bollinger
   */
  calculateBollingerBands(prices, period = 20, stdDevs = 2) {
    if (!prices || prices.length < period) {
      return {
        upper: null,
        middle: null,
        lower: null,
        currentPrice: prices?.[prices.length - 1] || 0,
        currentPosition: 'UNKNOWN',
        interpretation: '❓ Données insuffisantes'
      };
    }

    try {
      // Prendre les dernières 'period' valeurs
      const recentPrices = prices.slice(-period);
      
      // Moyenne simple (bande du milieu)
      const middle = recentPrices.reduce((a, b) => a + b, 0) / period;

      // Écart-type
      const squaredDiffs = recentPrices.map(p => Math.pow(p - middle, 2));
      const variance = squaredDiffs.reduce((a, b) => a + b, 0) / period;
      const stdDev = Math.sqrt(variance);

      // Bandes
      const upper = middle + stdDev * stdDevs;
      const lower = middle - stdDev * stdDevs;
      const currentPrice = prices[prices.length - 1];

      // Position du prix par rapport aux bandes
      let currentPosition = 'MIDDLE';
      let interpretation = '📊 Prix en milieu de bandes';

      if (currentPrice >= upper * 0.95) {
        currentPosition = 'UPPER';
        interpretation = '🔴 Prix à la bande supérieure (suracheté potentiel)';
      } else if (currentPrice <= lower * 1.05) {
        currentPosition = 'LOWER';
        interpretation = '🟢 Prix à la bande inférieure (survendu potentiel)';
      }

      return {
        upper: parseFloat(upper.toFixed(2)),
        middle: parseFloat(middle.toFixed(2)),
        lower: parseFloat(lower.toFixed(2)),
        currentPrice: parseFloat(currentPrice.toFixed(2)),
        currentPosition,
        interpretation,
        period,
        stdDev: parseFloat(stdDev.toFixed(2)),
        percentB: parseFloat(((currentPrice - lower) / (upper - lower) * 100).toFixed(2))
      };
    } catch (error) {
      console.error('Erreur calcul Bollinger Bands:', error.message);
      return {
        upper: null,
        middle: null,
        lower: null,
        currentPrice: prices?.[prices.length - 1] || 0,
        currentPosition: 'ERROR',
        interpretation: '❌ Erreur calcul',
        error: error.message
      };
    }
  }

  /**
   * Calculer Moving Averages (MA20, MA50, MA200)
   */
  calculateMovingAverages(prices) {
    if (!prices || prices.length === 0) {
      return {
        ma20: null,
        ma50: null,
        ma200: null,
        currentPrice: 0,
        interpretation: '❓ Données insuffisantes'
      };
    }

    try {
      // Calculer les MAs
      const ma20 = prices.length >= 20 
        ? prices.slice(-20).reduce((a, b) => a + b, 0) / 20 
        : null;
      
      const ma50 = prices.length >= 50 
        ? prices.slice(-50).reduce((a, b) => a + b, 0) / 50 
        : null;
      
      const ma200 = prices.length >= 200 
        ? prices.slice(-200).reduce((a, b) => a + b, 0) / 200 
        : null;

      const currentPrice = prices[prices.length - 1];
      let interpretation = '📊 Moyennes mobiles calculées';

      // Analyse de la tendance
      if (ma20 && ma50 && ma200) {
        if (currentPrice > ma20 && ma20 > ma50 && ma50 > ma200) {
          interpretation = '📈 TENDANCE HAUSSIÈRE FORTE (prix > MA20 > MA50 > MA200)';
        } else if (currentPrice < ma20 && ma20 < ma50 && ma50 < ma200) {
          interpretation = '📉 TENDANCE BAISSIÈRE FORTE (prix < MA20 < MA50 < MA200)';
        } else if (currentPrice > ma20) {
          interpretation = '📈 Tendance haussière court terme (prix > MA20)';
        } else if (currentPrice < ma20) {
          interpretation = '📉 Tendance baissière court terme (prix < MA20)';
        }
      } else if (ma20 && currentPrice > ma20) {
        interpretation = '📈 Tendance haussière (prix > MA20)';
      } else if (ma20 && currentPrice < ma20) {
        interpretation = '📉 Tendance baissière (prix < MA20)';
      }

      return {
        ma20: ma20 ? parseFloat(ma20.toFixed(2)) : null,
        ma50: ma50 ? parseFloat(ma50.toFixed(2)) : null,
        ma200: ma200 ? parseFloat(ma200.toFixed(2)) : null,
        currentPrice: parseFloat(currentPrice.toFixed(2)),
        interpretation
      };
    } catch (error) {
      console.error('Erreur calcul Moving Averages:', error.message);
      return {
        ma20: null,
        ma50: null,
        ma200: null,
        currentPrice: prices?.[prices.length - 1] || 0,
        interpretation: '❌ Erreur calcul',
        error: error.message
      };
    }
  }

  /**
   * Analyse complète d'un ticker
   */
  async getCompleteAnalysis(ticker, prices) {
    if (!prices || prices.length === 0) {
      return {
        ticker,
        error: 'Pas de données de prix',
        timestamp: new Date().toISOString()
      };
    }

    try {
      const rsi = this.calculateRSI(prices);
      const macd = this.calculateMACD(prices);
      const bollinger = this.calculateBollingerBands(prices);
      const movingAverages = this.calculateMovingAverages(prices);

      const analysis = {
        ticker,
        timestamp: new Date().toISOString(),
        indicators: {
          rsi,
          macd,
          bollinger,
          movingAverages
        },
        signal: this._generateSignal(rsi, macd, bollinger, movingAverages),
        confidence: this._calculateConfidence(rsi, macd, bollinger),
        reasoning: this._generateReasoning(rsi, macd, bollinger, movingAverages),
        source: 'Technical Analysis (Local TA-LIB)'
      };

      return analysis;
    } catch (error) {
      console.error(`Erreur analyse complète ${ticker}:`, error.message);
      return {
        ticker,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Générer un signal de trading basé sur tous les indicateurs
   */
  _generateSignal(rsi, macd, bollinger, movingAverages) {
    let signal = 'HOLD';
    let confidence = 50;
    const reasoning = [];

    // Logique RSI
    if (rsi.value < 30) {
      signal = 'BUY';
      confidence = 75;
      reasoning.push('RSI < 30 (Survendu)');
    } else if (rsi.value > 70) {
      signal = 'SELL';
      confidence = 75;
      reasoning.push('RSI > 70 (Suracheté)');
    }

    // Logique MACD
    if (macd.histogram > 0 && macd.macd > 0) {
      signal = signal === 'SELL' ? 'HOLD' : 'BUY';
      confidence = Math.min(confidence + 10, 100);
      reasoning.push('MACD haussier');
    } else if (macd.histogram < 0 && macd.macd < 0) {
      signal = signal === 'BUY' ? 'HOLD' : 'SELL';
      confidence = Math.min(confidence + 10, 100);
      reasoning.push('MACD baissier');
    }

    // Logique Bollinger
    if (bollinger.currentPosition === 'LOWER') {
      signal = 'BUY';
      confidence = Math.min(confidence + 10, 100);
      reasoning.push('Prix à bande inférieure');
    } else if (bollinger.currentPosition === 'UPPER') {
      signal = 'SELL';
      confidence = Math.min(confidence + 10, 100);
      reasoning.push('Prix à bande supérieure');
    }

    return {
      signal,
      confidence,
      reasoning
    };
  }

  /**
   * Calculer la confiance du signal
   */
  _calculateConfidence(rsi, macd, bollinger) {
    let confidence = 50;

    if (rsi.signal !== 'NEUTRAL') confidence += 15;
    if (macd.histogram && Math.abs(macd.histogram) > 0.01) confidence += 15;
    if (bollinger.currentPosition !== 'MIDDLE') confidence += 10;

    return Math.min(confidence, 100);
  }

  /**
   * Générer le raisonnement détaillé
   */
  _generateReasoning(rsi, macd, bollinger, movingAverages) {
    const reasoning = [];

    reasoning.push(`RSI: ${rsi.value} - ${rsi.interpretation}`);
    reasoning.push(`MACD: ${macd.interpretation}`);
    reasoning.push(`Bollinger: ${bollinger.interpretation}`);
    reasoning.push(`Moving Averages: ${movingAverages.interpretation}`);

    return reasoning;
  }
}

export const technicalAnalysisService = new TechnicalAnalysisService();
export default technicalAnalysisService;