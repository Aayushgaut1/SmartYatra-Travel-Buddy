"use client";

import type { TravelCategory, TravelEntry } from "@/types/travel";
import { mapsUrlForEntry } from "@/lib/travel-data";

const catStyle: Record<TravelCategory, string> = {
  sight: "bg-sky-500/15 text-sky-800 dark:text-sky-200",
  food: "bg-amber-500/15 text-amber-900 dark:text-amber-200",
  transport: "bg-violet-500/15 text-violet-800 dark:text-violet-200",
  stay: "bg-rose-500/15 text-rose-800 dark:text-rose-200",
  activity: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-200",
  tip: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300",
};

export function SourcePanel({
  entries,
  highlightDestination,
}: {
  entries: TravelEntry[];
  highlightDestination?: string | null;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-sm">
      <div>
        <h2 className="text-sm font-semibold text-[var(--foreground)]">Maps &amp; sources</h2>
        <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
          Rows pulled from your catalog for the <strong>latest question</strong> (same logic as the AI).
          Open a map to verify locations during demos.
        </p>
      </div>
      {highlightDestination && (
        <p className="rounded-lg bg-[var(--accent-soft)] px-2 py-1.5 text-xs font-medium text-[var(--accent-strong)]">
          Focus: {highlightDestination}
        </p>
      )}
      <ul className="max-h-[min(52vh,28rem)] space-y-2 overflow-y-auto pr-1">
        {entries.map((e, i) => (
          <li
            key={`${e.destination}-${e.name}-${e.category}-${i}`}
            className="rounded-xl border border-[var(--border)] bg-[var(--card-elevated)] p-3 text-sm"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${catStyle[e.category]}`}
              >
                {e.category}
              </span>
              <span className="font-medium text-[var(--foreground)]">{e.name}</span>
            </div>
            <p className="mt-0.5 text-xs text-[var(--muted)]">{e.destination}</p>
            {e.notes && (
              <p className="mt-2 line-clamp-3 text-xs leading-snug text-[var(--muted)]">{e.notes}</p>
            )}
            <a
              href={mapsUrlForEntry(e)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-strong)] underline-offset-2 hover:underline"
            >
              Open in Maps
              <span aria-hidden>↗</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
