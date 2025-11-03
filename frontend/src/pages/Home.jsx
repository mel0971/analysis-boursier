import React, { useState, useEffect } from 'react';
import Navigation from '../components/common/Navigation';
import SearchBar from '../components/common/SearchBar';
import WatchlistSection from '../components/home/WatchlistSection';
import { useWatchlist } from '../hooks/useWatchlist';

function StatsSection({ stats }) {
  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
      gap: '1.5rem',
      margin: '2rem 0'
    }}>
      <div style={{
        background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
        color: 'white',
        padding: '1.5rem',
        borderRadius: '0.75rem',
        textAlign: 'center'
      }}>
        <p style={{ fontSize: '0.875rem', opacity: 0.9 }}>Ma Watchlist</p>
        <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: '0.5rem 0' }}>{stats.watchlistCount}</p>
      </div>

      <div style={{
        background: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)',
        color: 'white',
        padding: '1.5rem',
        borderRadius: '0.75rem',
        textAlign: 'center'
      }}>
        <p style={{ fontSize: '0.875rem', opacity: 0.9 }}>Score Moyen</p>
        <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: '0.5rem 0' }}>{stats.avgScore}/100</p>
      </div>

      <div style={{
        background: 'linear-gradient(135deg, #34d399 0%, #10b981 100%)',
        color: 'white',
        padding: '1.5rem',
        borderRadius: '0.75rem',
        textAlign: 'center'
      }}>
        <p style={{ fontSize: '0.875rem', opacity: 0.9 }}>Meilleur Score</p>
        <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: '0.5rem 0' }}>{stats.maxScore}/100</p>
      </div>
    </div>
  );
}

export default function Home() {
  const { watchlist, removeFromWatchlist } = useWatchlist();
  const [stats, setStats] = useState({ 
    watchlistCount: watchlist.length, 
    avgScore: 75, 
    maxScore: 88 
  });

  useEffect(() => {
    if (watchlist.length > 0) {
      const avgScore = Math.round(watchlist.reduce((acc, w) => acc + w.scoreGlobal, 0) / watchlist.length);
      const maxScore = Math.max(...watchlist.map(w => w.scoreGlobal));
      setStats({ 
        watchlistCount: watchlist.length, 
        avgScore, 
        maxScore 
      });
    } else {
      setStats({ 
        watchlistCount: 0, 
        avgScore: 0, 
        maxScore: 0 
      });
    }
  }, [watchlist]);

  return (
    <div>
      {/* Navigation */}
      <Navigation />

      {/* HERO SECTION */}
      <div className="hero" style={{ background: 'linear-gradient(135deg, #2d7f8f 0%, #1a4d56 50%, #6366f1 100%)', position: 'relative', overflow: 'visible' }}>
        <div style={{
          position: 'absolute',
          top: '-50%',
          right: '-10%',
          width: '30rem',
          height: '30rem',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '50%'
        }}></div>
        <div style={{
          position: 'absolute',
          bottom: '-50%',
          left: '-10%',
          width: '30rem',
          height: '30rem',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '50%'
        }}></div>

        <div className="container" style={{ position: 'relative', zIndex: 10 }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ 
              display: 'inline-block',
              fontSize: '3rem',
              marginBottom: '1rem',
              padding: '1rem',
              background: 'rgba(255,255,255,0.1)',
              borderRadius: '50%',
              backdropFilter: 'blur(10px)'
            }}>
              📈
            </div>
            <h1 style={{ fontSize: '3.5rem', marginBottom: '1.5rem', color: 'white', fontWeight: 900 }}>
              Analysez les Stocks<br />
              <span style={{ color: '#fbbf24' }}>Intelligemment</span>
            </h1>
            <p style={{ fontSize: '1.25rem', color: 'rgba(255,255,255,0.9)', maxWidth: '40rem', margin: '0 auto 2rem' }}>
              Scoring intelligent basé sur la santé financière, sentiment de marché, valorisation et analyse technique
            </p>
          </div>

          {/* Barre de recherche */}
          <div style={{ maxWidth: '32rem', margin: '0 auto' }}>
            <SearchBar />
          </div>
        </div>
      </div>

      {/* CONTENU PRINCIPAL */}
      <div className="container" style={{ padding: '4rem 1.5rem' }}>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '4rem' }}>

          {/* STATS SECTION */}
          <section>
            <h2 style={{ marginBottom: '1rem', fontSize: '2rem', fontWeight: 700 }}>📊 Votre Dashboard</h2>
            <StatsSection stats={stats} />
          </section>

          {/* Watchlist */}
          <section>
            <WatchlistSection 
              watchlist={watchlist}
              onRemove={removeFromWatchlist}
            />
          </section>

          {/* À propos - PREMIUM */}
          <section className="card">
            <h2 style={{ marginBottom: '1.5rem' }}>🎯 Comment ça marche?</h2>
            <p style={{ marginBottom: '2rem', color: '#525252' }}>
              Notre système de scoring combine 4 critères pour vous aider à prendre les meilleures décisions d'investissement
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
              <div className="card" style={{ background: '#f0fdf4', border: '1px solid #86efac' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🏥</div>
                <h3 style={{ color: '#166534', marginBottom: '0.5rem' }}>Santé Financière (30%)</h3>
                <p style={{ color: '#16a34a', fontSize: '0.9rem' }}>
                  F-Score Piotroski pour évaluer la solidité des fondamentaux: profitabilité, cash flow, endettement
                </p>
              </div>

              <div className="card" style={{ background: '#f0f9ff', border: '1px solid #93c5fd' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>💭</div>
                <h3 style={{ color: '#0c4a6e', marginBottom: '0.5rem' }}>Sentiment (25%)</h3>
                <p style={{ color: '#0369a1', fontSize: '0.9rem' }}>
                  Analyse NLP automatique des actualités pour détecter sentiment positif ou négatif
                </p>
              </div>

              <div className="card" style={{ background: '#fdf2f8', border: '1px solid #f472b6' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>💰</div>
                <h3 style={{ color: '#831843', marginBottom: '0.5rem' }}>Valorisation (30%)</h3>
                <p style={{ color: '#be185d', fontSize: '0.9rem' }}>
                  Comparaison P/E, P/B, PEG et EV/EBITDA avec moyennes sectorielles
                </p>
              </div>

              <div className="card" style={{ background: '#fffbf0', border: '1px solid #fdba74' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📈</div>
                <h3 style={{ color: '#92400e', marginBottom: '0.5rem' }}>Technique (15%)</h3>
                <p style={{ color: '#b45309', fontSize: '0.9rem' }}>
                  RSI, MACD, Bandes de Bollinger et Moyennes Mobiles pour identifier les tendances
                </p>
              </div>
            </div>

            {/* Bonus */}
            <div style={{
              background: 'linear-gradient(135deg, #6366f1 0%, #f97316 100%)',
              color: 'white',
              padding: '1.5rem',
              borderRadius: '0.75rem',
              marginTop: '1.5rem'
            }}>
              <h3 style={{ marginBottom: '0.5rem', fontSize: '1.25rem' }}>✨ Bonus: Watchlist Persévérante</h3>
              <p>Votre watchlist est sauvegardée localement (localStorage). Fermez et revenez plus tard, vos favoris seront toujours là!</p>
            </div>
          </section>

          {/* CTA SECTION - PREMIUM */}
          <section style={{
            background: 'linear-gradient(135deg, #6366f1 0%, #f97316 100%)',
            color: 'white',
            padding: '3rem',
            borderRadius: '0.75rem',
            textAlign: 'center'
          }}>
            <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'white' }}>🚀 Commencez maintenant!</h2>
            <p style={{ fontSize: '1.125rem', marginBottom: '2rem', color: 'rgba(255,255,255,0.9)', maxWidth: '40rem', margin: '0 auto 2rem' }}>
              Cherchez un stock et analysez-le avec notre système de scoring avancé
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button onClick={() => window.location.href = '/'} style={{
                padding: '0.75rem 1.5rem',
                background: 'white',
                color: '#6366f1',
                border: 'none',
                borderRadius: '0.5rem',
                fontSize: '1rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }} onMouseOver={e => e.target.style.transform = 'scale(1.05)'} onMouseOut={e => e.target.style.transform = 'scale(1)'}>
                🔍 Chercher un stock
              </button>
              <button onClick={() => window.location.href = '/watchlist'} style={{
                padding: '0.75rem 1.5rem',
                background: 'transparent',
                color: 'white',
                border: '2px solid white',
                borderRadius: '0.5rem',
                fontSize: '1rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }} onMouseOver={e => { e.target.style.background = 'rgba(255,255,255,0.2)'; }} onMouseOut={e => { e.target.style.background = 'transparent'; }}>
                ⭐ Ma Watchlist
              </button>
            </div>
          </section>

        </div>

      </div>

      {/* FOOTER */}
      <footer style={{ background: '#171717', color: '#999', padding: '3rem 1.5rem', textAlign: 'center', marginTop: '4rem' }}>
        <p style={{ marginBottom: '0.5rem' }}>© 2025 Stock Analysis - Analysez les stocks intelligemment</p>
        <p style={{ fontSize: '0.875rem' }}>Données fournies par Finnhub • Analyse technique via TA-LIB • Scoring pondéré</p>
        <p style={{ fontSize: '0.75rem', marginTop: '1rem', opacity: 0.7 }}>Made with ❤️ for investors</p>
      </footer>

    </div>
  );
}