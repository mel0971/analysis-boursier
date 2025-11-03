// frontend/src/hooks/useWatchlist.js
// Hook pour gérer la watchlist avec localStorage

import { useState, useEffect } from 'react';

export function useWatchlist() {
  const [watchlist, setWatchlist] = useState([]);

  // Charger from localStorage au mount
  useEffect(() => {
    const saved = localStorage.getItem('watchlist');
    if (saved) {
      try {
        setWatchlist(JSON.parse(saved));
      } catch (error) {
        console.error('Erreur loading watchlist:', error);
        setWatchlist([]);
      }
    }
  }, []);

  // Sauvegarder dans localStorage quand watchlist change
  useEffect(() => {
    localStorage.setItem('watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  const addToWatchlist = (ticker, data) => {
    const exists = watchlist.find(item => item.ticker === ticker);
    if (!exists) {
      setWatchlist([...watchlist, {
        ticker,
        name: data?.company || data?.name || ticker,
        price: data?.price || 0,
        scoreGlobal: data?.scoreGlobal || 0,
        addedAt: new Date().toISOString()
      }]);
      return true;
    }
    return false;
  };

  const removeFromWatchlist = (ticker) => {
    setWatchlist(watchlist.filter(item => item.ticker !== ticker));
  };

  const isInWatchlist = (ticker) => {
    return watchlist.some(item => item.ticker === ticker);
  };

  const getWatchlist = () => watchlist;

  return {
    watchlist,
    addToWatchlist,
    removeFromWatchlist,
    isInWatchlist,
    getWatchlist
  };
}