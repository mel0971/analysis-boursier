// frontend/src/App.jsx
// MODIFIÉ pour ajouter les nouvelles routes

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import StockDetail from './pages/StockDetail';
import Watchlist from './pages/Watchlist';

function App() {
  return (
    <Router>
      <Routes>
        {/* Page d'accueil */}
        <Route path="/" element={<Home />} />
        
        {/* Page détail stock */}
        <Route path="/stock/:ticker" element={<StockDetail />} />
        
        {/* Page watchlist */}
        <Route path="/watchlist" element={<Watchlist />} />
        
        {/* Redirection par défaut */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;