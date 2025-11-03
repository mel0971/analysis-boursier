// src/utils/dataValidator.js

/**
 * Valider que les indicateurs font sens
 */
export function validateIndicators(analysis) {
  const validation = {
    rsi: validateRSI(analysis.indicators.rsi),
    bollinger: validateBollinger(analysis.indicators.bollinger),
    signal: validateSignal(analysis)
  };
  
  return validation;
}

function validateRSI(rsi) {
  if (!rsi) return { valid: false, reason: '🔴 RSI null' };
  
  if (rsi.value < 0 || rsi.value > 100) {
    return { valid: false, reason: `🔴 RSI doit être entre 0-100, got ${rsi.value}` };
  }
  
  if (rsi.value < 30 && rsi.signal !== 'OVERSOLD') {
    return { valid: false, reason: '🔴 RSI < 30 devrait être OVERSOLD' };
  }
  
  if (rsi.value > 70 && rsi.signal !== 'OVERBOUGHT') {
    return { valid: false, reason: '🔴 RSI > 70 devrait être OVERBOUGHT' };
  }
  
  return { valid: true, reason: '✅ RSI correct' };
}

function validateBollinger(bollinger) {
  if (!bollinger) return { valid: false, reason: '🔴 Bollinger null' };
  
  if (bollinger.lower >= bollinger.middle) {
    return { valid: false, reason: '🔴 Lower Band doit être < Middle Band' };
  }
  
  if (bollinger.middle >= bollinger.upper) {
    return { valid: false, reason: '🔴 Middle Band doit être < Upper Band' };
  }
  
  return { valid: true, reason: '✅ Bollinger correct' };
}

function validateSignal(analysis) {
  const validRecommendations = ['BUY', 'SELL', 'HOLD'];
  
  if (!validRecommendations.includes(analysis.signal)) {
    return { valid: false, reason: `🔴 Signal invalide: ${analysis.signal}` };
  }
  
  if (analysis.confidence < 0 || analysis.confidence > 100) {
    return { valid: false, reason: `🔴 Confidence doit être 0-100, got ${analysis.confidence}` };
  }
  
  return { valid: true, reason: '✅ Signal correct' };
}
