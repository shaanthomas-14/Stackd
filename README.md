# Stackd
Digital chip tracker for in person texas hold em poker games. Replace physical chips with your phone.

## Run it on your computer

Requires [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev
```

Vite prints a `Local` address (for your computer) and a `Network` address. Phones on the same Wi-Fi can open the `Network` address to join the table.

## Run the production build

```bash
npm run build
npm start
```

This serves the app on port 3000, or on `$PORT` if set. Any Node host works, such as Render or Railway: use `npm install && npm run build` as the build command and `npm start` as the start command.

## How data is stored

- **Tables, accounts and game history** are saved on the server in `data/store.json`, so every phone at the table sees the same game. Set `STACKD_DATA_DIR` to store it somewhere else. On hosts with a temporary filesystem, this data is lost when the server restarts unless you attach a persistent disk.
- **Who you are on this device** is saved in the browser's localStorage.

## Project layout

- `src/App.jsx` — the app
- `src/storage.js` — connects the app's storage calls to the server and to localStorage
- `server/storage-api.js` — the small key-value API at `/api/storage/:key`
- `server/index.js` — production server
