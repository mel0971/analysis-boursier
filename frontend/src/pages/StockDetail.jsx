// frontend/src/pages/StockDetail.jsx
// Page détail d'un stock avec analyse COMPLÈTE des 4 critères

import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navigation from '../components/common/Navigation';
import { useTicker } from '../hooks/useTicker';
import { useScore } from '../hooks/useScore';
import { useWatchlist } from '../hooks/useWatchlist';

export default function StockDetail() {
  const { ticker } = useParams();
  const navigate = useNavigate();
  const { data: tickerData, loading } = useTicker(ticker);
  const { score } = useScore(ticker);
  const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useWatchlist();

  const inWatchlist = isInWatchlist(ticker);

  // ✅ EXTRACTION: Données directes du score
  const scoreData = score || {};
  const tickerInfo = tickerData || {};

  // Quote data
  const quote = tickerInfo?.quote || {};
  const currentPrice = quote?.c || quote?.current || 0;
  const previousClose = quote?.pc || quote?.previousClose || 0;
  const high = quote?.h || quote?.high || 0;
  const low = quote?.l || quote?.low || 0;

  // Company name
  const profile = tickerInfo?.profile || {};
  const company = profile?.name || tickerInfo?.company || ticker;

  // ✅ SCORE GLOBAL ET DONNÉES API
  const scoreGlobal = scoreData?.scoreGlobal || 0;
  const recommandation = scoreData?.recommandation || 'N/A';
  const force = scoreData?.force || 'N/A';
  const raison = scoreData?.raison || '';

  // ✅ LES 4 CRITÈRES RÉELS (DE L'API)
  const healthScore = scoreData?.scores?.health || 0;
  const sentimentScore = scoreData?.scores?.sentiment || 0;
  const valuationScore = scoreData?.scores?.valuation || 0;
  const technicalScore = scoreData?.scores?.technical || 0;

  const changePercent = previousClose > 0 ? ((currentPrice - previousClose) / previousClose) * 100 : 0;

  const handleToggleWatchlist = () => {
    if (inWatchlist) {
      removeFromWatchlist(ticker);
    } else {
      addToWatchlist(ticker, { 
        name: company,
        price: currentPrice,
        scoreGlobal: scoreGlobal
      });
    }
  };

  if (loading) {
    return (
      <div>
        <Navigation />
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <p style={{ fontSize: '1.125rem', color: '#525252' }}>⏳ Chargement des données...</p>
        </div>
      </div>
    );
  }

  const getScoreColor = (score) => {
    if (score >= 75) return '#10b981';
    if (score >= 50) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div>
      <Navigation />

      {/* HEADER avec bouton watchlist */}
      <div style={{
        background: 'linear-gradient(135deg, #6366f1 0%, #f97316 100%)',
        color: 'white',
        padding: '2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <button
            onClick={() => navigate('/')}
            style={{
              background: 'rgba(255,255,255,0.2)',
              color: 'white',
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              marginBottom: '1rem',
              fontWeight: 'bold',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.3)'}
            onMouseLeave={e => e.target.style.background = 'rgba(255,255,255,0.2)'}
          >
            ← Retour
          </button>
          <h1 style={{ fontSize: '2.5rem', margin: 0 }}>{ticker}</h1>
          <p style={{ fontSize: '1.125rem', opacity: 0.9, margin: '0.5rem 0 0 0' }}>
            {company}
          </p>
        </div>
        
        {/* Bouton Watchlist */}
        <button
          onClick={handleToggleWatchlist}
          style={{
            fontSize: '3rem',
            background: 'rgba(255,255,255,0.2)',
            border: '2px solid white',
            borderRadius: '0.75rem',
            padding: '1rem',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100px',
            height: '100px'
          }}
          onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.3)'}
          onMouseLeave={e => e.target.style.background = 'rgba(255,255,255,0.2)'}
          title={inWatchlist ? 'Supprimer de la watchlist' : 'Ajouter à la watchlist'}
        >
          {inWatchlist ? '❤️' : '🤍'}
        </button>
      </div>

      {/* CONTENU PRINCIPAL */}
      <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '2rem 1.5rem' }}>
        
        {/* STATS PRINCIPALES */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          
          {/* Prix */}
          <div style={{ 
            background: 'white', 
            padding: '1.5rem', 
            borderRadius: '0.75rem', 
            border: '1px solid #e5e5e5',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
          }}>
            <p style={{ fontSize: '0.875rem', color: '#737373', margin: 0 }}>💰 Prix Actuel</p>
            <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#171717', margin: '0.5rem 0 0 0' }}>
              ${currentPrice.toFixed(2)}
            </p>
          </div>

          {/* Variation */}
          <div style={{ 
            background: 'white', 
            padding: '1.5rem', 
            borderRadius: '0.75rem', 
            border: '1px solid #e5e5e5',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
          }}>
            <p style={{ fontSize: '0.875rem', color: '#737373', margin: 0 }}>📊 Variation Jour</p>
            <p style={{ 
              fontSize: '2.5rem', 
              fontWeight: 'bold', 
              color: changePercent >= 0 ? '#10b981' : '#ef4444',
              margin: '0.5rem 0 0 0'
            }}>
              {changePercent >= 0 ? '📈' : '📉'} {changePercent.toFixed(2)}%
            </p>
          </div>

          {/* Score Global */}
          <div style={{ 
            background: 'white', 
            padding: '1.5rem', 
            borderRadius: '0.75rem', 
            border: '1px solid #e5e5e5',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
          }}>
            <p style={{ fontSize: '0.875rem', color: '#737373', margin: 0 }}>⭐ Score Global</p>
            <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: getScoreColor(scoreGlobal), margin: '0.5rem 0 0 0' }}>
              {Math.round(scoreGlobal)}/100
            </p>
          </div>
        </div>

        {/* RECOMMANDATION */}
        <div style={{
          background: recommandation === 'ACHAT' ? '#d1fae5' : recommandation === 'VENTE' ? '#fee2e2' : '#fef3c7',
          border: recommandation === 'ACHAT' ? '1px solid #86efac' : recommandation === 'VENTE' ? '1px solid #fca5a5' : '1px solid #fcd34d',
          borderRadius: '0.75rem',
          padding: '1.5rem',
          textAlign: 'center',
          marginBottom: '2rem'
        }}>
          <p style={{ 
            margin: 0, 
            fontSize: '1rem',
            color: recommandation === 'ACHAT' ? '#047857' : recommandation === 'VENTE' ? '#991b1b' : '#92400e',
            fontWeight: '500'
          }}>
            💡 <strong>Recommandation:</strong> {recommandation} ({force})
          </p>
          {raison && (
            <p style={{ 
              margin: '0.5rem 0 0 0', 
              fontSize: '0.875rem',
              color: recommandation === 'ACHAT' ? '#065f46' : recommandation === 'VENTE' ? '#7f1d1d' : '#78350f'
            }}>
              {raison}
            </p>
          )}
        </div>

        {/* MESSAGE WATCHLIST */}
        <div style={{
          background: inWatchlist ? '#d1fae5' : '#f0f9ff',
          border: `1px solid ${inWatchlist ? '#86efac' : '#bfdbfe'}`,
          borderRadius: '0.75rem',
          padding: '1.5rem',
          textAlign: 'center',
          marginBottom: '2rem'
        }}>
          <p style={{ 
            margin: 0, 
            fontSize: '1rem',
            color: inWatchlist ? '#047857' : '#0369a1',
            fontWeight: '500'
          }}>
            {inWatchlist ? '❤️ Ce stock est dans votre watchlist!' : '🤍 Cliquez sur le cœur pour ajouter ce stock à votre watchlist'}
          </p>
        </div>

        {/* SCORING DÉTAILLÉ - 4 CRITÈRES */}
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '0.75rem',
          border: '1px solid #e5e5e5',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          marginBottom: '2rem'
        }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#171717', marginBottom: '1.5rem' }}>
            📊 Analyse Détaillée
          </h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
            
            {/* Santé Financière */}
            <div style={{
              background: '#f0fdf4',
              border: '1px solid #86efac',
              padding: '1.5rem',
              borderRadius: '0.75rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, color: '#166534', fontSize: '1.125rem', fontWeight: 'bold' }}>🏥 Santé Financière</h3>
                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: getScoreColor(healthScore) }}>
                  {Math.round(healthScore)}
                </span>
              </div>
              <div style={{ background: '#e6f6ea', borderRadius: '0.25rem', height: '8px', overflow: 'hidden' }}>
                <div style={{ 
                  background: getScoreColor(healthScore), 
                  height: '100%', 
                  width: `${Math.min(healthScore, 100)}%`,
                  transition: 'width 0.3s ease'
                }}></div>
              </div>
              <p style={{ fontSize: '0.875rem', color: '#16a34a', margin: '0.75rem 0 0 0' }}>
                F-Score Piotroski (30% du poids)
              </p>
            </div>

            {/* Sentiment */}
            <div style={{
              background: '#f0f9ff',
              border: '1px solid #93c5fd',
              padding: '1.5rem',
              borderRadius: '0.75rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, color: '#0c4a6e', fontSize: '1.125rem', fontWeight: 'bold' }}>💭 Sentiment</h3>
                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: getScoreColor(sentimentScore) }}>
                  {Math.round(sentimentScore)}
                </span>
              </div>
              <div style={{ background: '#e0f2fe', borderRadius: '0.25rem', height: '8px', overflow: 'hidden' }}>
                <div style={{ 
                  background: getScoreColor(sentimentScore), 
                  height: '100%', 
                  width: `${Math.min(sentimentScore, 100)}%`,
                  transition: 'width 0.3s ease'
                }}></div>
              </div>
              <p style={{ fontSize: '0.875rem', color: '#0369a1', margin: '0.75rem 0 0 0' }}>
                Analyse NLP des actualités (25% du poids)
              </p>
            </div>

            {/* Valorisation */}
            <div style={{
              background: '#fdf2f8',
              border: '1px solid #f472b6',
              padding: '1.5rem',
              borderRadius: '0.75rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, color: '#831843', fontSize: '1.125rem', fontWeight: 'bold' }}>💰 Valorisation</h3>
                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: getScoreColor(valuationScore) }}>
                  {Math.round(valuationScore)}
                </span>
              </div>
              <div style={{ background: '#fce7f3', borderRadius: '0.25rem', height: '8px', overflow: 'hidden' }}>
                <div style={{ 
                  background: getScoreColor(valuationScore), 
                  height: '100%', 
                  width: `${Math.min(valuationScore, 100)}%`,
                  transition: 'width 0.3s ease'
                }}></div>
              </div>
              <p style={{ fontSize: '0.875rem', color: '#be185d', margin: '0.75rem 0 0 0' }}>
                P/E, P/B, PEG, EV/EBITDA (30% du poids)
              </p>
            </div>

            {/* Technique */}
            <div style={{
              background: '#fffbf0',
              border: '1px solid #fdba74',
              padding: '1.5rem',
              borderRadius: '0.75rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, color: '#92400e', fontSize: '1.125rem', fontWeight: 'bold' }}>📈 Technique</h3>
                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: getScoreColor(technicalScore) }}>
                  {Math.round(technicalScore)}
                </span>
              </div>
              <div style={{ background: '#fef3c7', borderRadius: '0.25rem', height: '8px', overflow: 'hidden' }}>
                <div style={{ 
                  background: getScoreColor(technicalScore), 
                  height: '100%', 
                  width: `${Math.min(technicalScore, 100)}%`,
                  transition: 'width 0.3s ease'
                }}></div>
              </div>
              <p style={{ fontSize: '0.875rem', color: '#b45309', margin: '0.75rem 0 0 0' }}>
                RSI, MACD, Bollinger, MA (15% du poids)
              </p>
            </div>
          </div>
        </div>

        {/* INFOS SUPPLÉMENTAIRES */}
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '0.75rem',
          border: '1px solid #e5e5e5',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#171717', marginBottom: '1.5rem' }}>
            📋 Informations Supplémentaires
          </h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
            <div>
              <p style={{ fontSize: '0.875rem', fontWeight: 'bold', color: '#6b7280', textTransform: 'uppercase', margin: '0 0 0.5rem 0' }}>
                Clôture Précédente
              </p>
              <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#171717', margin: 0 }}>
                ${previousClose.toFixed(2)}
              </p>
            </div>

            <div>
              <p style={{ fontSize: '0.875rem', fontWeight: 'bold', color: '#6b7280', textTransform: 'uppercase', margin: '0 0 0.5rem 0' }}>
                Plus Haut du Jour
              </p>
              <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#171717', margin: 0 }}>
                ${high.toFixed(2)}
              </p>
            </div>

            <div>
              <p style={{ fontSize: '0.875rem', fontWeight: 'bold', color: '#6b7280', textTransform: 'uppercase', margin: '0 0 0.5rem 0' }}>
                Plus Bas du Jour
              </p>
              <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#171717', margin: 0 }}>
                ${low.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* FOOTER */}
      <footer style={{ background: '#171717', color: '#999', padding: '2rem 1.5rem', textAlign: 'center', marginTop: '4rem' }}>
        <p style={{ margin: 0 }}>© 2025 Stock Analysis - Analysez les stocks intelligemment</p>
      </footer>

    </div>
  );
}