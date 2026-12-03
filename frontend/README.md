# ArkLedger Frontend (Round 1 Static Mockup)

Static React + Vite + Tailwind CSS mockup for the Aethermind 2026 Round 1 submission. It has no backend, API calls or AI/ML code. All values are hard-coded demo data, and game progress resets on refresh.

| Zone | File | What it shows |
| :--- | :--- | :--- |
| Trial Arena (game) | `src/TrialArena.jsx` | Mission map, HUD (XP, Sanity, ArkCredits), CC-02 Signal Mimic encounters, Reclamation Replay, CC-01 Month-End Warden |
| My Finance | `src/App.jsx` | SMS-paste parser preview, hidden-fee and cash-crunch readout |
| Partner Dashboard | `src/App.jsx` | Cohort aggregates with small-cell suppression |

## Run

Requires Node.js 20.19+ or 22.12+.

```bash
npm ci
npm run dev      # http://localhost:5173
npm run lint
npm run build    # outputs to dist/
```

## Deploy (Vercel)

Root Directory `frontend`, Framework Preset Vite, Build Command `npm run build`, Output Directory `dist`, Node.js 22.x, no environment variables. `vercel.json` rewrites all paths to `index.html`.

See the [root README](../README.md) for the project overview and the AI and third-party tools disclosure.
