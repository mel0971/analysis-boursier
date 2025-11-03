// migrations/init-db.js
import sqlite3 from 'sqlite3';
import { config } from '../config/env.js';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function initializeDatabase() {
  return new Promise((resolve, reject) => {
    // Créer le dossier database s'il n'existe pas
    const dbDir = path.dirname(config.dbPath);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
      console.log(`📁 Dossier créé: ${dbDir}`);
    }

    const db = new sqlite3.Database(config.dbPath, (err) => {
      if (err) {
        console.error('❌ Erreur connexion DB:', err);
        return reject(err);
      }
      console.log(`✅ Base de données connectée: ${config.dbPath}`);

      // Créer les tables
      db.serialize(() => {
        // Table: stocks (pour stocker les actions)
        db.run(`
          CREATE TABLE IF NOT EXISTS stocks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ticker TEXT UNIQUE NOT NULL,
            name TEXT,
            sector TEXT,
            industry TEXT,
            marketCap REAL,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `, (err) => {
          if (err) console.error('❌ Erreur création table stocks:', err);
          else console.log('✅ Table stocks créée/vérifiée');
        });

        // Table: prices (pour stocker les prix historiques)
        db.run(`
          CREATE TABLE IF NOT EXISTS prices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tickerId INTEGER NOT NULL,
            ticker TEXT NOT NULL,
            date DATE NOT NULL,
            open REAL,
            high REAL,
            low REAL,
            close REAL,
            volume INTEGER,
            source TEXT,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(ticker, date),
            FOREIGN KEY(tickerId) REFERENCES stocks(id)
          )
        `, (err) => {
          if (err) console.error('❌ Erreur création table prices:', err);
          else console.log('✅ Table prices créée/vérifiée');
        });

        // Table: news (pour stocker les actualités)
        db.run(`
          CREATE TABLE IF NOT EXISTS news (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ticker TEXT NOT NULL,
            title TEXT NOT NULL,
            description TEXT,
            category TEXT,
            source TEXT,
            url TEXT UNIQUE,
            image TEXT,
            sentiment TEXT,
            publishedAt DATETIME,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(url)
          )
        `, (err) => {
          if (err) console.error('❌ Erreur création table news:', err);
          else console.log('✅ Table news créée/vérifiée');
        });

        // Table: fundamentals (pour stocker les données fondamentales)
        db.run(`
          CREATE TABLE IF NOT EXISTS fundamentals (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ticker TEXT UNIQUE NOT NULL,
            peRatio REAL,
            pbRatio REAL,
            eps REAL,
            revenue REAL,
            netIncome REAL,
            debtToEquity REAL,
            roE REAL,
            roA REAL,
            currentRatio REAL,
            source TEXT,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `, (err) => {
          if (err) console.error('❌ Erreur création table fundamentals:', err);
          else console.log('✅ Table fundamentals créée/vérifiée');
        });

        // Table: cache_api (pour tracker les appels API et quotas)
        db.run(`
          CREATE TABLE IF NOT EXISTS cache_api (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            apiName TEXT NOT NULL,
            requestCount INTEGER DEFAULT 0,
            lastReset DATETIME DEFAULT CURRENT_TIMESTAMP,
            windowSeconds INTEGER,
            UNIQUE(apiName)
          )
        `, (err) => {
          if (err) console.error('❌ Erreur création table cache_api:', err);
          else console.log('✅ Table cache_api créée/vérifiée');
        });

        // Index pour optimiser les requêtes
        db.run(`CREATE INDEX IF NOT EXISTS idx_ticker ON stocks(ticker)`);
        db.run(`CREATE INDEX IF NOT EXISTS idx_prices_ticker ON prices(ticker)`);
        db.run(`CREATE INDEX IF NOT EXISTS idx_news_ticker ON news(ticker)`);
        db.run(`CREATE INDEX IF NOT EXISTS idx_news_published ON news(publishedAt DESC)`);

        console.log('✅ Toutes les tables et index créés avec succès');
      });

      db.close((err) => {
        if (err) {
          console.error('❌ Erreur fermeture DB:', err);
          return reject(err);
        }
        console.log('✅ Base de données initialisée et fermée');
        resolve();
      });
    });
  });
}

export default initializeDatabase;
