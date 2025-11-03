// backend/src/models/score.js
// MODÈLE POUR LA TABLE SCORES - PHASE 3

const Database = require('better-sqlite3');
const path = require('path');

// Initialiser la base de données
const dbPath = path.join(__dirname, '../../database', 'stocks.db');
const db = new Database(dbPath);

// Créer la table si elle n'existe pas
function initializeScoresTable() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticker TEXT NOT NULL,
      date_calcul DATETIME DEFAULT CURRENT_TIMESTAMP,
      
      -- Les 4 scores (0-100)
      score_sante REAL,
      score_sentiment REAL,
      score_valorisation REAL,
      score_technique REAL,
      
      -- Score global
      score_global REAL NOT NULL,
      
      -- Recommandation
      recommandation TEXT CHECK(recommandation IN ('ACHAT', 'ACHAT_NEUTRE', 'NEUTRE', 'VENTE_NEUTRE', 'VENTE')),
      force_recommandation TEXT CHECK(force_recommandation IN ('FORTE', 'MODÉRÉE', 'FAIBLE')),
      
      -- Détails
      raison TEXT,
      prix_action REAL,
      
      -- Données additionnelles
      f_score_piotroski INTEGER,
      pe_ratio REAL,
      pb_ratio REAL,
      peg_ratio REAL,
      rsi_14 REAL,
      sentiment_nb_textes INTEGER,
      
      -- Métadonnées
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      
      -- Index pour performance
      UNIQUE(ticker, date_calcul)
    );

    CREATE INDEX IF NOT EXISTS idx_ticker ON scores(ticker);
    CREATE INDEX IF NOT EXISTS idx_date ON scores(date_calcul);
    CREATE INDEX IF NOT EXISTS idx_recommandation ON scores(recommandation);
    CREATE INDEX IF NOT EXISTS idx_score_global ON scores(score_global);
  `);

  console.log('✅ Table scores initialisée');
}

// Initialiser au chargement
initializeScoresTable();

class Score {
  /**
   * Créer un nouveau score
   */
  static create(scoreData) {
    const stmt = db.prepare(`
      INSERT INTO scores (
        ticker, score_sante, score_sentiment, score_valorisation, score_technique,
        score_global, recommandation, force_recommandation, raison, prix_action,
        f_score_piotroski, pe_ratio, pb_ratio, peg_ratio, rsi_14, sentiment_nb_textes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      scoreData.ticker,
      scoreData.scores?.health || null,
      scoreData.scores?.sentiment || null,
      scoreData.scores?.valuation || null,
      scoreData.scores?.technical || null,
      scoreData.scoreGlobal,
      scoreData.recommandation,
      scoreData.force,
      scoreData.raison,
      scoreData.details?.health?.details?.prix_action || null,
      scoreData.details?.health?.fScore || null,
      scoreData.details?.valuation?.ratios?.pe || null,
      scoreData.details?.valuation?.ratios?.pb || null,
      scoreData.details?.valuation?.ratios?.peg || null,
      scoreData.details?.technical?.details?.rsi?.value || null,
      scoreData.details?.sentiment?.nbArticles || null
    );

    return result.lastInsertRowid;
  }

  /**
   * Récupérer le dernier score d'une action
   */
  static getLatest(ticker) {
    const stmt = db.prepare(`
      SELECT * FROM scores 
      WHERE ticker = ? 
      ORDER BY date_calcul DESC 
      LIMIT 1
    `);

    return stmt.get(ticker);
  }

  /**
   * Récupérer l'historique des scores
   */
  static getHistory(ticker, days = 30) {
    const stmt = db.prepare(`
      SELECT * FROM scores 
      WHERE ticker = ? 
      AND date_calcul >= datetime('now', '-' || ? || ' days')
      ORDER BY date_calcul DESC
    `);

    return stmt.all(ticker, days);
  }

  /**
   * Récupérer tous les derniers scores (1 par ticker)
   */
  static getAllLatest() {
    const query = `
      SELECT * FROM scores s1
      WHERE date_calcul = (
        SELECT MAX(date_calcul) FROM scores s2 
        WHERE s2.ticker = s1.ticker
      )
      ORDER BY score_global DESC
    `;

    const stmt = db.prepare(query);
    return stmt.all();
  }

  /**
   * Récupérer les scores par recommandation
   */
  static getByRecommandation(recommandation) {
    const stmt = db.prepare(`
      SELECT * FROM scores s1
      WHERE recommandation = ? 
      AND date_calcul = (
        SELECT MAX(date_calcul) FROM scores s2 
        WHERE s2.ticker = s1.ticker
      )
      ORDER BY score_global DESC
    `);

    return stmt.all(recommandation);
  }

  /**
   * Récupérer les statistiques globales
   */
  static getStats() {
    const query = `
      SELECT 
        COUNT(DISTINCT ticker) as total_tickers,
        COUNT(*) as total_scores,
        ROUND(AVG(score_global), 1) as avg_score,
        MIN(score_global) as min_score,
        MAX(score_global) as max_score,
        SUM(CASE WHEN recommandation = 'ACHAT' THEN 1 ELSE 0 END) as buy_count,
        SUM(CASE WHEN recommandation = 'NEUTRE' THEN 1 ELSE 0 END) as neutral_count,
        SUM(CASE WHEN recommandation = 'VENTE' THEN 1 ELSE 0 END) as sell_count
      FROM (
        SELECT s1.* FROM scores s1
        WHERE date_calcul = (
          SELECT MAX(date_calcul) FROM scores s2 
          WHERE s2.ticker = s1.ticker
        )
      )
    `;

    const stmt = db.prepare(query);
    return stmt.get();
  }

  /**
   * Récupérer l'évolution du score pour un ticker
   */
  static getTrendline(ticker, days = 30) {
    const stmt = db.prepare(`
      SELECT 
        DATE(date_calcul) as date,
        ROUND(AVG(score_global), 1) as avg_score,
        MIN(score_global) as min_score,
        MAX(score_global) as max_score,
        COUNT(*) as nb_updates
      FROM scores 
      WHERE ticker = ? 
      AND date_calcul >= datetime('now', '-' || ? || ' days')
      GROUP BY DATE(date_calcul)
      ORDER BY date DESC
    `);

    return stmt.all(ticker, days);
  }

  /**
   * Supprimer les anciens scores (archivage)
   */
  static archiveOldScores(daysToKeep = 365) {
    const stmt = db.prepare(`
      DELETE FROM scores 
      WHERE date_calcul < datetime('now', '-' || ? || ' days')
    `);

    const result = stmt.run(daysToKeep);
    return result.changes;
  }

  /**
   * Mettre à jour un score
   */
  static update(id, scoreData) {
    const stmt = db.prepare(`
      UPDATE scores SET 
        score_global = ?,
        recommandation = ?,
        force_recommandation = ?,
        raison = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    return stmt.run(
      scoreData.scoreGlobal,
      scoreData.recommandation,
      scoreData.force,
      scoreData.raison,
      id
    );
  }

  /**
   * Supprimer un score
   */
  static delete(id) {
    const stmt = db.prepare('DELETE FROM scores WHERE id = ?');
    return stmt.run(id);
  }

  /**
   * Comparer un ticker avec son secteur
   */
  static compareWithSector(ticker, sector) {
    const query = `
      SELECT 
        ticker,
        ROUND(AVG(score_global), 1) as avg_score,
        ROUND(MAX(score_global), 1) as max_score,
        ROUND(MIN(score_global), 1) as min_score,
        recommandation
      FROM (
        SELECT s1.* FROM scores s1
        WHERE s1.sector = ? 
        AND date_calcul = (
          SELECT MAX(date_calcul) FROM scores s2 
          WHERE s2.ticker = s1.ticker
        )
      )
      GROUP BY ticker
      ORDER BY score_global DESC
    `;

    const stmt = db.prepare(query);
    return stmt.all(sector);
  }

  /**
   * Récupérer les meilleures et pires performances
   */
  static getTopBottomPerformers(limit = 10) {
    const query = `
      SELECT * FROM (
        SELECT s1.* FROM scores s1
        WHERE date_calcul = (
          SELECT MAX(date_calcul) FROM scores s2 
          WHERE s2.ticker = s1.ticker
        )
      )
      ORDER BY score_global DESC
      LIMIT ? + ?
    `;

    const topStmt = db.prepare(`
      ${query.replace('ORDER BY score_global DESC', 'ORDER BY score_global DESC LIMIT ?')}
    `);

    const bottomStmt = db.prepare(`
      ${query.replace('ORDER BY score_global DESC', 'ORDER BY score_global ASC LIMIT ?')}
    `);

    return {
      top: topStmt.all(limit),
      bottom: bottomStmt.all(limit)
    };
  }
}

module.exports = Score;