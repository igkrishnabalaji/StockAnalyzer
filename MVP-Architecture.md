# StockAnalyzer MVP

Build for one person running the app on their own computer. Use USD, long US equity positions and manually recorded transactions. No paid API, trial, hosted database, messaging service or live brokerage connection is required. Recheck redistribution rights before sharing a hosted version.

## Architecture

```mermaid
flowchart TD
    subgraph Local["User's computer"]
        UI["React dashboard · five tabs"] -->|localhost| API["Next.js route handlers"]
        API --> Ledger["Holdings and P&L"]
        API --> Research["Company metrics and indicators"]
        API --> Alerts["Watchlist and alert checks"]
        Ledger --> DB[("SQLite")]
        Alerts --> DB
        Ledger --> Data["Shared data service · cache and request limits"]
        Research --> Data
        Alerts --> Data
        Data --> DB
    end
    Data --> SEC["SEC EDGAR · filings and facts"]
    Data --> Finnhub["Finnhub Free · company profile"]
    Data --> Alpaca["Alpaca Basic · IEX prices and bars"]
```

Use Next.js with TypeScript and the Node.js runtime for the UI and local API. Use Tailwind CSS for layout, Recharts for allocation and performance, and TradingView Lightweight Charts for candlesticks. Use SQLite with better-sqlite3 and Vitest for calculation tests. Bind the server to localhost. Keep keys in a git-ignored .env.local file, server-side only. Exclude the portfolio database from Git.

## Five tabs

| Tab | First usable version | Data |
| --- | --- | --- |
| Overview | Holdings value, cash, daily P&L, allocation and SPY, QQQ, DIA market cards labeled as ETFs | Ledger and cached prices |
| My Portfolio | Record buys, sells, fees, deposits, withdrawals, dividends and splits. Show cost basis, unrealized and realized P&L and value history | SQLite ledger and daily bars |
| Watchlist | Add and remove symbols, set above/below thresholds and show in-app alerts | Shared prices and saved rules |
| Company Analysis | Name, ticker, exchange, industry, website, market cap, revenue, net income, diluted EPS, assets, liabilities and filing links | Finnhub and SEC |
| Advanced Charts | Daily candles, volume, SMA 20/50, RSI 14, horizontal levels and two-point trendlines | Alpaca bars, local calculations and saved drawings |

## Free data integrations

| Source | Request | Operating rule |
| --- | --- | --- |
| [Finnhub Company Profile 2](https://finnhub.io/docs/api/company-profile2) | GET /api/v1/stock/profile2?symbol=AAPL | Use a free key. Cache the profile for 24 hours. Show the retrieval date next to market cap. The [free plan](https://www.finnhub.io/pricing) is for personal use and allows 60 calls/minute. |
| [SEC ticker map](https://www.sec.gov/files/company_tickers_exchange.json) | Map ticker and exchange to a zero-padded 10-digit CIK, the SEC company identifier | Refresh weekly. Handle missing mappings explicitly. |
| [SEC EDGAR](https://www.sec.gov/search-filings/edgar-application-programming-interfaces) | [Apple filings](https://data.sec.gov/submissions/CIK0000320193.json) and [Apple financial facts](https://data.sec.gov/api/xbrl/companyfacts/CIK0000320193.json) | No key. Fetch server-side with an identifying User-Agent and contact email. Cache daily and throttle to two requests/second, below the [SEC limit](https://www.sec.gov/search-filings/edgar-search-assistance/accessing-edgar-data). |
| [Alpaca Basic](https://docs.alpaca.markets/us/docs/about-market-data-api) | GET /v2/stocks/trades/latest?symbols=AAPL,MSFT&feed=iex and [historical bars](https://docs.alpaca.markets/us/reference/stockbars) | Use [paper-only credentials](https://docs.alpaca.markets/us/docs/paper-trading). Set feed=iex explicitly. Fetch daily bars once per session and refresh after close. |

### Data quality and cost controls

- Combine holdings, market cards and watchlist symbols into one batched price request every 60 seconds during regular market hours while the dashboard is open. Deduplicate requests across tabs. Show the last trade time and an IEX badge. IEX prices and volume represent one exchange. A threshold crossing between checks can be missed.
- Trigger an alert once on a fresh crossing and rearm when the price returns to the other side. Ignore stale, duplicate and out-of-order trades. Save the previous state across reloads. No background alerts when the app is closed.
- On a rate limit, back off and show the last successful value with a stale badge. On a permissions error, mark the feature unavailable. Never upgrade or switch to a billable endpoint.
- Start with annual 10-K figures. Match fiscal period, units, filing date and reporting scope. Use annual flows for revenue and earnings and year-end balances for assets and liabilities. Show unavailable fields as N/A. Validate market cap units against a known example before formatting.
- Store transactions as the source of truth. Use decimal arithmetic for money and fractional shares, FIFO for realized P&L and explicit fees. Show deposits separately from gains. Use raw historical prices with dated split entries for portfolio replay and split-adjusted bars for charts.
- Store drawing endpoints as timestamps and prices per symbol and timeframe. Implement trendlines with [chart primitives](https://tradingview.github.io/lightweight-charts/docs/plugins/intro) and include the [required attribution and link](https://github.com/tradingview/lightweight-charts#license).

## Build order and acceptance checks

1. Start with one ticker. Search AAPL, display the dated profile and annual financials, then plot daily candles. Test the missing-data and rate-limit states with local fixtures.
2. Add transactions and the holdings table. Buying 10 shares at $100 and selling 4 at $120 leaves 6 shares with $600 basis and $80 realized gain before fees. At $110 the unrealized gain is $60.
3. Build Overview from the same ledger and price cache. Verify that a deposit changes value without creating profit.
4. Add watchlist rules. For a $100 upward crossing, the sequence 99, 101, 102, 99, 101 should produce two alerts.
5. Add indicators and drawings. Confirm drawings remain anchored after zooming and reopening the app.
