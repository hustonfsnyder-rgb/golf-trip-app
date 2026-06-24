# Timmy's Golf Getaway — Offline PWA

Fully client-side Next.js 14 PWA for tracking Timmy's Golf Getaway.

## Features implemented
- Preloaded exact 6 rounds (July 16-18 2026, courses + tee times)
- Players (persist across years)
- Per-round teams of exactly 4
- Team front 9 + back 9 entry
- Per-hole CTP with $5 payouts + unclaimed to winning team
- Live individual + team leaderboards
- Strokes primary sort (lowest first)
- Money: Placement payouts + $10 per person per round win + CTP + unclaimed shares
- Manual override for round winners (ties / hardest hole rule)
- Export / Import JSON (multi-year support)
- Auto save to localStorage
- Mobile-first + installable PWA

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

Install as PWA from browser prompt or "Install" button.

## Notes
- No backend. Everything stays on your device.
- White tees noted throughout.
- For production icons replace files in public/icons.
- Backup regularly via Export JSON.

Built following the approved plan.
