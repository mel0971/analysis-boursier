// src/middleware/cacheManager.js

export class CacheManager {
  constructor() {
    this.cache = new Map();
    this.ttl = new Map();
  }

  set(key, data, ttlSeconds = 300) {
    this.cache.set(key, data);
    const expirationTime = Date.now() + ttlSeconds * 1000;
    this.ttl.set(key, expirationTime);

    setTimeout(() => {
      this.cache.delete(key);
      this.ttl.delete(key);
    }, ttlSeconds * 1000);
  }

  get(key) {
    if (!this.cache.has(key)) return null;

    const expirationTime = this.ttl.get(key);
    if (Date.now() > expirationTime) {
      this.cache.delete(key);
      this.ttl.delete(key);
      return null;
    }

    return this.cache.get(key);
  }

  has(key) {
    return this.get(key) !== null;
  }

  delete(key) {
    this.cache.delete(key);
    this.ttl.delete(key);
  }

  clear() {
    this.cache.clear();
    this.ttl.clear();
  }

  getStats() {
    return {
      totalKeys: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }
}

export const cacheManager = new CacheManager();
export default cacheManager;
