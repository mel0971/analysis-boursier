import { useState, useEffect } from 'react';
import { apiClient } from '../utils/api';

/**
 * Hook pour récupérer le dernier score d'un ticker
 * 
 * Appelle: GET /scoring/:ticker/latest
 * 
 * USAGE:
 * const { score, loading, error } = useScore('AAPL');
 * 
 * @param {string} ticker - Symbole du stock (AAPL, MSFT, etc.)
 * @returns {object} { score, loading, error }
 */
export const useScore = (ticker) => {
  const [score, setScore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!ticker) {
      setLoading(false);
      return;
    }

    const loadScore = async () => {
      try {
        setLoading(true);
        setError(null);

        // Appel API
        const result = await apiClient.getLatestScore(ticker);

        console.log('✅ Score brut retourné par API:', result);

        // ✅ CORRECTION: Extraire directement result.data
        // L'API retourne: { data: {...}, success: true }
        const scoreData = result?.data || null;
        
        console.log('✅ Score stocké dans state:', scoreData);
        setScore(scoreData);
      } catch (err) {
        console.error('❌ Erreur chargement score:', err);
        setError(err.message);
        setScore(null);
      } finally {
        setLoading(false);
      }
    };

    loadScore();
  }, [ticker]);

  return { score, loading, error };
};