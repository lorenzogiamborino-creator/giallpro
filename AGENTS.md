# AGENTS.md

## Run and verify

- Start: `python3 app.py` (honors `PORT`, default 12000).
- Syntax: `node --check static/app.js && node --check static/cloud.js && python3 -m py_compile app.py`.
- Static build for GitHub Pages: `python3 scripts/build_pages.py`.

## Architecture

- `static/` is the SPA (no framework), `app.py` is the FastAPI backend.
- Supabase stores one row per user in `giallpro_state`; RLS is `auth.uid() = user_id`.
- WhatsApp uses Meta Cloud API and `SUPABASE_SERVICE_ROLE_KEY` only on the server.
- Do not expose `SUPABASE_SERVICE_ROLE_KEY`, `WHATSAPP_TOKEN`, or `WHATSAPP_APP_SECRET` to the browser.

## Conventions

- Keep the UI original and branded "giallpro by lologiambo".
- Do not commit `.env`, logs, or generated secrets.
- When changing `static/`, regenerate `docs/` for the Pages demo.
- Bump `?v=` on `styles.css`, `cloud.js` and `app.js` in `static/index.html` and
  `CACHE` in `static/sw.js` so installed PWAs receive UI changes.
