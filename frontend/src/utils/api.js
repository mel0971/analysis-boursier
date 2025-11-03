// frontend/src/utils/api.js

const API_BASE_URL = import.meta.env.REACT_APP_API_URL || 'http://localhost:5000/api/v1';

console.log('🔗 API Base URL:', API_BASE_URL);

export const apiClient = {
  // ============ FINNHUB - USA MARKET ============

  async getFinnhubComplete(ticker) {
    console.log('📡 Fetching Finnhub complete:', ticker);
    const res = await fetch(`${API_BASE_URL}/ticker/finnhub/${ticker}`);
    if (!res.ok) {
      console.error('❌ Finnhub error:', res.status);
      throw new Error(`Finnhub ${ticker} failed`);
    }
    const data = await res.json();
    console.log('✅ Finnhub data:', data);
    return data;
  },

  async getFinnhubQuote(ticker) {
    const res = await fetch(`${API_BASE_URL}/ticker/finnhub/${ticker}/quote`);
    if (!res.ok) throw new Error('Quote failed');
    return res.json();
  },

  async getFinnhubNews(ticker) {
    const res = await fetch(`${API_BASE_URL}/ticker/finnhub/${ticker}/news`);
    if (!res.ok) throw new Error('News failed');
    return res.json();
  },

  async getFinnhubProfile(ticker) {
    const res = await fetch(`${API_BASE_URL}/ticker/finnhub/${ticker}/profile`);
    if (!res.ok) throw new Error('Profile failed');
    return res.json();
  },

  async getFinnhubAnalysis(ticker) {
    const res = await fetch(`${API_BASE_URL}/ticker/finnhub/${ticker}/analysis`);
    if (!res.ok) throw new Error('Analysis failed');
    return res.json();
  },

  async getFinnhubRSI(ticker) {
    const res = await fetch(`${API_BASE_URL}/ticker/finnhub/${ticker}/rsi`);
    if (!res.ok) throw new Error('RSI failed');
    return res.json();
  },

  async getFinnhubMACD(ticker) {
    const res = await fetch(`${API_BASE_URL}/ticker/finnhub/${ticker}/macd`);
    if (!res.ok) throw new Error('MACD failed');
    return res.json();
  },

  async getFinnhubBollinger(ticker) {
    const res = await fetch(`${API_BASE_URL}/ticker/finnhub/${ticker}/bollinger`);
    if (!res.ok) throw new Error('Bollinger failed');
    return res.json();
  },

  async getFinnhubMovingAverages(ticker) {
    const res = await fetch(`${API_BASE_URL}/ticker/finnhub/${ticker}/ma`);
    if (!res.ok) throw new Error('MA failed');
    return res.json();
  },

  // ============ ALPHA VANTAGE - GLOBAL ============

  async getAVQuote(ticker) {
    const res = await fetch(`${API_BASE_URL}/ticker/av/${ticker}/quote`);
    if (!res.ok) throw new Error('AV quote failed');
    return res.json();
  },

  async getAVHistorical(ticker, days = 60) {
    const res = await fetch(`${API_BASE_URL}/ticker/av/${ticker}/historical?days=${days}`);
    if (!res.ok) throw new Error('AV historical failed');
    return res.json();
  },

  async getAVAnalysis(ticker) {
    const res = await fetch(`${API_BASE_URL}/ticker/av/${ticker}/analysis`);
    if (!res.ok) throw new Error('AV analysis failed');
    return res.json();
  },

  async getAVIntraday(ticker, interval = '60min') {
    const res = await fetch(`${API_BASE_URL}/ticker/av/${ticker}/intraday?interval=${interval}`);
    if (!res.ok) throw new Error('AV intraday failed');
    return res.json();
  },

  // ============ PARIS - EURONEXT ============

  async getParisQuote(ticker) {
    const res = await fetch(`${API_BASE_URL}/ticker/paris/${ticker}/quote`);
    if (!res.ok) throw new Error('Paris quote failed');
    return res.json();
  },

  async getParisAnalysis(ticker) {
    const res = await fetch(`${API_BASE_URL}/ticker/paris/${ticker}/analysis`);
    if (!res.ok) throw new Error('Paris analysis failed');
    return res.json();
  },

  // ============ SEARCH ============

  async search(query) {
    const res = await fetch(`${API_BASE_URL}/ticker/search?query=${encodeURIComponent(query)}`);
    if (!res.ok) throw new Error('Search failed');
    return res.json();
  },

  async getQuotaStats() {
    const res = await fetch(`${API_BASE_URL}/ticker/quota/stats`);
    if (!res.ok) throw new Error('Quota stats failed');
    return res.json();
  },

  // ============ SCORING ============

  async testScoring() {
    const res = await fetch(`${API_BASE_URL}/scoring/test`);
    if (!res.ok) throw new Error('Scoring test failed');
    return res.json();
  },

  async calculateScore(ticker, data) {
    const res = await fetch(`${API_BASE_URL}/scoring/${ticker}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Score calculation failed');
    return res.json();
  },

  async getLatestScore(ticker) {
    console.log('📡 Fetching score:', ticker);
    const res = await fetch(`${API_BASE_URL}/scoring/${ticker}/latest`);
    if (!res.ok) {
      console.error('❌ Score error:', res.status);
      throw new Error(`Score ${ticker} failed`);
    }
    const data = await res.json();
    console.log('✅ Score data:', data);
    return data;
  },

  async getScoreHistory(ticker, days = 30) {
    const res = await fetch(`${API_BASE_URL}/scoring/${ticker}/history?days=${days}`);
    if (!res.ok) throw new Error('Score history failed');
    return res.json();
  },

  async getAllRecommendations() {
    const res = await fetch(`${API_BASE_URL}/scoring/recommendations/all`);
    if (!res.ok) throw new Error('Recommendations failed');
    return res.json();
  },

  async batchScore(tickers) {
    const res = await fetch(`${API_BASE_URL}/scoring/batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tickers }),
    });
    if (!res.ok) throw new Error('Batch scoring failed');
    return res.json();
  },
};
