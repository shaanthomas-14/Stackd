// Tiny key-value store behind /api/storage/:key, saved to data/store.json.
// Used by both the dev server (vite.config.js) and the production server (server/index.js).
import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = process.env.STACKD_DATA_DIR || path.resolve('data');
const FILE = path.join(DATA_DIR, 'store.json');
const MAX_BODY = 1024 * 1024;

let store = {};
try { store = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { /* first run */ }

let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(FILE + '.tmp', JSON.stringify(store));
    fs.renameSync(FILE + '.tmp', FILE);
  }, 200);
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

// Returns true if it handled the request.
export function handleStorage(req, res) {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith('/api/storage/')) return false;
  const key = decodeURIComponent(url.pathname.slice('/api/storage/'.length));
  const allowed = /^(table|account|game_history):[\w.-]{1,100}$/.test(key);
  if (!allowed) { send(res, 400, { error: 'bad key' }); return true; }

  if (req.method === 'GET') {
    if (!(key in store)) send(res, 404, { error: 'not found' });
    else send(res, 200, { key, value: store[key] });
  } else if (req.method === 'DELETE') {
    delete store[key]; save();
    send(res, 200, { key, deleted: true });
  } else if (req.method === 'PUT') {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > MAX_BODY) { send(res, 413, { error: 'too large' }); req.destroy(); }
    });
    req.on('end', () => {
      try {
        const { value } = JSON.parse(body);
        if (typeof value !== 'string') throw new Error();
        store[key] = value; save();
        send(res, 200, { key, value });
      } catch { send(res, 400, { error: 'bad body' }); }
    });
  } else {
    send(res, 405, { error: 'method not allowed' });
  }
  return true;
}
