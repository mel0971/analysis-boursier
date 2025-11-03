// frontend/src/components/home/WatchlistSection.jsx
// Section affichant la watchlist - IMPROVED

import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function WatchlistSection({ watchlist, onRemove }) {
  const navigate = useNavigate();

  if (watchlist.length === 0) {
    return (
      <div style={{
        width: '100%',
        background: 'linear-gradient(135deg, #f0f4ff 0%, #fef2f2 100%)',
        borderRadius: '0.75rem',
        padding: '2rem',
        border: '2px dashed #6366f1',
        textAlign: 'center'
      }}>
        <p style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>⭐ Ma Watchlist</p>
        <p style={{ color: '#525252', marginBottom: '1rem' }}>Aucun stock ajouté pour l'instant</p>
        <p style={{ fontSize: '0.875rem', color: '#737373' }}>
          Cherchez un stock et cliquez sur le ❤️ pour l'ajouter à votre watchlist!
        </p>
      </div>
    );
  }

  return (
    <div style={{ width: '100%' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#171717', marginBottom: '1.5rem' }}>
        ⭐ Ma Watchlist ({watchlist.length})
      </h2>
      
      <div style={{
        background: 'white',
        borderRadius: '0.75rem',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e5e5e5',
        overflow: 'hidden'
      }}>
        {watchlist.map((item, index) => {
          const scoreColor = item.scoreGlobal >= 75 ? '#10b981' : item.scoreGlobal >= 50 ? '#f59e0b' : '#ef4444';
          
          return (
            <div
              key={item.ticker}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1rem',
                borderBottom: index !== watchlist.length - 1 ? '1px solid #e5e5e5' : 'none',
                transition: 'all 0.3s ease',
                backgroundColor: '#fff',
              }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9fafb'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = '#fff'}
            >
              {/* Gauche: Ticker + Info */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
                <div style={{ width: '80px' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', color: '#6366f1', margin: 0 }}>
                    {item.ticker}
                  </h3>
                </div>
                <div>
                  <p style={{ fontSize: '0.875rem', color: '#737373', margin: '0 0 0.25rem 0' }}>
                    {item.name || item.ticker}
                  </p>
                  <p style={{ fontSize: '0.75rem', color: '#999', margin: 0 }}>
                    📅 Ajouté {new Date(item.addedAt).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              </div>

              {/* Centre: Score */}
              <div style={{
                textAlign: 'center',
                marginLeft: '1rem',
                marginRight: '1rem',
                minWidth: '100px',
                padding: '0.75rem',
                background: '#f3f4f6',
                borderRadius: '0.5rem'
              }}>
                <p style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#6b7280', textTransform: 'uppercase', margin: '0 0 0.25rem 0' }}>
                  Score
                </p>
                <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: scoreColor, margin: 0 }}>
                  {Math.round(item.scoreGlobal)}/100
                </p>
              </div>

              {/* Droite: Boutons */}
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={() => navigate(`/stock/${item.ticker}`)}
                  style={{
                    padding: '0.5rem 1rem',
                    background: '#6366f1',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.375rem',
                    fontWeight: '600',
                    fontSize: '0.875rem',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={e => e.target.style.background = '#4f46e5'}
                  onMouseLeave={e => e.target.style.background = '#6366f1'}
                >
                  Voir 📊
                </button>
                <button
                  onClick={() => onRemove(item.ticker)}
                  style={{
                    padding: '0.5rem 1rem',
                    background: '#fee2e2',
                    color: '#dc2626',
                    border: 'none',
                    borderRadius: '0.375rem',
                    fontWeight: '600',
                    fontSize: '0.875rem',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={e => e.target.style.background = '#fecaca'}
                  onMouseLeave={e => e.target.style.background = '#fee2e2'}
                >
                  ❌
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stats Footer */}
      <div style={{
        marginTop: '1.5rem',
        padding: '1rem',
        background: '#f0f9ff',
        border: '1px solid #bfdbfe',
        borderRadius: '0.5rem',
        textAlign: 'center'
      }}>
        <p style={{ color: '#0369a1', fontWeight: '500', margin: 0 }}>
          📊 Vous suivez <strong>{watchlist.length}</strong> stock{watchlist.length > 1 ? 's' : ''}
        </p>
      </div>
    </div>
  );
}