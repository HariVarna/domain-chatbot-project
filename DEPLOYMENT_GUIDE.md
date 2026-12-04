# Deployment Guide

## 1. Build All Artifacts

```bash
npm install
npm run build
```

This produces:
- `shared/dist/` — Compiled shared types & schemas
- `backend/dist/` — Compiled Node.js/Express server
- `frontend/dist/` — Standalone web app
- `frontend/dist-widget/gamenexus-widget.js` — Self-contained Shadow DOM embed bundle

## 2. Backend Deployment

1. Provision a Node.js 22+ or 24+ runtime with persistent disk storage for SQLite (`SQLITE_DB_PATH`, e.g., `/var/data/gamenexus.db`).
2. Configure environment variables securely in your hosting provider (never commit `.env`):
   - `NODE_ENV=production`
   - `PORT=4000`
   - `CORS_ORIGIN=https://your-storefront.com`
   - `SQLITE_DB_PATH=/var/data/gamenexus.db`
   - `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-2.5-flash`
   - `IGDB_CLIENT_ID`, `IGDB_CLIENT_SECRET`, `ENABLE_IGDB=true`
   - `ENABLE_STEAM=true`, `ENABLE_CHEAPSHARK=true`, `ENABLE_GAMERPOWER=true`
3. Start the server:
   ```bash
   npm run start
   ```
4. Verify `GET /api/health` returns `200 OK`.

## 3. Frontend & Widget Deployment

- **Standalone App**: Deploy `frontend/dist/` to any static host or CDN (Cloudflare Pages, Netlify, Vercel, Nginx). Set `VITE_API_BASE_URL` at build time if hosting on a separate domain.
- **Embeddable Widget**: Serve `frontend/dist-widget/gamenexus-widget.js` with `Cache-Control: public, max-age=3600` and HTTPS enabled.

## 4. Production Checklist

- [ ] `CORS_ORIGIN` restricted to exact storefront origins (no `*` in production).
- [ ] HTTPS enabled for both frontend/widget CDN and backend API.
- [ ] Persistent volume mounted for `SQLITE_DB_PATH`.
- [ ] `GEMINI_API_KEY` and `IGDB_CLIENT_SECRET` stored in secret manager.
- [ ] `GET /api/health` monitored by uptime checks.
