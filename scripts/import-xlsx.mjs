/**
 * Usage: node scripts/import-xlsx.mjs path/to/Travel_Basic_Data_Sheet.xlsx
 * Writes src/data/travel-catalog.json
 *
 * Format A — one row per place (flexible headers):
 *   destination, category, name, duration_hours, notes, area, cost_band, best_time
 *
 * Format B — Travel_Data style (one row per destination, wide columns):
 *   Destination, Tourist_Spots, Food_Availability, Transport_Options, Stay_Types, Interest_Tags, …
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import xlsx from "xlsx";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const outFile = path.join(root, "src", "data", "travel-catalog.json");

const input = process.argv[2] || path.join(root, "data", "source.xlsx");

function norm(s) {
  return String(s ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
}

function pick(row, keys) {
  const lower = {};
  for (const k of Object.keys(row)) {
    lower[norm(k)] = row[k];
  }
  for (const key of keys) {
    const v = lower[norm(key)];
    if (v !== undefined && v !== null && String(v).trim() !== "") return v;
  }
  return "";
}

function mapCategory(raw) {
  const c = norm(raw);
  const allowed = new Set(["sight", "food", "transport", "stay", "activity", "tip"]);
  if (allowed.has(c)) return c;
  if (c.includes("food") || c.includes("eat") || c.includes("restaurant")) return "food";
  if (c.includes("hotel") || c.includes("stay")) return "stay";
  if (c.includes("transport") || c.includes("train") || c.includes("cab")) return "transport";
  if (c.includes("tip") || c.includes("note")) return "tip";
  if (c.includes("activity") || c.includes("tour")) return "activity";
  return "sight";
}

function mapCost(raw) {
  const c = norm(raw);
  if (["free", "low", "mid", "high"].includes(c)) return c;
  return undefined;
}

function splitList(s) {
  return String(s ?? "")
    .split(/[,;/|]\s*|\n+/)
    .map((x) => x.trim())
    .filter(Boolean);
}

function buildFlatEntry(row) {
  const destination = String(
    pick(row, ["destination", "city", "place", "region"]) || "",
  ).trim();
  const name = String(pick(row, ["name", "title", "place_name", "attraction"]) || "").trim();
  if (!destination || !name) return null;

  const category = mapCategory(pick(row, ["category", "type", "kind"]));
  const durationRaw = pick(row, ["duration_hours", "hours", "duration", "time_hours"]);
  const duration_hours =
    durationRaw === "" || durationRaw === undefined
      ? undefined
      : Number(durationRaw);
  const notes = String(pick(row, ["notes", "description", "detail", "remarks"]) || "") || undefined;
  const area = String(pick(row, ["area", "locality", "zone", "neighborhood"]) || "") || undefined;
  const cost_band = mapCost(pick(row, ["cost_band", "cost", "budget"]));
  const best_time =
    String(pick(row, ["best_time", "time", "slot"]) || "") || undefined;
  const maps_url =
    String(pick(row, ["maps_url", "map_url", "google_maps", "google_maps_url"]) || "").trim() ||
    undefined;

  return {
    destination,
    category,
    name,
    ...(Number.isFinite(duration_hours) ? { duration_hours } : {}),
    ...(notes ? { notes } : {}),
    ...(area ? { area } : {}),
    ...(cost_band ? { cost_band } : {}),
    ...(best_time ? { best_time } : {}),
    ...(maps_url ? { maps_url } : {}),
  };
}

/** One wide row → many catalog entries (your Travel_Basic_Data_Sheet layout). */
function entriesFromBasicsRow(row) {
  const dest = String(pick(row, ["destination", "city"]) || "").trim();
  if (!dest) return [];

  const state = String(pick(row, ["state"]) || "").trim();
  const budget = pick(row, ["budget_level", "budget"]);
  const cost_band = mapCost(budget);

  const out = [];

  for (const spot of splitList(pick(row, ["tourist_spots", "tourist spots"]))) {
    out.push({
      destination: dest,
      category: "sight",
      name: spot,
      ...(state ? { notes: `State: ${state}`, area: state } : {}),
      ...(cost_band ? { cost_band } : {}),
    });
  }

  const food = pick(row, ["food_availability", "food availability"]);
  if (food) {
    out.push({
      destination: dest,
      category: "food",
      name: "Food & dining (sheet)",
      notes: String(food),
      ...(cost_band ? { cost_band } : {}),
    });
  }

  const transport = pick(row, ["transport_options", "transport options"]);
  if (transport) {
    out.push({
      destination: dest,
      category: "transport",
      name: "Transport (sheet)",
      notes: String(transport),
    });
  }

  const stay = pick(row, ["stay_types", "stay types"]);
  if (stay) {
    out.push({
      destination: dest,
      category: "stay",
      name: "Where to stay (sheet)",
      notes: String(stay),
    });
  }

  const interests = pick(row, ["interest_tags", "interest tags"]);
  if (interests) {
    out.push({
      destination: dest,
      category: "activity",
      name: "Interests (sheet)",
      notes: String(interests),
    });
  }

  const tipParts = [
    pick(row, ["best_travel_months", "best travel months"]),
    pick(row, ["climate_type", "climate type"]),
    pick(row, ["season_category", "season category"]),
    pick(row, ["budget_level", "budget level"]),
    pick(row, ["crowd_type", "crowd type"]),
    pick(row, ["tour_guide_available", "tour guide available"]),
  ]
    .map((x) => String(x || "").trim())
    .filter(Boolean);

  if (tipParts.length) {
    out.push({
      destination: dest,
      category: "tip",
      name: "Travel basics",
      notes: tipParts.join(" · "),
    });
  }

  return out;
}

if (!fs.existsSync(input)) {
  console.error("File not found:", input);
  console.error("Pass path: node scripts/import-xlsx.mjs ./your-sheet.xlsx");
  process.exit(1);
}

const wb = xlsx.readFile(input);
const sheetName =
  wb.SheetNames.includes("Travel_Data") ? "Travel_Data" : wb.SheetNames[0];
const sheet = wb.Sheets[sheetName];
const rows = xlsx.utils.sheet_to_json(sheet);

if (rows.length === 0) {
  const ref = sheet["!ref"];
  console.error(
    "No data rows found in sheet",
    JSON.stringify(sheetName),
    ref ? `(used range ${ref})` : "",
  );
  console.error(
    "Your file only has a header row, or the sheet is empty. Add at least one data row under the headers, then run this command again.",
  );
  process.exit(1);
}

const entries = [];

for (const row of rows) {
  const dest = String(pick(row, ["destination", "city"]) || "").trim();
  const placeName = String(pick(row, ["name", "title", "place_name", "attraction"]) || "").trim();

  if (dest && placeName) {
    const e = buildFlatEntry(row);
    if (e) entries.push(e);
    continue;
  }

  if (dest) {
    const fromBasics = entriesFromBasicsRow(row);
    if (fromBasics.length) entries.push(...fromBasics);
  }
}

const catalog = { entries };
fs.writeFileSync(outFile, JSON.stringify(catalog, null, 2), "utf8");
console.log("Wrote", entries.length, "entries →", outFile);

if (entries.length === 0) {
  console.error(
    "No entries produced. Check that each data row has a Destination, and either a Name (format A) or Tourist_Spots / Food / Transport columns filled (format B).",
  );
  process.exit(1);
}
