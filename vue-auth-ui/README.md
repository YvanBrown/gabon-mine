# ODG Auth UI (Vue 3 + Tailwind)

Production-oriented login UI with strict information separation:

- User-facing by default (status, email, login/logout).
- Technical details hidden in collapsible panel.
- No token exposed in DOM.

## Run

```bash
npm install
npm run dev
```

## Security notes

- Tokens are kept in `sessionStorage` (not rendered in UI).
- Debug panel is collapsed by default.
- API requests should target `/backend` in production and use Vercel server env vars (`BACKEND_API_BASE_URL`, `BACKEND_API_TOKEN`) in proxy functions.
