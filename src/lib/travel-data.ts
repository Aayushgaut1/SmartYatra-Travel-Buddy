import catalog from "@/data/travel-catalog.json";
import type { TravelCatalog, TravelEntry } from "@/types/travel";

const data = catalog as TravelCatalog;

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

function scoreEntry(entry: TravelEntry, tokens: Set<string>): number {
  const hay = [
    entry.destination,
    entry.category,
    entry.name,
    entry.notes ?? "",
    entry.area ?? "",
    entry.best_time ?? "",
  ]
    .join(" ")
    .toLowerCase();

  let score = 0;
  for (const t of tokens) {
    if (hay.includes(t)) score += 2;
  }
  if (tokens.has(entry.destination.toLowerCase())) score += 5;
  return score;
}

function pickScored(
  userMessage: string,
  destinationFilter?: string | null,
  limit = 24,
): { entry: TravelEntry; score: number }[] {
  const tokens = new Set(tokenize(userMessage));
  if (destinationFilter) {
    for (const t of tokenize(destinationFilter)) tokens.add(t);
  }

  const scored = data.entries.map((entry) => ({
    entry,
    score: scoreEntry(entry, tokens),
  }));

  const filtered = destinationFilter
    ? scored.filter(
        (s) =>
          s.entry.destination.toLowerCase() ===
          destinationFilter.toLowerCase(),
      )
    : scored;

  const pool = filtered.length ? filtered : scored;

  pool.sort((a, b) => b.score - a.score);

  const picked =
    pool[0]?.score > 0
      ? pool.filter((p) => p.score > 0).slice(0, limit)
      : pool.slice(0, limit);

  return picked;
}

export function listDestinations(): string[] {
  const set = new Set(data.entries.map((e) => e.destination));
  return [...set].sort();
}

/** Rows the model sees (same scoring as the API). */
export function retrieveEntries(
  userMessage: string,
  destinationFilter?: string | null,
  limit = 24,
): TravelEntry[] {
  return pickScored(userMessage, destinationFilter, limit).map((p) => p.entry);
}

export function mapsUrlForEntry(entry: TravelEntry): string {
  const direct = entry.maps_url?.trim();
  if (direct && /^https?:\/\//i.test(direct)) return direct;
  const q = encodeURIComponent(`${entry.name} ${entry.destination} India`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

/** Pull rows relevant to the latest user message and optional destination filter. */
export function retrieveContext(
  userMessage: string,
  destinationFilter?: string | null,
  limit = 24,
): string {
  const picked = pickScored(userMessage, destinationFilter, limit);

  const lines = picked.map(({ entry }) => {
    const parts = [
      `[${entry.destination}] ${entry.category.toUpperCase()}: ${entry.name}`,
    ];
    if (entry.duration_hours != null) parts.push(`${entry.duration_hours}h`);
    if (entry.area) parts.push(`@${entry.area}`);
    if (entry.cost_band) parts.push(`cost:${entry.cost_band}`);
    if (entry.best_time) parts.push(`best:${entry.best_time}`);
    if (entry.notes) parts.push(`— ${entry.notes}`);
    return parts.join(" | ");
  });

  return lines.join("\n");
}
