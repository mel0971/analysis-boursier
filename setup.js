const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Initialisation du projet...\n');

// Create directories
const dirs = [
  'backend/src/config',
  'backend/src/controllers',
  'backend/src/models',
  'backend/src/routes',
  'backend/src/middleware',
  'backend/src/utils',
  'backend/database',
  'backend/migrations',
  'frontend/src/components',
  'frontend/src/pages',
  'frontend/src/services',
  'frontend/src/hooks',
  'frontend/src/context',
  'frontend/src/styles',
  'frontend/public'
];

dirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

console.log('✅ Dossiers créés\n');

// Backend files
const backendPackage = {
  "name": "stock-analysis-backend",
  "version": "1.0.0",
  "type": "module",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "init-db": "node migrations/init-db.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "sqlite3": "^5.1.6",
    "dotenv": "^16.3.1",
    "cors": "^2.8.5",
    "body-parser": "^1.20.2"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
};

fs.writeFileSync('backend/package.json', JSON.stringify(backendPackage, null, 2));

fs.writeFileSync('backend/.env', `NODE_ENV=development
PORT=5000
API_BASE_URL=http://localhost:5000
FRONTEND_URL=http://localhost:5173
DB_PATH=./database/stock_analysis.db`);

fs.writeFileSync('backend/.gitignore', `node_modules/
.env
*.db
*.db-journal`);

fs.writeFileSync('backend/src/config/env.js', `import dotenv from 'dotenv';
dotenv.config();
export const config = {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: process.env.PORT || 5000,
    apiBaseUrl: process.env.API_BASE_URL || 'http://localhost:5000',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
    dbPath: process.env.DB_PATH || './database/stock_analysis.db',
};
export default config;`);

fs.writeFileSync('backend/src/config/database.js', `import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '../../database/stock_analysis.db');
const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) console.error('DB error:', err);
    else console.log('DB connected');
});
const dbRun = (sql, params = []) => new Promise((resolve, reject) => {
    db.run(sql, params, function(err) { if (err) reject(err); else resolve(this); });
});
const dbGet = (sql, params = []) => new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => { if (err) reject(err); else resolve(row); });
});
const dbAll = (sql, params = []) => new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => { if (err) reject(err); else resolve(rows); });
});
export { db, dbRun, dbGet, dbAll };`);

fs.writeFileSync('backend/src/config/constants.js', `export const SCORE_RANGES = { EXCELLENT: { min: 80 }, GOOD: { min: 60 }, MODERATE: { min: 40 }, POOR: { min: 20 } };
export const RECOMMENDATIONS = { BUY: 'BUY', HOLD: 'HOLD', SELL: 'SELL' };`);

const initDbContent = `import sqlite3 from 'sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, '../database/stock_analysis.db');

const SQL_SCHEMA = \`
CREATE TABLE IF NOT EXISTS stocks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticker TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    sector TEXT,
    industry TEXT,
    country TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS prices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    stock_id INTEGER NOT NULL,
    date DATE NOT NULL,
    open REAL,
    high REAL,
    low REAL,
    close REAL NOT NULL,
    volume INTEGER,
    adjusted_close REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE,
    UNIQUE(stock_id, date)
);

CREATE TABLE IF NOT EXISTS fundamentals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    stock_id INTEGER NOT NULL UNIQUE,
    market_cap REAL,
    pe_ratio REAL,
    pb_ratio REAL,
    dividend_yield REAL,
    eps REAL,
    revenue_ttm REAL,
    profit_margin REAL,
    debt_to_equity REAL,
    current_ratio REAL,
    roa REAL,
    roe REAL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS news (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    stock_id INTEGER,
    title TEXT NOT NULL,
    description TEXT,
    url TEXT,
    source TEXT,
    published_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    stock_id INTEGER NOT NULL UNIQUE,
    growth_score REAL,
    value_score REAL,
    momentum_score REAL,
    quality_score REAL,
    overall_score REAL,
    recommendation TEXT,
    analysis_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_prices_stock_date ON prices(stock_id, date);
CREATE INDEX IF NOT EXISTS idx_prices_date ON prices(date);
CREATE INDEX IF NOT EXISTS idx_news_stock_id ON news(stock_id);
CREATE INDEX IF NOT EXISTS idx_stocks_ticker ON stocks(ticker);
\`;

export async function initializeDatabase() {
    return new Promise((resolve, reject) => {
        const dbDir = path.dirname(DB_PATH);
        if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });
        
        const db = new sqlite3.Database(DB_PATH, (err) => {
            if (err) {
                console.error('Connection error:', err);
                reject(err);
                return;
            }
            console.log('Database connected');
        });
        
        db.exec(SQL_SCHEMA, (err) => {
            if (err) {
                console.error('Schema error:', err);
                reject(err);
                db.close();
                return;
            }
            console.log('Database schema created');
            db.close(resolve);
        });
    });
}

if (import.meta.url === \`file://\\\${process.argv[1]}\`) {
    initializeDatabase()
        .then(() => console.log('Database initialized'))
        .catch(err => {
            console.error('Error:', err);
            process.exit(1);
        });
}`;

fs.writeFileSync('backend/migrations/init-db.js', initDbContent);

fs.writeFileSync('backend/server.js', `import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { config } from './src/config/env.js';
import { initializeDatabase } from './migrations/init-db.js';

const app = express();

app.use(cors({ origin: config.frontendUrl }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.get('/health', (req, res) => res.json({ status: 'OK', timestamp: new Date() }));

async function startServer() {
    try {
        await initializeDatabase();
        app.listen(config.port, () => console.log(\`Server started on http://localhost:\\\${config.port}\`));
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

startServer();
export default app;`);

console.log('✅ Backend files created\n');

// Frontend files
const frontendPackage = {
  "name": "stock-analysis-frontend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.0",
    "vite": "^5.0.0"
  }
};

fs.writeFileSync('frontend/package.json', JSON.stringify(frontendPackage, null, 2));

fs.writeFileSync('frontend/.env', `VITE_API_URL=http://localhost:5000
VITE_APP_NAME=Stock Analysis`);

fs.writeFileSync('frontend/.gitignore', `node_modules/
.env
dist/
.DS_Store`);

fs.writeFileSync('frontend/vite.config.js', `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173,
        strictPort: false,
        proxy: {
            '/api': {
                target: 'http://localhost:5000',
                changeOrigin: true,
            }
        }
    }
});`);

fs.writeFileSync('frontend/public/index.html', `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Stock Analysis</title>
</head>
<body>
    <div id="root"></div>
    <script type="module" src="/src/index.jsx"><\/script>
</body>
</html>`);

fs.writeFileSync('frontend/src/App.jsx', `import './App.css';

function App() {
    return (
        <div className="app">
            <h1>Stock Analysis</h1>
            <p>App running!</p>
        </div>
    );
}

export default App;`);

fs.writeFileSync('frontend/src/index.jsx', `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './App.css';

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);`);

fs.writeFileSync('frontend/src/App.css', `* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: system-ui, sans-serif;
}

.app {
    min-height: 100vh;
    background: linear-gradient(135deg, #667eea, #764ba2);
    color: white;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
}

h1 {
    font-size: 2.5rem;
}`);

console.log('✅ Frontend files created\n');

// Install dependencies
console.log('📦 Installing dependencies...\n');

try {
  console.log('⏳ Backend...');
  execSync('cd backend && npm install', { stdio: 'inherit' });
  console.log('✅ Backend ready\n');
} catch (e) {
  console.error('Error installing backend:', e.message);
}

try {
  console.log('⏳ Frontend...');
  execSync('cd frontend && npm install', { stdio: 'inherit' });
  console.log('✅ Frontend ready\n');
} catch (e) {
  console.error('Error installing frontend:', e.message);
}

// Initialize database
console.log('🗄️  Initializing database...\n');
try {
  execSync('cd backend && npm run init-db', { stdio: 'inherit' });
} catch (e) {
  console.error('Error initializing database:', e.message);
}

console.log('\n=====================================');
console.log('SUCCESS - Project Ready');
console.log('=====================================\n');
console.log('Start Backend:');
console.log('  cd backend');
console.log('  npm run dev\n');
console.log('Start Frontend:');
console.log('  cd frontend');
console.log('  npm run dev\n');
console.log('Backend: http://localhost:5000');
console.log('Frontend: http://localhost:5173\n');
