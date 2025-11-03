import React from 'react';

/**
 * Badge coloré pour afficher la recommandation (ACHAT/VENTE/NEUTRE)
 * 
 * USAGE:
 * <RecommendationBadge 
 *   recommendation="ACHAT"
 *   force="MODÉRÉE"
 * />
 * 
 * @param {string} recommendation - Type: 'ACHAT' | 'VENTE' | 'NEUTRE'
 * @param {string} force - Force: 'FORTE' | 'MODÉRÉE' | 'FAIBLE'
 */
export default function RecommendationBadge({ recommendation = 'NEUTRE', force = 'MODÉRÉE' }) {
  // Configuration par type de recommandation
  const recommendationConfig = {
    ACHAT: {
      icon: '📈',
      label: 'ACHAT',
      color: '#10b981',
      bgColor: '#ecfdf5',
      borderColor: '#d1fae5',
    },
    VENTE: {
      icon: '📉',
      label: 'VENTE',
      color: '#ef4444',
      bgColor: '#fef2f2',
      borderColor: '#fee2e2',
    },
    NEUTRE: {
      icon: '➡️',
      label: 'NEUTRE',
      color: '#f59e0b',
      bgColor: '#fffbeb',
      borderColor: '#fef3c7',
    },
  };

  const recType = recommendation?.toUpperCase() || 'NEUTRE';
  const config = recommendationConfig[recType] || recommendationConfig.NEUTRE;

  return (
    <div
      className="inline-flex items-center space-x-2 px-4 py-3 rounded-lg font-semibold border-2 transition-all duration-300 hover:shadow-md"
      style={{
        backgroundColor: config.bgColor,
        borderColor: config.borderColor,
        color: config.color,
      }}
    >
      {/* Icône */}
      <span className="text-2xl">{config.icon}</span>

      {/* Texte principal */}
      <div className="flex flex-col">
        <span className="text-base font-bold">{config.label}</span>
        <span className="text-xs opacity-75">{force}</span>
      </div>

      {/* Indicateur pulse (animation) */}
      <div
        className="ml-2 w-2 h-2 rounded-full animate-pulse"
        style={{ backgroundColor: config.color }}
      />
    </div>
  );
}