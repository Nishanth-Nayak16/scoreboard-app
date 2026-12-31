# GSB Premier League Thekkatte Kumbhashi (2026-27) — Live Scoreboard App

Dual-window React + Vite + Tailwind CSS live cricket scoreboard with real-time `BroadcastChannel` sync between the Scorer Desk and the LED Big Screen (`?view=screen`).

## Features
- **Dual-Window Sync (`BroadcastChannel` + `localStorage`)**: Open the **LED Screen** view in a second browser window/tab (or append `?view=screen` to your deployed URL) for instant live updates on an LED display.
- **Preloaded 5-Team Squads (`TVN`, `APPLE`, `TGS`, `SGS`, `KSP`)**: Includes role-based bowler filtering (`Allrounder` and `Bowler` only).
- **GSB PL Custom Tournament Rules**:
  - 5-over format (no sixes allowed), Over 3 Power Play, max 2 overs per bowler (1 over if total overs <= 3)
  - League Star Player (runs doubled up to 4; overthrows added without doubling; retire option) & Rotating Opener tracking
  - Automatic 1st-to-2nd innings side switch & target calculation
  - Automatic League Points Table updates (+2 pts per win, tie-breaker/lot override) & Playoff Brackets A/B
  - Full batting, bowling, and ball-by-ball over scorecard with undo (`Z`), strike swap (`S`), and keyboard shortcuts (`0-4`, `W`, `D`, `N`).

## Run Locally
```bash
npm install
npm run dev
```

## Build & Deploy to Vercel
```bash
npm run build
```
Push to GitHub and import into Vercel (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
