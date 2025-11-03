// frontend/src/components/metrics/ScoreGauge.jsx

import React, { useMemo } from 'react';

/**
 * Jauge circulaire animée pour afficher un score 0-100
 * 
 * USAGE:
 * <ScoreGauge score={79} size="md" label="Score Global" />
 * 
 * @param {number} score - Score à afficher (0-100)
 * @param {string} size - Taille: 'sm' | 'md' | 'lg'
 * @param {string} label - Étiquette sous la jauge
 */
export default function ScoreGauge({ score = 0, size = 'md', label = 'Score' }) {
  // Déterminer la couleur en fonction du score
  const getScoreColor = (value) => {
    if (value >= 75) return '#10b981';     // Vert (Achat)
    if (value >= 60) return '#f59e0b';    // Orange (Achat modéré)
    if (value >= 40) return '#6b7280';    // Gris (Neutre)
    if (value >= 25) return '#f59e0b';    // Orange (Vente modérée)
    return '#ef4444';                      // Rouge (Vente)
  };

  const color = useMemo(() => getScoreColor(score), [score]);

  // Configuration tailles
  const sizeConfig = {
    sm: {
      circle: 'w-24 h-24',
      text: 'text-2xl',
      labelText: 'text-xs',
      radius: 36,
    },
    md: {
      circle: 'w-40 h-40',
      text: 'text-5xl',
      labelText: 'text-sm',
      radius: 60,
    },
    lg: {
      circle: 'w-56 h-56',
      text: 'text-7xl',
      labelText: 'text-lg',
      radius: 85,
    },
  };

  const config = sizeConfig[size] || sizeConfig.md;

  // Calcul SVG pour la barre de progression circulaire
  const circumference = 2 * Math.PI * config.radius;
  const strokeDashoffset = circumference - (Math.min(score, 100) / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center">
      {/* Jauge circulaire SVG */}
      <div className={`${config.circle} relative`}>
        <svg
          className="w-full h-full transform -rotate-90"
          style={{
            filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.1))',
          }}
          viewBox={`0 0 ${config.radius * 2} ${config.radius * 2}`}
        >
          {/* Cercle de fond gris */}
          <circle
            cx={config.radius}
            cy={config.radius}
            r={config.radius}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="8"
          />

          {/* Cercle de progression (animé) */}
          <circle
            cx={config.radius}
            cy={config.radius}
            r={config.radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)',
              transformOrigin: `${config.radius}px ${config.radius}px`,
            }}
          />
        </svg>

        {/* Texte au centre */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`${config.text} font-bold text-neutral-900`}>
            {Math.round(Math.min(score, 100))}
          </span>
          <span className={`${config.labelText} text-neutral-500`}>/100</span>
        </div>
      </div>

      {/* Étiquette sous la jauge */}
      {label && (
        <p className="mt-md text-neutral-700 font-medium text-center whitespace-nowrap">
          {label}
        </p>
      )}

      {/* Score interpretation */}
      <div className="mt-sm">
        <span className="text-xs font-semibold px-md py-xs rounded-full bg-opacity-10" style={{
          backgroundColor: color,
          color: color,
        }}>
          {score >= 75 ? '🟢 Excellent' : score >= 60 ? '🟡 Bon' : score >= 40 ? '⚪ Neutre' : score >= 25 ? '🟠 Attention' : '🔴 Faible'}
        </span>
      </div>
    </div>
  );
}