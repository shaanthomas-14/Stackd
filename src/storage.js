// Browser stand-in for the `window.storage` API the app was written against.
//   shared = false -> kept in this device's localStorage (identity, guest history)
//   shared = true  -> kept on the Stackd server so every phone at the table sees it
// Each call resolves to { key, value } or null, like the original API.

const LOCAL_PREFIX = 'stackd:';

async function remote(method, key, value) {
  const res = await fetch('/api/storage/' + encodeURIComponent(key), {
    method,
    headers: value !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: value !== undefined ? JSON.stringify({ value }) : undefined,
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Storage request failed: ' + res.status);
  return res.json();
}

window.storage = {
  async get(key, shared = false) {
    if (shared) return remote('GET', key);
    const value = localStorage.getItem(LOCAL_PREFIX + key);
    return value === null ? null : { key, value };
  },
  async set(key, value, shared = false) {
    if (shared) return remote('PUT', key, value);
    localStorage.setItem(LOCAL_PREFIX + key, value);
    return { key, value };
  },
  async delete(key, shared = false) {
    if (shared) return remote('DELETE', key);
    localStorage.removeItem(LOCAL_PREFIX + key);
    return { key, deleted: true };
  },
};
