// backend/src/services/scoringService.js
// SERVICE DE SCORING COMPLET - PHASE 3 (ES6 MODULES)
// ✅ CORRIGÉ: calculateValuationScore recoit fundamentals correctement


/**
 * SCORE DE SANTÉ (30% du poids)
 * Basé sur Piotroski F-Score
 */
export function calculateHealthScore(fundamentals) {
  let fScore = 0;
  const details = {};


  if (!fundamentals) {
    return { score: 0, fScore: 0, details: { error: 'No fundamentals data' } };
  }


  // PROFITABILITÉ (3 critères)
  if (fundamentals.netIncome > 0) {
    fScore += 1;
    details.profitPositif = true;
  } else {
    details.profitPositif = false;
  }


  if (fundamentals.operatingCashFlow > 0) {
    fScore += 1;
    details.cashFlowPositif = true;
  } else {
    details.cashFlowPositif = false;
  }


  if (fundamentals.roa > 0 && fundamentals.roaPrevious && fundamentals.roa > fundamentals.roaPrevious) {
    fScore += 1;
    details.roaHausse = true;
  } else {
    details.roaHausse = false;
  }


  // ENDETTEMENT (2 critères)
  if (fundamentals.totalDebt < fundamentals.totalDebtPrevious) {
    fScore += 1;
    details.detteBaisse = true;
  } else {
    details.detteBaisse = false;
  }


  if (fundamentals.currentRatio > fundamentals.currentRatioPrevious) {
    fScore += 1;
    details.currentRatioHausse = true;
  } else {
    details.currentRatioHausse = false;
  }


  // EFFICACITÉ (2 critères)
  if (fundamentals.grossMargin > fundamentals.grossMarginPrevious) {
    fScore += 1;
    details.margeBruteHausse = true;
  } else {
    details.margeBruteHausse = false;
  }


  if (fundamentals.assetTurnover > fundamentals.assetTurnoverPrevious) {
    fScore += 1;
    details.assetTurnoverHausse = true;
  } else {
    details.assetTurnoverHausse = false;
  }


  // GESTION D'ACTIONS (2 critères)
  if (fundamentals.sharesOutstanding <= fundamentals.sharesOutstandingPrevious) {
    fScore += 1;
    details.actionsPasDisluees = true;
  } else {
    details.actionsPasDisluees = false;
  }


  if (fundamentals.netIncome > fundamentals.operatingCashFlow * 1.05) {
    fScore += 1;
    details.beneficesCroissants = true;
  } else {
    details.beneficesCroissants = false;
  }


  // Conversion F-Score (0-9) en score 0-100
  let scoreBase = (fScore / 9) * 100;
  let penalties = [];


  // PÉNALITÉS
  if (fundamentals.quickRatio && fundamentals.quickRatio < 1.0) {
    scoreBase -= 10;
    penalties.push('Quick ratio faible (-10)');
  }


  if (fundamentals.debtToEquity && fundamentals.debtToEquity > 2.0) {
    scoreBase -= 15;
    penalties.push('Sur-endettement (-15)');
  }


  if (fundamentals.operatingCashFlow < 0 && fundamentals.operatingCashFlowPrevious < 0) {
    scoreBase -= 20;
    penalties.push('FCF négatif chronique (-20)');
  }


  const finalScore = Math.max(0, Math.min(100, scoreBase));


  return {
    score: Math.round(finalScore * 10) / 10,
    fScore,
    scoreBase: Math.round(scoreBase * 10) / 10,
    penalties,
    details
  };
}


/**
 * SCORE DE SENTIMENT (25% du poids)
 */
export function calculateSentimentScore(newsItems = []) {
  if (!newsItems || newsItems.length === 0) {
    return {
      score: 50,
      nbArticles: 0,
      sentiment: 0,
      confidence: 0,
      details: { message: 'Pas de données de sentiment' }
    };
  }


  const positiveKeywords = [
    'hausse', 'croissance', 'profit', 'gain', 'achat', 'bullish', 'record',
    'amélioration', 'succès', 'fort', 'positif', 'opportunité', 'expansion'
  ];


  const negativeKeywords = [
    'baisse', 'perte', 'risque', 'chute', 'vente', 'bearish', 'déclin',
    'problème', 'faible', 'négatif', 'crainte', 'contraction'
  ];


  let totalSentiment = 0;
  const sentiments = [];


  newsItems.forEach(article => {
    const textToAnalyze = `${article.headline || ''} ${article.summary || ''}`.toLowerCase();
    let articleScore = 0;


    const positiveCount = positiveKeywords.filter(word => textToAnalyze.includes(word)).length;
    articleScore += positiveCount;


    const negativeCount = negativeKeywords.filter(word => textToAnalyze.includes(word)).length;
    articleScore -= negativeCount;


    const normalizedScore = articleScore > 0 ? Math.min(1, articleScore / 3) : Math.max(-1, articleScore / 3);
    sentiments.push(normalizedScore);
    totalSentiment += normalizedScore;
  });


  const sentimentMoyen = totalSentiment / newsItems.length;
  const sentimentScore = ((sentimentMoyen + 1) / 2) * 100;
  const confidence = Math.min(100, (newsItems.length / 20) * 100);


  let tendance = 'stable';
  if (newsItems.length >= 2) {
    const recent = sentiments.slice(-Math.floor(newsItems.length / 2));
    const ancien = sentiments.slice(0, Math.floor(newsItems.length / 2));
    const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
    const ancienAvg = ancien.reduce((a, b) => a + b, 0) / ancien.length;


    if (recentAvg > ancienAvg + 0.1) tendance = 'amélioration';
    else if (recentAvg < ancienAvg - 0.1) tendance = 'détérioration';
  }


  let finalScore = sentimentScore;
  if (tendance === 'amélioration') finalScore = Math.min(100, finalScore + 5);
  else if (tendance === 'détérioration') finalScore = Math.max(0, finalScore - 5);


  return {
    score: Math.round(finalScore * 10) / 10,
    sentimentMoyen: Math.round(sentimentMoyen * 100) / 100,
    confidence: Math.round(confidence),
    tendance,
    nbArticles: newsItems.length,
    details: { articlesAnalyzes: newsItems.length, sentimentBrut: sentiments }
  };
}


/**
 * SCORE DE VALORISATION (30% du poids)
 * ✅ CORRIGÉ: Reçoit fundamentals et construit les ratios correctement
 */
export function calculateValuationScore(fundamentals, sectorMedian = {}) {
  const details = {};
  let scores = [];


  const defaultMedian = { peRatio: 20, pbRatio: 2.5, pegRatio: 1.5, evEbitda: 10 };
  const medians = { ...defaultMedian, ...sectorMedian };


  // ✅ EXTRACTION DES RATIOS DE FUNDAMENTALS
  const stockData = {
    peRatio: fundamentals.peRatio || null,
    pbRatio: fundamentals.pbRatio || null,
    pegRatio: fundamentals.pegRatio || null,
    evEbitda: fundamentals.evEbitda || null
  };


  // P/E RATIO (40%)
  if (stockData.peRatio) {
    let scorepe = 50;
    const peDeviation = ((stockData.peRatio - medians.peRatio) / medians.peRatio) * 100;


    if (peDeviation < -20) scorepe = 95;
    else if (peDeviation < -10) scorepe = 80;
    else if (peDeviation < 10) scorepe = 60;
    else if (peDeviation < 20) scorepe = 40;
    else scorepe = 20;


    scores.push({ name: 'P/E', score: scorepe, weight: 0.4 });
    details.peRatio = { actual: stockData.peRatio, median: medians.peRatio, score: scorepe };
  }


  // P/B RATIO (30%)
  if (stockData.pbRatio) {
    let scorepb = 50;
    if (stockData.pbRatio < medians.pbRatio * 0.8) scorepb = 90;
    else if (stockData.pbRatio < medians.pbRatio) scorepb = 75;
    else if (stockData.pbRatio < medians.pbRatio * 1.2) scorepb = 60;
    else if (stockData.pbRatio < medians.pbRatio * 1.5) scorepb = 40;
    else scorepb = 20;


    scores.push({ name: 'P/B', score: scorepb, weight: 0.3 });
    details.pbRatio = { actual: stockData.pbRatio, median: medians.pbRatio, score: scorepb };
  }


  // PEG RATIO (20%)
  if (stockData.pegRatio) {
    let scorepeg = 50;
    if (stockData.pegRatio < 1.0) scorepeg = 95;
    else if (stockData.pegRatio < 1.5) scorepeg = 75;
    else if (stockData.pegRatio < 2.0) scorepeg = 50;
    else if (stockData.pegRatio < 2.5) scorepeg = 30;
    else scorepeg = 15;


    scores.push({ name: 'PEG', score: scorepeg, weight: 0.2 });
    details.pegRatio = { actual: stockData.pegRatio, median: medians.pegRatio, score: scorepeg };
  }


  // EV/EBITDA (10%)
  if (stockData.evEbitda) {
    let scoreev = 50;
    if (stockData.evEbitda < medians.evEbitda * 0.85) scoreev = 90;
    else if (stockData.evEbitda < medians.evEbitda) scoreev = 70;
    else if (stockData.evEbitda < medians.evEbitda * 1.15) scoreev = 60;
    else scoreev = 30;


    scores.push({ name: 'EV/EBITDA', score: scoreev, weight: 0.1 });
    details.evEbitda = { actual: stockData.evEbitda, median: medians.evEbitda, score: scoreev };
  }


  let valuationScore = 50;
  let totalWeight = 0;
  scores.forEach(item => {
    valuationScore += (item.score * item.weight);
    totalWeight += item.weight;
  });


  if (totalWeight > 0) valuationScore = valuationScore / totalWeight;
  valuationScore = Math.max(0, Math.min(100, valuationScore));


  return {
    score: Math.round(valuationScore * 10) / 10,
    details,
    ratios: { pe: stockData.peRatio, pb: stockData.pbRatio, peg: stockData.pegRatio, evEbitda: stockData.evEbitda }
  };
}


/**
 * SCORE TECHNIQUE (15% du poids)
 */
export function calculateTechnicalScore(technicalData = {}) {
  const details = {};
  let scores = [];


  // RSI (35%)
  if (technicalData.rsi !== undefined) {
    let scoreRsi = 50;
    if (technicalData.rsi < 30) scoreRsi = 100;
    else if (technicalData.rsi < 40) scoreRsi = 80;
    else if (technicalData.rsi < 50) scoreRsi = 60;
    else if (technicalData.rsi < 60) scoreRsi = 50;
    else if (technicalData.rsi < 70) scoreRsi = 40;
    else if (technicalData.rsi < 80) scoreRsi = 20;
    else scoreRsi = 0;


    scores.push({ name: 'RSI', score: scoreRsi, weight: 0.35 });
    details.rsi = { value: technicalData.rsi, score: scoreRsi };
  }


  // MACD (25%)
  if (technicalData.macdSignal) {
    let scoreMACD = 50;
    switch (technicalData.macdSignal) {
      case 'haussier_fort': scoreMACD = 95; break;
      case 'haussier': scoreMACD = 75; break;
      case 'neutre': scoreMACD = 50; break;
      case 'baissier': scoreMACD = 25; break;
      case 'baissier_fort': scoreMACD = 5; break;
    }
    scores.push({ name: 'MACD', score: scoreMACD, weight: 0.25 });
    details.macd = { signal: technicalData.macdSignal, score: scoreMACD };
  }


  // SUPPORT/RÉSISTANCE (25%)
  if (technicalData.currentPrice && technicalData.support && technicalData.resistance) {
    let scoreSR = 50;
    const distanceToSupport = ((technicalData.currentPrice - technicalData.support) / technicalData.currentPrice) * 100;
    const distanceToResistance = ((technicalData.resistance - technicalData.currentPrice) / technicalData.currentPrice) * 100;


    if (distanceToSupport < 5) scoreSR = 85;
    else if (distanceToResistance < 5) scoreSR = 20;
    else if (distanceToSupport < distanceToResistance) scoreSR = 70;
    else scoreSR = 35;


    scores.push({ name: 'Support/Résistance', score: scoreSR, weight: 0.25 });
    details.supportResistance = {
      support: technicalData.support,
      resistance: technicalData.resistance,
      current: technicalData.currentPrice,
      distToSupport: Math.round(distanceToSupport * 100) / 100,
      distToResistance: Math.round(distanceToResistance * 100) / 100,
      score: scoreSR
    };
  }


  // MOYENNES MOBILES (15%)
  if (technicalData.currentPrice && technicalData.ma50 && technicalData.ma200) {
    let scoreMA = 50;
    if (technicalData.currentPrice > technicalData.ma200 && technicalData.ma50 > technicalData.ma200) scoreMA = 85;
    else if (technicalData.currentPrice > technicalData.ma200 && technicalData.ma50 <= technicalData.ma200) scoreMA = 60;
    else if (technicalData.currentPrice > technicalData.ma50) scoreMA = 50;
    else if (technicalData.currentPrice > technicalData.ma200) scoreMA = 35;
    else scoreMA = 15;


    scores.push({ name: 'Moyennes Mobiles', score: scoreMA, weight: 0.15 });
    details.moyennesMobiles = {
      ma50: technicalData.ma50,
      ma200: technicalData.ma200,
      current: technicalData.currentPrice,
      score: scoreMA
    };
  }


  let technicalScore = 50;
  let totalWeight = 0;
  scores.forEach(item => {
    technicalScore += (item.score * item.weight);
    totalWeight += item.weight;
  });


  if (totalWeight > 0) technicalScore = technicalScore / totalWeight;
  technicalScore = Math.max(0, Math.min(100, technicalScore));


  let signal = 'NEUTRE';
  if (technicalScore > 70) signal = 'ACHAT';
  else if (technicalScore < 40) signal = 'VENTE';


  return {
    score: Math.round(technicalScore * 10) / 10,
    signal,
    details
  };
}


/**
 * SCORE GLOBAL ET RECOMMANDATION
 */
export function calculateGlobalScore(scores, strategy = 'equilibree') {
  let weights = {
    health: 0.30,
    valuation: 0.30,
    sentiment: 0.25,
    technical: 0.15
  };


  if (strategy === 'value') {
    weights = { health: 0.40, valuation: 0.30, sentiment: 0.20, technical: 0.10 };
  } else if (strategy === 'momentum') {
    weights = { technical: 0.35, sentiment: 0.25, health: 0.25, valuation: 0.15 };
  }


  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
  if (Math.abs(totalWeight - 1.0) > 0.01) {
    throw new Error(`Les poids doivent totaliser 1.0, actuellement: ${totalWeight}`);
  }


  const scoreGlobal = (
    (scores.health * weights.health) +
    (scores.valuation * weights.valuation) +
    (scores.sentiment * weights.sentiment) +
    (scores.technical * weights.technical)
  );


  const finalScore = Math.max(0, Math.min(100, scoreGlobal));


  let recommandation = 'NEUTRE';
  let force = 'MODÉRÉE';


  if (finalScore >= 75) {
    recommandation = 'ACHAT';
    force = scores.health >= 70 && scores.sentiment >= 70 ? 'FORTE' : 'MODÉRÉE';
  } else if (finalScore >= 60) {
    recommandation = 'ACHAT';
    force = 'MODÉRÉE';
  } else if (finalScore <= 25) {
    recommandation = 'VENTE';
    force = scores.health <= 30 && scores.sentiment <= 30 ? 'FORTE' : 'MODÉRÉE';
  } else if (finalScore <= 40) {
    recommandation = 'VENTE';
    force = 'MODÉRÉE';
  }


  const raison = buildReason(finalScore, scores);


  return {
    scoreGlobal: Math.round(finalScore * 10) / 10,
    recommandation,
    force,
    raison,
    strategy,
    weights,
    detailScores: {
      health: scores.health,
      sentiment: scores.sentiment,
      valuation: scores.valuation,
      technical: scores.technical
    }
  };
}


/**
 * CONSTRUIRE LA RAISON
 */
export function buildReason(scoreGlobal, scores) {
  const forces = [];
  const faiblesses = [];


  if (scores.health >= 70) forces.push(`Santé solide (${scores.health})`);
  else if (scores.health < 40) faiblesses.push(`Santé fragile (${scores.health})`);


  if (scores.sentiment >= 70) forces.push(`Sentiment positif (${scores.sentiment})`);
  else if (scores.sentiment < 40) faiblesses.push(`Sentiment négatif (${scores.sentiment})`);


  if (scores.valuation >= 70) forces.push(`Bien valorisé (${scores.valuation})`);
  else if (scores.valuation < 40) faiblesses.push(`Sur-évalué (${scores.valuation})`);


  if (scores.technical >= 70) forces.push(`Tendance haussière (${scores.technical})`);
  else if (scores.technical < 40) faiblesses.push(`Tendance baissière (${scores.technical})`);


  let raison = `Score global ${Math.round(scoreGlobal)}/100. `;
  if (forces.length > 0) raison += `Forces: ${forces.join(', ')}. `;
  if (faiblesses.length > 0) raison += `Faiblesses: ${faiblesses.join(', ')}. `;


  return raison;
}


/**
 * FONCTION PRINCIPALE - CALCUL COMPLET DU SCORING
 */
export async function performCompleteScoring(ticker, fundamentals, newsItems, technicalData, sectorMedian = {}) {
  try {
    const healthScore = calculateHealthScore(fundamentals);
    const sentimentScore = calculateSentimentScore(newsItems);
    const valuationScore = calculateValuationScore(fundamentals, sectorMedian);  // ✅ CORRIGÉ: Passe fundamentals
    const technicalScore = calculateTechnicalScore(technicalData);


    const globalScoring = calculateGlobalScore({
      health: healthScore.score,
      sentiment: sentimentScore.score,
      valuation: valuationScore.score,
      technical: technicalScore.score
    }, 'equilibree');


    return {
      ticker,
      timestamp: new Date().toISOString(),
      scoreGlobal: globalScoring.scoreGlobal,
      recommandation: globalScoring.recommandation,
      force: globalScoring.force,
      raison: globalScoring.raison,
      scores: {
        health: healthScore.score,
        sentiment: sentimentScore.score,
        valuation: valuationScore.score,
        technical: technicalScore.score
      },
      details: {
        health: healthScore,
        sentiment: sentimentScore,
        valuation: valuationScore,
        technical: technicalScore
      }
    };
  } catch (error) {
    console.error(`Erreur lors du scoring de ${ticker}:`, error);
    throw error;
  }
}