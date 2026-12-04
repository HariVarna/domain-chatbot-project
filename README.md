# GameNexus AI

A production-ready, gaming-specialist AI chatbot and embeddable Shadow DOM widget designed for standalone use or integration into any Universal Game Store website.

## Features

- **Gaming-Only AI Brain**: Powered by Google Gemini (`@google/genai`) with strict gaming-domain system instructions and polite out-of-scope rejection.
- **Multi-Provider Gaming Knowledge**:
  - **IGDB** (Twitch OAuth2, 4 req/s rate limit, token refresh)
  - **RAWG** (optional secondary database)
  - **Steam Store** (public catalog, pricing, supported OS, PC requirements)
  - **CheapShark** (public PC deals, discounts, historical lows)
  - **GamerPower** (public active free game giveaways)
- **Dual UI Modes**: Floating bottom-right/left launcher -> Mini chat window <-> Fullscreen view with conversation sidebar, without resetting chat state.
- **Real-Time SSE Streaming & Rich Cards**: Streams responses, renders Markdown, clickable game cards, screenshots, deal cards, giveaway cards, and timestamped source citations.
- **Shadow DOM Isolation**: Self-contained `gamenexus-widget.js` bundle isolates CSS and DOM from any host website.
- **Security & Reliability**: Backend-only secrets, Zod validation, IP rate limiting, 64KB payload limit, security headers, `AbortController` request cancellation, and SQLite persistence.

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Lucide React
- **Backend**: Node.js (v24+), Express, TypeScript, SQLite (`node:sqlite`), Zod, `@google/genai`
- **Testing**: Vitest, Supertest, React Testing Library

## Installation

```bash
npm install
cp .env.example .env
```

## Development Commands

```bash
# Start both backend (:4000) and frontend (:5173)
npm run dev

# Run typechecking across shared, backend, and frontend
npm run typecheck

# Run automated tests
npm run test

# Build all workspaces + embeddable widget bundle
npm run build
```

## Configuration & API Setup

See [API_SETUP_GUIDE.md](./API_SETUP_GUIDE.md) for Gemini, IGDB/Twitch, RAWG, and optional provider configuration, [EMBEDDING_GUIDE.md](./EMBEDDING_GUIDE.md) for host website integration, and [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for production hosting.
