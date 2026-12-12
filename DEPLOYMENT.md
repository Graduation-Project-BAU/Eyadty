# Render frontend

Use the root `render.yaml` Blueprint for this repository (`main`). It publishes the React app as a static site.

- Root directory: `eyadty-react`
- Build command: `npm ci && npm run build`
- Publish directory: `dist`
- Required public environment variable: `VITE_API_BASE_URL=https://YOUR-BACKEND.onrender.com/api`
- SPA rewrite: `/*` → `/index.html`

The backend repository contains the matching Docker service, Neon migrations, and the full guide at `Eyadty_API/DEPLOYMENT.md`:
https://github.com/Graduation-Project-BAU/Eyadty_API/blob/master/Eyadty_API/DEPLOYMENT.md

Set the frontend's HTTPS origin (without a trailing slash) in the backend's `Cors__AllowedOrigins__0`. Rebuild the frontend whenever its API URL changes. Do not put database, Gmail, JWT, or bootstrap administrator secrets in frontend variables.

Local development is unchanged: `cd eyadty-react`, `npm ci`, `npm run dev`. Without a local API override, it still uses `https://localhost:7160/api`. The local SQL Server database and its data are retained in the backend project.
