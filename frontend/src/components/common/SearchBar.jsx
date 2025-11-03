// frontend/src/components/common/SearchBar.jsx
// Barre de recherche avec autocomplétion et style moderne


import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';


const POPULAR_TICKERS = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA', 'JPM'];


export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const navigate = useNavigate();


  // Générer suggestions basées sur input
  useEffect(() => {
    if (query.length > 0) {
      const filtered = POPULAR_TICKERS.filter(ticker =>
        ticker.includes(query.toUpperCase())
      );
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [query]);


  const handleSearch = (ticker) => {
    navigate(`/stock/${ticker.toUpperCase()}`);
    setQuery('');
    setShowSuggestions(false);
  };


  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      if (query.trim()) {
        handleSearch(query);
      }
    }
  };


  return (
    <div style={{ 
      width: '100%', 
      maxWidth: '32rem', 
      margin: '0 auto', 
      position: 'relative',
      zIndex: 100,
      overflow: 'visible'
    }}>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        
        {/* Input et bouton wrapper */}
        <div style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          background: 'white',
          borderRadius: '50px',
          padding: '0.75rem 1.5rem',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)',
          border: '2px solid transparent',
          transition: 'all 0.3s ease',
          position: 'relative'
        }}
        onMouseEnter={e => {
          e.currentTarget.style.boxShadow = '0 15px 40px rgba(0, 0, 0, 0.2)';
          e.currentTarget.style.borderColor = '#6366f1';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.15)';
          e.currentTarget.style.borderColor = 'transparent';
        }}
        >
          {/* Emoji loupe */}
          <span style={{ fontSize: '1.25rem', marginRight: '0.75rem', color: '#6366f1' }}>🔍</span>
          
          {/* Input */}
          <input
            type="text"
            placeholder="Cherchez un stock (ex: AAPL, MSFT...)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            onFocus={() => query && setShowSuggestions(true)}
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              fontSize: '1rem',
              padding: '0.5rem',
              background: 'transparent',
              color: '#171717',
              fontFamily: 'inherit'
            }}
          />
        </div>

        {/* Bouton Rechercher */}
        <button
          onClick={() => query && handleSearch(query)}
          style={{
            padding: '0.75rem 1.5rem',
            background: 'linear-gradient(135deg, #6366f1 0%, #f97316 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '50px',
            fontWeight: 'bold',
            fontSize: '1rem',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 15px rgba(99, 102, 241, 0.3)'
          }}
          onMouseEnter={e => {
            e.target.style.transform = 'scale(1.05)';
            e.target.style.boxShadow = '0 6px 20px rgba(99, 102, 241, 0.4)';
          }}
          onMouseLeave={e => {
            e.target.style.transform = 'scale(1)';
            e.target.style.boxShadow = '0 4px 15px rgba(99, 102, 241, 0.3)';
          }}
        >
          🔍
        </button>
      </div>


      {/* Suggestions dropdown - FIXED */}
      {showSuggestions && suggestions.length > 0 && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 0.5rem)',
          left: 0,
          right: 0,
          background: 'white',
          border: '1px solid #e5e5e5',
          borderRadius: '0.75rem',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
          zIndex: 9999,
          overflow: 'hidden',
          maxHeight: '300px',
          overflowY: 'auto'
        }}>
          {suggestions.map((ticker, index) => (
            <button
              key={ticker}
              onClick={() => handleSearch(ticker)}
              style={{
                width: '100%',
                textAlign: 'left',
                padding: '1rem 1.5rem',
                background: 'white',
                border: 'none',
                borderBottom: index !== suggestions.length - 1 ? '1px solid #f3f4f6' : 'none',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                fontSize: '1rem'
              }}
              onMouseEnter={e => {
                e.target.style.background = '#f9fafb';
                e.target.style.paddingLeft = '2rem';
              }}
              onMouseLeave={e => {
                e.target.style.background = 'white';
                e.target.style.paddingLeft = '1.5rem';
              }}
            >
              <span style={{ fontWeight: 'bold', color: '#6366f1', marginRight: '0.5rem' }}>📊</span>
              <span style={{ fontWeight: '600', color: '#6366f1' }}>{ticker}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}