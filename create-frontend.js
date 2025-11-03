const fs = require('fs');
const { execSync } = require('child_process');

console.log('Creating minimal frontend...\n');

// Create directories
const dirs = [
  'frontend/src',
  'frontend/public'
];

dirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Create package.json
fs.writeFileSync('frontend/package.json', JSON.stringify({
  "name": "stock-analysis-frontend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.0",
    "vite": "^5.0.0"
  }
}, null, 2));

// Create vite.config.js
fs.writeFileSync('frontend/vite.config.js', `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()]
})`);

// Create index.html
fs.writeFileSync('frontend/index.html', `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Stock Analysis</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>`);

// Create src/main.jsx
fs.writeFileSync('frontend/src/main.jsx', `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)`);

// Create src/App.jsx
fs.writeFileSync('frontend/src/App.jsx', `export default function App() {
  return (
    <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', minHeight: '100vh', color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <h1>📊 Stock Analysis</h1>
      <p>Application démarrée !</p>
    </div>
  )
}`);

// Create src/index.css
fs.writeFileSync('frontend/src/index.css', `* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
}`);

// Create .gitignore
fs.writeFileSync('frontend/.gitignore', `node_modules
.env
dist
.DS_Store`);

console.log('✅ Frontend structure created\n');

console.log('📦 Installing dependencies...');
execSync('cd frontend && npm install', { stdio: 'inherit' });

console.log('\n✅ Done!\n');
console.log('Start frontend with: cd frontend && npm run dev');
