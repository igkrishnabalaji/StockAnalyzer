# StockAnalyzer · Phase 1

A single-user demo for reviewing five dashboard views. All quotes, charts, ETF snapshots and company figures are fictional. No API keys or paid services are used.

## Start on this Windows computer

From the project folder in PowerShell, run `.\local.cmd run dev` and open http://127.0.0.1:3000. Stop the server with Ctrl+C. The launcher uses the project-local Node 24 runtime in .runtime when present and otherwise uses your system npm. No global changes are required.

For a fresh checkout with Node 24 and npm installed, run `npm ci` followed by `npm run dev`. On Windows x64 with an older Node version you can first run `npm.cmd install --prefix .runtime --no-audit --no-fund node-win-x64@24 npm@11`, then `.\local.cmd ci`. The .runtime folder is excluded from version control.

## Review the demo

- Hover over the performance chart and change time ranges. Click the SPY legend to hide or show the benchmark. Both lines start with the same dollar value. The portfolio uses five constant share quantities and a fixed cash balance. The timeline uses synthetic weekdays and ignores exchange holidays.
- Open My Portfolio to inspect the sample holdings and unrealized gains. Transactions and imports are outside this phase.
- Use Ctrl+K to find a company. Open a chart from its profile. Select Level and click once, or Trendline and click twice. Leaving the chart or switching symbols clears drawings.
- Add stocks in Watchlist and set a target. Refresh to verify it persists. The bell lists targets. Prices are frozen and no notifications are delivered.

## Implementation

The Next.js app uses TypeScript, React, Tailwind CSS, locally bundled Inter fonts, Lucide icons, SVG charts and Node's built-in SQLite. The original MVP architecture describes later phases. This preview uses no third-party market or chart services.

- `src/lib/sample.ts` contains fixtures, prices and portfolio calculations.
- `src/app/page.tsx` and `src/app/charts.tsx` render the views and chart controls.
- `src/app/api/preferences/route.ts` reads and writes local settings in `data/stockanalyzer.db`. All browser tabs share one local profile. Keep this unauthenticated preview on loopback.
- Future provider adapters should replace the fixtures through server routes. Keep credentials out of browser code and Git.

## Verify

Run `.\local.cmd test`, `.\local.cmd run typecheck` and `.\local.cmd run build`. For a production preview, stop the development server and run `.\local.cmd start` after building.
