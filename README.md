# BHARAT POLITICS — Single-Player Indian Political Simulation Game

**Build Your Party. Win Elections. Rule India.**

A single-player grand-strategy political simulator built with **React, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide React, Leaflet + OpenStreetMap, Recharts, and Supabase**.

> **Simulation Disclaimer:** State/UT names and Lok Sabha (543) / Vidhan Sabha seat counts reflect verified Indian electoral structures, while all parties, candidates, map polygons, budgets, and election results are fictional and simulated for gameplay.

## Features Implemented

- **Landing & Auth**: Start Screen (`New Game`, `Continue Game`, `Load Saved Game`, `Game Settings`, `About`) plus Supabase Authentication (with seamless offline/local fallback).
- **Leader & Party Creation**: Choose character name, starting State/UT, political background, difficulty (`Easy`, `Normal`, `Hard`), party name, abbreviation, custom SVG emblem, flag pattern, colors, ideology, and manifesto priorities.
- **Interactive India Political Map**: All 28 States and 8 Union Territories rendered with Leaflet, party/popularity heatmap modes, constituency explorer, development stats, and party office expansion.
- **State Assembly (MLA) & Lok Sabha (MP) Elections**: Constituency-wise data-driven simulation across all 543 Lok Sabha seats and state assemblies, candidate recruitment, campaign rallies/meetings, budget allocation, majority & hung-assembly coalition negotiations.
- **Chief Minister & Prime Minister Dashboards**: Manage state & central ministries, appoint ministers from party members, enact state & national policies, execute infrastructure/welfare projects, manage revenue/debt, and advance monthly turns.
- **AI Opposition Parties, News & Events**: 6 dynamic AI parties, monthly turn simulation, Bharat Political Dispatch news portal, interactive political events with consequences, and Recharts analytics.

## Local Development

```bash
npm install
npm run dev
```

## Testing & Production Build

```bash
npm test
npm run build
```

## Supabase Setup

1. Create a Supabase project.
2. Copy `.env.example` to `.env` and fill `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Run `supabase/migrations/001_initial_schema.sql` in the Supabase SQL Editor (creates tables and Row Level Security policies).
4. Optional: Deploy `supabase/functions/validate-election/index.ts` via `supabase functions deploy validate-election`.

## Vercel Deployment

`vercel.json` is preconfigured for SPA routing (`dist/` output from `npm run build`). Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Project Environment Variables.
