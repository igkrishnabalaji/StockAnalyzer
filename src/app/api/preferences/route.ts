import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { initial, stocks, type Preferences } from "../../../lib/sample.ts";
export const dynamic = "force-dynamic";
function preferences(update?: Preferences) {
  mkdirSync("data", { recursive: true });
  const db = new DatabaseSync("data/stockanalyzer.db");
  try {
    db.exec(
      "CREATE TABLE IF NOT EXISTS preferences (id INTEGER PRIMARY KEY, content TEXT NOT NULL)",
    );
    if (update)
      db.prepare("INSERT OR REPLACE INTO preferences VALUES (1,?)").run(
        JSON.stringify(update),
      );
    const row = db.prepare("SELECT content FROM preferences WHERE id=1").get();
    return Response.json(row ? JSON.parse(String(row.content)) : initial);
  } finally {
    db.close();
  }
}
export function GET() {
  return preferences();
}
export async function PUT(req: Request) {
  if (req.headers.get("content-type") !== "application/json")
    return new Response(null, { status: 415 });
  const data = await req.json().catch(() => null);
  const known = (symbol: string) => stocks.some((s) => s.symbol === symbol);
  if (
    !Array.isArray(data?.watch) ||
    !data.watch.every(known) ||
    new Set(data.watch).size !== data.watch.length ||
    !data.alerts ||
    typeof data.alerts !== "object" ||
    Array.isArray(data.alerts) ||
    !Object.entries(data.alerts).every(
      ([k, v]) =>
        data.watch.includes(k) &&
        typeof v === "number" &&
        Number.isFinite(v) &&
        v > 0,
    )
  )
    return new Response(null, { status: 400 });
  return preferences({ watch: data.watch, alerts: data.alerts });
}
