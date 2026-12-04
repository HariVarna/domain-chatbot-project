# API Setup Guide

GameNexus AI keeps all API keys strictly on the backend. Never expose `GEMINI_API_KEY`, `IGDB_CLIENT_SECRET`, or `RAWG_API_KEY` in frontend code.

## 1. Google Gemini AI (Required for AI Chat)

1. Visit Google AI Studio and create an API key.
2. Set in `.env`:
   ```env
   GEMINI_API_KEY=your_gemini_api_key
   GEMINI_MODEL=gemini-2.5-flash
   ```
3. If `GEMINI_API_KEY` is omitted, the backend degrades gracefully and returns verified provider lookups with a setup notice.

## 2. IGDB via Twitch OAuth2 (Primary Game Database)

1. Register an application in the Twitch Developer Console (`https://dev.twitch.tv/console`).
2. Copy your **Client ID** and generate a **Client Secret**.
3. Set in `.env`:
   ```env
   IGDB_CLIENT_ID=your_twitch_client_id
   IGDB_CLIENT_SECRET=your_twitch_client_secret
   ENABLE_IGDB=true
   ```
4. The backend acquires and refreshes OAuth2 tokens automatically and enforces IGDB's 4 requests/second limit.
5. **Licensing Note**: IGDB is free for non-commercial use; commercial storefronts must comply with IGDB/Twitch commercial licensing terms.

## 3. RAWG API (Optional Secondary Database)

1. Obtain an API key from `https://rawg.io/apidocs`.
2. Set in `.env`:
   ```env
   RAWG_API_KEY=your_rawg_api_key
   ENABLE_RAWG=true
   ```
3. **Licensing Note**: RAWG's free tier is for non-commercial/personal projects; commercial usage requires a paid RAWG commercial license.

## 4. Keyless Public Providers (Enabled by Default)

These providers require **no API key** and are enabled by default:
- `ENABLE_STEAM=true` — Steam Store search & app details.
- `ENABLE_CHEAPSHARK=true` — PC game deals & price comparisons.
- `ENABLE_GAMERPOWER=true` — Active free game giveaways.
