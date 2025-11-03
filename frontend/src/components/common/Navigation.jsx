// frontend/src/components/common/Navigation.jsx
// Barre de navigation propre

import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Navigation() {
  const navigate = useNavigate();

  return (
    <nav className="bg-white shadow-sm border-b border-neutral-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex justify-between items-center">
        
        {/* Logo */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-3 hover:opacity-80 transition-opacity"
        >
          <span className="text-3xl">📈</span>
          <span className="text-xl font-bold text-neutral-900">Stock Analysis</span>
        </button>

        {/* Menu */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => navigate('/')}
            className="text-neutral-600 hover:text-primary-600 font-medium transition-colors"
          >
            🏠 Accueil
          </button>
          <button
            onClick={() => navigate('/watchlist')}
            className="text-neutral-600 hover:text-primary-600 font-medium transition-colors"
          >
            ⭐ Watchlist
          </button>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors font-semibold"
          >
            🔍 Rechercher
          </button>
        </div>

      </div>
    </nav>
  );
}