// src/middleware/quotaManager.js

/**
 * Gestionnaire de quotas pour les APIs
 * Limite le nombre d'appels par fenêtre de temps
 */
export class QuotaManager {
  constructor() {
    this.quotas = {
      // Finnhub: 60 appels/minute
      finnhub: {
        max: 60,
        window: 60, // secondes
        current: 0,
        resetTime: Date.now()
      },
      // Alpha Vantage: 500 appels/jour
      alphavantage: {
        max: 500,
        window: 86400, // 24 heures en secondes
        current: 0,
        resetTime: Date.now()
      }
    };
  }

  /**
   * Incrémenter le compteur d'un API
   * Retourne true si l'appel est autorisé, false sinon
   */
  increment(apiName) {
    if (!this.quotas[apiName]) {
      console.error(`⚠️ API "${apiName}" inconnue`);
      return false;
    }

    const quota = this.quotas[apiName];
    const now = Date.now();
    const elapsedSeconds = (now - quota.resetTime) / 1000;

    // Réinitialiser si la fenêtre est expirée
    if (elapsedSeconds > quota.window) {
      quota.current = 0;
      quota.resetTime = now;
      console.log(`✅ Quota ${apiName} réinitialisé`);
    }

    // Vérifier si on a dépassé le quota
    if (quota.current >= quota.max) {
      console.warn(`⚠️ Quota ${apiName} dépassé: ${quota.current}/${quota.max}`);
      return false;
    }

    // Incrémenter
    quota.current++;
    console.log(`📊 ${apiName}: ${quota.current}/${quota.max}`);
    return true;
  }

  /**
   * Obtenir le temps d'attente avant réinitialisation (ms)
   */
  getWaitTime(apiName) {
    if (!this.quotas[apiName]) {
      return 0;
    }

    const quota = this.quotas[apiName];
    const now = Date.now();
    const elapsedSeconds = (now - quota.resetTime) / 1000;

    if (elapsedSeconds > quota.window) {
      return 0;
    }

    const remainingSeconds = quota.window - elapsedSeconds;
    return Math.ceil(remainingSeconds * 1000);
  }

  /**
   * Obtenir les stats d'un API
   */
  getStats(apiName) {
    if (!this.quotas[apiName]) {
      return {
        apiName,
        error: 'API inconnue'
      };
    }

    const quota = this.quotas[apiName];
    const now = Date.now();
    const elapsedSeconds = (now - quota.resetTime) / 1000;
    const elapsedMinutes = (elapsedSeconds / 60).toFixed(2);

    return {
      apiName,
      current: quota.current,
      max: quota.max,
      remaining: Math.max(0, quota.max - quota.current),
      percentageUsed: ((quota.current / quota.max) * 100).toFixed(2) + '%',
      windowSeconds: quota.window,
      elapsedSeconds: Math.round(elapsedSeconds),
      elapsedMinutes: elapsedMinutes,
      windowName: quota.window === 60 ? 'par minute' : 'par jour',
      status: quota.current >= quota.max ? '🔴 LIMITE ATTEINTE' : '🟢 OK'
    };
  }

  /**
   * Obtenir les stats de tous les APIs
   */
  getAllStats() {
    const stats = {};
    for (const apiName in this.quotas) {
      stats[apiName] = this.getStats(apiName);
    }
    return stats;
  }

  /**
   * Réinitialiser les quotas (admin only)
   */
  resetAll() {
    const now = Date.now();
    for (const apiName in this.quotas) {
      this.quotas[apiName].current = 0;
      this.quotas[apiName].resetTime = now;
    }
    console.log('✅ Tous les quotas réinitialisés');
  }

  /**
   * Réinitialiser un quota spécifique (admin only)
   */
  reset(apiName) {
    if (!this.quotas[apiName]) {
      console.error(`⚠️ API "${apiName}" inconnue`);
      return false;
    }

    const now = Date.now();
    this.quotas[apiName].current = 0;
    this.quotas[apiName].resetTime = now;
    console.log(`✅ Quota ${apiName} réinitialisé`);
    return true;
  }

  /**
   * Vérifier si un API est disponible
   */
  isAvailable(apiName) {
    if (!this.quotas[apiName]) {
      return false;
    }

    const quota = this.quotas[apiName];
    const now = Date.now();
    const elapsedSeconds = (now - quota.resetTime) / 1000;

    // Réinitialiser si nécessaire
    if (elapsedSeconds > quota.window) {
      quota.current = 0;
      quota.resetTime = now;
    }

    return quota.current < quota.max;
  }

  /**
   * Obtenir le quota détaillé d'un API
   */
  getQuota(apiName) {
    if (!this.quotas[apiName]) {
      return null;
    }
    return { ...this.quotas[apiName] };
  }
}

// Instance singleton
export const quotaManager = new QuotaManager();

export default quotaManager;
