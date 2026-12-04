# GameNexus AI — Phase 01

A standalone and embeddable gaming-focused AI chatbot built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, Node.js, Express, SQLite, and Zod.

## Architecture

- **`shared/`**: Shared TypeScript interfaces and Zod request/response schemas (`@gamenexus/shared`).
- **`backend/`**: Express + TypeScript API server with SQLite (`node:sqlite`) persistence and a domain-focused `MockAiService`.
- **`frontend/`**: React + Vite + Tailwind CSS + Framer Motion UI supporting:
  - **Standalone mode** (`src/main.tsx` -> `src/App.tsx`)
  - **Embeddable Shadow DOM widget mode** (`src/widget/embed.tsx` -> `dist-widget/gamenexus-widget.js`)

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` if you want to customize ports or delays:

```bash
cp .env.example .env
```

### 3. Run in development

Starts both the backend (`http://localhost:4000`) and frontend (`http://localhost:5173`):

```bash
npm run dev
```

### 4. Run tests & typecheck

```bash
npm run typecheck
npm run test
```

### 5. Production build

Builds `shared`, `backend`, `frontend` (standalone), and `frontend` (embeddable Shadow DOM widget):

```bash
npm run build
```

## Embedding Into a Host Website

After running `npm run build:widget`, include `frontend/dist-widget/gamenexus-widget.js` on any host page:

```html
<script
  src="/gamenexus-widget.js"
  data-auto-init="true"
  data-api-url="http://localhost:4000/api"
  data-position="bottom-right"
></script>
```

Or initialize programmatically via `window.GameNexusAI.init({ apiBaseUrl: '...' })`. Styles and DOM are isolated inside an open ShadowRoot.
