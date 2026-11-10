// Production server: serves the built app from dist/ plus the shared storage API.
// Run `npm run build` first, then `npm start`.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { handleStorage } from './storage-api.js';

const DIST = path.resolve('dist');
const PORT = Number(process.env.PORT) || 3000;
const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json',
};

http.createServer((req, res) => {
  if (handleStorage(req, res)) return;
  const urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  let file = path.join(DIST, urlPath);
  if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    file = path.join(DIST, 'index.html'); // single-page app: unknown paths load the app
  }
  res.setHeader('Content-Type', TYPES[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`Stackd running on http://localhost:${PORT}`));
