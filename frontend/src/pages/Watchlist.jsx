// frontend/src/pages/Watchlist.jsx
// Page complète de la watchlist avec comparaison

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useWatchlist } from '../hooks/useWatchlist';

export default function Watchlist() {
  const { watchlist, removeFromWatchlist } = useWatchlist();
  const navigate = useNavigate();

  const sortedWatchlist = [...watchlist].sort((a, b) => b.scoreGlobal - a.scoreGlobal);

  return (
    <main className="min-h-screen bg-neutral-50">
      
      {/* HEADER */}
      <div className="bg-gradient-to-r from-primary-500 to-accent-500 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex justify-between items-center">
            <h1 className="text-4xl font-bold">⭐ Ma Watchlist</h1>
            <button
              onClick={() => navigate('/')}
              className="px-4 py-2 bg-white text-primary-600 rounded-lg hover:bg-primary-50 font-semibold transition-colors"
            >
              ← Retour à l'accueil
            </button>
          </div>
          <p className="text-primary-100 mt-2">
            {watchlist.length} stock{watchlist.length !== 1 ? 's' : ''} en suivi
          </p>
        </div>
      </div>

      {/* CONTENU */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12">

        {watchlist.length === 0 ? (
          // Watchlist vide
          <div className="bg-white rounded-lg shadow-md p-12 text-center border border-neutral-200">
            <p className="text-4xl mb-4">📭</p>
            <h2 className="text-2xl font-bold text-neutral-900 mb-2">Votre watchlist est vide</h2>
            <p className="text-neutral-600 mb-6">
              Ajoutez des stocks pour les suivre ici
            </p>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-semibold transition-colors"
            >
              Explorer les stocks 🔍
            </button>
          </div>
        ) : (
          // Watchlist avec stocks
          <div className="space-y-6">

            {/* TABLE */}
            <div className="overflow-x-auto bg-white rounded-lg shadow-md border border-neutral-200">
              <table className="w-full">
                <thead>
                  <tr className="bg-neutral-100 border-b border-neutral-200">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-neutral-900">Ticker</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-neutral-900">Nom</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-neutral-900">Score</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-neutral-900">Ajouté le</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-neutral-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedWatchlist.map((item, index) => (
                    <tr
                      key={item.ticker}
                      className={`border-b border-neutral-200 hover:bg-primary-50 transition-colors ${
                        index === sortedWatchlist.length - 1 ? 'border-b-0' : ''
                      }`}
                    >
                      <td className="px-6 py-4">
                        <span className="text-lg font-bold text-primary-600">{item.ticker}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-neutral-600">{item.name}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-block px-3 py-1 rounded-full bg-primary-100 text-primary-700 font-bold">
                          {Math.round(item.scoreGlobal)}/100
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center text-sm text-neutral-600">
                        {new Date(item.addedAt).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          onClick={() => navigate(`/stock/${item.ticker}`)}
                          className="px-3 py-1 bg-primary-500 text-white rounded hover:bg-primary-600 transition-colors text-sm font-semibold"
                        >
                          Voir 📊
                        </button>
                        <button
                          onClick={() => removeFromWatchlist(item.ticker)}
                          className="px-3 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 transition-colors text-sm font-semibold"
                        >
                          Supprimer
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* STATS */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-md p-6 border border-neutral-200">
                <p className="text-sm text-neutral-500">Nombre de stocks</p>
                <p className="text-3xl font-bold text-primary-600">{watchlist.length}</p>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6 border border-neutral-200">
                <p className="text-sm text-neutral-500">Score moyen</p>
                <p className="text-3xl font-bold text-primary-600">
                  {Math.round(watchlist.reduce((acc, w) => acc + w.scoreGlobal, 0) / watchlist.length)}/100
                </p>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6 border border-neutral-200">
                <p className="text-sm text-neutral-500">Meilleur score</p>
                <p className="text-3xl font-bold text-primary-600">
                  {Math.round(Math.max(...watchlist.map(w => w.scoreGlobal)))}/100
                </p>
              </div>
            </div>

          </div>
        )}

      </div>

    </main>
  );
}