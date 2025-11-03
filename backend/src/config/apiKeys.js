// config/apiKeys.js
import { config } from './env.js';

export const apiConfig = {
  alpaca: {
    keyId: config.alpaca.keyId,
    secret: config.alpaca.secret,
    baseUrl: config.alpaca.baseUrl
  },

  finnhub: {
    apiKey: config.finnhub.apiKey,
    baseUrl: config.finnhub.baseUrl
  },

  fmp: {
    apiKey: config.fmp.apiKey,
    baseUrl: config.fmp.baseUrl
  },

  polygon: {
    apiKey: config.polygon.apiKey,
    baseUrl: config.polygon.baseUrl
  },

  marketstack: {
    apiKey: config.marketstack.apiKey,
    baseUrl: config.marketstack.baseUrl
  },

  cache: config.cache
};

export default apiConfig;
