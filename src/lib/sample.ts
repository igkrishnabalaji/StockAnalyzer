// Frozen, fictional session. Future providers can return the same shapes.
export type Stock = {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  change: number;
  shares: number;
  cost: number;
  cap: number;
  revenue: number;
  earnings: number;
  eps: number;
  color: string;
  volume: number;
};
function stock(
  symbol: string,
  name: string,
  sector: string,
  price: number,
  change: number,
  shares: number,
  cost: number,
  cap: number,
  revenue: number,
  earnings: number,
  eps: number,
  color: string,
  volume: number,
): Stock {
  return {
    symbol,
    name,
    sector,
    price,
    change,
    shares,
    cost,
    cap,
    revenue,
    earnings,
    eps,
    color,
    volume,
  };
}
export const stocks = [
  stock(
    "AAPL",
    "Apple Inc.",
    "Technology",
    228.42,
    1.34,
    150,
    189.35,
    3480,
    394,
    97,
    6.41,
    "#3564fa",
    52,
  ),
  stock(
    "MSFT",
    "Microsoft Corporation",
    "Technology",
    425.28,
    0.82,
    60,
    368.25,
    3160,
    245,
    88,
    11.8,
    "#18b9ae",
    19,
  ),
  stock(
    "NVDA",
    "NVIDIA Corporation",
    "Technology",
    138.85,
    3.46,
    155,
    92.18,
    3400,
    131,
    73,
    2.98,
    "#8861ee",
    219,
  ),
  stock(
    "AMZN",
    "Amazon.com, Inc.",
    "Consumer discretionary",
    206.14,
    -0.64,
    80,
    180.7,
    2180,
    638,
    59,
    5.53,
    "#ffb443",
    36,
  ),
  stock(
    "GOOGL",
    "Alphabet Inc.",
    "Communication services",
    175.85,
    1.12,
    75,
    155.46,
    2160,
    350,
    100,
    8.04,
    "#fd7888",
    27,
  ),
  stock(
    "TSLA",
    "Tesla, Inc.",
    "Consumer discretionary",
    248.42,
    -1.28,
    0,
    0,
    798,
    97,
    7,
    2.17,
    "#df3038",
    84,
  ),
  stock(
    "META",
    "Meta Platforms, Inc.",
    "Communication services",
    582.77,
    2.07,
    0,
    0,
    1470,
    164,
    62,
    23.86,
    "#1479f5",
    13,
  ),
  stock(
    "AMD",
    "Advanced Micro Devices",
    "Technology",
    152.13,
    -0.86,
    0,
    0,
    246,
    26,
    1.64,
    1.01,
    "#283144",
    44,
  ),
  stock(
    "NFLX",
    "Netflix, Inc.",
    "Communication services",
    100.67,
    1.65,
    0,
    0,
    430,
    39,
    8.71,
    2.04,
    "#cf1c2e",
    39,
  ),
  stock(
    "JPM",
    "JPMorgan Chase & Co.",
    "Financials",
    235.52,
    0.72,
    0,
    0,
    663,
    177,
    58,
    19.75,
    "#193862",
    9,
  ),
];
export const market = [
  ["SPY", "S&P 500", 603.46, 0.84],
  ["QQQ", "Nasdaq 100", 522.91, 1.27],
  ["DIA", "Dow Jones", 446.12, -0.21],
] as const;
export const positions = stocks.filter((s) => s.shares);
export const cash = 13750;
export const bySymbol = (symbol: string) =>
  stocks.find((s) => s.symbol === symbol)!;
export const value = (s: Stock) => s.shares * s.price;
export const gain = (s: Stock) => s.shares * (s.price - s.cost);
export const prior = (s: Stock) => s.price / (1 + s.change / 100);
export const total = cash + positions.reduce((n, s) => n + value(s), 0);
export const profit = positions.reduce((n, s) => n + gain(s), 0);
export const daily = positions.reduce(
  (n, s) => n + s.shares * (s.price - prior(s)),
  0,
);
export const money = (x: number) =>
  x.toLocaleString("en-US", { style: "currency", currency: "USD" });
export const signed = (x: number) => (x >= 0 ? "+" : "") + money(x);
export const pct = (x: number) => (x >= 0 ? "+" : "") + x.toFixed(2) + "%";
export const initial = {
  watch: ["TSLA", "META", "AMD", "NFLX", "MSFT"],
  alerts: {} as Record<string, number>,
};
export type Preferences = typeof initial;
export const snapshot = "Dec 11, 2026";
export const dates = Array.from(
  { length: 400 },
  (_, i) => new Date(Date.UTC(2026, 11, 11 - i)),
)
  .filter((d) => ![0, 6].includes(d.getUTCDay()))
  .slice(0, 252)
  .reverse();
export function label(i: number) {
  return dates[i].toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
  });
}
function noise(i: number) {
  const n = Math.sin(i * 47.137 + 19) * 9721.511;
  return n - Math.floor(n) - 0.5;
}
function curve(i: number, seed: number) {
  const anchors = [
    -20, -18, -19, -15, -14, -16, -12, -14, -17, -15, -10, -9, -11, -7, -6, -8,
    -5, -6, -9, -8, -4, -3, -4, -1, -2, 0, 0,
  ];
  const j = Math.floor(i / 10);
  return (
    anchors[j] +
    ((anchors[j + 1] - anchors[j]) * (i % 10)) / 10 +
    Math.sin(i * 0.49) * 0.65 +
    Math.sin(i * 1.32) * 0.33 +
    noise(i * 2) * 1.15 +
    Math.sin(i * 0.13 + seed) * 1.6 +
    noise(i + seed) * 1.45
  );
}
export const benchmark = dates.map(
  (_, i) => 1 + (curve(i, 12) - curve(0, 12)) * 0.0058,
);
export function candles(s: Stock) {
  const seed = stocks.indexOf(s) + 1;
  const close = dates.map((_, i) =>
    i === 251
      ? s.price
      : i === 250
        ? prior(s)
        : s.price * (1 + (curve(i, seed) - curve(251, seed)) * 0.01),
  );
  return close.map((c, i) => {
    const o = (close[i - 1] ?? c) * (1 + noise(i + 33) * 0.009);
    return {
      o,
      c,
      h: Math.max(o, c) * (1.007 + noise(i + 1) * 0.009),
      l: Math.min(o, c) * (0.993 + noise(i + 2) * 0.009),
      v: s.volume * (i === 251 ? 1 : 1 + noise(i + 4)),
    };
  });
}
export const history = positions.reduce(
  (arr, s) => {
    const bars = candles(s);
    return arr.map((v, i) => v + s.shares * bars[i].c);
  },
  dates.map(() => cash),
);
export function average(a: number[], n: number) {
  return a.map((_, i) =>
    i < n - 1
      ? NaN
      : a.slice(i - n + 1, i + 1).reduce((sum, x) => sum + x, 0) / n,
  );
}
