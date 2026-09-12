# EIS Timer

A React + Vite + TypeScript timer app (countdown + stopwatch modes).

## Setup
- Runs via `docker-compose.base44.yml` — Node 22 slim image, source bind-mounted, deps installed on startup.
- Dev server: Vite on port 3000, host 0.0.0.0.
- No backend, no database, no external credentials needed.

## Verify
- `docker compose -f docker-compose.base44.yml up -d --build`
- Curl `http://localhost:3000` — should return the Vite HTML shell.
- Preview shows the timer UI with countdown/stopwatch tabs, start/pause/reset controls.
