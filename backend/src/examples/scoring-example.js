// backend/src/examples/scoring-example.js
// EXEMPLES ET TESTS - PHASE 3 SCORING

const scoringService = require('../services/scoringService');

/**
 * EXEMPLE 1 : CALCULER LES 4 SCORES INDIVIDUELLEMENT
 */
async function exampleCalculateIndividualScores() {
  console.log('\n=== EXEMPLE 1: Calcul des 4 scores ===\n');

  // Données d'exemple pour Apple
  const fundamentalsAPPL = {
    netIncome: 96995000000,
    operatingCashFlow: 110543000000,
    roa: 0.25,
    roaPrevious: 0.22,
    totalDebt: 106000000000,
    totalDebtPrevious: 107000000000,
    currentRatio: 1.2,
    currentRatioPrevious: 1.15,
    grossMargin: 0.45,
    grossMarginPrevious: 0.43,
    assetTurnover: 0.8,
    assetTurnoverPrevious: 0.75,
    sharesOutstanding: 15600000000,
    sharesOutstandingPrevious: 15700000000,
    quickRatio: 1.2,
    debtToEquity: 1.2,
    peRatio: 39,
    pbRatio: 72,
    pegRatio: 2.67,
    evEbitda: 32
  };

  // Test: Score de Santé
  const healthScore = scoringService.calculateHealthScore(fundamentalsAPPL);
  console.log('📊 SCORE DE SANTÉ:');
  console.log(`   Score: ${healthScore.score}/100`);
  console.log(`   F-Score Piotroski: ${healthScore.fScore}/9`);
  console.log(`   Pénalités: ${healthScore.penalties.length > 0 ? healthScore.penalties.join(', ') : 'Aucune'}`);

  // Test: Score de Sentiment
  const newsItems = [
    { headline: 'Apple hausse ses ventes', summary: 'L\'entreprise annonce une croissance record' },
    { headline: 'Expansion internationale', summary: 'Apple ouvre 50 nouveaux magasins' },
    { headline: 'Bénéfices en hausse', summary: 'Les profits dépassent les estimations' },
    { headline: 'Craintes sur la concurrence', summary: 'Le secteur face à des défis croissants' },
    { headline: 'Innovation continue', summary: 'Nouveaux produits lancés avec succès' }
  ];

  const sentimentScore = scoringService.calculateSentimentScore(newsItems);
  console.log('\n💭 SCORE DE SENTIMENT:');
  console.log(`   Score: ${sentimentScore.score}/100`);
  console.log(`   Sentiment moyen: ${sentimentScore.sentimentMoyen}`);
  console.log(`   Articles analysés: ${sentimentScore.nbArticles}`);
  console.log(`   Tendance: ${sentimentScore.tendance}`);
  console.log(`   Confiance: ${sentimentScore.confidence}%`);

  // Test: Score de Valorisation
  const valuationScore = scoringService.calculateValuationScore(fundamentalsAPPL);
  console.log('\n💰 SCORE DE VALORISATION:');
  console.log(`   Score: ${valuationScore.score}/100`);
  console.log(`   P/E: ${valuationScore.details.peRatio?.actual || 'N/A'} (médiane: 20)`);
  console.log(`   P/B: ${valuationScore.details.pbRatio?.actual || 'N/A'} (médiane: 2.5)`);
  console.log(`   PEG: ${valuationScore.details.pegRatio?.actual || 'N/A'}`);

  // Test: Score Technique
  const technicalData = {
    rsi: 58,
    macdSignal: 'haussier',
    currentPrice: 235.40,
    support: 220,
    resistance: 245,
    ma50: 232,
    ma200: 228
  };

  const technicalScore = scoringService.calculateTechnicalScore(technicalData);
  console.log('\n📈 SCORE TECHNIQUE:');
  console.log(`   Score: ${technicalScore.score}/100`);
  console.log(`   Signal: ${technicalScore.signal}`);
  console.log(`   RSI: ${technicalData.rsi}`);
  console.log(`   MACD: ${technicalData.macdSignal}`);
  console.log(`   Prix: ${technicalData.currentPrice} (Support: ${technicalData.support}, Résistance: ${technicalData.resistance})`);
}

/**
 * EXEMPLE 2 : CALCULER LE SCORE GLOBAL
 */
async function exampleCalculateGlobalScore() {
  console.log('\n=== EXEMPLE 2: Score global et recommandation ===\n');

  const scores = {
    health: 89,
    sentiment: 77,
    valuation: 24,
    technical: 52
  };

  const globalScore = scoringService.calculateGlobalScore(scores, 'equilibree');

  console.log('🎯 SCORE GLOBAL:');
  console.log(`   Scores partiels:`);
  console.log(`   - Santé: ${scores.health}`);
  console.log(`   - Sentiment: ${scores.sentiment}`);
  console.log(`   - Valorisation: ${scores.valuation}`);
  console.log(`   - Technique: ${scores.technical}`);
  console.log(`\n   Score Global: ${globalScore.scoreGlobal}/100`);
  console.log(`   Recommandation: ${globalScore.recommandation}`);
  console.log(`   Force: ${globalScore.force}`);
  console.log(`   Raison: ${globalScore.raison}`);
}

/**
 * EXEMPLE 3 : COMPARAISON DE PLUSIEURS ACTIONS
 */
async function exampleCompareTickers() {
  console.log('\n=== EXEMPLE 3: Comparaison de 3 actions ===\n');

  const tickers = [
    {
      symbol: 'AAPL',
      scores: { health: 89, sentiment: 77, valuation: 24, technical: 52 },
      label: 'Growth surévalué'
    },
    {
      symbol: 'MSFT',
      scores: { health: 92, sentiment: 68, valuation: 58, technical: 72 },
      label: 'Solide et positif'
    },
    {
      symbol: 'TSLA',
      scores: { health: 65, sentiment: 82, valuation: 15, technical: 45 },
      label: 'Volatile'
    }
  ];

  console.log('Comparaison des scores:');
  console.log('─────────────────────────────────────────────────────────');

  tickers.forEach(ticker => {
    const global = scoringService.calculateGlobalScore(ticker.scores, 'equilibree');
    console.log(`\n${ticker.symbol} (${ticker.label}):`);
    console.log(`   Score Global: ${global.scoreGlobal}/100`);
    console.log(`   Recommandation: ${global.recommandation}`);
    console.log(`   Santé: ${ticker.scores.health} | Sentiment: ${ticker.scores.sentiment} | Valorisation: ${ticker.scores.valuation} | Technique: ${ticker.scores.technical}`);
  });

  // Classer par score
  console.log('\n\nRanking:');
  console.log('─────────────────────────────────────────────────────────');
  const ranked = tickers
    .map(t => ({
      ...t,
      globalScore: scoringService.calculateGlobalScore(t.scores, 'equilibree').scoreGlobal
    }))
    .sort((a, b) => b.globalScore - a.globalScore);

  ranked.forEach((t, i) => {
    console.log(`${i + 1}. ${t.symbol}: ${t.globalScore}/100`);
  });
}

/**
 * EXEMPLE 4 : RÈGLES DE PRIORITÉ EN CAS DE CONFLIT
 */
async function exampleConflictResolution() {
  console.log('\n=== EXEMPLE 4: Résolution de conflits ===\n');

  const scenarios = [
    {
      name: 'Santé mauvaise mais sentiment excellent',
      scores: { health: 25, sentiment: 90, valuation: 50, technical: 60 },
      explanation: 'La santé prime → VENTE (risque faillite > buzz)'
    },
    {
      name: 'Santé excellente mais prix cassé',
      scores: { health: 90, sentiment: 35, valuation: 80, technical: 30 },
      explanation: 'Bon fondamental + bon prix = ACHAT malgré sentiment négatif'
    },
    {
      name: 'Équilibré mais tendance technique forte',
      scores: { health: 70, sentiment: 50, valuation: 60, technical: 85 },
      explanation: 'Signal technique haussier + solides fondamentaux = ACHAT'
    }
  ];

  scenarios.forEach((scenario, i) => {
    console.log(`\nScénario ${i + 1}: ${scenario.name}`);
    console.log('─────────────────────────────────────────────────────────');
    console.log(`Scores: H=${scenario.scores.health} S=${scenario.scores.sentiment} V=${scenario.scores.valuation} T=${scenario.scores.technical}`);

    const global = scoringService.calculateGlobalScore(scenario.scores, 'equilibree');
    console.log(`Résultat: ${global.recommandation} (${global.scoreGlobal}/100)`);
    console.log(`Analyse: ${scenario.explanation}`);
  });
}

/**
 * EXEMPLE 5 : DIFFÉRENTES STRATÉGIES
 */
async function exampleDifferentStrategies() {
  console.log('\n=== EXEMPLE 5: Différentes stratégies d\'investissement ===\n');

  const scores = {
    health: 85,
    sentiment: 65,
    valuation: 70,
    technical: 50
  };

  const strategies = ['value', 'momentum', 'equilibree'];

  console.log('Mêmes scores, différentes stratégies:');
  console.log('─────────────────────────────────────────────────────────');
  console.log(`Scores bruts: H=${scores.health} S=${scores.sentiment} V=${scores.valuation} T=${scores.technical}\n`);

  strategies.forEach(strategy => {
    const result = scoringService.calculateGlobalScore(scores, strategy);
    console.log(`${strategy.toUpperCase()}:`);
    console.log(`   Poids: ${JSON.stringify(result.weights, null, 2).replace(/\n/g, '\n   ')}`);
    console.log(`   Score Global: ${result.scoreGlobal}/100`);
    console.log(`   Recommandation: ${result.recommandation}\n`);
  });
}

/**
 * EXEMPLE 6 : INTERPRÉTATION DES SCORES
 */
async function exampleInterpretation() {
  console.log('\n=== EXEMPLE 6: Interprétation des scores ===\n');

  const scoreRanges = [
    { min: 0, max: 25, label: '🔴 VENTE FORTE', action: 'Sortir immédiatement' },
    { min: 25, max: 40, label: '🟠 VENTE MODÉRÉE', action: 'Réduire progressivement' },
    { min: 40, max: 60, label: '⚪ NEUTRE', action: 'Surveiller sans agir' },
    { min: 60, max: 75, label: '🟢 ACHAT MODÉRÉ', action: 'Position initiale 50%' },
    { min: 75, max: 100, label: '🟢 ACHAT FORT', action: 'Accumulation progressive' }
  ];

  console.log('Grille d\'interprétation:');
  console.log('─────────────────────────────────────────────────────────');
  scoreRanges.forEach(range => {
    console.log(`${range.label} (${range.min}-${range.max}): ${range.action}`);
  });
}

/**
 * POINT D'ENTRÉE - EXÉCUTER TOUS LES EXEMPLES
 */
async function runAllExamples() {
  try {
    await exampleCalculateIndividualScores();
    await exampleCalculateGlobalScore();
    await exampleCompareTickers();
    await exampleConflictResolution();
    await exampleDifferentStrategies();
    await exampleInterpretation();

    console.log('\n\n✅ Tous les exemples ont été exécutés avec succès!\n');
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  }
}

// Exécuter si ce fichier est lancé directement
if (require.main === module) {
  runAllExamples();
}

module.exports = {
  exampleCalculateIndividualScores,
  exampleCalculateGlobalScore,
  exampleCompareTickers,
  exampleConflictResolution,
  exampleDifferentStrategies,
  exampleInterpretation,
  runAllExamples
};

/*
POUR TESTER CES EXEMPLES:

1. Depuis le terminal (dans le dossier backend):
   node src/examples/scoring-example.js

2. Importer dans votre code:
   const examples = require('./examples/scoring-example');
   examples.runAllExamples();
*/