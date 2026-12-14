"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CandlestickChart,
  Check,
  ChevronDown,
  CircleHelp,
  Coins,
  LayoutDashboard,
  Menu,
  Plus,
  Search,
  Star,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import {
  bySymbol,
  cash,
  daily,
  gain,
  initial,
  market,
  money,
  pct,
  positions,
  profit,
  signed,
  snapshot,
  stocks,
  total,
  value,
  type Preferences,
  type Stock,
} from "../lib/sample";
import { Allocation, Performance, Spark, Technical } from "./charts";

const nav = [
  "Overview",
  "My Portfolio",
  "Watchlist",
  "Company Analysis",
  "Advanced Charts",
];
const icons = [
  LayoutDashboard,
  BriefcaseBusiness,
  Star,
  Building2,
  CandlestickChart,
];
function Logo({ s }: { s: Stock }) {
  const shapes: Record<string, React.ReactNode> = {
    AAPL: (
      <svg viewBox="0 0 32 32">
        <path
          fill="#101827"
          d="M22 2q-6 .5-6.5 7Q21 9 22 2M16 11C8 6 3 13 5 20q4 13 9 9 2-1 5 0 5 3 9-7-8-4-2-10-3-5-10-1"
        />
      </svg>
    ),
    MSFT: (
      <svg viewBox="0 0 28 28">
        {["#f25022", "#7fba00", "#00a4ef", "#ffb900"].map((c, i) => (
          <rect
            key={c}
            width="12"
            height="12"
            x={(i % 2) * 13 + 1}
            y={Math.floor(i / 2) * 13 + 1}
            fill={c}
          />
        ))}
      </svg>
    ),
    NVDA: (
      <svg viewBox="0 0 32 26">
        <path
          fill="#76b900"
          d="M13 1H32V25H13V22Q5 21 0 13Q5 6 13 5ZM13 8Q7 8 3 13Q8 19 13 19V16L9 13L13 10Z"
        />
        <path
          d="M13 6Q22 5 29 12Q22 19 17 16L14 13M13 21Q23 23 29 17"
          stroke="white"
          strokeWidth="2"
          fill="none"
        />
      </svg>
    ),
    TSLA: (
      <svg viewBox="0 0 30 30">
        <path
          fill="#e82127"
          d="M1 4Q15-1 29 4L28 6Q15 1 2 6ZM3 7Q9 5 13 5L15 8L17 5Q23 5 27 7L24 11Q21 8 18 9L15 28L12 9Q9 8 6 11Z"
        />
      </svg>
    ),
    META: (
      <svg viewBox="0 0 34 30">
        <path
          d="M17 14C6 -4 -2 28 8 24C14 24 22 -4 29 13C36 31 24 25 17 14Z"
          stroke="#147bf5"
          strokeWidth="3.6"
          fill="none"
        />
      </svg>
    ),
    AMZN: (
      <svg viewBox="0 0 30 30">
        <text x="7" y="21" fontSize="27" fontWeight="800">
          a
        </text>
        <path
          d="M2 22Q15 31 27 22"
          stroke="#f59e0b"
          strokeWidth="2"
          fill="none"
        />
      </svg>
    ),
    GOOGL: <b style={{ color: "#4285f4", fontSize: 22 }}>G</b>,
    NFLX: <b style={{ color: "#e50914", fontSize: 21 }}>N</b>,
  };
  return (
    <span className="logo">
      {shapes[s.symbol] ?? <b>{s.symbol.slice(0, 2)}</b>}
    </span>
  );
}
function Identity({ s }: { s: Stock }) {
  return (
    <span className="identity">
      <Logo s={s} />
      <span>
        <b>{s.symbol}</b>
        <small>{s.name}</small>
      </span>
    </span>
  );
}
function Percent({ n }: { n: number }) {
  return <span className={n < 0 ? "red" : "green"}>{pct(n)}</span>;
}
function Summary() {
  const cards = [
    {
      name: "Portfolio value",
      amount: money(total),
      note: "Including cash",
      icon: Wallet,
    },
    {
      name: "Day’s gain",
      amount: signed(daily),
      note: pct((daily / (total - daily)) * 100),
      icon: TrendingUp,
    },
    {
      name: "Total gain",
      amount: signed(profit),
      note: pct((profit / (total - profit)) * 100),
      icon: Coins,
    },
    {
      name: "Cash balance",
      amount: money(cash),
      note: ((cash / total) * 100).toFixed(2) + "% of portfolio",
      icon: BriefcaseBusiness,
    },
  ];
  return (
    <div className="summary">
      {cards.map(({ name, amount, note, icon: Icon }, i) => (
        <section key={name} className={"panel metric m" + i}>
          <div>
            <span>
              <Icon size={17} />
            </span>
            {name}
          </div>
          <strong>{amount}</strong>
          <footer>
            {i === 1 || i === 2 ? (
              <span className="badge">
                <ArrowUpRight size={14} />
                {note}
              </span>
            ) : (
              note
            )}
            {i !== 3 && (
              <Spark seed={i + 1} color={i === 0 ? "#376aff" : undefined} />
            )}
          </footer>
        </section>
      ))}
    </div>
  );
}
export default function Page() {
  const [tab, setTab] = useState(0),
    [symbol, select] = useState("AAPL"),
    [menu, setMenu] = useState(false);
  const [modal, show] = useState(""),
    [query, search] = useState(""),
    [target, edit] = useState(""),
    [alertSymbol, setAlert] = useState("");
  const [prefs, update] = useState(initial),
    [ready, enable] = useState(false),
    [error, fail] = useState(""),
    [saving, busy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const stock = bySymbol(symbol);
  function go(next: number, s?: Stock) {
    setTab(next);
    if (s) select(s.symbol);
    show("");
    setMenu(false);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    fetch("/api/preferences")
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((p) => {
        update(p);
        enable(true);
      })
      .catch(() => fail("Could not load local preferences. Reload to retry."));
    function keys(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show("Search stocks");
      }
      if (e.key === "Escape") setMenu(false);
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, []);
  useEffect(() => {
    if (modal) {
      dialog.current?.showModal();
      dialog.current?.querySelector("input")?.focus();
    } else dialog.current?.close();
    search("");
  }, [modal]);
  async function save(next: Preferences) {
    busy(true);
    fail("");
    try {
      const res = await fetch("/api/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      if (!res.ok) throw Error();
      update(await res.json());
      show("");
    } catch {
      fail("Could not save locally. Please retry.");
    } finally {
      busy(false);
    }
  }
  function toggle(sym: string) {
    const alerts = { ...prefs.alerts };
    delete alerts[sym];
    save({
      watch: prefs.watch.includes(sym)
        ? prefs.watch.filter((x) => x !== sym)
        : [...prefs.watch, sym],
      alerts,
    });
  }
  function setPrice(sym: string, price?: number) {
    const alerts = { ...prefs.alerts };
    if (price) alerts[sym] = price;
    else delete alerts[sym];
    save({ ...prefs, alerts });
  }
  function alertFor(sym: string) {
    setAlert(sym);
    edit(String(prefs.alerts[sym] ?? ""));
    show("Price alert");
  }
  const locked = !ready || saving;
  const viewAll = (next: number) => (
    <button className="link" onClick={() => go(next)}>
      View all <ArrowRight size={15} />
    </button>
  );
  const holdings = (
    <section className="panel tablepanel">
      <div className="row head">
        <h2>{tab === 0 ? "Top holdings" : "Holdings"}</h2>
        {!tab ? viewAll(1) : <small>5 positions · USD</small>}
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Asset</th>
              <th>Shares</th>
              {!!tab && <th>Avg. cost</th>}
              <th>Price</th>
              <th>Day %</th>
              <th>Market value</th>
              {!!tab && (
                <>
                  <th>Gain / loss</th>
                  <th>Return</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {positions.map((s) => (
              <tr key={s.symbol} onClick={() => go(3, s)}>
                <td>
                  <button>
                    <Identity s={s} />
                  </button>
                </td>
                <td>{s.shares}</td>
                {!!tab && <td>{money(s.cost)}</td>}
                <td>{money(s.price)}</td>
                <td>
                  <Percent n={s.change} />
                </td>
                <td>{money(value(s))}</td>
                {!!tab && (
                  <>
                    <td className={gain(s) < 0 ? "red" : "green"}>
                      {signed(gain(s))}
                    </td>
                    <td>
                      <Percent n={(s.price / s.cost - 1) * 100} />
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
  const watch = (
    <section className="panel tablepanel">
      <div className="row head">
        <h2>Watchlist</h2>
        {!tab ? (
          viewAll(2)
        ) : (
          <button className="primary" onClick={() => show("Add stock")}>
            <Plus />
            Add stock
          </button>
        )}
      </div>
      {prefs.watch.length === 0 && (
        <button className="link empty" onClick={() => show("Add stock")}>
          Add a stock to get started
        </button>
      )}
      {prefs.watch.slice(0, tab ? undefined : 5).map((sym, i) => {
        const s = bySymbol(sym);
        return (
          <div className="watchrow" key={sym}>
            <button onClick={() => go(3, s)}>
              <Identity s={s} />
              <Spark seed={i + 10} down={s.change < 0} />
              <span className="price">
                {money(s.price)}
                <Percent n={s.change} />
              </span>
            </button>
            {!!tab && (
              <>
                <button className="sub" onClick={() => alertFor(sym)}>
                  <Bell />
                  {prefs.alerts[sym] ? money(prefs.alerts[sym]) : "Set alert"}
                </button>
                <button
                  className="icon"
                  disabled={locked}
                  aria-label={"Remove " + sym}
                  onClick={() => toggle(sym)}
                >
                  <X />
                </button>
              </>
            )}
          </div>
        );
      })}
    </section>
  );
  const results = stocks.filter(
    (s) =>
      (s.name + " " + s.symbol)
        .toLowerCase()
        .includes(query.trim().toLowerCase()) &&
      (modal !== "Add stock" || !prefs.watch.includes(s.symbol)),
  );
  function pick(s: Stock) {
    if (modal === "Add stock") {
      if (!locked) toggle(s.symbol);
    } else go(tab === 4 ? 4 : 3, s);
  }
  return (
    <>
      {menu && (
        <button
          className="shade"
          aria-label="Close menu"
          onClick={() => setMenu(false)}
        />
      )}
      <aside className={menu ? "open" : ""}>
        <button className="brand" onClick={() => go(0)}>
          <span>
            <i />
            <i />
            <i />
          </span>
          StockAnalyzer
        </button>
        <nav>
          {nav.map((name, i) => {
            const Icon = icons[i];
            return (
              <button
                key={name}
                aria-current={tab === i ? "page" : undefined}
                onClick={() => go(i)}
              >
                <Icon />
                {name}
              </button>
            );
          })}
        </nav>
        <div className="market">
          <h3>Market snapshot</h3>
          {market.map(([sym, name, price, change], i) => (
            <div key={sym} className="row" title={name + " ETF"}>
              <span>
                {sym}
                <small>{money(price)}</small>
              </span>
              <Spark seed={22 + i} down={change < 0} />
              <Percent n={change} />
            </div>
          ))}
        </div>
        <button className="guide" onClick={() => show("About this demo")}>
          <CircleHelp />
          Demo guide
        </button>
      </aside>
      <main>
        <header>
          <button
            className="icon mobile"
            aria-label="Menu"
            onClick={() => setMenu(true)}
          >
            <Menu />
          </button>
          <button className="search" onClick={() => show("Search stocks")}>
            <Search />
            Search stocks or companies<kbd>Ctrl K</kbd>
          </button>
          <button className="demo" onClick={() => show("About this demo")}>
            <i />
            Sample data
          </button>
          <button
            className="icon bell"
            aria-label="Price alerts"
            onClick={() => show("Price alerts")}
          >
            <Bell />
            {Object.keys(prefs.alerts).length > 0 && <i />}
          </button>
          <span className="avatar" title="Demo portfolio">
            JD
          </span>
        </header>
        <div className="content">
          <div className="row title">
            <h1>{nav[tab]}</h1>
            <span>
              <CalendarDays />
              {snapshot}
            </span>
          </div>
          {error && (
            <p role="alert" className="red">
              {error}
            </p>
          )}
          {tab < 2 && <Summary />}
          {!tab && (
            <div className="overview">
              <Performance />
              <Allocation />
              {holdings}
              {watch}
            </div>
          )}
          {tab === 1 && (
            <>
              {holdings}
              <Performance />
            </>
          )}
          {tab === 2 && (
            <>
              {watch}
              <p className="hint">
                Targets are saved locally. The demo uses frozen prices, so no
                alerts are sent.
              </p>
            </>
          )}
          {tab >= 3 && (
            <>
              <section className="panel assetbar">
                <button onClick={() => show("Search stocks")}>
                  <Identity s={stock} />
                  <ChevronDown />
                </button>
                <strong>{money(stock.price)}</strong>
                <Percent n={stock.change} />
                <button
                  className="sub"
                  disabled={locked}
                  onClick={() => toggle(symbol)}
                >
                  <Star
                    fill={prefs.watch.includes(symbol) ? "#ffba3b" : "none"}
                  />
                  {prefs.watch.includes(symbol) ? "Watching" : "Watch"}
                </button>
                <button
                  className="primary"
                  onClick={() => go(tab === 3 ? 4 : 3)}
                >
                  {tab === 3 ? "Open chart" : "View company"}
                  <ArrowRight />
                </button>
              </section>
              {tab === 3 ? (
                <section className="panel fundamentals">
                  <h2>Company fundamentals</h2>
                  <dl>
                    {Object.entries({
                      Industry: stock.sector,
                      Exchange: symbol === "JPM" ? "NYSE" : "Nasdaq",
                      "Market cap":
                        stock.cap >= 1000
                          ? "$" + (stock.cap / 1000).toFixed(2) + "T"
                          : "$" + stock.cap + "B",
                      Revenue: "$" + stock.revenue + "B",
                      "Net income": "$" + stock.earnings + "B",
                      "Profit margin":
                        ((stock.earnings / stock.revenue) * 100).toFixed(2) +
                        "%",
                      "Diluted EPS": money(stock.eps),
                      "P/E ratio": (stock.price / stock.eps).toFixed(2) + "×",
                      "Daily volume": stock.volume + "M",
                    }).map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <p>Illustrative annual figures · USD</p>
                </section>
              ) : (
                <Technical key={symbol} stock={stock} />
              )}
            </>
          )}
        </div>
      </main>
      <dialog
        ref={dialog}
        onCancel={() => show("")}
        onClick={(e) => {
          if (e.target === dialog.current) show("");
        }}
        aria-label={modal}
      >
        <div className="dialogbody">
          <div className="row">
            <h2>{modal}</h2>
            <button
              aria-label="Close"
              className="icon"
              onClick={() => show("")}
            >
              <X />
            </button>
          </div>
          {error && <p className="red">{error}</p>}
          {["Search stocks", "Add stock"].includes(modal) && (
            <>
              <input
                placeholder="Search by name or ticker"
                aria-label="Ticker"
                value={query}
                onChange={(e) => search(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && results[0]) pick(results[0]);
                }}
              />
              {!results.length && <p>No matching demo stocks available.</p>}
              {results.map((s) => (
                <button
                  className="result row"
                  key={s.symbol}
                  onClick={() => pick(s)}
                >
                  <Identity s={s} />
                  {modal === "Add stock" ? <Plus /> : money(s.price)}
                </button>
              ))}
            </>
          )}
          {modal === "Price alert" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setPrice(alertSymbol, Number(target));
              }}
            >
              <label>
                {alertSymbol} target price (USD)
                <input
                  type="number"
                  min=".01"
                  step=".01"
                  required
                  value={target}
                  onChange={(e) => edit(e.target.value)}
                />
              </label>
              <p>Saved for review only. Prices are frozen.</p>
              <div className="row">
                <button disabled={locked} className="primary">
                  <Check />
                  Save target
                </button>
                {prefs.alerts[alertSymbol] && (
                  <button
                    type="button"
                    className="sub"
                    disabled={locked}
                    onClick={() => setPrice(alertSymbol)}
                  >
                    Remove
                  </button>
                )}
              </div>
            </form>
          )}
          {modal === "Price alerts" && (
            <>
              <p>
                {Object.keys(prefs.alerts).length
                  ? "Saved targets · No live notifications in demo mode."
                  : "No targets yet. Set a price target from your watchlist."}
              </p>
              {Object.entries(prefs.alerts).map(([s, v]) => (
                <button
                  className="result row"
                  key={s}
                  onClick={() => alertFor(s)}
                >
                  {s}
                  <b>{money(v)}</b>
                </button>
              ))}
              <button className="primary" onClick={() => go(2)}>
                Open watchlist
                <ArrowRight />
              </button>
            </>
          )}
          {modal === "About this demo" && (
            <>
              <p>
                Explore ten companies with fictional prices and financials. Use
                Ctrl K to find a company, or select a holding to inspect it.
              </p>
              <p>
                The performance chart applies today’s sample positions to
                historical mock prices. SPY starts at the same dollar value for
                comparison.
              </p>
              <p>
                Watchlist changes and targets stay on this computer. Holdings
                are read-only. No market feeds or notifications are active.
              </p>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
