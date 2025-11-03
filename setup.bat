@echo off
chcp 65001 > nul
setlocal enabledelayedexpansion

echo ===== INITIALISATION PROJET =====
echo.

mkdir backend\src\config 2>nul
mkdir backend\src\controllers 2>nul
mkdir backend\src\models 2>nul
mkdir backend\src\routes 2>nul
mkdir backend\src\middleware 2>nul
mkdir backend\src\utils 2>nul
mkdir backend\database 2>nul
mkdir backend\migrations 2>nul

mkdir frontend\src\components 2>nul
mkdir frontend\src\pages 2>nul
mkdir frontend\src\services 2>nul
mkdir frontend\src\hooks 2>nul
mkdir frontend\src\context 2>nul
mkdir frontend\src\styles 2>nul
mkdir frontend\public 2>nul

echo Dossiers crees

REM ============= BACKEND =============

REM package.json
(
echo {
echo   "name": "stock-analysis-backend",
echo   "version": "1.0.0",
echo   "description": "Backend",
echo   "type": "module",
echo   "main": "server.js",
echo   "scripts": {
echo     "start": "node server.js",
echo     "dev": "nodemon server.js",
echo     "init-db": "node migrations/init-db.js"
echo   },
echo   "dependencies": {
echo     "express": "^4.18.2",
echo     "sqlite3": "^5.1.6",
echo     "dotenv": "^16.3.1",
echo     "cors": "^2.8.5",
echo     "body-parser": "^1.20.2"
echo   },
echo   "devDependencies": {
echo     "nodemon": "^3.0.1"
echo   }
echo }
) > backend\package.json

REM .env
(
echo NODE_ENV=development
echo PORT=5000
echo API_BASE_URL=http://localhost:5000
echo FRONTEND_URL=http://localhost:5173
echo DB_PATH=./database/stock_analysis.db
) > backend\.env

REM .gitignore
(
echo node_modules/
echo .env
echo *.db
echo *.db-journal
) > backend\.gitignore

REM env.js
(
echo import dotenv from 'dotenv';
echo dotenv.config();
echo export const config = {
echo     nodeEnv: process.env.NODE_ENV ^|^| 'development',
echo     port: process.env.PORT ^|^| 5000,
echo     apiBaseUrl: process.env.API_BASE_URL ^|^| 'http://localhost:5000',
echo     frontendUrl: process.env.FRONTEND_URL ^|^| 'http://localhost:5173',
echo     dbPath: process.env.DB_PATH ^|^| './database/stock_analysis.db',
echo };
echo export default config;
) > backend\src\config\env.js

REM database.js
(
echo import sqlite3 from 'sqlite3';
echo import path from 'path';
echo import { fileURLToPath } from 'url';
echo const __dirname = path.dirname(fileURLToPath(import.meta.url));
echo const DB_PATH = path.join(__dirname, '../../database/stock_analysis.db');
echo const db = new sqlite3.Database(DB_PATH, (err) =^> {
echo     if (err) console.error('DB error:', err);
echo     else console.log('DB connected');
echo });
echo const dbRun = (sql, params = []) =^> new Promise((resolve, reject) =^> {
echo     db.run(sql, params, function(err) { if (err) reject(err); else resolve(this); });
echo });
echo const dbGet = (sql, params = []) =^> new Promise((resolve, reject) =^> {
echo     db.get(sql, params, (err, row) =^> { if (err) reject(err); else resolve(row); });
echo });
echo const dbAll = (sql, params = []) =^> new Promise((resolve, reject) =^> {
echo     db.all(sql, params, (err, rows) =^> { if (err) reject(err); else resolve(rows); });
echo });
echo export { db, dbRun, dbGet, dbAll };
) > backend\src\config\database.js

REM constants.js
(
echo export const SCORE_RANGES = { EXCELLENT: { min: 80 }, GOOD: { min: 60 }, MODERATE: { min: 40 }, POOR: { min: 20 } };
echo export const RECOMMENDATIONS = { BUY: 'BUY', HOLD: 'HOLD', SELL: 'SELL' };
) > backend\src\config\constants.js

REM init-db.js - CRITICAL FILE
(
echo import sqlite3 from 'sqlite3';
echo import fs from 'fs';
echo import path from 'path';
echo import { fileURLToPath } from 'url';
echo const __filename = fileURLToPath(import.meta.url);
echo const __dirname = path.dirname(__filename);
echo const DB_PATH = path.join(__dirname, '../database/stock_analysis.db');
echo const SQL_SCHEMA = `CREATE TABLE IF NOT EXISTS stocks (id INTEGER PRIMARY KEY AUTOINCREMENT, ticker TEXT UNIQUE NOT NULL, name TEXT NOT NULL, sector TEXT, industry TEXT, country TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP); CREATE TABLE IF NOT EXISTS prices (id INTEGER PRIMARY KEY AUTOINCREMENT, stock_id INTEGER NOT NULL, date DATE NOT NULL, open REAL, high REAL, low REAL, close REAL NOT NULL, volume INTEGER, adjusted_close REAL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE, UNIQUE(stock_id, date)); CREATE TABLE IF NOT EXISTS fundamentals (id INTEGER PRIMARY KEY AUTOINCREMENT, stock_id INTEGER NOT NULL UNIQUE, market_cap REAL, pe_ratio REAL, pb_ratio REAL, dividend_yield REAL, eps REAL, revenue_ttm REAL, profit_margin REAL, debt_to_equity REAL, current_ratio REAL, roa REAL, roe REAL, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE); CREATE TABLE IF NOT EXISTS news (id INTEGER PRIMARY KEY AUTOINCREMENT, stock_id INTEGER, title TEXT NOT NULL, description TEXT, url TEXT, source TEXT, published_at DATETIME, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE); CREATE TABLE IF NOT EXISTS scores (id INTEGER PRIMARY KEY AUTOINCREMENT, stock_id INTEGER NOT NULL UNIQUE, growth_score REAL, value_score REAL, momentum_score REAL, quality_score REAL, overall_score REAL, recommendation TEXT, analysis_date DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE); CREATE INDEX IF NOT EXISTS idx_prices_stock_date ON prices(stock_id, date); CREATE INDEX IF NOT EXISTS idx_prices_date ON prices(date); CREATE INDEX IF NOT EXISTS idx_news_stock_id ON news(stock_id); CREATE INDEX IF NOT EXISTS idx_stocks_ticker ON stocks(ticker);`;
echo export async function initializeDatabase() {
echo     return new Promise((resolve, reject) =^> {
echo         const dbDir = path.dirname(DB_PATH);
echo         if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });
echo         const db = new sqlite3.Database(DB_PATH, (err) =^> {
echo             if (err) { console.error('Connection error:', err); reject(err); return; }
echo             console.log('Database connected');
echo         });
echo         db.exec(SQL_SCHEMA, (err) =^> {
echo             if (err) { console.error('Schema error:', err); reject(err); db.close(); return; }
echo             console.log('Database schema created');
echo             db.close(resolve);
echo         });
echo     });
echo }
echo if (import.meta.url === `file://${process.argv[1]}`) {
echo     initializeDatabase().then(() =^> console.log('Database initialized')).catch(err =^> { console.error('Error:', err); process.exit(1); });
echo }
) > backend\migrations\init-db.js

REM server.js
(
echo import express from 'express';
echo import cors from 'cors';
echo import bodyParser from 'body-parser';
echo import { config } from './src/config/env.js';
echo import { initializeDatabase } from './migrations/init-db.js';
echo const app = express();
echo app.use(cors({ origin: config.frontendUrl }));
echo app.use(bodyParser.json());
echo app.use(bodyParser.urlencoded({ extended: true }));
echo app.get('/health', (req, res) =^> res.json({ status: 'OK', timestamp: new Date() }));
echo async function startServer() {
echo     try {
echo         await initializeDatabase();
echo         app.listen(config.port, () =^> console.log(`Server started on http://localhost:${config.port}`));
echo     } catch (error) { console.error('Error:', error); process.exit(1); }
echo }
echo startServer();
echo export default app;
) > backend\server.js

echo Backend files created

REM ============= FRONTEND =============

REM package.json
(
echo {
echo   "name": "stock-analysis-frontend",
echo   "version": "1.0.0",
echo   "type": "module",
echo   "scripts": {
echo     "dev": "vite",
echo     "build": "vite build",
echo     "preview": "vite preview"
echo   },
echo   "dependencies": {
echo     "react": "^18.2.0",
echo     "react-dom": "^18.2.0",
echo     "axios": "^1.6.0"
echo   },
echo   "devDependencies": {
echo     "@vitejs/plugin-react": "^4.2.0",
echo     "vite": "^5.0.0"
echo   }
echo }
) > frontend\package.json

REM .env
(
echo VITE_API_URL=http://localhost:5000
echo VITE_APP_NAME=Stock Analysis
) > frontend\.env

REM .gitignore
(
echo node_modules/
echo .env
echo dist/
echo .DS_Store
) > frontend\.gitignore

REM vite.config.js
(
echo import { defineConfig } from 'vite';
echo import react from '@vitejs/plugin-react';
echo export default defineConfig({
echo     plugins: [react()],
echo     server: {
echo         port: 5173,
echo         strictPort: false,
echo         proxy: {
echo             '/api': {
echo                 target: 'http://localhost:5000',
echo                 changeOrigin: true,
echo             }
echo         }
echo     }
echo });
) > frontend\vite.config.js

REM index.html
(
echo ^<!DOCTYPE html^>
echo ^<html lang="fr"^>
echo ^<head^>
echo ^<meta charset="UTF-8"^>
echo ^<meta name="viewport" content="width=device-width, initial-scale=1.0"^>
echo ^<title^>Stock Analysis^</title^>
echo ^</head^>
echo ^<body^>
echo ^<div id="root"^>^</div^>
echo ^<script type="module" src="/src/index.jsx"^>^</script^>
echo ^</body^>
echo ^</html^>
) > frontend\public\index.html

REM App.jsx
(
echo import './App.css';
echo function App() {
echo     return ^(^<div className="app"^>^<h1^>Stock Analysis^</h1^>^<p^>App running!^</p^>^</div^>^);
echo }
echo export default App;
) > frontend\src\App.jsx

REM index.jsx
(
echo import React from 'react';
echo import ReactDOM from 'react-dom/client';
echo import App from './App';
echo import './App.css';
echo ReactDOM.createRoot(document.getElementById('root')).render(
echo     ^<React.StrictMode^>^<App /^>^</React.StrictMode^>
echo );
) > frontend\src\index.jsx

REM App.css
(
echo * { margin: 0; padding: 0; box-sizing: border-box; }
echo body { font-family: system-ui, sans-serif; }
echo .app { min-height: 100vh; background: linear-gradient(135deg, #667eea, #764ba2); color: white; display: flex; flex-direction: column; align-items: center; justify-content: center; }
echo h1 { font-size: 2.5rem; }
) > frontend\src\App.css

echo Frontend files created
echo.

REM ============= NPM INSTALL =============

echo Installing backend dependencies...
cd backend
call npm install
cd ..

echo Installing frontend dependencies...
cd frontend
call npm install
cd ..

echo.

REM ============= DATABASE INIT =============

echo Initializing database...
cd backend
call npm run init-db
cd ..

echo.
echo =====================================
echo SUCCESS - Project Ready
echo =====================================
echo.
echo Start Backend:
echo   cd backend
echo   npm run dev
echo.
echo Start Frontend:
echo   cd frontend
echo   npm run dev
echo.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
echo.
pause
