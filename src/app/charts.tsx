"use client";
import { useState } from "react";
import { Check, Minus, Trash2, TrendingUp } from "lucide-react";
import {
  average,
  benchmark,
  candles,
  cash,
  dates,
  history,
  label,
  money,
  pct,
  positions,
  total,
  value,
  type Stock,
} from "../lib/sample";

const periods = { "1W": 5, "1M": 22, "3M": 63, "6M": 126, "1Y": 252 };
type Range = keyof typeof periods;
function Ranges({ range, set }: { range: Range; set: (r: Range) => void }) {
  return (
    <div className="ranges">
      {(Object.keys(periods) as Range[]).map((r) => (
        <button key={r} aria-pressed={range === r} onClick={() => set(r)}>
          {r}
        </button>
      ))}
    </div>
  );
}
function path(
  data: number[],
  x: (i: number) => number,
  y: (n: number) => number,
) {
  return data
    .map((v, i) =>
      Number.isFinite(v)
        ? (!i || !Number.isFinite(data[i - 1]) ? "M" : "L") +
          x(i).toFixed(2) +
          " " +
          y(v).toFixed(2)
        : "",
    )
    .join(" ");
}
export function Spark({
  seed = 0,
  down = false,
  color,
}: {
  seed?: number;
  down?: boolean;
  color?: string;
}) {
  const line = color || (down ? "#f04a5c" : "#06ad80");
  const data = Array.from(
    { length: 34 },
    (_, i) =>
      i * 0.42 +
      Math.sin(i * 0.55 + seed) * 2.85 +
      Math.sin(i * 2.3 + seed) * 2.45 +
      Math.cos(i * 1.1 + seed) * 1.83,
  );
  const d = path(
    data,
    (i) => i * 3,
    (v) => (down ? 8 + v : 25 - v),
  );
  const id = "spark" + seed + line.slice(1);
  return (
    <svg className="spark" viewBox="0 0 100 34" aria-hidden>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={line} stopOpacity=".18" />
          <stop offset="1" stopColor={line} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={d + "L99 34 H0Z"} fill={"url(#" + id + ")"} />
      <path
        d={d}
        stroke={line}
        strokeWidth="1.9"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}
export function Performance() {
  const [range, set] = useState<Range>("1Y"),
    [compare, toggle] = useState(true),
    [hover, select] = useState<number | null>(null);
  const n = periods[range],
    a = history.slice(-n),
    b = benchmark.slice(-n).map((v) => (v / benchmark.at(-n)!) * a[0]);
  const lo = Math.min(...a, ...(compare ? b : [])),
    hi = Math.max(...a, ...(compare ? b : []));
  const base = Math.floor((lo - 250) / 1000) * 1000,
    step = Math.ceil((hi + 250 - base) / 5000) * 1000;
  const x = (i: number) => (i / (n - 1)) * 700,
    y = (v: number) => 226 - ((v - base) / (5 * step)) * 220;
  const line = path(a, x, y),
    h = hover !== null && hover < n ? hover : null;
  return (
    <section className="panel performance">
      <div className="row head">
        <h2>Portfolio performance</h2>
        <Ranges
          range={range}
          set={(r) => {
            select(null);
            set(r);
          }}
        />
      </div>
      <div className="legend">
        <span>
          <i />
          My portfolio
        </span>
        <button aria-pressed={compare} onClick={() => toggle(!compare)}>
          <i />
          SPY benchmark
        </button>
      </div>
      <div
        className="plot"
        onPointerLeave={() => select(null)}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          select(
            Math.max(
              0,
              Math.min(
                n - 1,
                Math.round(((e.clientX - r.left) / r.width) * (n - 1)),
              ),
            ),
          );
        }}
      >
        <svg
          viewBox="0 0 700 232"
          preserveAspectRatio="none"
          role="img"
          aria-label={"Portfolio ends at " + money(total)}
        >
          <defs>
            <linearGradient id="blue" x2="0" y2="1">
              <stop stopColor="#4075ff" stopOpacity=".24" />
              <stop offset="1" stopColor="#4075ff" stopOpacity=".015" />
            </linearGradient>
          </defs>
          <path d={line + "L700 230H0Z"} fill="url(#blue)" />
          {compare && (
            <path
              d={path(b, x, y)}
              fill="none"
              stroke="#98a7c2"
              strokeWidth="1.8"
              strokeDasharray="5 5"
              vectorEffect="non-scaling-stroke"
            />
          )}
          <path
            d={line}
            fill="none"
            stroke="#3266fa"
            strokeWidth="2.6"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {Array.from({ length: 6 }, (_, i) => {
          const v = base + step * i;
          return (
            <div
              className="gridline"
              key={i}
              style={{ top: (y(v) / 232) * 100 + "%" }}
            >
              <span>${v / 1000}k</span>
            </div>
          );
        })}
        <div className="ticks">
          {Array.from({ length: Math.min(n, 7) }, (_, i) => {
            const j =
              252 - n + Math.round((i * (n - 1)) / (Math.min(n, 7) - 1));
            return (
              <span key={j}>
                {n >= 126 ? label(j).split(" ")[0] : label(j)}
              </span>
            );
          })}
        </div>
        <div
          className="dot"
          style={{
            left: x(h ?? n - 1) / 7 + "%",
            top: (y(a[h ?? n - 1]) / 232) * 100 + "%",
          }}
        />
        {h !== null && (
          <div
            className="tip"
            style={{
              left: x(h) / 7 + "%",
              transform: h > n / 2 ? "translateX(-103%)" : "translateX(3%)",
            }}
          >
            {label(252 - n + h)}
            <b>{money(a[h])}</b>
            {compare && "SPY " + pct((b[h] / b[0] - 1) * 100)}
          </div>
        )}
      </div>
    </section>
  );
}
export function Allocation() {
  const parts = [
    ...positions.map((s) => ({ name: s.symbol, v: value(s), color: s.color })),
    { name: "Cash", v: cash, color: "#acbad1" },
  ].sort((a, b) => b.v - a.v);
  const [active, set] = useState<number | null>(null),
    item = active === null ? null : parts[active];
  return (
    <section className="panel allocation">
      <h2>Asset allocation</h2>
      <div className="donut">
        <svg viewBox="0 0 200 200">
          {parts.map((p, i) => {
            const start =
              (parts.slice(0, i).reduce((sum, s) => sum + s.v, 0) / total) *
              360;
            return (
              <circle
                key={p.name}
                cx="100"
                cy="100"
                r="83"
                pathLength="100"
                stroke={p.color}
                fill="none"
                strokeWidth={active === i ? 31 : 25}
                strokeDasharray={(p.v / total) * 100 - 0.6 + " 100"}
                transform={"rotate(" + (start - 89) + " 100 100)"}
                onMouseEnter={() => set(i)}
                onMouseLeave={() => set(null)}
              />
            );
          })}
        </svg>
        <div>
          <strong>
            {item
              ? ((item.v / total) * 100).toFixed(1) + "%"
              : positions.length}
          </strong>
          <span>{item ? item.name : "Holdings"}</span>
        </div>
      </div>
      <div className="parts">
        {parts.map((p, i) => (
          <div
            key={p.name}
            onMouseEnter={() => set(i)}
            onMouseLeave={() => set(null)}
            title={money(p.v)}
          >
            <i style={{ background: p.color }} />
            {p.name}
            <b>{((p.v / total) * 100).toFixed(1)}%</b>
          </div>
        ))}
      </div>
    </section>
  );
}
type Point = { index: number; price: number };
export function Technical({ stock }: { stock: Stock }) {
  const [range, set] = useState<Range>("3M"),
    [sma, toggle] = useState(true),
    [tool, choose] = useState(""),
    [lines, draw] = useState<Point[][]>([]),
    [point, mark] = useState<Point | null>(null),
    [focus, inspect] = useState<Point | null>(null);
  const all = candles(stock),
    bars = all.slice(-periods[range]),
    n = bars.length,
    offset = dates.length - n;
  const avg = average(
      all.map((d) => d.c),
      20,
    ).slice(-n),
    bounds = bars
      .flatMap((d) => [d.h, d.l])
      .concat(sma ? avg.filter(Number.isFinite) : []);
  const min = Math.min(...bounds) * 0.99,
    max = Math.max(...bounds) * 1.01;
  const x = (i: number) => ((i + 0.5) * 900) / n,
    y = (p: number) => ((max - p) / (max - min)) * 310;
  const current = focus ? all[focus.index] : bars[n - 1];
  function cursor(e: React.PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      index:
        offset +
        Math.max(
          0,
          Math.min(
            n - 1,
            Math.floor(((e.clientX - rect.left) / rect.width) * n),
          ),
        ),
      price:
        max -
        ((((e.clientY - rect.top) / rect.height) * 390) / 310) * (max - min),
    };
  }
  return (
    <section className="panel technical">
      <div className="row head">
        <h2>Daily candles</h2>
        <Ranges
          range={range}
          set={(r) => {
            set(r);
            mark(null);
            inspect(null);
          }}
        />
      </div>
      <div className="tools">
        <button aria-pressed={sma} onClick={() => toggle(!sma)}>
          {sma && <Check />}SMA 20
        </button>
        {["Level", "Trendline"].map((t, i) => (
          <button
            aria-pressed={tool === t}
            key={t}
            onClick={() => {
              choose(tool === t ? "" : t);
              mark(null);
            }}
          >
            {i ? <TrendingUp /> : <Minus />}
            {t}
          </button>
        ))}
        <button
          disabled={!lines.length && !point}
          onClick={() => {
            draw([]);
            mark(null);
            choose("");
          }}
        >
          <Trash2 />
          Clear
        </button>
      </div>
      <p>
        {tool
          ? "Select " +
            (tool === "Level"
              ? "a price"
              : point
                ? "an end point"
                : "a starting point") +
            " on the chart."
          : "Drawings last until you change stock or leave this tab."}
      </p>
      <div className="quotes">
        {label(focus?.index ?? 251)} &nbsp; O {money(current.o)} &nbsp; H{" "}
        {money(current.h)} &nbsp; L {money(current.l)} &nbsp; C{" "}
        {money(current.c)} &nbsp; Vol {current.v.toFixed(1)}M
      </div>
      <svg
        className="candles"
        viewBox="0 0 980 390"
        onPointerMove={(e) => inspect(cursor(e))}
        onPointerLeave={() => inspect(null)}
        onPointerDown={(e) => {
          const p = cursor(e);
          if (!tool || p.price < min) return;
          if (tool === "Trendline" && !point) {
            mark(p);
            return;
          }
          draw([...lines, point ? [point, p] : [p]]);
          mark(null);
          choose("");
        }}
      >
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i}>
            <path d={"M0 " + 62 * i + "h900"} stroke="#e4e9f3" />
            <text x="912" y={62 * i + 6} fontSize="14">
              {money(max - (i * (max - min)) / 5)}
            </text>
          </g>
        ))}
        <svg width="900" height="390" overflow="hidden">
          {bars.map((d, i) => {
            const color = d.c >= d.o ? "#09af85" : "#ef5866",
              w = Math.min(36, 600 / n);
            return (
              <g key={i} fill={color}>
                <line
                  x1={x(i)}
                  x2={x(i)}
                  y1={y(d.h)}
                  y2={y(d.l)}
                  stroke={color}
                />
                <rect
                  x={x(i) - w / 2}
                  y={y(Math.max(d.o, d.c))}
                  width={w}
                  height={Math.max(1, Math.abs(y(d.c) - y(d.o)))}
                />
                <rect
                  x={x(i) - w / 2}
                  width={w}
                  y={383 - (d.v / stock.volume) * 42}
                  height={(d.v / stock.volume) * 42}
                  opacity=".55"
                />
              </g>
            );
          })}
          {sma && (
            <path
              d={path(avg, x, y)}
              stroke="#345efc"
              fill="none"
              strokeWidth="2"
            />
          )}
          {focus && (
            <path
              d={"M" + x(focus.index - offset) + " 0v390"}
              stroke="#94a3b8"
              strokeDasharray="5 5"
            />
          )}
          {[...lines, ...(point ? [[point, focus ?? point]] : [])].map(
            ([a, b], i) => (
              <line
                key={i}
                x1={b ? x(a.index - offset) : 0}
                y1={y(a.price)}
                x2={b ? x(b.index - offset) : 900}
                y2={y((b ?? a).price)}
                stroke="#9655d3"
                strokeWidth="2.4"
              />
            ),
          )}
        </svg>
      </svg>
      <div className="row">
        <span>{label(offset)}</span>
        <span>{label(251)}</span>
      </div>
    </section>
  );
}
