import React from 'react';

/**
 * Carte affichage du prix + variation en pourcentage
 * Utilise les couleurs pour indiquer la tendance
 * 
 * USAGE:
 * <PriceCard 
 *   ticker="AAPL" 
 *   price={150.25}
 *   variation={8.5}
 *   currency="USD"
 * />
 * 
 * @param {string} ticker - Symbole du stock (AAPL, MSFT, etc.)
 * @param {number} price - Prix actuel
 * @param {number} variation - Variation en % (positif ou négatif)
 * @param {string} currency - Devise (USD, EUR, etc.)
 */
export default function PriceCard({ ticker, price, variation, currency = 'USD' }) {
  // Déterminer les couleurs basées sur la variation
  const isPositive = variation >= 0;
  const textColor = isPositive ? '#10b981' : '#ef4444';
  const bgColor = isPositive ? '#f0fdf4' : '#fef2f2';
  const emoji = isPositive ? '📈' : '📉';

  // Formatter le prix
  const formattedPrice = price ? `$${price.toLocaleString('en-US', { maximumFractionDigits: 2 })}` : '—';
  const formattedVariation = variation ? `${variation > 0 ? '+' : ''}${variation.toFixed(2)}%` : '—';

  // Icône devise
  const currencyEmoji = currency === 'EUR' ? '🇫🇷' : '🇺🇸';

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-neutral-200 hover:shadow-lg transition-shadow duration-300">
      {/* Header: Prix + Devise */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm text-neutral-500 font-medium mb-1">Prix actuel</p>
          <h2 className="text-4xl font-bold text-neutral-900">
            {formattedPrice}
          </h2>
        </div>
        <span className="text-3xl">{currencyEmoji}</span>
      </div>

      {/* Variation */}
      <div
        className="rounded-lg p-3 mb-4"
        style={{
          backgroundColor: bgColor,
        }}
      >
        <div className="flex items-center space-x-2">
          <span className="text-2xl">{emoji}</span>
          <span
            className="text-xl font-bold"
            style={{ color: textColor }}
          >
            {formattedVariation}
          </span>
        </div>
        <p className="text-xs text-neutral-500 mt-1">
          Variation du jour ({new Date().toLocaleDateString('fr-FR')})
        </p>
      </div>

      {/* Ticker */}
      <div className="pt-3 border-t border-neutral-200">
        <p className="text-sm font-semibold text-neutral-700">
          Symbole: <span className="text-primary-500">{ticker}</span>
        </p>
        <p className="text-xs text-neutral-400 mt-1">
          Devise: {currency}
        </p>
      </div>

      {/* Ligne séparatrice colorée en bas */}
      <div
        className="h-1 mt-3 rounded-full"
        style={{
          backgroundColor: textColor,
          opacity: 0.3,
        }}
      />
    </div>
  );
}