// backend/src/utils/tickerFormatter.js
// 🔄 CONVERSION TICKERS POUR ALPHA VANTAGE

/**
 * 🌍 Convertir ticker au format Alpha Vantage
 * Certaines bourses nécessitent des formats différents
 */
export function formatTickerForAlphaVantage(ticker) {
  // 🇫🇷 France - Garder .PA
  if (ticker.endsWith('.PA')) {
    return ticker;
  }

  // 🇮🇳 Inde - NSE
  if (ticker.endsWith('.NS')) {
    // TCS.NS → RELIANCE ou TCS selon le ticker
    // Alpha Vantage reconnaît les noms courts pour Inde
    const baseSymbol = ticker.replace('.NS', '');
    
    // Mapping des grands tickers indiens
    const indianStocks = {
      'TCS': 'TATA CONSULTANCY SERVICES', // Utiliser le nom complet peut marcher mieux
      'RELIANCE': 'RELIANCE',
      'HDFCBANK': 'HDFCBANK',
      'INFY': 'INFOSYS',
      'WIPRO': 'WIPRO'
    };
    
    // Essayer format court d'abord
    return baseSymbol; // TCS.NS → TCS
  }

  // 🇯🇵 Japon - TSE
  if (ticker.endsWith('.T')) {
    // 6758.T → Sony (6758)
    // Essayer le format numérique
    const baseSymbol = ticker.replace('.T', '');
    
    // Pour Japon, certains tickers fonctionnent mieux avec le nom complet
    const japaneseStocks = {
      '6758': 'SONY',    // Sony
      '9983': 'FASTRET', // Fast Retailing
      '8031': 'MITSUI',  // Mitsui
      '4063': 'SHIN',    // Shin-Etsu
    };
    
    // Essayer le nom anglais
    return japaneseStocks[baseSymbol] || baseSymbol;
  }

  // 🇭🇰 Hong Kong - HKEX
  if (ticker.endsWith('.HK') || ticker.includes('HK')) {
    // 0700.HK → BABA ou 0700
    // Alibaba = BABA, TENCENT = 0700
    
    const hongKongStocks = {
      '0700': 'TENCENT',   // Tencent
      '0001': 'CHEUNG',    // Cheung Kong
      '0883': 'CNOOC',     // CNOOC
      '0939': 'CCB',       // China Construction Bank
      '0988': 'BANK-OF-CHINA' // Bank of China
    };
    
    const baseSymbol = ticker.replace('.HK', '').replace('HK', '');
    
    // Essayer le nom anglais complet
    return hongKongStocks[baseSymbol] || baseSymbol;
  }

  // 🇦🇺 Australie - ASX
  if (ticker.endsWith('.AX')) {
    // CBA.AX → CBA (Alpha Vantage peut reconnaître les codes ASX)
    return ticker.replace('.AX', '');
  }

  // 🇸🇬 Singapour - SGX
  if (ticker.endsWith('.SI')) {
    // C38U.SI → Singtel
    const baseSymbol = ticker.replace('.SI', '');
    
    const singaporeStocks = {
      'C38U': 'SINGTEL',   // Singapore Telecom
      'O39': 'OVERSEA-SH', // Oversea-Chinese Banking
      'U96': 'UNITED',     // United Overseas Bank
    };
    
    return singaporeStocks[baseSymbol] || baseSymbol;
  }

  // Format par défaut
  return ticker;
}

/**
 * 🎯 Valider si le ticker est supporté
 */
export function isSupportedInternationalTicker(ticker) {
  const supportedFormats = [
    /\.PA$/,      // France
    /\.NS$/,      // Inde
    /\.T$/,       // Japon
    /\.HK$/,      // Hong Kong
    /HK$/,        // Hong Kong alt
    /\.AX$/,      // Australie
    /\.SI$/,      // Singapour
    /\.L$/,       // Londres
    /\.F$/,       // Francfort (Allemagne)
    /\.AS$/       // Amsterdam (Pays-Bas)
  ];

  return supportedFormats.some(format => format.test(ticker));
}

/**
 * 📊 Obtenir la région d'un ticker
 */
export function getTickerRegion(ticker) {
  if (ticker.endsWith('.PA')) return 'France (Euronext Paris)';
  if (ticker.endsWith('.NS')) return 'India (NSE)';
  if (ticker.endsWith('.T')) return 'Japan (TSE)';
  if (ticker.endsWith('.HK')) return 'Hong Kong (HKEX)';
  if (ticker.endsWith('.AX')) return 'Australia (ASX)';
  if (ticker.endsWith('.SI')) return 'Singapore (SGX)';
  if (ticker.endsWith('.L')) return 'UK (LSE)';
  if (ticker.endsWith('.F')) return 'Germany (Xetra)';
  if (ticker.endsWith('.AS')) return 'Netherlands (Euronext Amsterdam)';
  
  return 'Unknown';
}

export default {
  formatTickerForAlphaVantage,
  isSupportedInternationalTicker,
  getTickerRegion
};