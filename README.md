# Wedding System — interactive demo

A frontend-only recreation of a wedding invitation platform, built to be clicked through. **All data is invented** (no real people, phone numbers, emails or venues) and nothing leaves your browser.

Start on the front page and browse the six designs (filter by language, open any one to see the full card with sample details). "Use this template" opens the builder (no account needed, your work is kept in this browser); "Save & publish" replaces the demo wedding with your card, unpublished like the real app, and keeps the demo guests with their answers cleared. Then try the loop: edit the invitation → open a household's private RSVP link as a guest and answer → watch the owner dashboard update → export a CSV.

## How it works

The screens are the real product's React screens. Instead of calling a Laravel API, they call a small in-memory mock (`src/mock/server.ts`) that answers the same endpoints with the same response shapes and enforces the same validation rules (plain text only, no `<`/`>`, https links only, guests and events must belong to the household and wedding). State is kept in this browser's `localStorage` so a copied link works in a new tab; **Reset demo** clears it.

The real application is Laravel 12 + MySQL + React with cookie auth, per-wedding tenant isolation (tested on every route), rate-limited private RSVP tokens, and server-rendered share pages. This repository is only the demo.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npx playwright test   # smoke tests against the production build (needs Chrome)
npm run deploy     # Cloudflare Pages (wrangler)
```

Terms and a privacy policy are not part of this demo; it collects nothing.
