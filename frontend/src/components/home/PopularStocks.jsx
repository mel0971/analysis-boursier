import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTicker } from '../../hooks/useTicker';
import { useScore } from '../../hooks/useScore';

const POPULAR_STOCKS = [
  { ticker: 'AAPL', emoji: '🍎', color: '#6b7280', badge: '📈 TOP' },
  { ticker: 'MSFT', emoji: '💻', color: '#2563eb', badge: '⭐ 82+' },
  { ticker: 'GOOGL', emoji: '🔍', color: '#dc2626', badge: '🔥 HOT' },
  { ticker: 'AMZN', emoji: '📦', color: '#ea580c', badge: '💎 PREMIUM' },
];

function SkeletonCard({ stock }) {
  return (
    <div style={{
      background: `linear-gradient(135deg, ${stock.color}20 0%, ${stock.color}40 100%)`,
      borderRadius: '0.75rem',
      padding: '2rem',
      height: '380px',
      display: 'flex',
      flexDirection: 'column',
      animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
    }}>
      <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{stock.emoji}</div>
      <div style={{ height: '2rem', background: 'rgba(255,255,255,0.2)', borderRadius: '0.5rem', marginBottom: '1rem' }}></div>
      <div style={{ height: '1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '0.5rem', marginBottom: '2rem' }}></div>
      <div style={{ flex: 1 }}></div>
      <div style={{ height: '2.5rem', background: 'rgba(255,255,255,0.2)', borderRadius: '0.5rem' }}></div>
    </div>
  );
}

function StockCard({ stock, onAddWatchlist, isInWatchlist, isLoaded }) {
  const { data: tickerData } = useTicker(isLoaded ? stock.ticker : null);
  const { score } = useScore(isLoaded ? stock.ticker : null);
  const navigate = useNavigate();

  const quote = tickerData?.data?.quote || {};
  const currentPrice = quote?.current || 0;
  const previousClose = quote?.previousClose || currentPrice;
  const changePercent = previousClose > 0 
    ? ((currentPrice - previousClose) / previousClose) * 100 
    : 0;
  
  const scoreGlobal = score?.data?.scoreGlobal || 0;
  const isPositive = changePercent >= 0;

  if (!isLoaded) {
    return <SkeletonCard stock={stock} />;
  }

  const scoreColor = scoreGlobal >= 75 ? '#10b981' : scoreGlobal >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <div 
      onClick={() => navigate(`/stock/${stock.ticker}`)}
      style={{
        background: 'white',
        borderRadius: '0.75rem',
        overflow: 'hidden',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e5e5e5',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        height: '380px',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative'
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = '0 20px 25px rgba(0, 0, 0, 0.15)';
        e.currentTarget.style.transform = 'translateY(-8px)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      <div style={{
        background: `linear-gradient(135deg, ${stock.color} 0%, ${stock.color}dd 100%)`,
        color: 'white',
        padding: '2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'start'
      }}>
        <div>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{stock.emoji}</div>
          <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>{stock.ticker}</h3>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAddWatchlist(stock.ticker);
          }}
          style={{
            fontSize: '1.5rem',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            transition: 'transform 0.2s ease'
          }}
          onMouseEnter={e => e.target.style.transform = 'scale(1.3)'}
          onMouseLeave={e => e.target.style.transform = 'scale(1)'}
        >
          {isInWatchlist ? '❤️' : '🤍'}
        </button>
      </div>

      <div style={{ padding: '0.5rem 1rem', background: '#fef3c7' }}>
        <span style={{
          display: 'inline-block',
          padding: '0.25rem 0.75rem',
          background: '#fbbf24',
          color: '#78350f',
          borderRadius: '9999px',
          fontSize: '0.75rem',
          fontWeight: 'bold'
        }}>
          {stock.badge}
        </span>
      </div>

      <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ marginBottom: '1rem' }}>
          <p style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#6b7280', textTransform: 'uppercase', margin: '0 0 0.25rem 0' }}>Prix</p>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#171717', margin: 0 }}>
            ${currentPrice.toFixed(2)}
          </p>
        </div>

        <div style={{
          display: 'inline-block',
          padding: '0.5rem 1rem',
          borderRadius: '0.5rem',
          fontSize: '0.875rem',
          fontWeight: 'bold',
          marginBottom: '1rem',
          background: isPositive ? '#d1fae5' : '#fee2e2',
          color: isPositive ? '#065f46' : '#7f1d1d'
        }}>
          {isPositive ? '📈' : '📉'} {changePercent > 0 ? '+' : ''}{changePercent.toFixed(2)}%
        </div>

        <div style={{ flex: 1, paddingTop: '1rem', borderTop: '1px solid #e5e5e5' }}>
          <p style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#6b7280', textTransform: 'uppercase', margin: '0 0 0.25rem 0' }}>Score Global</p>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: scoreColor, margin: 0 }}>
            {Math.round(scoreGlobal)}/100
          </p>
        </div>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          navigate(`/stock/${stock.ticker}`);
        }}
        style={{
          width: '100%',
          padding: '1rem',
          background: `linear-gradient(135deg, ${stock.color} 0%, ${stock.color}dd 100%)`,
          color: 'white',
          border: 'none',
          fontWeight: 'bold',
          fontSize: '1rem',
          cursor: 'pointer',
          transition: 'all 0.3s ease'
        }}
        onMouseEnter={e => e.target.style.opacity = '0.8'}
        onMouseLeave={e => e.target.style.opacity = '1'}
      >
        Voir Détails 📊
      </button>
    </div>
  );
}

export default function PopularStocks({ onAddWatchlist, isInWatchlist, autoLoad = false }) {
  const [loadedStocks, setLoadedStocks] = useState(autoLoad ? new Set(POPULAR_STOCKS.map(s => s.ticker)) : new Set());
  const [showLoadMore, setShowLoadMore] = useState(!autoLoad);

  useEffect(() => {
    if (autoLoad && loadedStocks.size === 0) {
      setTimeout(() => {
        const newLoaded = new Set(POPULAR_STOCKS.map(s => s.ticker));
        setLoadedStocks(newLoaded);
        setShowLoadMore(false);
      }, 500);
    }
  }, [autoLoad]);

  const handleLoadStocks = () => {
    const newLoaded = new Set(POPULAR_STOCKS.map(s => s.ticker));
    setLoadedStocks(newLoaded);
    setShowLoadMore(false);
  };

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>📈 Stocks Populaires</h2>
          <p style={{ color: '#525252' }}>Découvrez les meilleurs stocks analysés en temps réel</p>
        </div>
        {showLoadMore && (
          <button
            onClick={handleLoadStocks}
            style={{
              padding: '0.75rem 1.5rem',
              background: 'linear-gradient(135deg, #6366f1 0%, #f97316 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              fontWeight: 'bold',
              fontSize: '1rem',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={e => e.target.style.transform = 'scale(1.05)'}
            onMouseLeave={e => e.target.style.transform = 'scale(1)'}
          >
            ⚡ Charger les stocks
          </button>
        )}
      </div>
      
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
        {POPULAR_STOCKS.map((stock) => (
          <div key={stock.ticker}>
            <StockCard
              stock={stock}
              onAddWatchlist={onAddWatchlist}
              isInWatchlist={isInWatchlist(stock.ticker)}
              isLoaded={loadedStocks.has(stock.ticker)}
            />
          </div>
        ))}
      </div>

      {loadedStocks.size > 0 && (
        <div style={{
          marginTop: '2rem',
          padding: '1rem',
          background: '#f0f9ff',
          border: '1px solid #bfdbfe',
          borderLeft: '4px solid #3b82f6',
          borderRadius: '0.5rem'
        }}>
          <p style={{ color: '#1e40af', fontWeight: '500', margin: 0 }}>
            ✨ <strong>Astuce:</strong> Cliquez sur une carte pour voir l'analyse détaillée!
          </p>
        </div>
      )}
    </div>
  );
}
