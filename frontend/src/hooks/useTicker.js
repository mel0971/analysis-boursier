import { useState, useEffect } from 'react';
import { apiClient } from '../utils/api';

/**
 * Hook pour charger les données complètes d'un ticker
 * 
 * Appelle: GET /finnhub/:ticker
 * 
 * USAGE:
 * const { data, loading, error } = useTicker('AAPL');
 * 
 * @param {string} ticker - Symbole du stock (AAPL, MSFT, etc.)
 * @returns {object} { data, loading, error }
 */
export const useTicker = (ticker) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!ticker) {
      setLoading(false);
      return;
    }

    const loadTicker = async () => {
      try {
        setLoading(true);
        setError(null);

        // Appel API
        const result = await apiClient.getFinnhubComplete(ticker);

        console.log('✅ Données ticker brutes retournées par API:', result);

        // ✅ CORRECTION: Extraire directement result.data
        // L'API retourne: { data: {...}, success: true }
        const tickerData = result?.data || null;
        
        console.log('✅ Données ticker stockées dans state:', tickerData);
        setData(tickerData);
      } catch (err) {
        console.error('❌ Erreur chargement ticker:', err);
        setError(err.message);
        setData(null);
      } finally {
        setLoading(false);
      }
    };

    loadTicker();
  }, [ticker]);

  return { data, loading, error };
};